import consts from './consts';

const runs = ['abcdefghijklmnopqrstuvwxyz', '01234567890', 'qwertyuiop', 'qwertzuiop', 'asdfghjkl', 'zxcvbnm', 'yxcvbnm'];
const allRuns = [...runs, ...runs.map((run) => [...run].reverse().join(''))];
const commonWords = [
    'password', 'passwort', 'jelszo', 'kodszo', 'titok', 'admin', 'root', 'master', 'owner', 'server', 'szerver', 'fivem', 'redm',
    'gta', 'login', 'welcome', 'letmein', 'iloveyou', 'szeretlek', 'dragon', 'monkey', 'football', 'hello', 'szia', 'secret', 'test',
    'teszt', 'changeme', 'default', 'user', 'pass', 'guest',
];
const leet: Record<string, string> = { '@': 'a', '4': 'a', '3': 'e', '1': 'i', '!': 'i', '0': 'o', '$': 's', '5': 's', '7': 't' };

/** The length of the guessable piece at the start of the text, or 0. */
const getGuessable = (text: string, plain: string, words: string[]) => {
    let longest = 0;
    for (const word of words) {
        if (word.length > longest && (text.startsWith(word) || plain.startsWith(word))) longest = word.length;
    }
    for (const run of allRuns) {
        const start = run.indexOf(text[0]);
        let length = 1;
        while (start !== -1 && start + length < run.length && text[length] === run[start + length]) length++;
        if (length >= 3 && length > longest) longest = length;
    }
    const year = text.match(/^(?:19|20)\d\d/);
    if (year && longest < 4) longest = 4;
    return longest;
};

/**
 * Counts the characters that someone has to really guess: a word, a keyboard run like "asd", a year or a repetition counts as one.
 * shortcut: knows only the words above and not a whole dictionary, use zxcvbn if that is ever needed
 */
const countHardCharacters = (password: string, words: string[]) => {
    let text = password.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    let plain = text.replace(/[@4310!$57]/g, (char) => leet[char]);
    let hard = '';
    while (text.length) {
        const length = getGuessable(text, plain, words);
        hard += length ? '\0' : text[0];
        text = text.slice(length || 1);
        plain = plain.slice(length || 1);
    }
    return hard.replace(/(.+?)\1+/gs, '$1').length; //"xkqxkqxkq" is only worth one "xkq"
};

/** Strength from 0 to 100, and what is wrong with the password. Used by the panel and by the server. */
export const checkPassword = (password: string, username = ''): { strength: number; error?: string } => {
    const { adminPasswordMinLength: min, adminPasswordMaxLength: max } = consts;
    if (password.length > max) return { strength: 0, error: `The password can have at most ${max} characters.` };
    const words = username.length >= 3 ? [...commonWords, username.toLowerCase()] : commonWords;
    const hard = countHardCharacters(password, words);
    const strength = Math.min(100, Math.round(Math.min(hard, password.length) / 14 * 100));
    if (password.length < min) return { strength: Math.min(strength, 40), error: `Use at least ${min} characters.` };
    if (hard < 8) {
        return { strength: Math.min(strength, 40), error: 'Too easy to guess. Avoid keyboard runs (asd, 123), repetitions, your name and common words.' };
    }
    return { strength };
};
