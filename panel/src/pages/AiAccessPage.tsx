import { Check } from "@/components/icons";
import { useState } from "react";
import { Checkbox } from "@heroui/react";
import useSWR from "swr";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { PencilIcon, PlusIcon, RobotIcon, SaveIcon, Trash2Icon } from "@/components/icons";
import InlineCode from "@/components/InlineCode";
import { PageHeader } from "@/components/page-header";
import PageMessage from "@/components/PageMessage";
import { useOpenConfirmDialog } from "@/hooks/dialogs";
import { useBackendApi } from "@/hooks/fetch";
import { tsToLocaleDateTimeString } from "@/lib/dateTime";
import { MCP_ACTIONS, type McpAction, type McpActionReq, type McpActionResp, type McpSettingsResp, type McpTokenInfo } from "@shared/mcpTypes";


const actionList = Object.entries(MCP_ACTIONS) as [McpAction, string][];

type TokenDialogProps = {
    token?: McpTokenInfo;
    isSaving: boolean;
    onSave: (data: Pick<McpTokenInfo, 'name' | 'actions' | 'commands'>) => void;
    onClose: () => void;
}
function TokenDialog({ token, isSaving, onSave, onClose }: TokenDialogProps) {
    const [name, setName] = useState(token?.name ?? '');
    const [actions, setActions] = useState<McpAction[]>(token?.actions ?? []);
    const [commands, setCommands] = useState(token?.commands.join(' ') ?? '');

    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="max-w-xl">
                <form
                    className="grid gap-5"
                    onSubmit={(e) => {
                        e.preventDefault();
                        onSave({ name, actions, commands: commands.split(/[\s,]+/).filter(Boolean) });
                    }}
                >
                    <DialogHeader>
                        <DialogTitle>{token ? `Edit ${token.name}` : 'New AI Token'}</DialogTitle>
                        <DialogDescription>
                            Every token can read the server status, the live console, and the names of resources and online players. Anything else has to be allowed here.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-1.5">
                        <Label htmlFor="token-name">Name</Label>
                        <Input id="token-name" required autoFocus maxLength={24} placeholder="Claude" value={name} onChange={(e) => setName(e.target.value)} />
                        <p className="text-xs text-muted">Shown in the action log and in the live console.</p>
                    </div>
                    <fieldset className="space-y-3">
                        <legend className="mb-1 text-sm font-medium">Allowed actions</legend>
                        {actionList.map(([id, label]) => (
                            <Checkbox
                                key={id}
                                isSelected={actions.includes(id)}
                                onChange={(isOn) => setActions(isOn ? [...actions, id] : actions.filter((x) => x !== id))}
                            >
                                <Checkbox.Content>
                                    <Checkbox.Control><Checkbox.Indicator>{({ isSelected }) => isSelected ? <Check /> : null}</Checkbox.Indicator></Checkbox.Control>
                                    <span className="text-sm">{label}</span>
                                </Checkbox.Content>
                            </Checkbox>
                        ))}
                    </fieldset>
                    {actions.includes('commands') && (
                        <div className="grid gap-1.5">
                            <Label htmlFor="token-commands">Console commands</Label>
                            <Textarea id="token-commands" required className="font-mono" placeholder="say status weather" value={commands} onChange={(e) => setCommands(e.target.value)} />
                            <p className="text-xs text-muted">
                                Only the names, separated by spaces. Commands that change permissions or settings are always refused, but the ones of your own scripts are not known here:
                                <strong className="text-warning"> do not add commands that give admin rights, money or items unless you want an AI to do that.</strong>
                            </p>
                        </div>
                    )}
                    <DialogFooter>
                        <Button type="button" variant="muted" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={isSaving}>{token ? 'Save' : 'Create'}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}


