import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DownloadIcon, Trash2Icon, ZapIcon } from "@/components/icons";
import InlineCode from "@/components/InlineCode";
import OptionSelect from "@/components/OptionSelect";
import { PageHeader } from "@/components/page-header";
import { txToast } from "@/components/TxToaster";
import { useAdminPerms } from "@/hooks/auth";
import { useOpenConfirmDialog } from "@/hooks/dialogs";
import { ApiTimeout, useBackendApi } from "@/hooks/fetch";
import { htmlToText } from "@/lib/actionResp";
import type { GenericApiErrorResp } from "@shared/genericApiTypes";


const cleanOptions = {
    players: [['none', 'none'], ['60d', 'inactive over 60 days'], ['30d', 'inactive over 30 days'], ['15d', 'inactive over 15 days']],
    bans: [['none', 'none'], ['revoked', 'revoked'], ['revokedExpired', 'revoked or expired'], ['all', 'REMOVE ALL BANS']],
    warns: [['none', 'none'], ['revoked', 'revoked'], ['30d', 'older than 30 days'], ['15d', 'older than 15 days'], ['7d', 'older than 7 days'], ['all', 'REMOVE ALL WARNS']],
    hwids: [['none', 'none'], ['players', 'from players'], ['bans', 'from bans'], ['all', 'REMOVE ALL HWIDS']],
} as const;
const revokeOptions = [
    ['30d', "players that haven't joined in the last 30 days"],
    ['15d', "players that haven't joined in the last 15 days"],
    ['7d', "players that haven't joined in the last 7 days"],
    ['all', 'REVOKE ALL ALLOWLISTS'],
] as const;

type CleanResp = { msElapsed: number; playersRemoved: number; actionsRemoved: number; hwidsRemoved: number } | GenericApiErrorResp;
type RevokeResp = { msElapsed: number; cntRemoved: number } | GenericApiErrorResp;


function CleanDatabaseTab({ isDisabled }: { isDisabled: boolean }) {
    const [filters, setFilters] = useState({ players: '60d', bans: 'revoked', warns: '30d', hwids: 'none' });
    const openConfirmDialog = useOpenConfirmDialog();
    const cleanApi = useBackendApi<CleanResp>({ method: 'POST', path: '/masterActions/cleanDatabase' });

    const handleClean = () => {
        const names = { players: 'players', bans: 'bans', warns: 'warns', hwids: 'HWIDs' };
        const changes = (Object.keys(names) as (keyof typeof names)[])
            .filter((key) => filters[key] !== 'none')
            .map((key) => `Remove ${names[key]}: ${cleanOptions[key].find(([value]) => value === filters[key])![1]}`);
        if (!changes.length) return txToast.error('You need to select at least one option.');

        openConfirmDialog({
            title: 'Are you sure you want to:',
            message: <ul className="list-disc pl-5">{changes.map((text) => <li key={text}>{text}</li>)}</ul>,
            onConfirm: () => cleanApi({
                data: filters,
                timeout: ApiTimeout.REALLY_REALLY_LONG,
                toastLoadingMessage: 'Cleaning the database...',
                success: (data, id) => {
                    if ('error' in data) return txToast.error(htmlToText(data.error), { id });
                    txToast.success({
                        title: 'Database cleaned',
                        msg: `Players deleted: ${data.playersRemoved}\nActions deleted: ${data.actionsRemoved}\nHWIDs deleted: ${data.hwidsRemoved}\nFinished in ${data.msElapsed}ms.`,
                    }, { id });
                },
            }),
        });
    }
    const field = (key: keyof typeof filters, label: string) => ({
        id: `clean-${key}`,
        label,
        options: cleanOptions[key],
        value: filters[key],
        onChange: (value: string) => setFilters((curr) => ({ ...curr, [key]: value })),
    });

    return (
        <div className="space-y-5">
            <Alert variant="warning">
                <AlertDescription>
                    <strong>Warning:</strong> this action is irreversible, and we strongly suggest that you save a database backup first.
                </AlertDescription>
            </Alert>
            <OptionSelect {...field('players', 'Players')}>
                Remove players from the database based on how much time has passed since they last connected to the server. This will not remove players with saved notes, nor erase ban/warn logs.
            </OptionSelect>
            <OptionSelect {...field('bans', 'Bans')}>Remove expired or revoked bans from the database.</OptionSelect>
            <OptionSelect {...field('warns', 'Warns')}>Remove old or revoked warns from the database.</OptionSelect>
            <OptionSelect {...field('hwids', 'HWIDs')}>
                Player Hardware ID Tokens (HWIDs) are tied to the server owner. If you change your <InlineCode>sv_licenseKey</InlineCode> to one owned by another person, no HWID will match anymore and it is recommended that you wipe the existing ones.
            </OptionSelect>
            <Button variant="destructive" onClick={handleClean} disabled={isDisabled}><Trash2Icon /> Clean Database</Button>
        </div>
    );
}


