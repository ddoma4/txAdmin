import { useState } from "react";
import useSWR from "swr";
import { Link } from "wouter";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, ClipboardCheckIcon, PlusIcon, XIcon } from "@/components/icons";
import InlineCode from "@/components/InlineCode";
import { PageHeader } from "@/components/page-header";
import PageMessage from "@/components/PageMessage";
import { txToast } from "@/components/TxToaster";
import { useAdminPerms } from "@/hooks/auth";
import { useOpenConfirmDialog, useOpenPromptDialog } from "@/hooks/dialogs";
import { ApiTimeout, useBackendApi } from "@/hooks/fetch";
import { useGlobalStatus } from "@/hooks/status";
import { tsToLocaleDateTimeString } from "@/lib/dateTime";
import type { WhitelistApprovalsResp, WhitelistRequestsResp } from "@shared/otherTypes";
import type { GenericApiOkResp } from "@shared/genericApiTypes";


const acceptedIdTypes = ['discord', 'fivem', 'license', 'license2', 'live', 'steam', 'xbl'];
const assetPrefix = window.txConsts.isWebInterface ? '/' : 'nui://monitor/web/public/';

function PersonCell({ name, avatar, title }: { name: string; avatar?: string | null; title: string }) {
    return (
        <TableCell className="max-w-40 px-3 py-2" title={title}>
            <div className="flex items-center gap-2">
                <img src={avatar || `${assetPrefix}img/default_avatar.png`} alt="" className="size-5 rounded-full" />
                <span className="truncate">{name}</span>
            </div>
        </TableCell>
    );
}

function DateCell({ ts }: { ts: number }) {
    return (
        <TableCell className="px-3 py-2 whitespace-nowrap" title={tsToLocaleDateTimeString(ts, 'long', 'long')}>
            {tsToLocaleDateTimeString(ts, 'short', 'short')}
        </TableCell>
    );
}

/** Calls an allowlist route and refreshes the list when it worked */
const useAllowlistAction = (table: 'requests' | 'approvals', onDone: () => void) => {
    const api = useBackendApi<GenericApiOkResp>({ method: 'POST', path: `/whitelist/${table}/:action` });
    return (action: string, data: object, successMsg: string) => api({
        pathParams: { action },
        data,
        timeout: ApiTimeout.LONG,
        toastLoadingMessage: 'Processing...',
        genericHandler: { successMsg },
        success: (data) => { if (!('error' in data)) onDone() },
    });
}


