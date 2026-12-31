import { AuthedCtx } from '@modules/WebServer/ctxTypes';
import { GenericApiOkResp } from '@shared/genericApiTypes';
import { adminThemeSchema, saveAdminTheme } from '@lib/adminThemes';


/**
 * Saves the panel theme of the current admin
 */
export default async function AuthSaveTheme(ctx: AuthedCtx) {
    const sendTypedResp = (data: GenericApiOkResp) => ctx.send(data);
    const schemaRes = adminThemeSchema.safeParse(ctx.request.body);
    if (!schemaRes.success) {
        return sendTypedResp({ error: 'Invalid theme.' });
    }
    try {
        await saveAdminTheme(ctx.admin.name, schemaRes.data);
        return sendTypedResp({ success: true });
    } catch (error) {
        return sendTypedResp({ error: `Failed to save the theme: ${(error as Error).message}` });
    }
};
