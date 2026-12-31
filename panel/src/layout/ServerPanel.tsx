import { useAtomValue } from 'jotai';
import { playerCountAtom } from '@/hooks/playerlist';
import { cn } from '@/lib/utils';
import Playerlist from './PlayerlistSidebar/Playerlist';
import ServerControls from './ServerSidebar/ServerControls';
import ServerSchedule from './ServerSidebar/ServerSchedule';
import ServerStatus from './ServerSidebar/ServerStatus';

/** The controls and the status of the server, with who is on it. */
export default function ServerPanel({ isSheet }: { isSheet?: boolean }) {
    const playerCount = useAtomValue(playerCountAtom);
    return (
        <div className="flex h-full flex-col gap-4">
            <section className={cn('flex shrink-0 flex-col gap-4 p-5', isSheet ? 'pt-12' : 'tx-panel')}>
                <ServerControls />
                <ServerStatus />
                <ServerSchedule />
            </section>
            {/* The in-game menu has its own page for this */}
            {window.txConsts.isWebInterface && (
                <section className={cn('flex min-h-0 flex-1 flex-col overflow-hidden', !isSheet && 'tx-panel')}>
                    <h2 className="flex items-center justify-between px-5 pt-4 text-lg font-medium">
                        Players
                        <span className="text-sm text-muted tabular-nums">{playerCount.toLocaleString('en-US')}</span>
                    </h2>
                    <Playerlist />
                </section>
            )}
        </div>
    );
}