function RequestsCard({ canEdit }: { canEdit: boolean }) {
    //A search can come from a link, as in /allowlist#R1234
    const [input, setInput] = useState(() => decodeURIComponent(window.location.hash.slice(1)));
    const [query, setQuery] = useState({ searchString: input, page: 1 });
    const openConfirmDialog = useOpenConfirmDialog();
    const listApi = useBackendApi<WhitelistRequestsResp>({ method: 'GET', path: '/whitelist/requests', throwGenericErrors: true });
    const { data, error, mutate } = useSWR(
        ['/whitelist/requests', query],
        async () => (await listApi({ queryParams: { page: query.page, searchString: query.searchString || undefined }, timeout: ApiTimeout.LONG })) as WhitelistRequestsResp,
        { keepPreviousData: true },
    );
    const runAction = useAllowlistAction('requests', mutate);

    const search = (searchString: string) => {
        setInput(searchString);
        setQuery({ searchString: searchString.trim(), page: 1 });
        window.history.replaceState(null, '', searchString ? `#${encodeURIComponent(searchString)}` : window.location.pathname);
    }
    const handleDenyAll = () => openConfirmDialog({
        title: 'Deny all allowlist requests?',
        message: 'Players will still be able to try to join again, and will receive a new request ID.',
        actionLabel: 'Deny All',
        onConfirm: () => runAction('deny_all', { newestVisible: data!.newest }, 'All requests denied.'),
    });
    const isFiltered = !!data && data.cntFiltered !== data.cntTotal;

    return (
        <Card>
            <CardHeader className="gap-3">
                <CardTitle className="text-lg">
                    Allowlist Requests{data && `: ${isFiltered ? `${data.cntFiltered} of ${data.cntTotal}` : data.cntTotal}`}
                </CardTitle>
                <p className="text-sm text-muted">Players that tried to join the server but were not allowlisted.</p>
                <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); search(input) }}>
                    <Input aria-label="Search" placeholder="player name, R1234" value={input} onChange={(e) => setInput(e.target.value)} />
                    {query.searchString && input === query.searchString
                        ? <Button type="button" variant="muted" onClick={() => search('')}>Clear</Button>
                        : <Button type="submit">Search</Button>}
                </form>
            </CardHeader>
            <CardContent>
                {!data ? <PageMessage error={error?.message} /> : !data.requests.length ? (
                    <p className="py-6 text-center text-muted">No players here yet.</p>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                {['ID', 'Name', 'Discord', 'Join Time', ''].map((title) => <TableHead key={title} className="h-9 px-3">{title}</TableHead>)}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.requests.map((req) => (
                                <TableRow key={req.id}>
                                    <TableCell className="px-3 py-2 tabular-nums">{req.id}</TableCell>
                                    <TableCell className="max-w-32 truncate px-3 py-2" title={`${req.playerDisplayName}\nlicense:${req.license}`}>
                                        {req.playerDisplayName}
                                    </TableCell>
                                    <PersonCell name={req.discordTag ?? 'not available'} avatar={req.discordAvatar} title={req.discordTag ?? ''} />
                                    <DateCell ts={req.tsLastAttempt} />
                                    <TableCell className="px-3 py-2">
                                        <div className="flex justify-end gap-1">
                                            <Button
                                                size="xs" variant="ghost-success" title="Approve" aria-label="Approve" disabled={!canEdit}
                                                onClick={() => runAction('approve', { reqId: req.id }, 'Request approved.')}
                                            ><Check /></Button>
                                            <Button
                                                size="xs" variant="ghost-destructive" title="Deny" aria-label="Deny" disabled={!canEdit}
                                                onClick={() => runAction('deny', { reqId: req.id }, 'Request denied.')}
                                            ><XIcon /></Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
            {data && data.cntTotal > 0 && (
                <CardFooter className="justify-between gap-2">
                    <Button size="sm" variant="outline-destructive" disabled={!canEdit || isFiltered} onClick={handleDenyAll}>Deny All</Button>
                    <div className="flex items-center gap-2 text-sm">
                        <Button size="sm" variant="muted" disabled={data.currPage <= 1} onClick={() => setQuery({ ...query, page: data.currPage - 1 })}>Previous</Button>
                        {data.currPage} / {Math.max(data.totalPages, 1)}
                        <Button size="sm" variant="muted" disabled={data.currPage >= data.totalPages} onClick={() => setQuery({ ...query, page: data.currPage + 1 })}>Next</Button>
                    </div>
                </CardFooter>
            )}
        </Card>
    );
}


function ApprovalsCard({ canEdit }: { canEdit: boolean }) {
    const openPromptDialog = useOpenPromptDialog();
    const listApi = useBackendApi<WhitelistApprovalsResp>({ method: 'GET', path: '/whitelist/approvals', throwGenericErrors: true });
    const { data, error, mutate } = useSWR('/whitelist/approvals', async () => (await listApi({ timeout: ApiTimeout.LONG })) as WhitelistApprovalsResp);
    const runAction = useAllowlistAction('approvals', mutate);

    const handleAdd = () => openPromptDialog({
        title: 'Allowlist Player',
        message: <>
            Type in the player identifier you want to allowlist. <br />
            This can be any of the following: <InlineCode>{acceptedIdTypes.join(', ')}</InlineCode>
        </>,
        placeholder: 'discord:272800190639898628',
        required: true,
        submitLabel: 'Add',
        onSubmit: (identifier) => {
            if (!acceptedIdTypes.includes(identifier.split(':', 1)[0])) {
                return txToast.error('The provided identifier does not seem to be valid.');
            }
            runAction('add', { identifier }, 'Approval added.');
        },
    });

    return (
        <Card>
            <CardHeader className="flex-row flex-wrap items-start justify-between gap-3">
                <div className="space-y-3">
                    <CardTitle className="text-lg">Approved Pending Join{data && `: ${data.length}`}</CardTitle>
                    <p className="text-sm text-muted">Players that are already approved, but haven't joined the server yet.</p>
                </div>
                <Button onClick={handleAdd} disabled={!canEdit}><PlusIcon /> Add Approval</Button>
            </CardHeader>
            <CardContent>
                {!data ? <PageMessage error={error?.message} /> : !data.length ? (
                    <p className="py-6 text-center text-muted">No players here yet.</p>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                                {['Player', 'Approved By', 'Approval Date', ''].map((title) => <TableHead key={title} className="h-9 px-3">{title}</TableHead>)}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.map((approval) => (
                                <TableRow key={approval.identifier}>
                                    <PersonCell name={approval.playerName} avatar={approval.playerAvatar} title={`${approval.playerName}\n${approval.identifier}`} />
                                    <TableCell className="px-3 py-2">{approval.approvedBy}</TableCell>
                                    <DateCell ts={approval.tsApproved} />
                                    <TableCell className="px-3 py-2 text-right">
                                        <Button
                                            size="xs" variant="ghost-destructive" title="Remove" aria-label="Remove" disabled={!canEdit}
                                            onClick={() => runAction('remove', { identifier: approval.identifier }, 'Approval removed.')}
                                        ><XIcon /></Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}


export default function AllowlistPage() {
    const { hasPerm } = useAdminPerms();
    const mode = useGlobalStatus()?.server.whitelist;
    const canEdit = hasPerm('players.whitelist');

    return (
        <div className="w-full px-2 md:px-0">
            <PageHeader title="Allowlist" icon={<ClipboardCheckIcon />} />
            {mode && mode !== 'approvedLicense' && (
                <Alert variant="warning" className="mb-4">
                    <AlertTitle>The server is not in the "Approved License" allowlist mode.</AlertTitle>
                    <AlertDescription>
                        Changes made in this page will not affect who can connect to the server while the allowlist is in another mode or disabled.
                        This can be changed in <Link href="/settings#allowlist" className="text-accent hover:underline">Settings &gt; Allowlist</Link>.
                    </AlertDescription>
                </Alert>
            )}
            <div className="grid items-start gap-4 2xl:grid-cols-2">
                <RequestsCard canEdit={canEdit} />
                <ApprovalsCard canEdit={canEdit} />
            </div>
        </div>
    );
}
