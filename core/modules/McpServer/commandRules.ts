/**
 * Rules for everything that an AI can write to the console of the server.
 */

//Commands that could give permissions, change or show secrets, load code, or that have their own tool.
//The master cannot allow these either. The names are not case sensitive in the server.
const forbiddenCommands = new Set([
    'add_ace', 'remove_ace', 'test_ace', 'list_aces', 'add_principal', 'remove_principal', 'list_principals', //permissions
    'set', 'seta', 'setr', 'sets', 'exec', 'convar_list', 'cvarlist', 'cmdlist', 'load_server_icon', 'stringtable_list', //config
    'start', 'stop', 'restart', 'ensure', 'refresh', 'quit', 'exit', //these have their own tools
    'run', 'crun', 'runcode', 'eval', //code
]);
const forbiddenPrefixes = ['sv_', 'tx', 'rcon', 'con_', 'endpoint_', 'mysql', 'onesync', 'citmp', 'profile', 'resmon', 'net_', 'steam_'];

//A resource that runs any code it is given, and the one of txAdmin itself
const forbiddenResources = new Set(['runcode', 'monitor']);

export const getCommandNameError = (name: string) => {
    if (!/^\w{1,48}$/.test(name)) return 'Command names can only have letters, numbers and underscores.';
    const lower = name.toLowerCase();
    if (forbiddenCommands.has(lower) || forbiddenPrefixes.some((prefix) => lower.startsWith(prefix))) {
        return `The command "${name}" can never be used by an AI.`;
    }
}

export const getResourceNameError = (name: string) => {
    if (!/^[\w.-]{1,96}$/.test(name)) return 'Invalid resource name.';
    if (forbiddenResources.has(name.toLowerCase())) return `The resource "${name}" can never be changed by an AI.`;
}

//Refused and not escaped: escaping is not reliable in the console, and one mistake would allow a second command
const unsafeArgument = /[;"'`\\\p{Cc}\p{Cf}\u2028\u2029\u037e]/u;
export const getArgumentsError = (args: string[]) => {
    if (args.some((arg) => unsafeArgument.test(arg))) {
        return 'The arguments cannot have quotes, backslashes, semicolons, line breaks or invisible characters.';
    }
}

/** For text that only gets shown to players, where a similar character is good enough */
export const cleanMessage = (message: string) => message
    .replace(/["`]/g, '\'')
    .replace(/[;\u037e]/g, ',')
    .replace(/[\\\s\p{Cc}\p{Cf}]+/gu, ' ')
    .trim();
