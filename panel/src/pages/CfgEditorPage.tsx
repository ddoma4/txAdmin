import { useRef, useState } from "react";
import { useEventListener } from "usehooks-ts";
import useSWR from "swr";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import CodeEditor, { type CodeEditorRef } from "@/components/CodeEditor";
import { FileEditIcon, SaveIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import PageMessage from "@/components/PageMessage";
import TxAnchor from "@/components/TxAnchor";
import { txToast } from "@/components/TxToaster";
import { ApiTimeout, useBackendApi } from "@/hooks/fetch";
import { type ActionResp, toastActionResp } from "@/lib/actionResp";


type CfgFileResp = { rawFile: string; cfgFileName: string; cfxId?: string };

//Since 2026-10-21 these are set in the Cfx Portal, and do nothing in the file
const movedToPortal = ['sv_hostname', 'sv_projectName', 'sv_projectDesc', 'tags', 'locale', 'banner_detail', 'banner_connecting', 'load_server_icon'];
const getMovedLines = (cfg: string) => cfg.split(/\r\n?|\n/)
    .map((line, index) => ({ lineNumber: index + 1, text: line.trimStart() }))
    .filter(({ text }) => !text.startsWith('#') && !text.startsWith('//') && movedToPortal.some((name) => text.includes(name)));

export default function CfgEditorPage() {
    const editorRef = useRef<CodeEditorRef>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [movedLines, setMovedLines] = useState<ReturnType<typeof getMovedLines>>([]);
    const loadApi = useBackendApi<CfgFileResp>({ method: 'GET', path: '/cfgEditor/file', throwGenericErrors: true });
    const saveApi = useBackendApi<ActionResp>({ method: 'POST', path: '/cfgEditor/save' });
    //Never reloads by itself, as that would erase what is being typed
    const { data, error } = useSWR('/cfgEditor/file', () => loadApi({}), {
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        revalidateIfStale: true,
        dedupingInterval: 0,
        onSuccess: (data) => { if (data) setMovedLines(getMovedLines(data.rawFile)) },
    });

    const handleSave = () => {
        if (isSaving || !editorRef.current) return;
        const cfgData = editorRef.current.getValue();
        if (cfgData.length < 1024) {
            txToast.warning('Your CFG file is too small, there is a good chance you deleted something you shouldn\'t. We are saving a backup file just in case you need it.');
        }
        setIsSaving(true);
        saveApi({
            data: { cfgData },
            timeout: ApiTimeout.LONG,
            toastLoadingMessage: 'Saving...',
            success: (data, toastId) => {
                if (toastActionResp(data, toastId)) setMovedLines(getMovedLines(cfgData));
            },
            finally: () => setIsSaving(false),
        });
    }
    useEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
            e.preventDefault();
            handleSave();
        }
    });

    return (
        <div className="flex h-contentvh w-full flex-col px-2 md:px-0">
            <PageHeader title="CFG Editor" icon={<FileEditIcon />}>
                <Button onClick={handleSave} disabled={!data || isSaving} title="Save File (CTRL+S)"><SaveIcon /> Save File</Button>
            </PageHeader>
            {movedLines.length > 0 && (
                <Alert variant="warning" className="mb-4">
                    <AlertTitle>Server Listing Details (Metadata) Moved to Cfx Portal</AlertTitle>
                    <AlertDescription>
                        <p>
                            Server listing details must be configured in the <TxAnchor href={data?.cfxId
                                ? `https://portal.cfx.re/servers/registration-keys/details?id=${encodeURIComponent(data.cfxId)}`
                                : 'https://portal.cfx.re/servers/registration-keys'}>Cfx Portal</TxAnchor> instead of this file.
                            Please read the <TxAnchor href="https://forum.cfx.re/t/5431315">Announcement</TxAnchor> for more details, and remove the following lines:
                        </p>
                        <ul className="mt-2 max-h-32 overflow-y-auto rounded-md border font-mono text-xs">
                            {movedLines.map(({ lineNumber, text }) => (
                                <li key={lineNumber}>
                                    <button className="flex w-full gap-3 px-2 py-0.5 text-left hover:bg-surface-tertiary" onClick={() => editorRef.current?.selectLine(lineNumber)}>
                                        <span className="w-8 shrink-0 text-right text-muted">{lineNumber}</span>
                                        <span className="truncate">{text}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            )}
            {!data
                ? <PageMessage error={error?.message} />
                : <CodeEditor ref={editorRef} initialValue={data.rawFile} language="cfg" label={data.cfgFileName} className="flex-1" />}
        </div>
    );
}
