import { useAtomValue } from 'jotai';
import { Menu, UsersIcon } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { playerCountAtom } from '@/hooks/playerlist';
import { useGlobalMenuSheet, usePlayerlistSheet } from '@/hooks/sheets';
import { serverNameAtom } from '@/hooks/status';

/** For the screens that are too small to show everything next to the page. */
export function Header() {
    const serverName = useAtomValue(serverNameAtom);
    const playerCount = useAtomValue(playerCountAtom);
    const { setIsSheetOpen: setIsMenuOpen } = useGlobalMenuSheet();
    const { setIsSheetOpen: setIsServerOpen } = usePlayerlistSheet();
    return (
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 bg-overlay px-3 text-overlay-foreground xl:hidden">
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu" onClick={() => setIsMenuOpen(true)}>
                <Menu />
            </Button>
            <span className="min-w-0 flex-1 truncate font-medium">{serverName}</span>
            <Button variant="secondary" aria-label="Server and players" onClick={() => setIsServerOpen(true)}>
                <UsersIcon /> <span className="tabular-nums">{playerCount}</span>
            </Button>
        </header>
    );
}
