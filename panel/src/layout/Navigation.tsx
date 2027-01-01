import { useAtomValue, useSetAtom } from 'jotai';
import { MenuNavLink } from '@/components/MainPageLink';
import Avatar from '@/components/Avatar';
import {
    BoxIcon, ChevronRightSquareIcon, ClipboardCheckIcon, DiscordIcon, DnaIcon, DoorOpenIcon, EyeIcon, FileEditIcon,
    KeyRoundIcon, LayoutDashboardIcon, ListIcon, LogOutIcon, PaletteIcon, PieChartIcon, RobotIcon, ScrollIcon,
    SettingsIcon, UserSquare2Icon, UsersIcon, ZapIcon,
} from '@/components/icons';
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAdminPerms, useAuth } from '@/hooks/auth';
import { themeDialogOpenAtom, useAccountModal } from '@/hooks/dialogs';
import { serverNameAtom, txConfigStateAtom } from '@/hooks/status';
import { openExternalLink } from '@/lib/navigation';
import { TxConfigState } from '@shared/enums';
import PendingServerConfigure from './PendingServerConfigure';

type NavPage = { href: string; title: string; Icon: React.ElementType; permission?: string };

const serverPages: NavPage[] = [
    { href: '/', title: 'Dashboard', Icon: LayoutDashboardIcon },
    { href: '/server/console', title: 'Live Console', Icon: ChevronRightSquareIcon, permission: 'console.view' },
    { href: '/server/resources', title: 'Resources', Icon: BoxIcon },
    { href: '/server/server-log', title: 'Server Log', Icon: EyeIcon, permission: 'server.log.view' },
    { href: '/server/cfg-editor', title: 'CFG Editor', Icon: FileEditIcon, permission: 'server.cfg.editor' },
];
if (window.txConsts.showAdvanced) {
    serverPages.push({ href: '/advanced', title: 'Advanced', Icon: DnaIcon, permission: 'all_permissions' });
}
const playerPages: NavPage[] = [
    { href: '/players', title: 'Players', Icon: UsersIcon },
    { href: '/history', title: 'History', Icon: ScrollIcon },
    { href: '/insights/player-drops', title: 'Player Drops', Icon: DoorOpenIcon },
    { href: '/allowlist', title: 'Allowlist', Icon: ClipboardCheckIcon },
];
const systemPages: NavPage[] = [
    { href: '/admins', title: 'Admins', Icon: UserSquare2Icon, permission: 'manage.admins' },
    { href: '/settings', title: 'Settings', Icon: SettingsIcon, permission: 'settings.view' },
    { href: '/system/master-actions', title: 'Master Actions', Icon: ZapIcon },
    { href: '/system/ai-access', title: 'AI Access', Icon: RobotIcon, permission: 'master' },
    { href: '/system/diagnostics', title: 'Diagnostics', Icon: PieChartIcon },
    { href: '/system/console-log', title: 'Console Log', Icon: ListIcon, permission: 'txadmin.log.view' },
    { href: '/system/action-log', title: 'Action Log', Icon: ListIcon, permission: 'txadmin.log.view' },
];

function NavGroup({ title, pages }: { title: string; pages: NavPage[] }) {
    const { hasPerm } = useAdminPerms();
    return (
        <section className="flex flex-col gap-0.5">
            <h2 className="px-3 pb-1 text-xs text-muted">{title}</h2>
            {pages.map(({ href, title, Icon, permission }) => (
                <MenuNavLink key={href} href={href} disabled={!!permission && !hasPerm(permission)}>
                    <Icon className="size-4" />{title}
                </MenuNavLink>
            ))}
        </section>
    );
}

function UserMenu() {
    const { authData, logout } = useAuth();
    const setThemeDialogOpen = useSetAtom(themeDialogOpenAtom);
    const { setAccountModalOpen } = useAccountModal();
    if (!authData) return null;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-left text-sm font-medium transition-colors hover:bg-default focus-visible:outline-2 focus-visible:outline-accent">
                <Avatar className="size-8 rounded-full text-xs" username={authData.name} profilePicture={authData.profilePicture} />
                <span className="min-w-0 truncate">{authData.name}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setThemeDialogOpen(true)}><PaletteIcon /> Theme</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAccountModalOpen(true)}><KeyRoundIcon /> Your Account</DropdownMenuItem>
                <DropdownMenuItem onClick={() => openExternalLink('https://discord.gg/uAmsGa2')}><DiscordIcon /> Support</DropdownMenuItem>
                {/* Don't show logout if on NUI */}
                {window.txConsts.isWebInterface && <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => logout()}><LogOutIcon /> Logout</DropdownMenuItem>
                </>}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

/** All of the pages, and the account of the admin. */
export default function Navigation() {
    const serverName = useAtomValue(serverNameAtom);
    const txConfigState = useAtomValue(txConfigStateAtom);

    return (
        <div className="flex h-full select-none flex-col gap-3 p-3">
            <h1 className="line-clamp-2 px-3 pt-2 text-lg font-medium attempt-word-wrap">{serverName}</h1>
            <nav className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto [scrollbar-gutter:auto]">
                {txConfigState === TxConfigState.Ready
                    ? <NavGroup title="Server" pages={serverPages} />
                    : <PendingServerConfigure txConfigState={txConfigState} />}
                <NavGroup title="Players" pages={playerPages} />
                <NavGroup title="System" pages={systemPages} />
            </nav>
            <footer className="flex flex-col gap-1 border-t border-separator pt-2">
                <UserMenu />
                <p className="px-3 text-xs text-muted">txAdmin {window.txConsts.txaVersion} · FXServer {window.txConsts.fxsVersion}</p>
            </footer>
        </div>
    );
}
