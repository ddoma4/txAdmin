const modulename = 'McpServer';
import type { Server } from 'node:http';
import path from 'node:path';
import fsp from 'node:fs/promises';
import { txEnv, txHostConfig } from '@core/globalData';
import consoleFactory from '@lib/console';
import { resolveCFGFilePath } from '@lib/fxserver/fxsConfigHelper';
import { getResourceList } from '@lib/fxserver/resourceList';
import type { McpSettingsResp } from '@shared/mcpTypes';
import AccessStore from './AccessStore';
import createMcpHttpServer from './httpServer';
import createTools, { type ServerActions } from './createTools';
import { findCfgSecrets, redactSecrets } from './redactSecrets';
const console = consoleFactory(modulename);


const CFG_SECRETS_MAX_AGE = 15_000;

/**
 * Lets AI apps see the server and do what the master account allowed, through the Model Context Protocol.
 * It only listens on this computer, and on another port than the panel.
 */
export default class McpServerModule {
    public access: AccessStore;
    private httpServer?: Server;
    private listenError?: string;
    private cfgSecrets = { ts: 0, values: [] as string[] };

    constructor() {
        const isMaster = (name: string) => Boolean(txCore.adminStore.getAdminByName(name)?.master);
        const filePath = txHostConfig.dataSubPath('mcpAccess.json');
        try {
            this.access = new AccessStore(filePath, isMaster);
        } catch (error) {
            console.error((error as Error).message);
            this.access = new AccessStore(filePath, isMaster);
        }
        this.applySettings();
    }

    /** Starts, stops or moves the server after its settings changed */
    applySettings() {
        this.httpServer?.close();
        (this.httpServer as any)?.closeAllConnections(); //not in the node types of this workspace
        this.httpServer = undefined;
        this.listenError = undefined;
        if (!this.access.enabled) return;

        const { port } = this.access;
        const server = createMcpHttpServer({
            authenticate: (header) => this.access.authenticate(header),
            createServer: async (token) => {
                await this.refreshCfgSecrets();
                return createTools(token, txEnv.txaVersion, this.serverActions);
            },
        });
        server.on('error', (error) => {
            this.listenError = (error as NodeJS.ErrnoException).code === 'EADDRINUSE'
                ? `The port ${port} is already in use.`
                : error.message;
            console.error(`Failed to start the MCP server: ${this.listenError}`);
        });
        server.listen(port, '127.0.0.1', () => console.ok(`AI apps can connect to http://127.0.0.1:${port}/mcp`));
        this.httpServer = server;
    }

    handleShutdown() {
        this.httpServer?.close();
    }

    get settings(): McpSettingsResp {
        const { enabled, port, tokens } = this.access;
        return { enabled, port, tokens, isListening: this.httpServer?.listening ?? false, listenError: this.listenError };
    }

    //MARK: Secrets
    /** Reads the server.cfg and the files that it runs, as they can change at any time */
    private async refreshCfgSecrets() {
        if (Date.now() - this.cfgSecrets.ts < CFG_SECRETS_MAX_AGE) return;
        const { dataPath, cfgPath } = txConfig.server;
        const values = new Set<string>();
        const seen = new Set<string>();
        const readCfg = async (filePath: string) => {
            if (!dataPath || seen.has(filePath) || seen.size > 50) return;
            seen.add(filePath);
            const cfg = await fsp.readFile(filePath, 'utf8').catch(() => '');
            findCfgSecrets(cfg).forEach((x) => values.add(x));
            for (const [, execPath] of cfg.matchAll(/^\s*exec\s+["']?([^"'\r\n#]+)/gim)) {
                await readCfg(resolveCFGFilePath(execPath.trim(), dataPath));
            }
        }
        if (dataPath) await readCfg(resolveCFGFilePath(cfgPath, dataPath));
        //The old ones stay, as they can still be in the console
        this.cfgSecrets = { ts: Date.now(), values: [...new Set([...this.cfgSecrets.values, ...values])] };
    }

    private redact(text: string) {
        const { discordBot, server } = txConfig;
        const { cfxKey, dbPass } = txHostConfig.defaults;
        const startupSecrets = findCfgSecrets(server.startupArgs.map((arg, index) => `${arg.replace(/^\+/, '')} "${server.startupArgs[index + 1] ?? ''}"`).join('\n'));
        const ownSecrets = [discordBot.token, cfxKey, dbPass, txHostConfig.hostApiToken, txCore.webServer.luaComToken];
        return redactSecrets(text, [
            ...this.cfgSecrets.values,
            ...startupSecrets,
            ...ownSecrets.filter((x) => typeof x === 'string'),
        ]);
    }

    //MARK: Actions
    private readonly serverActions: ServerActions = {
        getStatus: () => {
            const { health, healthReason, uptime } = txCore.fxMonitor.status;
            const { nextRelativeMs } = txCore.fxScheduler.getStatus();
            return {
                serverName: txConfig.general.serverName,
                isRunning: Boolean(txCore.fxRunner.child?.isAlive),
                health,
                healthReason,
                uptimeMinutes: Math.floor(uptime / 60_000),
                onlinePlayers: txCore.fxPlayerlist.onlineCount,
                minutesUntilScheduledRestart: nextRelativeMs === false ? null : Math.floor(nextRelativeMs / 60_000),
            };
        },
        getConsoleBuffer: () => txCore.logger.fxserver.getRecentBuffer(),
        getResources: () => getResourceList(),
        getPlayers: () => txCore.fxPlayerlist.getPlayerList(),
        redact: (text) => this.redact(text),
        sendCommand: (name, args, author) => {
            if (!txCore.fxRunner.child?.isAlive) return false;
            txCore.fxRunner.sendCommand(name, args, author);
            return true;
        },
        controlServer: async (action, author) => {
            const { fxRunner } = txCore;
            if (action === 'stop') {
                if (fxRunner.isIdle) return 'The server is already stopped.';
                await fxRunner.killServer('admin request', author, false);
                return 'Server stopped.';
            }
            if (action === 'start' && !fxRunner.isIdle) return 'The server is already running.';
            const error = action === 'start'
                ? await fxRunner.spawnServer(true)
                : await fxRunner.restartServer('admin request', author);
            return error ?? `The server is now ${action}ing.`;
        },
        announce: (message, author) => {
            if (!txCore.fxRunner.child?.isAlive) return false;
            txCore.fxRunner.sendEvent('announcement', { message, author });
            txCore.discordBot.sendAnnouncement({
                type: 'info',
                title: { key: 'nui_menu.misc.announcement_title', data: { author } },
                description: message,
            });
            return true;
        },
        log: (author, action) => txCore.logger.admin.write(author, action),
    };
}
