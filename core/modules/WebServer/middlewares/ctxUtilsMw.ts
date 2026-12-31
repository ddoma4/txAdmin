import { sanitizeSimpleHtml } from '@lib/htmlRenderSafety';
import getReactIndex from '../getReactIndex';
import { Next } from 'koa';
import { CtxWithVars } from '../ctxTypes';

//Types
export type CtxTxUtils = {
    send: <T = string | object>(data: T) => void;
    utils: {
        renderMessage: (message: string) => void;
        error: (httpStatus?: number, message?: string) => void;
        serveReactIndex: () => Promise<void>;
    };
}

/**
 * Middleware that adds some helper functions and data to the koa ctx object
 */
export default async function ctxUtilsMw(ctx: CtxWithVars, next: Next) {
    //Functions
    //NOTE: only for the routes that are opened directly by the browser, like the file downloads
    const renderMessageUtil: CtxTxUtils['utils']['renderMessage'] = (message) => {
        ctx.body = `<body style="background: #18181b; color: #fcfcfc; font-family: sans-serif; text-align: center; padding: 2rem">${sanitizeSimpleHtml(message)}</body>`;
        ctx.type = 'text/html';
    };

    const errorUtil: CtxTxUtils['utils']['error'] = (httpStatus = 500, message = 'unknown error') => {
        ctx.status = httpStatus;
        ctx.body = {
            status: 'error',
            code: httpStatus,
            message,
        };
    };

    const serveReactIndex: CtxTxUtils['utils']['serveReactIndex'] = async () => {
        ctx.body = await getReactIndex(ctx);
        ctx.type = 'text/html';
    };

    //Injecting utils and forwarding
    ctx.utils = {
        renderMessage: renderMessageUtil,
        error: errorUtil,
        serveReactIndex,
    };
    ctx.send = <T = string | object>(data: T) => {
        ctx.body = data;
    };
    return next();
};
