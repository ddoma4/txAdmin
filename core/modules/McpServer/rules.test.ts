import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, it, suite } from 'vitest';
import AccessStore from './AccessStore';
import { cleanMessage, getArgumentsError, getCommandNameError, getResourceNameError } from './commandRules';
import { parseConsoleBuffer } from './consoleText';
import { findCfgSecrets, redactSecrets } from './redactSecrets';


suite('AccessStore', () => {
    let filePath: string;
    let masters: string[];
    const open = () => new AccessStore(filePath, (name) => masters.includes(name));
    const token = { name: 'Claude', actions: [], commands: [] };

    beforeEach(() => {
        filePath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'txmcp-')), 'access.json');
        masters = ['owner'];
    });
    afterEach(() => fs.rmSync(path.dirname(filePath), { recursive: true }));

    it('is off by default, without tokens', () => {
        expect(open()).toMatchObject({ enabled: false, tokens: [] });
    });
    it('only accepts the exact token', () => {
        const store = open();
        store.configure(true, 40130);
        const secret = store.create(token, 'owner');
        expect(store.authenticate(`Bearer ${secret}`)?.name).toBe('Claude');
        for (const header of [undefined, '', secret, `Basic ${secret}`, `Bearer ${secret}x`, `Bearer ${secret.slice(0, -1)}`, 'Bearer txmcp_', `Bearer ${secret} ${secret}`]) {
            expect(store.authenticate(header)).toBeUndefined();
        }
    });
    it('gives no access while it is disabled', () => {
        const store = open();
        const secret = store.create(token, 'owner');
        expect(store.authenticate(`Bearer ${secret}`)).toBeUndefined();
    });
    it('saves only the hash, and never returns it', () => {
        const store = open();
        store.configure(true, 40130);
        const secret = store.create(token, 'owner');
        const file = fs.readFileSync(filePath, 'utf8');
        expect(file).not.toContain(secret);
        expect(file).not.toContain(secret.slice(6));
        const { hash } = JSON.parse(file).tokens[0];
        expect(JSON.stringify([store.tokens, store.authenticate(`Bearer ${secret}`)])).not.toContain(hash);
        expect(open().authenticate(`Bearer ${secret}`)?.name).toBe('Claude'); //after a restart
        expect(store.authenticate(`Bearer txmcp_${hash}`)).toBeUndefined();
    });
    it('stops accepting a revoked token at once', () => {
        const store = open();
        store.configure(true, 40130);
        const [first, second] = [store.create(token, 'owner'), store.create({ ...token, name: 'Gemini' }, 'owner')];
        store.revoke(store.tokens[0].id);
        expect(store.authenticate(`Bearer ${first}`)).toBeUndefined();
        expect(store.authenticate(`Bearer ${second}`)?.name).toBe('Gemini');
    });
    it('stops accepting tokens of who is not the master anymore', () => {
        const store = open();
        store.configure(true, 40130);
        const secret = store.create(token, 'owner');
        masters = ['someone else'];
        expect(store.authenticate(`Bearer ${secret}`)).toBeUndefined();
    });
    it('uses new permissions at once', () => {
        const store = open();
        store.configure(true, 40130);
        const secret = store.create(token, 'owner');
        store.update(store.tokens[0].id, { ...token, actions: ['server'] });
        expect(store.authenticate(`Bearer ${secret}`)?.actions).toEqual(['server']);
    });
    it('refuses forbidden commands, unknown actions and names that could fake a log line', () => {
        const store = open();
        expect(() => store.create({ ...token, commands: ['say', 'add_principal'] }, 'owner')).toThrow();
        expect(() => store.create({ ...token, actions: ['admins' as any] }, 'owner')).toThrow();
        expect(() => store.create({ ...token, name: 'a]\n[owner' }, 'owner')).toThrow();
        expect(store.tokens).toEqual([]);
    });
    it('turns itself off when the file is damaged', () => {
        fs.writeFileSync(filePath, '{"enabled": true, "port": 40130, "tokens": [{"name": "x"}]}');
        expect(open).toThrow();
        expect(fs.existsSync(`${filePath}.invalid`)).toBe(true);
        expect(open()).toMatchObject({ enabled: false, tokens: [] });
    });
});


