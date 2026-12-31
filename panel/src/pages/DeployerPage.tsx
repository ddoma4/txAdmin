import { useEffect, useRef, useState } from "react";
import { ProgressBar } from "@heroui/react";
import useSWR from "swr";
import { navigate as setLocation } from "wouter/use-browser-location";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import CodeEditor, { type CodeEditorRef } from "@/components/CodeEditor";
import { DownloadCloudIcon } from "@/components/icons";
import InlineCode from "@/components/InlineCode";
import { PageHeader } from "@/components/page-header";
import PageMessage from "@/components/PageMessage";
import Steps from "@/components/Steps";
import TxAnchor from "@/components/TxAnchor";
import { txToast } from "@/components/TxToaster";
import { ApiTimeout, useBackendApi } from "@/hooks/fetch";
import { type ActionResp, toastActionResp } from "@/lib/actionResp";
import type { DeployerDataResp } from "@shared/otherTypes";


type DeployerData = Extract<DeployerDataResp, { step: string }>;
type StatusResp = { progress: number; log: string; status: 'done' | 'failed' | 'running'; refresh?: boolean };
type StepProps = {
    data: DeployerData;
    isSaving: boolean;
    runAction: (action: string, body: object, onSuccess: () => void) => void;
    onNext: () => void;
    cancelButton: React.ReactNode;
}
const stepIds = ['review', 'input', 'run', 'configure'];
const stepTitles = ['Review Recipe', 'Input Parameters', 'Run Recipe', 'Configure server.cfg'];


function ReviewStep({ data, isSaving, runAction, onNext, cancelButton }: StepProps) {
    const editorRef = useRef<CodeEditorRef>(null);
    const recipe = data.recipe!;

    const handleNext = () => {
        const value = editorRef.current!.getValue().replace(/\t/g, '    ');
        if (value.includes('This is just a placeholder')) {
            return txToast.warning('If you are not trying to write a recipe, cancel to return to the setup page, where you can select a recommended template. Otherwise, just remove the placeholder warning comment.');
        }
        if (value.length < 256) {
            return txToast.warning('Your Recipe file is too small, there is a good chance you deleted something you shouldn\'t.');
        }
        runAction('confirmRecipe', { recipe: value }, onNext);
    }

    return (
        <div className="space-y-4">
            <p>Please review the Recipe below and apply any changes you want, then continue.</p>
            {!recipe.isTrustedSource && (
                <Alert variant="destructive"><AlertDescription>Only run Recipes from trusted sources!</AlertDescription></Alert>
            )}
            <p>
                <strong>{recipe.name}</strong>{recipe.author && ` by ${recipe.author}`}
                {recipe.description && <span className="block text-muted">{recipe.description}</span>}
            </p>
            <CodeEditor ref={editorRef} initialValue={recipe.raw} language="yaml" label="Recipe" className="h-96" />
            <div className="flex gap-2">{cancelButton}<Button onClick={handleNext} disabled={isSaving}>Next</Button></div>
        </div>
    );
}


type FieldProps = Omit<React.ComponentProps<typeof Input>, 'name'> & { name: string; label: string; children?: React.ReactNode };
const Field = ({ name, label, children, ...props }: FieldProps) => (
    <div className="grid gap-1.5">
        <Label htmlFor={`deployer-${name}`}>{label}{props.required && <span className="text-danger"> *</span>}</Label>
        <Input id={`deployer-${name}`} name={name} autoComplete="off" {...props} />
        {children && <p className="text-xs whitespace-pre-line text-muted">{children}</p>}
    </div>
);

