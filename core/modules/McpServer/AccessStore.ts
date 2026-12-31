import fs from 'node:fs';
import { createHash, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { MCP_ACTIONS, type McpAction, type McpTokenInfo } from '@shared/mcpTypes';
import { getCommandNameError } from './commandRules';


const TOKEN_PREFIX = 'txmcp_';
const actionIds = Object.keys(MCP_ACTIONS) as [McpAction, ...McpAction[]];

export const tokenDataSchema = z.object({
    //goes to the logs, so nothing that could make a line look like something else
    name: z.string().trim().regex(/^[\w][\w .-]{0,23}$/, 'The name can only have letters, numbers, spaces, dots and dashes, up to 24 characters.'),
    actions: z.array(z.enum(actionIds)).transform((list) => [...new Set(list)]),
    commands: z.array(z.string().trim()).max(100).transform((list) => [...new Set(list)]).superRefine((list, ctx) => {
        for (const message of list.map(getCommandNameError)) {
            if (message) ctx.addIssue({ code: 'custom', message });
        }
    }),
});
export const portSchema = z.number().int().min(1024).max(65535);

const fileSchema = z.object({
    enabled: z.boolean(),
    port: portSchema,
    tokens: z.array(tokenDataSchema.extend({
        id: z.string(),
        hash: z.string().regex(/^[0-9a-f]{64}$/),
        createdAt: z.number(),
        createdBy: z.string(),
        lastUsedAt: z.number().optional(),
    })),
});
type AccessData = z.infer<typeof fileSchema>;

//The tokens have 256 random bits, so unlike a password they do not need a slow hash
const hashToken = (secret: string) => createHash('sha256').update(secret).digest('hex');


/**
 * Who can use the MCP server, and for what. Only the hash of a token is ever saved.
 */
export default class AccessStore {
    private data: AccessData = { enabled: false, port: 40130, tokens: [] };

    constructor(
        private readonly filePath: string,
        /** A token stops working when who made it is not the master anymore */
        private readonly isMaster: (adminName: string) => boolean,
    ) {
        if (!fs.existsSync(filePath)) return;
        try {
            this.data = fileSchema.parse(JSON.parse(fs.readFileSync(filePath, 'utf8')));
        } catch (error) {
            //Stays disabled, and keeps the file for whoever wants to repair it
            fs.renameSync(filePath, `${filePath}.invalid`);
            throw new Error(`Invalid AI access file, so the access was turned off: ${(error as Error).message}`);
        }
    }

    private save(data: AccessData) {
        const tmpPath = `${this.filePath}.tmp`;
        fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { mode: 0o600 });
        fs.renameSync(tmpPath, this.filePath);
        this.data = data; //only after it was saved
    }

    get enabled() { return this.data.enabled }
    get port() { return this.data.port }
    get tokens(): McpTokenInfo[] {
        return this.data.tokens.map(({ hash, ...info }) => info);
    }

    configure(enabled: boolean, port: number) {
        this.save({ ...this.data, enabled, port });
    }

    /** Returns the secret of the token, which cannot be read again */
    create(input: z.input<typeof tokenDataSchema>, createdBy: string) {
        const secret = TOKEN_PREFIX + randomBytes(32).toString('base64url');
        const token = { ...tokenDataSchema.parse(input), id: randomUUID(), hash: hashToken(secret), createdAt: Date.now(), createdBy };
        this.save({ ...this.data, tokens: [...this.data.tokens, token] });
        return secret;
    }

    update(id: string, input: z.input<typeof tokenDataSchema>) {
        const changes = tokenDataSchema.parse(input);
        this.save({ ...this.data, tokens: this.data.tokens.map((x) => x.id === id ? { ...x, ...changes } : x) });
    }

    revoke(id: string) {
        this.save({ ...this.data, tokens: this.data.tokens.filter((x) => x.id !== id) });
    }

    /** The token of an Authorization header, or undefined if it gives no access */
    authenticate(header: string | undefined): McpTokenInfo | undefined {
        const secret = header?.match(/^Bearer (txmcp_[\w-]+)$/i)?.[1];
        if (!this.data.enabled || !secret) return;
        const hash = Buffer.from(hashToken(secret));
        const token = this.data.tokens.find((x) => timingSafeEqual(Buffer.from(x.hash), hash));
        if (!token || !this.isMaster(token.createdBy)) return;
        token.lastUsedAt = Date.now(); //saved with the next change, as it is only informative
        const { hash: _, ...info } = token;
        return info;
    }
}
