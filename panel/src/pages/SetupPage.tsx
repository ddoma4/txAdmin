import { useEffect, useState } from "react";
import useSWR from "swr";
import { navigate as setLocation } from "wouter/use-browser-location";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SettingsIcon } from "@/components/icons";
import GenericSpinner from "@/components/GenericSpinner";
import InlineCode from "@/components/InlineCode";
import MarkdownProse from "@/components/MarkdownProse";
import { PageHeader } from "@/components/page-header";
import PageMessage from "@/components/PageMessage";
import Steps from "@/components/Steps";
import TxAnchor from "@/components/TxAnchor";
import { ApiTimeout, useBackendApi } from "@/hooks/fetch";
import { type ActionResp, htmlToText } from "@/lib/actionResp";
import type { SetupDataResp } from "@shared/otherTypes";


const recipesIndexURL = 'https://raw.githubusercontent.com/citizenfx/txAdmin-recipes/refs/heads/main/indexv4.json';

type DeploymentType = 'popular' | 'local' | 'remote' | 'custom';
type RecipeType = { engine: number; name: string; description: string; url: string; tags?: string[] };
type SetupActionResp = ActionResp & { name?: string; suggestion?: string; detectedConfig?: string };
type SetupData = Extract<SetupDataResp, { dataPath: string }>;

const deploymentTypes: { type: DeploymentType; title: string; desc: React.ReactNode; isRecommended?: boolean }[] = [{
    type: 'popular',
    title: 'Popular Recipes',
    isRecommended: true,
    desc: 'Select a template from a curated list of community favorites. This includes QBCore, ESX and a Default template for you to customize.',
}, {
    type: 'local',
    title: 'Existing Server Data',
    desc: <>
        Select an existing server data folder in the host. Only select this option if you already have a <InlineCode>server.cfg</InlineCode> and a <InlineCode>resources</InlineCode> folder.
        If you are not running fxserver in your computer, you need to first upload those files to the server's host.
    </>,
}, {
    type: 'remote',
    title: 'Remote URL Template',
    desc: 'Based on a Recipe URL in the YAML format. You will have the option to edit the Recipe before running it.',
}, {
    type: 'custom',
    title: 'Custom Template',
    desc: 'Recommended if you have a custom recipe-based server or if you are writing your own recipe. You will be asked for the recipe right after this page.',
}];

const buildDeployment = (templateName: string, dataPath: string) => {
    const cleanName = templateName.replace(/[^a-zA-Z0-9.\-_]/g, '');
    const timestamp = Math.round(Date.now() / 1000).toString(16).padStart(6, '0').slice(-6).toUpperCase();
    const id = `${cleanName.length < 3 ? 'DumbName' : cleanName}_${timestamp}`;
    return { id, path: `${dataPath}/${id}.base` };
}


const choiceClasses = 'w-full rounded-lg border bg-surface-secondary p-3 text-left transition-colors hover:border-accent focus-visible:border-accent disabled:cursor-not-allowed disabled:opacity-50';

function RecipeList({ setup, onSelect }: { setup: SetupData; onSelect: (recipe: RecipeType) => void }) {
    const { data, error } = useSWR<RecipeType[]>(recipesIndexURL, (url: string) => fetch(url).then((resp) => resp.json()), { revalidateOnFocus: false });
    if (error) return <p className="text-danger">Failed to load the recipe list. Please go back and try again.</p>;
    if (!Array.isArray(data)) return <GenericSpinner />;

    const { forceGameName, deployerEngineVersion } = setup;
    const recipes = data.filter(({ tags }) => !forceGameName || !Array.isArray(tags) || tags.includes(forceGameName));
    return (
        <div className="space-y-2">
            {recipes.map((recipe) => {
                const isCompatible = recipe.engine === deployerEngineVersion;
                return (
                    <button key={recipe.url} type="button" className={choiceClasses} disabled={!isCompatible} onClick={() => onSelect(recipe)}>
                        <span className="flex flex-wrap items-center justify-between gap-2 font-medium">
                            {recipe.name}
                            <span className="flex gap-1">
                                {(isCompatible ? recipe.tags ?? [] : ['incompatible']).map((tag) => <Badge key={tag} variant="secondary">{tag.toUpperCase()}</Badge>)}
                            </span>
                        </span>
                        <span className="text-sm text-muted">{recipe.description}</span>
                    </button>
                );
            })}
            {recipes.some(({ engine }) => engine !== deployerEngineVersion) && (
                <p className="text-sm text-danger">Some recipes are not compatible with your txAdmin version. Please update txAdmin to be able to use them.</p>
            )}
        </div>
    );
}


