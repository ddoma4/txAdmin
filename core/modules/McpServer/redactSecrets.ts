import { isIPv6 } from 'node:net';

//Names of settings that hold a secret, like sv_licenseKey, steam_webApiKey or mysql_connection_string
const secretNameRegex = /key|token|secret|passw|pwd|connection_?string|webhook|license|credential/i;
const MIN_SECRET_LENGTH = 5; //anything shorter would hide parts of normal words

/**
 * Finds the secrets in the contents of a cfg file, so that they can be hidden wherever they are printed.
 */
export const findCfgSecrets = (cfg: string) => {
    const secrets: string[] = [];
    for (const line of cfg.split(/\r?\n/)) {
        //the lines that are commented out are also read, as these are often old keys that still work
        const match = line.match(/^[\s#/]*(?:set[ars]?\s+)?["']?([\w:.-]+)["']?\s+(?:"([^"]*)"|'([^']*)'|(\S+))/i);
        if (!match) continue;
        const [, name, ...values] = match;
        const value = values.find((x) => x !== undefined);
        if (value && secretNameRegex.test(name)) secrets.push(value, ...findUrlPasswords(value));
    }
    return secrets;
}

const findUrlPasswords = (value: string) => {
    const fromUrl = value.match(/^\w+:\/\/[^:/@\s]*:(.+)@[^@]*$/)?.[1];
    const fromPairs = value.match(/(?:^|;)\s*(?:password|pwd)\s*=\s*([^;]+)/i)?.[1];
    return [fromUrl, fromPairs].filter((x) => x !== undefined);
}

const patterns: [RegExp, string][] = [
    [/\bcfxk_\w+/gi, '[license key]'],
    [/\btxmcp_[\w-]+/g, '[token]'],
    [/\b((?:mysql|mariadb|postgres(?:ql)?|mongodb(?:\+srv)?|redis|https?|amqps?):\/\/)[^\s/@]*:[^\s@]*@[^\s"']*/gi, '$1[hidden]'],
    [/\bhttps:\/\/(?:\w+\.)?discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/\S+/gi, '[webhook]'],
    [/\b[MNO][\w-]{23,27}\.[\w-]{6,7}\.[\w-]{27,45}\b/g, '[token]'], //discord bot
    [/\beyJ[\w-]+\.[\w-]+\.[\w-]*/g, '[token]'], //jwt
    [/\bBearer\s+[\w.~+/=-]{8,}/gi, 'Bearer [token]'],
    [/(?<![0-9a-f])[0-9a-f]{32}(?![0-9a-f])/gi, '[key]'], //steam web api key
    //anything that is called a secret: password=abc, "api_key": "abc", sv_licenseKey "abc"
    [/(["']?\b[\w.-]*(?:password|passwd|pwd|secret|token|api_?key|license_?key|connection_?string)["']?\s*(?:[:=]|\s(?=["']))\s*)("[^"\n]*"|'[^'\n]*'|[^\s,;}\]]+)/gi, '$1[hidden]'],
];

const localIps = new Set(['0.0.0.0', '127.0.0.1']);
const hideIps = (text: string) => text
    .replace(/(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.]*\d)/g, (ip) => localIps.has(ip) ? ip : '[ip]')
    .replace(/(?<![\w:.])[0-9a-f:]*:[0-9a-f:]*(?:\[ip\])?/gi, (match) => {
        const ip = match.replace('[ip]', '1.1.1.1').replace(/(?<!:):$/, '');
        return isIPv6(ip) ? '[ip]' : match;
    });

/**
 * Hides secrets and IP addresses. A script that prints a secret in a form that nobody could know
 * (like half of a key) can still get through, so this is not a reason to print secrets.
 */
export const redactSecrets = (text: string, knownSecrets: string[]) => {
    const values = new Set(knownSecrets.flatMap((x) => [x, encodeURIComponent(x), JSON.stringify(x).slice(1, -1)]));
    //the longest first, as a password can be a part of a connection string
    for (const secret of [...values].filter((x) => x.length >= MIN_SECRET_LENGTH).sort((a, b) => b.length - a.length)) {
        text = text.replaceAll(secret, '[hidden]');
    }
    for (const [pattern, replacement] of patterns) {
        text = text.replace(pattern, replacement);
    }
    return hideIps(text);
}
