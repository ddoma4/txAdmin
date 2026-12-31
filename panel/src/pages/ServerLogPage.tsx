import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useLocalStorage } from "usehooks-ts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { ChevronsDownIcon, ScrollIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import PageMessage from "@/components/PageMessage";
import { useExpireAuthData } from "@/hooks/auth";
import { ApiTimeout, useBackendApi } from "@/hooks/fetch";
import { useOpenPlayerModal } from "@/hooks/playerModal";
import { getSocket } from "@/lib/utils";
import type { ServerLogEvent, ServerLogResp } from "@shared/otherTypes";


const MAX_HISTORY_SIZE = 500;
const eventTypes = [
    { id: 'PlayerJoin', label: 'Player Joins', types: ['playerJoining', 'playerJoinDenied'] },
    { id: 'playerDropped', label: 'Player Leaves' },
    { id: 'ChatMessage', label: 'Chat Messages' },
    { id: 'DeathNotice', label: 'Player Death' },
    { id: 'MenuEvent', label: 'Menu Actions' },
    { id: 'explosionEvent', label: 'Explosions' },
    { id: 'CommandExecuted', label: 'Commands' },
    { id: 'System', label: 'System Events', types: ['LoggerStarted', 'DebugMessage'] },
];
const formatFrame = (ts?: number) => ts
    ? new Date(ts).toLocaleString(window.txBrowserLocale, { weekday: 'long', hour: '2-digit', minute: '2-digit' })
    : '--';
const formatTime = (ts: number) => new Date(ts).toLocaleTimeString(window.txBrowserLocale, { hour: '2-digit', minute: '2-digit', second: '2-digit' });

export default function ServerLogPage() {
    const [isLive, setIsLive] = useState(true);
    const [isLoading, setIsLoading] = useState(true);
    const [isOldest, setIsOldest] = useState(false);
    const [error, setError] = useState<string>();
    const [events, setEvents] = useState<ServerLogEvent[]>([]);
    const [filters, setFilters] = useLocalStorage<Record<string, boolean>>('eventFilters', {});
    const [isFollowing, setIsFollowing] = useState(true);
    const scrollRef = useRef<HTMLDivElement>(null);
    const openPlayerModal = useOpenPlayerModal();
    const expireSession = useExpireAuthData();
    const partialApi = useBackendApi<ServerLogResp>({ method: 'GET', path: '/serverLog/partial', throwGenericErrors: true });

    //The socket sends the recent events on connection, then the new ones
    useEffect(() => {
        if (!isLive) return;
        const socket = getSocket('serverlog');
        socket.on('connect', () => { setEvents([]); setError(undefined) });
        socket.on('logout', (reason) => expireSession('server log socketio', reason));
        socket.on('logData', (newEvents) => {
            setIsLoading(false);
            setEvents((curr) => [...curr, ...newEvents].slice(-MAX_HISTORY_SIZE));
        });
        return () => {
            socket.removeAllListeners();
            socket.disconnect();
        }
    }, [isLive]);

    const goLive = () => {
        setIsLoading(true);
        setIsOldest(false);
        setIsLive(true);
    }
    const goHistory = (dir: 'older' | 'newer') => {
        const ref = dir === 'older' ? events[0]?.ts : events.at(-1)?.ts;
        if (!ref) return;
        setIsLive(false);
        setIsLoading(true);
        partialApi({
            queryParams: { dir, ref },
            timeout: ApiTimeout.LONG,
            success: ({ log, boundry }) => {
                if (dir === 'newer' && boundry) return goLive();
                setIsOldest(dir === 'older' && boundry);
                if (log.length) setEvents(log);
                setIsLoading(false);
            },
            error: (message) => {
                setError(message);
                setIsLoading(false);
            },
        });
    }

    const shownEvents = useMemo(() => {
        const hidden = new Set(eventTypes.filter(({ id }) => filters[id] === false).flatMap(({ id, types }) => types ?? id));
        return events.filter(({ type }) => !hidden.has(type));
    }, [events, filters]);

    useLayoutEffect(() => {
        if (isFollowing && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [shownEvents, isFollowing]);

    return (
        <div className="flex w-full flex-col px-2 md:h-contentvh md:px-0">
            <PageHeader title="Server Log" icon={<ScrollIcon />} />
            <div className="flex min-h-0 flex-1 flex-col gap-4 2xl:flex-row">
                <Card className="shrink-0 gap-4 p-4 2xl:w-64">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm 2xl:flex-col 2xl:items-start">
                        <span className="text-base font-medium">
                            Mode: <span className={isLive ? 'text-success' : 'text-warning'}>{isLive ? 'LIVE' : 'LOG'}</span>
                        </span>
                        <span className="text-muted">From: {formatFrame(events[0]?.ts)}</span>
                        <span className="text-muted">To: {formatFrame(events.at(-1)?.ts)}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="muted" disabled={isLoading || isOldest || !events.length} onClick={() => goHistory('older')}>View Older</Button>
                        <Button size="sm" variant="muted" disabled={isLoading || isLive} onClick={() => goHistory('newer')}>View Newer</Button>
                        <Button size="sm" variant="muted" onClick={() => setEvents([])}>Clear</Button>
                        {!isLive && <Button size="sm" onClick={goLive}>Go Live</Button>}
                    </div>
                    <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm 2xl:flex-col">
                        {eventTypes.map(({ id, label }) => (
                            <Switch key={id} checked={filters[id] !== false} onCheckedChange={(isOn) => setFilters((curr) => ({ ...curr, [id]: isOn }))}>
                                {label}
                            </Switch>
                        ))}
                    </div>
                </Card>
                <Card className="relative min-h-96 min-w-0 flex-1 overflow-hidden">
                    {isLoading || error ? <PageMessage error={error} /> : (
                        <div
                            ref={scrollRef}
                            className="scrollbar min-h-0 flex-1 overflow-y-auto p-3 font-mono text-xs leading-5 max-md:max-h-[70vh]"
                            onScroll={({ currentTarget: el }) => setIsFollowing(el.scrollTop + el.clientHeight >= el.scrollHeight - 4)}
                        >
                            {!shownEvents.length && <p className="p-6 text-center text-muted">No log entries to show.</p>}
                            {shownEvents.map((event, index) => {
                                const [mutex, netid] = event.src.id ? event.src.id.split('#', 2) : [];
                                return (
                                    <div key={`${event.ts}-${index}`} className="break-words whitespace-pre-wrap">
                                        <span className="text-muted">[{formatTime(event.ts)}] </span>
                                        {mutex && netid ? (
                                            <button className="font-bold text-accent hover:underline" onClick={() => openPlayerModal({ mutex, netid: parseInt(netid) })}>
                                                [{netid}] {event.src.name}
                                            </button>
                                        ) : <strong>{event.src.name}</strong>}
                                        {' '}{event.msg}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                    {!isFollowing && !isLoading && (
                        <Button size="icon" className="absolute right-6 bottom-4" aria-label="Scroll to bottom" onClick={() => setIsFollowing(true)}>
                            <ChevronsDownIcon />
                        </Button>
                    )}
                </Card>
            </div>
        </div>
    );
}
