import { getResourceList } from '@lib/fxserver/resourceList';


/**
 * Returns the resources list
 * @param {import('@modules/WebServer/ctxTypes').AuthedCtx} ctx
 */
export default async function Resources(ctx) {
    return ctx.send(await getResourceList());
};
