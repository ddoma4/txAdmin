import { Check } from "@/components/icons";
import { useEffect, useState } from "react";
import { Checkbox } from "@heroui/react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PencilIcon, PlusIcon, Trash2Icon, UsersIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import PageMessage from "@/components/PageMessage";
import { txToast } from "@/components/TxToaster";
import TxAnchor from "@/components/TxAnchor";
import { useOpenAccountModal, useOpenConfirmDialog } from "@/hooks/dialogs";
import { ApiTimeout, useBackendApi } from "@/hooks/fetch";
import { type ActionResp, toastActionResp } from "@/lib/actionResp";
import type { AdminListResp } from "@shared/otherTypes";


type AdminType = AdminListResp['admins'][number];
type PermissionType = AdminListResp['permissions'][number];
type AdminFormData = { name: string; citizenfxID: string; discordID: string; permissions: string[] };
type SaveResp = ActionResp & { password?: string };

const emptyForm: AdminFormData = { name: '', citizenfxID: '', discordID: '', permissions: [] };

/** Other pages can link here to add someone: ?autofill&name=tabarra&citizenfx=fivem:271816&discord=discord:272800190639898628 */
const getAutofill = (): AdminFormData | undefined => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has('autofill')) return;
    window.history.replaceState(null, '', window.location.pathname);
    return {
        ...emptyForm,
        name: params.get('name') ?? '',
        citizenfxID: params.get('citizenfx') ?? '',
        discordID: params.get('discord')?.split(':')[1] ?? '',
    };
}


type PermissionListProps = {
    title: string;
    list: PermissionType[];
    selected: string[];
    onChange: (selected: string[]) => void;
}
function PermissionList({ title, list, selected, onChange }: PermissionListProps) {
    return (
        <fieldset className="space-y-2">
            <legend className="mb-1 text-sm text-muted">{title}</legend>
            {list.map(({ id, label, isDangerous }) => (
                <Checkbox
                    key={id}
                    isSelected={selected.includes(id)}
                    onChange={(isSelected) => onChange(isSelected ? [...selected, id] : selected.filter((x) => x !== id))}
                >
                    <Checkbox.Content>
                        <Checkbox.Control><Checkbox.Indicator>{({ isSelected }) => isSelected ? <Check /> : null}</Checkbox.Indicator></Checkbox.Control>
                        <span className={isDangerous ? 'text-sm text-danger-soft-foreground' : 'text-sm'}>{label}</span>
                    </Checkbox.Content>
                </Checkbox>
            ))}
        </fieldset>
    );
}


type AdminDialogProps = {
    form: AdminFormData;
    isNew: boolean;
    permissions: PermissionType[];
    onClose: () => void;
    onSaved: (password?: string) => void;
}
function AdminDialog({ form: initialForm, isNew, permissions, onClose, onSaved }: AdminDialogProps) {
    const [form, setForm] = useState(initialForm);
    const [isSaving, setIsSaving] = useState(false);
    const saveApi = useBackendApi<SaveResp>({ method: 'POST', path: `/adminManager/${isNew ? 'add' : 'edit'}` });
    const change = (changes: Partial<AdminFormData>) => setForm((curr) => ({ ...curr, ...changes }));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (form.name.trim().length < 3) return txToast.warning('The username is not long enough.');
        setIsSaving(true);
        saveApi({
            data: form,
            timeout: ApiTimeout.LONG,
            toastLoadingMessage: 'Saving...',
            success: (data, toastId) => {
                if (data.type === 'showPassword') {
                    txToast.success('Admin saved.', { id: toastId });
                    onSaved(data.password);
                } else if (toastActionResp(data, toastId)) {
                    onSaved();
                }
            },
            finally: () => setIsSaving(false),
        });
    }

    const isPlayerPerm = ({ id }: PermissionType) => id.startsWith('players.') || id.startsWith('menu.');
    const permissionProps = { selected: form.permissions, onChange: (permissions: string[]) => change({ permissions }) };
    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <form onSubmit={handleSubmit} className="grid gap-5">
                    <DialogHeader>
                        <DialogTitle>{isNew ? 'New Admin' : `Edit ${form.name}`}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-1.5">
                        <Label htmlFor="admin-name">Username</Label>
                        <Input
                            id="admin-name" required autoFocus={isNew} readOnly={!isNew} autoComplete="off"
                            value={form.name} onChange={(e) => change({ name: e.target.value })}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="grid content-start gap-1.5">
                            <Label htmlFor="admin-cfx">Cfx.re ID (optional)</Label>
                            <Input
                                id="admin-cfx" maxLength={20} autoComplete="off"
                                value={form.citizenfxID} onChange={(e) => change({ citizenfxID: e.target.value })}
                            />
                            <p className="text-xs text-muted">
                                The <TxAnchor href="https://forum.cfx.re/">forum.cfx.re</TxAnchor> username. Required to log in with the Cfx.re button.
                            </p>
                        </div>
                        <div className="grid content-start gap-1.5">
                            <Label htmlFor="admin-discord">Discord ID (optional)</Label>
                            <Input
                                id="admin-discord" inputMode="numeric" autoComplete="off"
                                value={form.discordID} onChange={(e) => change({ discordID: e.target.value })}
                            />
                            <p className="text-xs text-muted">
                                Follow <TxAnchor href="https://support.discordapp.com/hc/en-us/articles/206346498-Where-can-I-find-my-User-Server-Message-ID">this guide</TxAnchor> to get it.
                            </p>
                        </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <PermissionList title="txAdmin and server" list={permissions.filter((p) => !isPlayerPerm(p))} {...permissionProps} />
                        <PermissionList title="Players and in-game menu" list={permissions.filter(isPlayerPerm)} {...permissionProps} />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="muted" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={isSaving}>Save</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}


