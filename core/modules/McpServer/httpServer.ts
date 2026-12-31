import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createMcpHandler, type McpServer } from '@modelcontextprotocol/server';
import { localhostHostValidation, localhostOriginValidation, toNodeHandler } from '@modelcontextprotocol/node';
import type { McpTokenInfo } from '@shared/mcpTypes';


const MAX_BODY_BYTES = 256 * 1024;
const MAX_REQUESTS_PER_MINUTE = 120; //for each token

const sendError = (res: ServerResponse, status: number, message: string) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32000, message } }));
}

const readBody = async (req: IncomingMessage) => {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
        size += chunk.length;
        if (size > MAX_BODY_BYTES) return;
        chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString('utf8');
}

type HttpServerOptions = {
    authenticate: (header: string | undefined) => McpTokenInfo | undefined;
    createServer: (token: McpTokenInfo) => Promise<McpServer>;
}

/**
 * The HTTP side of the MCP server. This only checks who is calling: what they can do is up to createServer.
 */
export default function createMcpHttpServer(options: HttpServerOptions) {
    //These are against websites that try to reach it through the browser of the admin
    const isValidHost = localhostHostValidation();
    const isValidOrigin = localhostOriginValidation();
    const usage = new Map<string, { minute: number; count: number }>();
    const isOverLimit = ({ id }: McpTokenInfo) => {
        const minute = Math.floor(Date.now() / 60_000);
        const entry = usage.get(id);
        if (entry?.minute !== minute) {
            usage.set(id, { minute, count: 1 });
            return false;
        }
        return ++entry.count > MAX_REQUESTS_PER_MINUTE;
    }

    const handleRequest = async (req: IncomingMessage, res: ServerResponse) => {
        if (!isValidHost(req, res) || !isValidOrigin(req, res)) return;
        if (req.url?.split('?')[0] !== '/mcp') return sendError(res, 404, 'Not found');

        const token = options.authenticate(req.headers.authorization);
        if (!token) {
            res.setHeader('WWW-Authenticate', 'Bearer');
            return sendError(res, 401, 'Missing or invalid token');
        }
        if (isOverLimit(token)) return sendError(res, 429, 'Too many requests, wait a minute');

        let parsedBody: unknown;
        if (req.method === 'POST') {
            const body = await readBody(req);
            if (body === undefined) {
                res.setHeader('Connection', 'close');
                return sendError(res, 413, 'The request is too big');
            }
            try {
                parsedBody = JSON.parse(body);
            } catch (error) {
                return sendError(res, 400, 'Invalid JSON');
            }
        }
        //A new handler for each request, so that nothing is shared between tokens
        const handler = createMcpHandler(() => options.createServer(token));
        await toNodeHandler(handler)(req, res, parsedBody);
    }

    return createServer((req, res) => {
        handleRequest(req, res).catch(() => {
            if (!res.headersSent) sendError(res, 500, 'Internal error');
            else res.destroy();
        });
    });
}
