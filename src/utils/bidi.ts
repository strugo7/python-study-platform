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
    const [, body, tail] = run.match(/^([\s\S]*?)([\s.,!?;:]*)$/)!;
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