function PasswordDialog({ password, onClose }: { password: string; onClose: () => void }) {
    return (
        <Dialog open onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Admin saved!</DialogTitle>
                    <DialogDescription>
                        Please copy the following temporary password. The admin will be asked to change it on the first login.
                    </DialogDescription>
                </DialogHeader>
                <Input readOnly aria-label="Temporary password" className="text-center font-mono" value={password} onFocus={(e) => e.target.select()} />
                <DialogFooter><Button onClick={onClose}>Close</Button></DialogFooter>
            </DialogContent>
        </Dialog>
    );
}


export default function AdminsPage() {
    const [editing, setEditing] = useState<{ form: AdminFormData; isNew: boolean }>();
    const [password, setPassword] = useState<string>();
    const openAccountModal = useOpenAccountModal();
    const openConfirmDialog = useOpenConfirmDialog();
    const listApi = useBackendApi<AdminListResp>({ method: 'GET', path: '/adminManager/list', throwGenericErrors: true });
    const deleteApi = useBackendApi<ActionResp>({ method: 'POST', path: '/adminManager/delete' });
    const { data, error, mutate } = useSWR('/adminManager/list', async () => (await listApi({})) as AdminListResp, { revalidateOnFocus: false });

    useEffect(() => {
        const autofill = getAutofill();
        if (autofill) setEditing({ form: autofill, isNew: true });
    }, []);

    const handleDelete = (name: string) => openConfirmDialog({
        title: 'Delete Admin',
        message: <>Are you sure you want to delete <strong>{name}</strong>?</>,
        actionLabel: 'Delete',
        onConfirm: () => deleteApi({
            data: { name },
            toastLoadingMessage: 'Deleting...',
            success: (data, toastId) => { if (toastActionResp(data, toastId, 'Admin deleted.')) mutate() },
        }),
    });
    const handleEdit = (admin: AdminType) => setEditing({
        isNew: false,
        form: { name: admin.name, citizenfxID: admin.citizenfxId, discordID: admin.discordId, permissions: admin.permissions },
    });

    return (
        <div className="w-full max-w-(--breakpoint-xl) mx-auto px-2 md:px-0">
            <PageHeader title="Admins" icon={<UsersIcon />}>
                <Button onClick={() => setEditing({ form: emptyForm, isNew: true })} disabled={!data}><PlusIcon /> Add Admin</Button>
            </PageHeader>
            {!data ? <PageMessage error={error?.message} /> : (
                <Card className="overflow-hidden">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Username</TableHead>
                                <TableHead>Identifiers</TableHead>
                                <TableHead>Permissions</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.admins.map((admin) => (
                                <TableRow key={admin.name}>
                                    <TableCell className="font-medium">{admin.name}</TableCell>
                                    <TableCell className="text-xs text-muted">
                                        {admin.identifiers.length ? admin.identifiers.map((id) => <div key={id}>{id}</div>) : '--'}
                                    </TableCell>
                                    <TableCell>{admin.perms}</TableCell>
                                    <TableCell>
                                        <div className="flex justify-end gap-2">
                                            {admin.isSelf ? (
                                                <Button size="sm" variant="muted" onClick={() => openAccountModal()}><PencilIcon /> Your Account</Button>
                                            ) : (<>
                                                <Button size="sm" variant="muted" disabled={admin.disableEdit} onClick={() => handleEdit(admin)}>
                                                    <PencilIcon /> Edit
                                                </Button>
                                                <Button size="sm" variant="outline-destructive" disabled={admin.disableDelete} onClick={() => handleDelete(admin.name)}>
                                                    <Trash2Icon /> Delete
                                                </Button>
                                            </>)}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            )}
            {editing && data && (
                <AdminDialog
                    {...editing}
                    permissions={data.permissions}
                    onClose={() => setEditing(undefined)}
                    onSaved={(password) => { setEditing(undefined); setPassword(password); mutate() }}
                />
            )}
            {password && <PasswordDialog password={password} onClose={() => setPassword(undefined)} />}
        </div>
    );
}
