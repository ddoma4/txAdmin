const modulename = 'WebServer:McpAccess';
import { z } from 'zod';
import type { AuthedCtx } from '@modules/WebServer/ctxTypes';
import { portSchema, tokenDataSchema } from '@modules/McpServer/AccessStore';
import type { McpActionResp, McpSettingsResp } from '@shared/mcpTypes';
import type { GenericApiErrorResp } from '@shared/genericApiTypes';


const bodySchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal('configure'), enabled: z.boolean(), port: portSchema }),
    tokenDataSchema.extend({ type: z.literal('create') }),
    tokenDataSchema.extend({ type: z.literal('update'), id: z.string() }),
    z.object({ type: z.literal('revoke'), id: z.string() }),
]);

const getAccessError = (ctx: AuthedCtx) => {
    if (!ctx.admin.testPermission('master', modulename)) return 'Only the master account can change the AI access.';
    if (!ctx.txVars.isWebInterface) return 'This cannot be used in the in-game menu, please use the web version of txAdmin.';
}


export async function getMcpSettings(ctx: AuthedCtx) {
    const sendTypedResp = (data: McpSettingsResp | GenericApiErrorResp) => ctx.send(data);
    const accessError = getAccessError(ctx);
    if (accessError) return sendTypedResp({ error: accessError });
    return sendTypedResp(txCore.mcpServer.settings);
}


export async function changeMcpSettings(ctx: AuthedCtx) {
    const sendTypedResp = (data: McpActionResp) => ctx.send(data);
    const accessError = getAccessError(ctx);
    if (accessError) return sendTypedResp({ error: accessError });
    const schemaRes = bodySchema.safeParse(ctx.request.body);
    if (!schemaRes.success) {
        return sendTypedResp({ error: schemaRes.error.issues.map((x) => x.message).join('\n') });
    }

    const { mcpServer } = txCore;
    const { access } = mcpServer;
    const body = schemaRes.data;
    const describe = (x: { name: string; actions: string[]; commands: string[] }) => (
        `"${x.name}" (actions: ${x.actions.join(', ') || 'none'}${x.actions.includes('commands') ? `; commands: ${x.commands.join(', ')}` : ''})`
    );
    try {
        if (body.type === 'configure') {
            access.configure(body.enabled, body.port);
            mcpServer.applySettings();
            ctx.admin.logAction(`${body.enabled ? 'Enabled' : 'Disabled'} the AI access on port ${body.port}.`);
            return sendTypedResp({ success: true });
        }
        if (body.type === 'create') {
            const secret = access.create(body, ctx.admin.name);
            ctx.admin.logAction(`Created the AI token ${describe(body)}.`);
            return sendTypedResp({ success: true, secret });
        }

        const token = access.tokens.find((x) => x.id === body.id);
        if (!token) return sendTypedResp({ error: 'This token does not exist anymore.' });
        if (body.type === 'update') {
            access.update(body.id, body);
            ctx.admin.logAction(`Changed the AI token ${describe(token)} to ${describe(body)}.`);
        } else {
            access.revoke(body.id);
            ctx.admin.logAction(`Revoked the AI token "${token.name}".`);
        }
        return sendTypedResp({ success: true });
    } catch (error) {
        return sendTypedResp({ error: `Failed to save the AI access: ${(error as Error).message}` });
    }
}
