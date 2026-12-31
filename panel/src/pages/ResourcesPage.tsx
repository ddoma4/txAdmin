import { useMemo, useState } from "react";
import { useLocalStorage } from "usehooks-ts";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { BoxIcon, ChevronDownIcon, RotateCcwIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import PageMessage from "@/components/PageMessage";
import { useAdminPerms } from "@/hooks/auth";
import { ApiTimeout, useBackendApi } from "@/hooks/fetch";
import { cn } from "@/lib/utils";
import type { ApiToastResp } from "@shared/genericApiTypes";
import type { ResourceListResp } from "@shared/otherTypes";


//Resources that come with the server, which are hidden by default
const defaultResources = new Set([
    'baseevents', 'basic-gamemode', 'betaguns', 'channelfeed', 'chat-theme-gtao', 'chat', 'example-loadscreen',
    'fivem-awesome1501', 'fivem-map-hipster', 'fivem-map-skater', 'fivem', 'gameInit', 'hardcap', 'irc', 'keks',
    'mapmanager', 'money-fountain-example-map', 'money-fountain', 'money', 'monitor', 'obituary-deaths', 'obituary',
    'ped-money-drops', 'player-data', 'playernames', 'race-test', 'race', 'rconlog', 'redm-map-one', 'runcode',
    'scoreboard', 'sessionmanager-rdr3', 'sessionmanager', 'spawnmanager', 'webadmin', 'webpack', 'yarn',
]);

export default function ResourcesPage() {
    const { hasPerm } = useAdminPerms();
    const canControl = hasPerm('commands.resources');
    const [filter, setFilter] = useLocalStorage('resourcesPageFilter', '', { deserializer: (x) => x.replace(/^"|"$/g, '') });
    const [showDefault, setShowDefault] = useLocalStorage('resourcesPageShowDefault', false);
    const [onlyStopped, setOnlyStopped] = useLocalStorage('resourcesPageShowStopped', false);
    const [collapsed, setCollapsed] = useLocalStorage<string[]>('resourcesPageCollapsedGroups', []);
    const [isBusy, setIsBusy] = useState(false);

    const listApi = useBackendApi<ResourceListResp>({ method: 'GET', path: '/resources/list', throwGenericErrors: true });
    const commandApi = useBackendApi<ApiToastResp>({ method: 'POST', path: '/fxserver/commands' });
    const { data, error, mutate } = useSWR('/resources/list', () => listApi({}), { revalidateOnFocus: false, shouldRetryOnError: false });

    const runCommand = (action: string, parameter: string) => {
        setIsBusy(true);
        commandApi({
            data: { action, parameter },
            timeout: ApiTimeout.LONG,
            toastLoadingMessage: 'Executing command...',
            //the server answers before the resource changed its state
            success: () => { setTimeout(() => mutate(), 750) },
            finally: () => setIsBusy(false),
        });
    }

    const groups = useMemo(() => {
        const search = filter.trim().toLowerCase();
        return (data?.groups ?? []).map(({ subPath, resources }) => ({
            subPath,
            resources: resources.filter(({ name, status }) => {
                if (search) return name.toLowerCase().includes(search);
                return (showDefault || !defaultResources.has(name)) && (!onlyStopped || status === 'stopped');
            }),
        })).filter(({ resources }) => resources.length);
    }, [data, filter, showDefault, onlyStopped]);

    const isAnyCollapsed = groups.some(({ subPath }) => collapsed.includes(subPath));
    const toggleGroup = (subPath: string) => setCollapsed((curr) => (
        curr.includes(subPath) ? curr.filter((x) => x !== subPath) : [...curr, subPath]
    ));

    return (
        <div className="w-full max-w-(--breakpoint-xl) mx-auto px-2 md:px-0">
            <PageHeader title="Resources" icon={<BoxIcon />}>
                <Button onClick={() => runCommand('refresh_res', '')} disabled={!canControl || isBusy || !data}>
                    <RotateCcwIcon /> Reload & Refresh
                </Button>
            </PageHeader>
            {!data ? <PageMessage error={error?.message} /> : (
                <div className="space-y-4">
                    <Card className="gap-4 p-4">
                        <Input
                            type="search" aria-label="Find resource" placeholder="Find resource by name..."
                            value={filter} onChange={(e) => setFilter(e.target.value)}
                        />
                        <div className="flex flex-wrap items-center gap-6 text-sm">
                            <Switch checked={showDefault} onCheckedChange={setShowDefault}>Show default resources</Switch>
                            <Switch checked={onlyStopped} onCheckedChange={setOnlyStopped}>Only stopped resources</Switch>
                            <Button
                                size="sm" variant="muted" className="ml-auto"
                                onClick={() => setCollapsed(isAnyCollapsed ? [] : groups.map(({ subPath }) => subPath))}
                            >
                                {isAnyCollapsed ? 'Expand All' : 'Collapse All'}
                            </Button>
                        </div>
                    </Card>
                    {!groups.length && <p className="py-6 text-center text-muted">No resources found.</p>}
                    {groups.map(({ subPath, resources }) => {
                        const isOpen = !!filter.trim() || !collapsed.includes(subPath);
                        return (
                            <Card key={subPath} className="overflow-hidden">
                                <button
                                    className="flex items-center justify-between gap-2 bg-surface-secondary px-4 py-2 text-left font-medium break-all"
                                    aria-expanded={isOpen}
                                    onClick={() => toggleGroup(subPath)}
                                >
                                    {subPath}
                                    <ChevronDownIcon className={cn('size-3 transition-transform', isOpen && 'rotate-180')} />
                                </button>
                                {isOpen && (
                                    <ul className="divide-y divide-separator">
                                        {resources.map((res) => (
                                            <li key={res.name} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm">
                                                <div className="min-w-0 flex-1 basis-60">
                                                    <span
                                                        className={cn('mr-2 inline-block size-2 rounded-full', res.status === 'started' ? 'bg-success' : 'bg-danger')}
                                                        title={res.status}
                                                    />
                                                    <strong className="font-medium break-words">{res.name}</strong>
                                                    <span className="text-muted">{res.version && ` ${res.version}`}{res.author && ` by ${res.author}`}</span>
                                                    {res.description && <p className="text-muted break-words">{res.description}</p>}
                                                </div>
                                                <div className="flex gap-2">
                                                    {res.status === 'started' ? (<>
                                                        <Button size="sm" variant="muted" disabled={!canControl || isBusy} onClick={() => runCommand('ensure_res', res.name)}>Restart</Button>
                                                        <Button size="sm" variant="outline-destructive" disabled={!canControl || isBusy} onClick={() => runCommand('stop_res', res.name)}>Stop</Button>
                                                    </>) : (
                                                        <Button size="sm" variant="success" disabled={!canControl || isBusy} onClick={() => runCommand('ensure_res', res.name)}>Start</Button>
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
