import { lazy, Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { Route as WouterRoute, Switch } from "wouter";
import { PageErrorFallback } from "@/components/ErrorFallback";
import { useAtomValue, useSetAtom } from "jotai";
import { contentRefreshKeyAtom, pageErrorStatusAtom, useSetPageTitle } from "@/hooks/pages";
import { navigate as setLocation } from 'wouter/use-browser-location';
import { useAdminPerms } from "@/hooks/auth";

import GenericSpinner from "@/components/GenericSpinner";
import NotFound from "@/pages/NotFound";

//Each page is its own file, so that opening one does not load the console, the editor and the charts
const AllowlistPage = lazy(() => import("@/pages/AllowlistPage"));
const AdminsPage = lazy(() => import("@/pages/AdminsPage"));
const MasterActionsPage = lazy(() => import("@/pages/MasterActionsPage"));
const ResourcesPage = lazy(() => import("@/pages/ResourcesPage"));
const ServerLogPage = lazy(() => import("@/pages/ServerLogPage"));
const CfgEditorPage = lazy(() => import("@/pages/CfgEditorPage"));
const SetupPage = lazy(() => import("@/pages/SetupPage"));
const DeployerPage = lazy(() => import("@/pages/DeployerPage"));
const AiAccessPage = lazy(() => import("@/pages/AiAccessPage"));
const LiveConsolePage = lazy(() => import("@/pages/LiveConsole/LiveConsolePage"));
const PlayersPage = lazy(() => import("@/pages/Players/PlayersPage"));
const HistoryPage = lazy(() => import("@/pages/History/HistoryPage"));
const BanTemplatesPage = lazy(() => import("@/pages/BanTemplates/BanTemplatesPage"));
const SystemLogPage = lazy(() => import("@/pages/SystemLogPage"));
const AddLegacyBanPage = lazy(() => import("@/pages/AddLegacyBanPage"));
const DashboardPage = lazy(() => import("@/pages/Dashboard/DashboardPage"));
const PlayerDropsPage = lazy(() => import("@/pages/PlayerDropsPage/PlayerDropsPage"));
const SettingsPage = lazy(() => import("@/pages/Settings/SettingsPage"));
const UnauthorizedPage = lazy(() => import("@/pages/UnauthorizedPage"));
const DiagnosticsPage = lazy(() => import("@/pages/Diagnostics/DiagnosticsPage"));
const AdvancedPage = lazy(() => import("@/pages/AdvancedPage"));


type RouteType = {
    path: string;
    title: string;
    permission?: string;
    Page: React.JSX.Element;
};

const allRoutes: RouteType[] = [
    //Global Routes
    {
        path: '/players',
        title: 'Players',
        Page: <PlayersPage />
    },
    {
        path: '/history',
        title: 'History',
        Page: <HistoryPage />
    },
    {
        path: '/insights/player-drops',
        title: 'Player Drops',
        Page: <PlayerDropsPage />
    },
    {
        path: '/allowlist',
        title: 'Allowlist',
        Page: <AllowlistPage />
    },
    {
        path: '/admins',
        title: 'Admins',
        Page: <AdminsPage />
    },
    {
        path: '/settings',
        title: 'Settings',
        permission: 'settings.view',
        Page: <SettingsPage />
    },
    {
        path: '/system/master-actions',
        title: 'Master Actions',
        //NOTE: content is readonly for unauthorized accounts
        Page: <MasterActionsPage />
    },
    {
        path: '/system/ai-access',
        title: 'AI Access',
        permission: 'master',
        Page: <AiAccessPage />
    },
    {
        path: '/system/diagnostics',
        title: 'Diagnostics',
        Page: <DiagnosticsPage />
    },
    {
        path: '/system/console-log',
        title: 'Console Log',
        permission: 'txadmin.log.view',
        Page: <SystemLogPage pageName="console" />
    },
    {
        path: '/system/action-log',
        title: 'Action Log',
        permission: 'txadmin.log.view',
        Page: <SystemLogPage pageName="action" />
    },

    //Server Routes
    {
        path: '/',
        title: 'Dashboard',
        Page: <DashboardPage />
    },
    {
        path: '/server/console',
        title: 'Live Console',
        permission: 'console.view',
        Page: <LiveConsolePage />
    },
    {
        path: '/server/resources',
        title: 'Resources',
        Page: <ResourcesPage />
    },
    {
        path: '/server/server-log',
        title: 'Server Log',
        permission: 'server.log.view',
        Page: <ServerLogPage />
    },
    {
        path: '/server/cfg-editor',
        title: 'CFG Editor',
        permission: 'server.cfg.editor',
        Page: <CfgEditorPage />
    },
    {
        path: '/server/setup',
        title: 'Server Setup',
        permission: 'master', //FIXME: eithger change to all_permissions or create a new Setup/Deploy permission
        Page: <SetupPage />
    },
    {
        path: '/server/deployer',
        title: 'Server Deployer',
        permission: 'master', //FIXME: eithger change to all_permissions or create a new Setup/Deploy permission
        Page: <DeployerPage />
    },
    {
        path: '/advanced',
        title: 'Advanced',
        permission: 'all_permissions',
        Page: <AdvancedPage />
    },

    //No nav routes
    {
        path: '/settings/ban-templates',
        title: 'Ban Templates',
        //NOTE: content is readonly for unauthorized accounts
        Page: <BanTemplatesPage />
    },
    {
        path: '/ban-identifiers',
        title: 'Ban Identifiers',
        Page: <AddLegacyBanPage />
    },
    //FIXME: decide on how to organize the url for the player drops page - /server/ prefix?
    //       This will likely be a part of the insights page, eventually
    // {
    //     path: '/player-crashes',
    //     title: 'Player Crashes',
    //     children: <PlayerCrashesPage />
    // },
];


function Route(route: RouteType) {
    const { hasPerm } = useAdminPerms();
    const setPageTitle = useSetPageTitle();
    setPageTitle(route.title);
    const nodeToRender = route.permission && !hasPerm(route.permission)
        ? <UnauthorizedPage pageName={route.title} permission={route.permission} />
        : route.Page;
    return <WouterRoute path={route.path}>{nodeToRender}</WouterRoute>
}


export function MainRouterInner() {
    return (
        <Switch>
            {allRoutes.map((route) => <Route key={route.path} {...route} />)}

            {/* Other Routes - they need to set the title manuually */}
            <WouterRoute component={NotFound} />
        </Switch>
    );
}


export default function MainRouter() {
    const setPageErrorStatus = useSetAtom(pageErrorStatusAtom);
    const contentRefreshKey = useAtomValue(contentRefreshKeyAtom);

    return (
        <ErrorBoundary
            key={contentRefreshKey}
            FallbackComponent={PageErrorFallback}
            onError={() => {
                console.log('Page ErrorBoundary caught an error');
                setPageErrorStatus(true);
            }}
            onReset={() => {
                console.log('Page ErrorBoundary reset');
                setLocation('/');
                setPageErrorStatus(false);
            }}
        >
            <Suspense fallback={<div className="m-auto"><GenericSpinner msg="Loading…" /></div>}>
                <MainRouterInner />
            </Suspense>
        </ErrorBoundary>
    );
}