suite('commandRules', () => {
    it('allows normal commands', () => {
        for (const name of ['say', 'status', 'weather', 'giveitem']) expect(getCommandNameError(name)).toBeUndefined();
    });
    it('never allows commands that change permissions, settings or code', () => {
        for (const name of [
            'add_ace', 'ADD_PRINCIPAL', 'Set', 'sets', 'exec', 'sv_licenseKey', 'SV_master1', 'rcon_password', 'txaEvent',
            'txAdmin-luaComToken', 'quit', 'run', 'ensure', 'restart', 'say;quit', 'say quit', 'say\nquit', '', 'sаy', //the last one has a cyrillic a
        ]) expect(getCommandNameError(name), name).toBeTypeOf('string');
    });
    it('refuses arguments that could start another command', () => {
        for (const arg of ['hi; quit', 'hi" quit', 'hi\nquit', 'hi\rquit', '\\"; quit', '\u037e quit', '\u2028quit', '`x`', '\u202equit']) {
            expect(getArgumentsError(['ok', arg]), JSON.stringify(arg)).toBeTypeOf('string');
        }
        expect(getArgumentsError(['Hello players!', '-1', 'árvíztűrő', '100%'])).toBeUndefined();
    });
    it('protects its own resource', () => {
        for (const name of ['monitor', 'Monitor', 'runcode', 'a; quit', '../x y', '']) expect(getResourceNameError(name), name).toBeTypeOf('string');
        for (const name of ['ox_lib', 'my-map.v2']) expect(getResourceNameError(name)).toBeUndefined();
    });
    it('cleans announcements', () => {
        expect(cleanMessage(' "Restart"; now\n\\ `ok` ')).toBe("'Restart', now 'ok'");
    });
});


suite('redactSecrets', () => {
    const cfg = `
        sv_licenseKey "cfxk_1a2B3c4D5e6F_7g8H9"
        set steam_webApiKey 'ABCDEF0123456789ABCDEF0123456789'
        set mysql_connection_string "mysql://root:p@ss;word@localhost/db"
        #set old_api_token oldTokenValue123
        SET rcon_password hunter22
        set my_other_string "server=localhost;password=pairPass1;database=x"
        sets sv_projectName "Night City RP"
        ensure ox_lib`;
    const secrets = findCfgSecrets(cfg);

    it('finds the secrets of a cfg and nothing else', () => {
        expect(secrets).toEqual(expect.arrayContaining(['cfxk_1a2B3c4D5e6F_7g8H9', 'ABCDEF0123456789ABCDEF0123456789', 'p@ss;word', 'oldTokenValue123', 'hunter22']));
        expect(secrets).not.toContain('Night City RP');
        expect(secrets).not.toContain('ox_lib');
    });
    it('hides known secrets anywhere', () => {
        const out = redactSecrets('a hunter22 b xoldTokenValue123x p@ss;word p%40ss%3Bword', secrets);
        expect(out).toBe('a [hidden] b x[hidden]x [hidden] [hidden]');
    });
    it('hides secrets it was not told about', () => {
        const samples = {
            license: 'key cfxk_NYWn5555555500000000_2TLnnn',
            steam: 'using 0123456789abcdef0123456789abcdef now',
            database: 'mysql://user:hunter2secret@10.0.0.5/db?x=1',
            pairs: 'Server=db;Uid=me;Pwd=hunter2secret;',
            json: '{"api_key": "hunter2secret", "a": 1}',
            convar: 'set some_password "hunter2 secret"',
            mcp: 'token txmcp_abcDEF123_-x',
            webhook: 'https://discord.com/api/webhooks/123/abc-DEF_1',
            jwt: 'eyJhbGciOi.eyJzdWIi.abc123',
            bearer: 'Authorization: Bearer abc.def-123456',
        };
        for (const [name, sample] of Object.entries(samples)) {
            const out = redactSecrets(sample, []);
            expect(out, name).not.toMatch(/hunter2|NYWn|0123456789abcdef|abcDEF123|webhooks\/123|eyJ|def-123456/);
        }
    });
    it('hides IP addresses but not times and versions', () => {
        expect(redactSecrets('203.0.113.77:51820 [2001:db8::1234]:30120 ::ffff:198.51.100.7', [])).toBe('[ip]:51820 [[ip]]:30120 [ip]');
        const normal = '12:47:31 v1.2.3 started at 2026-12-31T12:00:00Z on 0.0.0.0:30120 script:ox_lib';
        expect(redactSecrets(normal, [])).toBe(normal);
    });
    it('hides a secret that has colors in it', () => {
        const [line] = parseConsoleBuffer('{§6954f1a0}\x1b[31mhunt\x1b[0mer22\x1b[K\n');
        expect(line).toEqual({ ts: 0x6954f1a0, text: 'hunter22' });
        expect(redactSecrets(line.text, secrets)).toBe('[hidden]');
    });
});
