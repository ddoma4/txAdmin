//eslint-disable-next-line no-control-regex
const ansiRegex = /\x1B(?:\[[0-?]*[ -/]*[@-~]|[@-Z\\-_])/g;
const timeMarkerRegex = /^\{§([0-9a-f]{8})\}/;

type ConsoleLine = { ts?: number; text: string };

/** Turns the live console buffer, which has colors and time markers, into lines of plain text */
export const parseConsoleBuffer = (buffer: string) => {
    const lines: ConsoleLine[] = [];
    let ts: number | undefined;
    for (const rawLine of buffer.replace(ansiRegex, '').split(/\r?\n/)) {
        const marker = rawLine.match(timeMarkerRegex);
        if (marker) ts = parseInt(marker[1], 16);
        const text = rawLine.replace(timeMarkerRegex, '');
        if (text.trim()) lines.push({ ts, text });
    }
    return lines;
}

export const formatConsoleLine = ({ ts, text }: ConsoleLine) => ts
    ? `${new Date(ts * 1000).toISOString().slice(0, 19)}Z ${text}`
    : text;
