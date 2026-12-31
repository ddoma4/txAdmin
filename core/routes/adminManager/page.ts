const modulename = 'WebServer:AdminManagerPage';
import { AuthedCtx } from '@modules/WebServer/ctxTypes';
import consoleFactory from '@lib/console';
const console = consoleFactory(modulename);

//Permissions that are shown with a warning
const dangerousPerms = ['all_permissions', 'manage.admins', 'console.write', 'settings.write'];


/**
 * Returns the admins, and the permissions that can be given to them.
 */
export default async function AdminManagerPage(ctx: AuthedCtx) {
    //Check permission
    if (!ctx.admin.hasPermission('manage.admins')) {
        return ctx.send({ error: 'You don\'t have permission to view this page.' });
    }

    //Prepare admin array
    const admins = txCore.adminStore.getAdminsList().map((admin: any) => {
        let perms;
        if (admin.master == true) {
            perms = 'master account';
        } else if (admin.permissions.includes('all_permissions')) {
            perms = 'all permissions';
        } else if (admin.permissions.length !== 1) {
            perms = `${admin.permissions.length} permissions`;
        } else {
            perms = '1 permission';
        }
        const isSelf = ctx.admin.name.toLowerCase() === admin.name.toLowerCase();

        let identifiers: string[] = [];
        if ('citizenfx' in admin.providers && typeof admin.providers.citizenfx?.identifier === 'string') {
            identifiers.push(admin.providers.citizenfx.identifier);
        }

        if ('discord' in admin.providers && typeof admin.providers.discord?.identifier === 'string') {
            identifiers.push(admin.providers.discord.identifier);
        }

        return {
            name: admin.name,
            identifiers,
            perms,
            permissions: admin.permissions as string[],
            citizenfxId: admin.providers.citizenfx?.id ?? '',
            discordId: admin.providers.discord?.id ?? '',
            isSelf,
            disableEdit: !ctx.admin.isMaster && admin.master,
            disableDelete: (admin.master || isSelf),
        };
    });

    return ctx.send({
        admins,
        permissions: Object.entries(txCore.adminStore.getPermissionsList()).map(([id, label]) => ({
            id,
            label: label as string,
            isDangerous: dangerousPerms.includes(id),
        })),
    });
};