function SecretDialog({ secret, url, onClose }: { secret: string; url: string; onClose: () => void }) {
    const selectAll = (e: React.FocusEvent<HTMLInputElement>) => e.target.select();
    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>Copy your token now</DialogTitle>
                    <DialogDescription>It is only shown once. Anyone who has it can do what you allowed, so treat it like a password.</DialogDescription>
                </DialogHeader>
                <div className="grid gap-1.5">
                    <Label htmlFor="secret-url">Address</Label>
                    <Input id="secret-url" readOnly className="font-mono text-xs" value={url} onFocus={selectAll} />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="secret-token">Token</Label>
                    <Input id="secret-token" readOnly className="font-mono text-xs" value={secret} onFocus={selectAll} />
                </div>
                <div className="grid gap-1.5">
                    <Label htmlFor="secret-claude">Claude Code</Label>
                    <Input
                        id="secret-claude" readOnly className="font-mono text-xs" onFocus={selectAll}
                        value={`claude mcp add --transport http txadmin ${url} --header "Authorization: Bearer ${secret}"`}
                    />
                    <p className="text-xs text-muted">The steps for ChatGPT, Gemini, DeepSeek, GLM and Nemotron are in the README.</p>
                </div>
                <DialogFooter><Button onClick={onClose}>I copied it</Button></DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


export default function AiAccessPage() {
    const [port, setPort] = useState<string>();
    const [editing, setEditing] = useState<{ token?: McpTokenInfo }>();
    const [secret, setSecret] = useState<string>();
    const [isSaving, setIsSaving] = useState(false);
    const openConfirmDialog = useOpenConfirmDialog();
    const loadApi = useBackendApi<McpSettingsResp>({ method: 'GET', path: '/mcp/access', throwGenericErrors: true });
    const saveApi = useBackendApi<McpActionResp, McpActionReq>({ method: 'POST', path: '/mcp/access' });
    const { data, error, mutate } = useSWR('/mcp/access', async () => (await loadApi({})) as McpSettingsResp);

    const save = (data: McpActionReq, successMsg: string) => {
        setIsSaving(true);
        saveApi({
            data,
            toastLoadingMessage: 'Saving...',
            genericHandler: { successMsg },
            success: (resp) => {
                if ('error' in resp) return;
                setEditing(undefined);
                setPort(undefined);
                setSecret(resp.secret);
                //the port only opens after the answer was sent
                setTimeout(() => mutate(), 300);
            },
            finally: () => setIsSaving(false),
        });
    }

    if (!data) return <PageMessage error={error?.message} />;
    const url = `http://127.0.0.1:${data.port}/mcp`;
    const portValue = port ?? String(data.port);
    return (
        <div className="w-full max-w-(--breakpoint-lg) mx-auto px-2 md:px-0">
            <PageHeader title="AI Access" icon={<RobotIcon />}>
                <Button onClick={() => setEditing({})}><PlusIcon /> New Token</Button>
            </PageHeader>
            <div className="space-y-4">
                <Card className="gap-4 p-6 text-sm">
                    <p className="text-muted">
                        Lets AI apps on this computer read the live console, and do the actions that you allow for each token. An AI can never change admins, permissions, or anything on this page.
                    </p>
                    <Switch checked={data.enabled} disabled={isSaving} onCheckedChange={(enabled) => save({ type: 'configure', enabled, port: data.port }, enabled ? 'AI access enabled.' : 'AI access disabled.')}>
                        <span className="font-medium">{data.enabled ? 'Enabled' : 'Disabled'}</span>
                    </Switch>
                    {data.enabled && (data.listenError
                        ? <Alert variant="destructive"><AlertDescription>Not running: {data.listenError}</AlertDescription></Alert>
                        : <p>Address: <InlineCode>{url}</InlineCode> <span className="text-muted">(only reachable from this computer)</span></p>
                    )}
                    <form
                        className="flex flex-wrap items-center gap-2"
                        onSubmit={(e) => { e.preventDefault(); save({ type: 'configure', enabled: data.enabled, port: Number(portValue) }, 'Port saved.') }}
                    >
                        <Label htmlFor="mcp-port">Port</Label>
                        <Input id="mcp-port" type="number" min={1024} max={65535} required className="w-28" value={portValue} onChange={(e) => setPort(e.target.value)} />
                        {portValue !== String(data.port) && <Button type="submit" size="sm" disabled={isSaving}><SaveIcon /> Save</Button>}
                    </form>
                </Card>

                {!data.tokens.length && <p className="py-6 text-center text-muted">No tokens yet. Make one for each AI app that you want to connect.</p>}
                {data.tokens.map((token) => (
                    <Card key={token.id} className="flex-row flex-wrap items-center justify-between gap-4 p-4 text-sm">
                        <div className="min-w-0 flex-1 basis-64 space-y-1">
                            <h2 className="text-base font-medium">{token.name}</h2>
                            <p>Can read{token.actions.length
                                ? <> and <span className="text-warning">{token.actions.map((x) => MCP_ACTIONS[x].replace(' listed below', '').toLowerCase()).join('; ')}</span></>
                                : ' only'}.</p>
                            {token.actions.includes('commands') && <p className="font-mono text-xs break-words text-muted">{token.commands.join(' ')}</p>}
                            <p className="text-xs text-muted">
                                Created {tsToLocaleDateTimeString(token.createdAt / 1000, 'medium', 'short')} · {token.lastUsedAt
                                    ? `last used ${tsToLocaleDateTimeString(token.lastUsedAt / 1000, 'medium', 'short')}`
                                    : 'not used yet'}
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <Button size="sm" variant="muted" onClick={() => setEditing({ token })}><PencilIcon /> Edit</Button>
                            <Button
                                size="sm" variant="outline-destructive"
                                onClick={() => openConfirmDialog({
                                    title: 'Revoke Token',
                                    message: <>The AI app that uses <strong>{token.name}</strong> will lose its access at once.</>,
                                    actionLabel: 'Revoke',
                                    onConfirm: () => save({ type: 'revoke', id: token.id }, 'Token revoked.'),
                                })}
                            ><Trash2Icon /> Revoke</Button>
                        </div>
                    </Card>
                ))}
            </div>
            {editing && (
                <TokenDialog
                    {...editing}
                    isSaving={isSaving}
                    onClose={() => setEditing(undefined)}
                    onSave={(values) => editing.token
                        ? save({ type: 'update', id: editing.token.id, ...values }, 'Token saved.')
                        : save({ type: 'create', ...values }, 'Token created.')}
                />
            )}
            {secret && <SecretDialog secret={secret} url={url} onClose={() => setSecret(undefined)} />}
        </div>
    );
}