function InputStep({ data, isSaving, runAction, onNext, cancelButton }: StepProps) {
    const { defaults, requireDBConfig, deploymentID, inputVars = [] } = data;
    const [showDatabase, setShowDatabase] = useState(false);
    const [deleteDatabase, setDeleteDatabase] = useState(true);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fields = Object.fromEntries(
            [...new FormData(e.currentTarget)].map(([name, value]) => [name, String(value).trim()])
        );
        runAction('setVariables', {
            ...fields,
            ...(requireDBConfig && {
                dbName: fields.dbName || defaults.mysqlDatabase,
                dbDelete: String(deleteDatabase),
            }),
        }, onNext);
    }

    return (
        <form className="space-y-4" onSubmit={handleSubmit}>
            {defaults.autofilled && (
                <Alert variant="warning">
                    <AlertDescription>
                        Some of the following configs were auto-filled by <strong>{window.txConsts.hostConfigSource}</strong>. You may edit those, but it's strongly discouraged.
                    </AlertDescription>
                </Alert>
            )}
            <Field
                name="svLicense" label="Server Registration Key" className="hide-secret" required autoFocus maxLength={86}
                placeholder="cfxk_xxxxxxxxxxxxxxxxxxxx_xxxxx" defaultValue={defaults.license}
            >
                Formerly known as License Key, it can be obtained in the <TxAnchor href="https://portal.cfx.re/servers/registration-keys">Cfx.re Portal</TxAnchor>.
                For more info, check the guide: <TxAnchor href="https://support.cfx.re/hc/en-us/articles/16539369935900-How-to-create-a-registration-key">How to create a registration key</TxAnchor>.
            </Field>
            {requireDBConfig && (<>
                <Button type="button" variant="muted" size="sm" aria-expanded={showDatabase} onClick={() => setShowDatabase(!showDatabase)}>
                    {showDatabase ? 'Hide' : 'Show'} Database options (advanced)
                </Button>
                {/* Only hidden, as the values are sent even when nobody looked at them */}
                <div className={showDatabase ? 'space-y-4 rounded-lg border p-4' : 'hidden'}>
                    <Field name="dbHost" label="Database Host" required defaultValue={defaults.mysqlHost}>The IP/Hostname for the database server.</Field>
                    <Field name="dbPort" label="Database Port" required type="number" defaultValue={defaults.mysqlPort}>The port for the database server (usually 3306).</Field>
                    <Field name="dbUsername" label="Database Username" required defaultValue={defaults.mysqlUser}>The database username (usually root).</Field>
                    <Field name="dbPassword" label="Database Password" className="hide-secret" placeholder="leave it blank" defaultValue={defaults.mysqlPassword}>
                        The database password (usually blank).
                    </Field>
                    <Field
                        name="dbName" label="Database Name" placeholder={defaults.mysqlDatabase} defaultValue={defaults.mysqlDatabase}
                        //a database that already existed should not be deleted by default
                        onChange={(e) => setDeleteDatabase(['', defaults.mysqlDatabase].includes(e.target.value.trim()))}
                    >
                        The name of the database to be used or created. If left empty, {deploymentID} will be used instead.
                    </Field>
                    <div className="space-y-1.5">
                        <Switch checked={deleteDatabase} onCheckedChange={setDeleteDatabase}>Delete Database</Switch>
                        <p className="text-xs text-muted">
                            If it already exists, automatically deletes the database with the name provided above. <strong className="text-warning">Warning: all its data will be lost.</strong>
                        </p>
                    </div>
                </div>
            </>)}
            {inputVars.length > 0 && <h3 className="font-medium">Custom Variables</h3>}
            {inputVars.map(({ name, value, description }) => (
                <Field key={name} name={name} label={name} placeholder={value} defaultValue={value}>{description}</Field>
            ))}
            <div className="flex gap-2">{cancelButton}<Button type="submit" disabled={isSaving}>Run Recipe</Button></div>
        </form>
    );
}