function RevokeAllowlistsTab({ isDisabled }: { isDisabled: boolean }) {
    const [filter, setFilter] = useState('30d');
    const openConfirmDialog = useOpenConfirmDialog();
    const revokeApi = useBackendApi<RevokeResp>({ method: 'POST', path: '/masterActions/revokeWhitelists' });

    const handleRevoke = () => openConfirmDialog({
        title: 'Are you sure you want to:',
        message: filter === 'all'
            ? 'Revoke the allowlist from ALL players.'
            : `Revoke the allowlist from all players that have not joined in the past ${filter.replace('d', ' days')}.`,
        onConfirm: () => revokeApi({
            data: { filter },
            timeout: ApiTimeout.REALLY_REALLY_LONG,
            toastLoadingMessage: 'Revoking allowlists...',
            success: (data, id) => {
                if ('error' in data) return txToast.error(htmlToText(data.error), { id });
                txToast.success(`Allowlists revoked: ${data.cntRemoved}\nFinished in ${data.msElapsed}ms.`, { id });
            },
        }),
    });

    return (
        <div className="space-y-5">
            <OptionSelect id="revoke-filter" label="Filter" options={revokeOptions} value={filter} onChange={setFilter}>
                Revoke the allowlist from players that have not joined the server in the last X days. This only applies to the license allowlist, and not to the Discord member or Discord role allowlist.
            </OptionSelect>
            <Button variant="destructive" onClick={handleRevoke} disabled={isDisabled}><Trash2Icon /> Revoke From Allowlist</Button>
        </div>
    );
}


const tabIds = ['general', 'cleandb', 'revokewl'];

export default function MasterActionsPage() {
    const { isMaster } = useAdminPerms();
    const { isWebInterface } = window.txConsts;
    const isDisabled = !isMaster || !isWebInterface;
    const [tab, setTab] = useState(() => {
        const hash = window.location.hash.slice(1);
        return tabIds.includes(hash) ? hash : 'general';
    });

    return (
        <div className="w-full max-w-(--breakpoint-lg) mx-auto px-2 md:px-0">
            <PageHeader title="Master Actions" icon={<ZapIcon />} />
            {isDisabled && (
                <Alert variant="warning" className="mb-4">
                    <AlertDescription>
                        {!isMaster
                            ? 'You must be the master account to be able to use the options below.'
                            : 'These functions are disabled for the in-game menu, please use the web version.'}
                    </AlertDescription>
                </Alert>
            )}
            <Card>
                <CardContent className="pt-6">
                    <Tabs value={tab} onValueChange={setTab}>
                        <TabsList>
                            <TabsTrigger value="general">General</TabsTrigger>
                            <TabsTrigger value="cleandb">Clean Database</TabsTrigger>
                            <TabsTrigger value="revokewl">Revoke Allowlists</TabsTrigger>
                        </TabsList>
                        <TabsContent value="general" className="pt-4">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="max-w-xl">
                                    <h2 className="font-medium">Backup Database</h2>
                                    <p className="text-sm text-muted">
                                        Download a copy of the <InlineCode>playersDB.json</InlineCode> file containing all players, actions (bans, warns), and join requests for allowlisted servers. You should do this every once in a while.
                                    </p>
                                </div>
                                <Button disabled={isDisabled} onClick={() => { window.location.href = '/masterActions/backupDatabase' }}>
                                    <DownloadIcon /> Backup Database
                                </Button>
                            </div>
                        </TabsContent>
                        <TabsContent value="cleandb" className="pt-4"><CleanDatabaseTab isDisabled={isDisabled} /></TabsContent>
                        <TabsContent value="revokewl" className="pt-4"><RevokeAllowlistsTab isDisabled={isDisabled} /></TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}
