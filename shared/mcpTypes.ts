/** What an AI token can be allowed to do. Reading the status and the console is always possible. */
export const MCP_ACTIONS = {
    resources: 'Start, stop and restart resources',
    server: 'Start, stop and restart the server',
    announcement: 'Send announcements to the players',
    commands: 'Run the console commands listed below',
} as const;
export type McpAction = keyof typeof MCP_ACTIONS;

export type McpTokenInfo = {
    id: string;
    name: string;
    actions: McpAction[];
    commands: string[]; //names of the console commands, only used with the `commands` action
    createdAt: number;
    createdBy: string;
    lastUsedAt?: number;
}

export type McpSettingsResp = {
    enabled: boolean;
    port: number;
    isListening: boolean;
    listenError?: string;
    tokens: McpTokenInfo[];
}
export type McpActionReq =
    | { type: 'configure'; enabled: boolean; port: number }
    | { type: 'create'; name: string; actions: McpAction[]; commands: string[] }
    | { type: 'update'; id: string; name: string; actions: McpAction[]; commands: string[] }
    | { type: 'revoke'; id: string };

/** `secret` is only sent when a token is created, as only its hash is saved */
export type McpActionResp = { success: true; secret?: string } | { error: string };
