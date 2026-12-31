import { Dropdown } from '@heroui/react';
import { useLocation, useRoute } from 'wouter';
import MainPageLink from '@/components/MainPageLink';
import { ChevronDownIcon } from '@/components/icons';
import { buttonVariants } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useAdminPerms } from '@/hooks/auth';
import { cn } from '@/lib/utils';

const linkClasses = (isActive: boolean) => cn(
    buttonVariants({ variant: isActive ? 'secondary' : 'ghost' }),
    'px-3',
);

type NavbarLinkProps = {
    href: string;
    children: React.ReactNode;
    disabled?: boolean;
};
function NavbarLink({ href, children, disabled }: NavbarLinkProps) {
    const [isActive] = useRoute(href);
    if (disabled) {
        return (
            <Tooltip>
                <TooltipTrigger className="cursor-help">
                    <span className={cn(linkClasses(false), 'pointer-events-none opacity-50')}>{children}</span>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="text-destructive-inline text-center">
                    You do not have permission <br />
                    to access this page.
                </TooltipContent>
            </Tooltip>
        );
    }
    return <MainPageLink href={href} isActive={isActive} className={linkClasses(isActive)}>{children}</MainPageLink>;
}

const systemPages = [
    { href: '/system/master-actions', title: 'Master Actions' },
    { href: '/system/ai-access', title: 'AI Access', permission: 'master' },
    { href: '/system/diagnostics', title: 'Diagnostics' },
    { href: '/system/console-log', title: 'Console Log', permission: 'txadmin.log.view' },
    { href: '/system/action-log', title: 'Action Log', permission: 'txadmin.log.view' },
];

export default function DesktopNavbar() {
    const { hasPerm } = useAdminPerms();
    const [location, setLocation] = useLocation();

    return (
        <div className="flex flex-row gap-1 select-none">
            <NavbarLink href="/players">Players</NavbarLink>
            <NavbarLink href="/history">History</NavbarLink>
            <NavbarLink href="/insights/player-drops">Player Drops</NavbarLink>
            <NavbarLink href="/allowlist">Allowlist</NavbarLink>
            <NavbarLink href="/admins" disabled={!hasPerm('manage.admins')}>Admins</NavbarLink>
            <NavbarLink href="/settings" disabled={!hasPerm('settings.view')}>Settings</NavbarLink>
            <Dropdown>
                <Dropdown.Trigger className={linkClasses(location.startsWith('/system/'))}>
                    System <ChevronDownIcon className="size-3" />
                </Dropdown.Trigger>
                <Dropdown.Popover placement="bottom start">
                    <Dropdown.Menu
                        aria-label="System pages"
                        disabledKeys={systemPages.filter((p) => p.permission && !hasPerm(p.permission)).map((p) => p.href)}
                        onAction={(href) => setLocation(String(href))}
                    >
                        {systemPages.map(({ href, title }) => (
                            <Dropdown.Item key={href} id={href} textValue={title}>{title}</Dropdown.Item>
                        ))}
                    </Dropdown.Menu>
                </Dropdown.Popover>
            </Dropdown>
        </div>
    );
}
