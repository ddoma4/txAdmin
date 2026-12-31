import type { ReactAuthDataType } from "./authApiTypes";
import type { DatabaseWhitelistApprovalsType, DatabaseWhitelistRequestsType } from "@core/modules/Database/databaseTypes";

//Config stuff
export type { TxConfigs, PartialTxConfigs } from "@core/modules/ConfigStore/schema";
export type { ConfigChangelogEntry } from "@core/modules/ConfigStore/changelog";
export type { GetConfigsResp } from "@core/routes/settings/getConfigs";
export type { SaveConfigsReq, SaveConfigsResp } from "@core/routes/settings/saveConfigs";
export type { BanTemplatesDataType, BanDurationType } from "@core/modules/ConfigStore/schema/banlist";
export type { ResetServerDataPathResp } from "@core/routes/settings/resetServerDataPath";
export type { GetBanTemplatesSuccessResp } from "@core/routes/banTemplates/getBanTemplates";
export type { SaveBanTemplatesResp, SaveBanTemplatesReq } from "@core/routes/banTemplates/saveBanTemplates";

//Stats stuff
export type { SvRtLogFilteredType, SvRtPerfCountsThreadType } from "@core/modules/Metrics/svRuntime/perfSchemas";
export type { SvRtPerfThreadNamesType } from "@core/modules/Metrics/svRuntime/config";
export type { PerfChartApiResp, PerfChartApiSuccessResp } from "@core/routes/perfChart";
export type { PlayerDropsApiResp, PlayerDropsApiSuccessResp, PlayerDropsDetailedWindow, PlayerDropsSummaryHour } from "@core/routes/playerDrops";
export type { PDLChangeEventType } from '@core/modules/Metrics/playerDrop/playerDropSchemas';

//Other stuff
export type { ApiAddLegacyBanReqSchema, ApiRevokeActionReqSchema } from "@core/routes/history/actions";

export type UpdateDataType = {
    version: string;
    isImportant: boolean;
} | undefined;

export type ThemeType = {
    name: string;
    isDark: boolean;
    style: { [key: string]: string };
};


export type InjectedTxConsts = {
    //Env
    fxsVersion: string;
    fxsOutdated: UpdateDataType,
    txaVersion: string;
    txaOutdated: UpdateDataType,

    serverTimezone: string;
    isWindows: boolean;
    isWebInterface: boolean;
    showAdvanced: boolean;
    hasMasterAccount: boolean;
    defaultTheme: string;
    customThemes: Omit<ThemeType, 'style'>[];
    providerLogo: string | undefined;
    providerName: string | undefined;
    hostConfigSource: string;
    server: {
        name: string;
        game: string | undefined;
        icon: string | undefined;
    };

    //Auth
    preAuth: ReactAuthDataType | false;
}


//Maybe extract to some shared folder
export type PlayerIdsObjectType = {
    discord: string | null;
    fivem: string | null;
    license: string | null;
    license2: string | null;
    live: string | null;
    steam: string | null;
    xbl: string | null;
};


//Admins page
export type AdminListResp = {
    admins: {
        name: string;
        identifiers: string[];
        perms: string;
        permissions: string[];
        citizenfxId: string;
        discordId: string;
        isSelf: boolean;
        disableEdit: boolean;
        disableDelete: boolean;
    }[];
    permissions: { id: string; label: string; isDangerous: boolean }[];
}

//Allowlist page
export type WhitelistRequestsResp = {
    cntTotal: number;
    cntFiltered: number;
    newest: number; //for the ignore all button not remove any that hasn't been seeing by the admin
    totalPages: number;
    currPage: number;
    requests: DatabaseWhitelistRequestsType[];
}
export type WhitelistApprovalsResp = DatabaseWhitelistApprovalsType[];

//Resources page
export type ResourceListResp = {
    groups: {
        subPath: string;
        resources: { name: string; status: string; version: string; author: string; description: string }[];
    }[];
}

//Server log page
export type ServerLogEvent = {
    ts: number;
    type: string;
    src: { id: string | false; name: string };
    msg: string;
}
export type ServerLogResp = {
    boundry: boolean;
    log: ServerLogEvent[];
}

//Setup and deployer pages
export type SetupDataResp = {
    serverName: string;
    skipServerName: boolean;
    deployerEngineVersion: number;
    forceGameName: string | false;
    dataPath: string;
    hasCustomDataPath: boolean;
} | { redirect: string } | { error: string };

export type DeployerDataResp = {
    step: 'review' | 'input' | 'run' | 'configure';
    deploymentID: string;
    requireDBConfig: boolean;
    recipe?: { isTrustedSource: boolean; name: string; author: string; description: string; raw: string };
    defaults: {
        autofilled?: boolean;
        license?: string;
        mysqlHost?: string;
        mysqlPort?: string;
        mysqlUser?: string;
        mysqlPassword?: string;
        mysqlDatabase?: string;
    };
    inputVars?: { name: string; value: string; description: string }[];
    deployPath?: string;
    serverCFG?: string;
} | { redirect: string } | { error: string };