function SetupWizard({ setup }: { setup: SetupData }) {
    const [step, setStep] = useState(setup.skipServerName ? 1 : 0);
    const [name, setName] = useState(setup.serverName);
    const [type, setType] = useState<DeploymentType>('popular');
    const [recipeURL, setRecipeURL] = useState('');
    const [target, setTarget] = useState({ id: '', path: '' });
    const [canEditTarget, setCanEditTarget] = useState(false);
    const [dataFolder, setDataFolder] = useState('');
    const [cfgFile, setCfgFile] = useState('');
    const [isCfgDetected, setIsCfgDetected] = useState(false);
    const [error, setError] = useState<string>();
    const [suggestion, setSuggestion] = useState<string>();
    const [isLoading, setIsLoading] = useState(false);
    const setupApi = useBackendApi<SetupActionResp>({ method: 'POST', path: '/setup/:action' });

    const goTo = (newStep: number) => {
        setError(undefined);
        setSuggestion(undefined);
        setStep(newStep);
    }
    const runAction = (action: string, data: object, onSuccess: (data: SetupActionResp) => void) => {
        setError(undefined);
        setSuggestion(undefined);
        setIsLoading(true);
        setupApi({
            pathParams: { action },
            data,
            timeout: ApiTimeout.REALLY_REALLY_LONG,
            success: (resp) => {
                if (resp.refresh) return setLocation('/');
                if (resp.success) return onSuccess(resp);
                setSuggestion(resp.suggestion);
                setError(resp.suggestion ? undefined : htmlToText(resp.message ?? 'Unknown error.'));
            },
            error: (message) => setError(`Unable to complete the request: ${message}`),
            finally: () => setIsLoading(false),
        });
    }

    const selectType = (newType: DeploymentType) => {
        setType(newType);
        setRecipeURL('');
        setCanEditTarget(false);
        if (newType === 'custom') setTarget(buildDeployment(name.trim(), setup.dataPath));
        goTo(2);
    }
    const isLocal = type === 'local';

    //What the "Next" button of each step does
    const submitStep = () => {
        if (step === 0) {
            const { length } = name.trim();
            if (length < 1 || length > 18) return setError('The name must have between 1 and 18 characters.');
            goTo(1);
        } else if (step === 2 && type === 'remote') {
            runAction('validateRecipeURL', { recipeURL: recipeURL.trim() }, (resp) => {
                setTarget(buildDeployment(resp.name!, setup.dataPath));
                goTo(3);
            });
        } else if (step === 2 && isLocal) {
            runAction('validateLocalDataFolder', { dataFolder: dataFolder.trim() }, ({ detectedConfig }) => {
                setCfgFile(detectedConfig ?? '');
                setIsCfgDetected(!!detectedConfig);
                goTo(3);
            });
        } else if (step === 2) {
            goTo(3);
        } else if (step === 3 && isLocal) {
            runAction('validateCFGFile', { dataFolder: dataFolder.trim(), cfgFile: cfgFile.trim() }, () => goTo(4));
        } else if (step === 3) {
            runAction('validateLocalDeployPath', { deployPath: target.path.trim() }, () => goTo(4));
        } else if (step === 4) {
            const typeData = isLocal ? {
                dataFolder: dataFolder.trim(),
                cfgFile: cfgFile.trim(),
            } : {
                targetPath: target.path.trim(),
                deploymentID: target.id,
                ...(type !== 'custom' && { recipeURL: recipeURL.trim(), isTrustedSource: String(type === 'popular') }),
            };
            runAction('save', { name: name.trim(), type, ...typeData }, () => setLocation(isLocal ? '/server/console' : '/server/deployer'));
        }
    }

    const titles = [
        'Server Name',
        'Deployment Type',
        step < 2 ? 'Select the deployment type first' : isLocal ? 'Existing Server Data' : type === 'custom' ? 'Information' : 'Select Template',
        step < 2 ? 'Select the deployment type first' : isLocal ? 'Server CFG File' : 'Data Location',
        'Finish',
    ];
    const customPathNote = setup.hasCustomDataPath && (
        <p className="font-medium">{window.txConsts.hostConfigSource}: this path {isLocal ? 'should' : 'must'} start with <InlineCode>{setup.dataPath}</InlineCode>.</p>
    );
    const hasNextButton = step !== 1 && !(step === 2 && type === 'popular');

    return (
        <Steps titles={titles} current={step}>
            <form className="space-y-3 text-sm" onSubmit={(e) => { e.preventDefault(); if (!isLoading) submitStep() }}>
                {step === 0 && (<>
                    <p>A <strong>short</strong> server name to be used in the txAdmin interface and Chat/Discord messages.</p>
                    <Input autoFocus required maxLength={18} aria-label="Server name" placeholder="Happy Server" value={name} onChange={(e) => setName(e.target.value)} />
                </>)}

                {step === 1 && deploymentTypes.map(({ type, title, desc, isRecommended }) => (
                    <button key={type} type="button" className={choiceClasses} onClick={() => selectType(type)}>
                        <span className="flex items-center gap-2 font-medium">{title}{isRecommended && <Badge>RECOMMENDED</Badge>}</span>
                        <span className="text-muted">{desc}</span>
                    </button>
                ))}

                {step === 2 && type === 'popular' && (
                    <RecipeList setup={setup} onSelect={(recipe) => {
                        setRecipeURL(recipe.url);
                        setTarget(buildDeployment(recipe.name, setup.dataPath));
                        goTo(3);
                    }} />
                )}
                {step === 2 && type === 'remote' && (<>
                    <p>The URL for the remote recipe. You can discover new recipes by visiting the <TxAnchor href="https://forum.cfx.re/c/development/releases/7">Cfx Forum</TxAnchor>.</p>
                    <Input
                        autoFocus required aria-label="Recipe URL" value={recipeURL} onChange={(e) => setRecipeURL(e.target.value)}
                        placeholder="https://raw.githubusercontent.com/tabarra/CFX-Default-recipe/main/recipe.yaml"
                    />
                </>)}
                {step === 2 && type === 'custom' && (<>
                    <p>In the next page you will be prompted to insert your custom Recipe. If you are developing your own recipes, we highly recommend you to check the following:</p>
                    <ul className="list-disc pl-5">
                        <li><TxAnchor href="https://github.com/citizenfx/txAdmin/blob/master/docs/recipe.md">Recipe Documentation</TxAnchor></li>
                        <li><TxAnchor href="https://github.com/citizenfx/txAdmin-recipes">Example Recipes</TxAnchor></li>
                        <li><TxAnchor href="https://discord.gg/NsXGTszYjK">Discord Support</TxAnchor></li>
                    </ul>
                </>)}
                {step === 2 && isLocal && (<>
                    <p>The folder that <strong>contains</strong> the <InlineCode>resources</InlineCode> and <InlineCode>cache</InlineCode> folders, usually it's here that you put your <InlineCode>server.cfg</InlineCode>.</p>
                    {customPathNote}
                    <Input
                        autoFocus required aria-label="Server data folder" placeholder="C:/Users/Admin/Desktop/server01"
                        value={dataFolder} onChange={(e) => setDataFolder(e.target.value)}
                    />
                    {suggestion && (
                        <div className="space-y-2 text-warning">
                            <p>The path provided is invalid, but it looks like <InlineCode>{suggestion}</InlineCode> is correct. Do you want to use it instead?</p>
                            <Button size="sm" type="button" variant="warning" onClick={() => { setDataFolder(suggestion); setSuggestion(undefined) }}>Accept Fix</Button>
                        </div>
                    )}
                </>)}

                {step === 3 && !isLocal && (<>
                    <p>The folder where the server will be deployed to. It will contain all your resources and configuration files.</p>
                    {customPathNote}
                    <p><strong>We strongly recommend using the path suggested below.</strong></p>
                    <div className="flex gap-2">
                        <Input
                            required aria-label="Deploy path" disabled={!canEditTarget}
                            value={target.path} onChange={(e) => setTarget({ ...target, path: e.target.value })}
                        />
                        {!canEditTarget && <Button type="button" variant="muted" onClick={() => setCanEditTarget(true)}>Change Path</Button>}
                    </div>
                </>)}
                {step === 3 && isLocal && (<>
                    <p>The path to your server config file, usually named <InlineCode>server.cfg</InlineCode>. This can either be absolute, or relative to the Server Data folder.</p>
                    <Input
                        autoFocus required aria-label="Config file" placeholder="C:/Users/Admin/Desktop/server01/server.cfg"
                        value={cfgFile} onChange={(e) => { setCfgFile(e.target.value); setIsCfgDetected(false) }}
                    />
                    {isCfgDetected && <p className="text-success">Config file detected! If this file is correct, just continue.</p>}
                </>)}

                {step === 4 && <p className="text-lg">{isLocal ? 'We are all set!' : 'We are almost there!'}</p>}

                {error && <div className="text-danger-soft-foreground" role="alert"><MarkdownProse md={error} isSmall /></div>}
                <div className="flex gap-2 pt-1">
                    {step > 0 && <Button type="button" variant="muted" disabled={isLoading} onClick={() => goTo(step - 1)}>Back</Button>}
                    {hasNextButton && (
                        <Button type="submit" disabled={isLoading}>
                            {step < 4 ? 'Next' : isLocal ? 'Save & Start Server' : 'Go to Recipe Deployer'}
                        </Button>
                    )}
                </div>
            </form>
        </Steps>
    );
}


export default function SetupPage() {
    const dataApi = useBackendApi<SetupDataResp>({ method: 'GET', path: '/setup/data' });
    const { data, error } = useSWR('/setup/data', () => dataApi({}), { revalidateOnFocus: false, dedupingInterval: 0 });

    useEffect(() => {
        if (data && 'redirect' in data) setLocation(data.redirect);
    }, [data]);

    return (
        <div className="w-full max-w-(--breakpoint-md) mx-auto px-2 md:px-0">
            <PageHeader title="Server Setup" icon={<SettingsIcon />} />
            {data && 'dataPath' in data
                ? <Card className="p-6"><SetupWizard setup={data} /></Card>
                : <PageMessage error={data && 'error' in data ? data.error : error?.message} />}
        </div>
    );
}
