const HEBREW = /[\u0590-\u05FF]/;
const OPEN = '([{';
const CLOSE = ')]}';

function depth(text: string): number {
    let d = 0;
    for (const ch of text) {
        if (OPEN.includes(ch)) d++;
        else if (CLOSE.includes(ch)) d--;
    }
    return d;
}

function isolate(run: string): string {
    const [, body, tail] = run.match(/^([\s\S]*?)([\s.,!?;:([{]*)$/)!;
    // The tail also takes a bracket that opens the Hebrew that follows: `1 (ערך 20)`.
    let start = 0;
    let end = body.length;
    // A bracket that belongs to the Hebrew sentence stays outside the isolate.
    while (start < end && OPEN.includes(body[start]) && depth(body.slice(start, end)) > 0) start++;
    while (end > start && CLOSE.includes(body[end - 1]) && depth(body.slice(start, end)) < 0) end--;
    const core = body.slice(start, end);
    if (!core || HEBREW.test(core)) return run;
    // U+2066 = Left-to-Right Isolate (LRI), U+2069 = Pop Directional Isolate (PDI)
    return body.slice(0, start) + '\u2066' + core + '\u2069' + body.slice(end) + tail;
}

/**
 * Keeps code inside Hebrew prose in its own left-to-right order, so that
 * `list3 = list1[:]` or `append()` don't get their brackets moved around.
 */
export function fixCodeDirection(text: string): string {
    // Lines are isolated one by one: an isolate must not span a line break.
    return text.split(/(\\n|\n)/).map(line => line.replace(/[A-Za-z0-9_'"([{][\x20-\x7e]*/g, match => {
        let out = '';
        let run = '';
        for (const token of match.split(/(?<= )/)) {
            run += token;
            // Sentence punctuation ends a run, but not inside brackets: d.get(k, 0)
            if (/[.,!?;:]\s*$/.test(token) && depth(run) <= 0) {
                out += isolate(run);
                run = '';
            }
        }
        return out + (run && isolate(run));
    })).join('');
}

export function renderNewlines(text: string): string {
    if (!text) return "";
    return text.replace(/\\\\n/g, '\n').replace(/\\n/g, '\n');
}

/**
 * Splits a line of code into plain parts and Hebrew runs (inside strings and comments).
 * Each run needs its own <bdi>, otherwise neighbours like 'אלי', 'בני' swap places.
 */
export function splitHebrewRuns(line: string): { text: string; hebrew: boolean }[] {
    const parts: { text: string; hebrew: boolean }[] = [];
    const push = (text: string, hebrew: boolean) => {
        if (text) parts.push({ text, hebrew });
    };
    const hash = [...line.matchAll(/#/g)].find(({ index }) => {
        const before = line.slice(0, index);
        return (before.match(/'/g)?.length ?? 0) % 2 === 0 && (before.match(/"/g)?.length ?? 0) % 2 === 0;
    })?.index ?? line.length;

    let last = 0;
    for (const match of line.slice(0, hash).matchAll(/[\u0590-\u05FF](?:[^'"<>{}[\]()&;]*[\u0590-\u05FF])?/g)) {
        push(line.slice(last, match.index), false);
        push(match[0], true);
        last = match.index + match[0].length;
    }
    // In a comment, everything from the first Hebrew letter on is one sentence.
    const start = line.slice(hash).search(HEBREW);
    if (start >= 0) {
        let end = line.trimEnd().length;
        while (CLOSE.includes(line[end - 1]) && depth(line.slice(hash + start, end)) < 0) end--;
        push(line.slice(last, hash + start), false);
        push(line.slice(hash + start, end), true);
        last = end;
    }
    push(line.slice(last), false);
    return parts;
}

/** Same fix for the ready-made lesson HTML, inside its <pre> blocks only. */
export function isolateHebrewInPre(html: string): string {
    return html.replace(/(<pre[^>]*>(?:<code[^>]*>)?)([\s\S]*?)((?:<\/code>)?<\/pre>)/g, (_, open, code, close) =>
        open +
        code
            .split('\n')
            .map((line: string) => splitHebrewRuns(line).map((p) => (p.hebrew ? `<bdi>${p.text}</bdi>` : p.text)).join(''))
            .join('\n') +
        close
    );
}