function RunStep({ data, onNext, cancelButton }: StepProps) {
    const logRef = useRef<HTMLPreElement>(null);
    const statusApi = useBackendApi<StatusResp>({ method: 'GET', path: '/deployer/status', abortOnUnmount: true });
    const { data: status, error } = useSWR('/deployer/status', () => statusApi({ timeout: ApiTimeout.LONG }), {
        refreshInterval: (status) => status && status.status !== 'running' ? 0 : 1000,
    });
    useEffect(() => {
        if (status?.refresh) onNext();
        logRef.current?.scrollTo(0, logRef.current.scrollHeight);
    }, [status]);

    const state = status?.status ?? 'running';
    return (
        <div className="space-y-4">
            <p>Your recipe is being executed, the server will be deployed to: <InlineCode>{data.deployPath}</InlineCode></p>
            <pre ref={logRef} className="scrollbar h-72 overflow-auto rounded-lg border bg-surface-secondary p-3 text-xs whitespace-pre-wrap">{status?.log ?? 'Loading...'}</pre>
            <ProgressBar
                value={state === 'running' ? status?.progress ?? 0 : 100}
                color={state === 'failed' ? 'danger' : state === 'done' ? 'success' : 'accent'}
            >
                <Label>{{ running: 'Running', done: 'Done', failed: 'Failed' }[state]}</Label>
                <ProgressBar.Output />
                <ProgressBar.Track><ProgressBar.Fill /></ProgressBar.Track>
            </ProgressBar>
            {error && <p className="text-danger">{error.message}</p>}
            {state === 'failed' && cancelButton}
            {state === 'done' && <Button onClick={onNext}>Next</Button>}
        </div>
    );
}


function ConfigureStep({ data, isSaving, runAction, cancelButton }: StepProps) {
    const editorRef = useRef<CodeEditorRef>(null);
    const handleSave = () => {
        const serverCFG = editorRef.current!.getValue();
        if (serverCFG.length < 256) return txToast.warning('Your server.cfg file is too small, there is a good chance it is not valid.');
        if (serverCFG.includes('sv_licenseKey "changeme"')) return txToast.error('Please change the sv_licenseKey.');
        runAction('commit', { serverCFG }, () => setLocation('/server/console'));
    }
    return (
        <div className="space-y-4">
            <p>Configure your <InlineCode>server.cfg</InlineCode> file to your liking, then save it to start the server.</p>
            <CodeEditor ref={editorRef} initialValue={data.serverCFG ?? ''} language="cfg" label="server.cfg" className="h-[32rem]" />
            <div className="flex gap-2">{cancelButton}<Button variant="success" onClick={handleSave} disabled={isSaving}>Save & Run Server</Button></div>
        </div>
    );
}


const stepComponents = { review: ReviewStep, input: InputStep, run: RunStep, configure: ConfigureStep };

export default function DeployerPage() {
    const [isSaving, setIsSaving] = useState(false);
    const dataApi = useBackendApi<DeployerDataResp>({ method: 'GET', path: '/deployer/data' });
    const actionApi = useBackendApi<ActionResp>({ method: 'POST', path: '/deployer/recipe/:action' });
    const { data, error, mutate } = useSWR('/deployer/data', () => dataApi({}), {
        //the page only changes step when told to, as it would erase what is being typed
        revalidateOnFocus: false,
        revalidateOnReconnect: false,
        dedupingInterval: 0,
    });

    useEffect(() => {
        if (data && 'redirect' in data) setLocation(data.redirect);
    }, [data]);

    const runAction: StepProps['runAction'] = (action, body, onSuccess) => {
        setIsSaving(true);
        actionApi({
            pathParams: { action },
            data: body,
            timeout: ApiTimeout.REALLY_REALLY_LONG,
            toastLoadingMessage: 'Saving...',
            success: (resp, toastId) => {
                if (resp.refresh) return setLocation('/');
                if (toastActionResp(resp, toastId, 'Done.')) onSuccess();
            },
            finally: () => setIsSaving(false),
        });
    }
    const cancelButton = (
        <Button type="button" variant="outline-destructive" disabled={isSaving} onClick={() => runAction('cancel', {}, () => setLocation('/server/setup'))}>
            Cancel and Return to Setup
        </Button>
    );

    const StepComponent = data && 'step' in data ? stepComponents[data.step] : undefined;
    return (
        <div className="w-full max-w-(--breakpoint-lg) mx-auto px-2 md:px-0">
            <PageHeader title="Server Deployer" icon={<DownloadCloudIcon />} />
            {data && 'step' in data && StepComponent ? (
                <Card className="p-6 text-sm">
                    <Steps titles={stepTitles} current={stepIds.indexOf(data.step)}>
                        <StepComponent key={data.step} data={data} isSaving={isSaving} runAction={runAction} onNext={() => mutate()} cancelButton={cancelButton} />
                    </Steps>
                </Card>
            ) : <PageMessage error={data && 'error' in data ? data.error : error?.message} />}
        </div>
    );
}
