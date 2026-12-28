const OPEN = "([{";
const CLOSE = ")]}";
const COMPOUND = /^(async |def|class|if|elif|else|for|while|with|try|except|finally)\b/;

interface Mark {
    /** Bracket depth in front of this character. */
    depth: number;
    /** Inside a string or a comment. */
    isText: boolean;
}

/** Bracket depth and strings, character by character. */
function scan(line: string): Mark[] {
    const marks: Mark[] = [];
    let depth = 0;
    let quote = "";
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (quote) {
            marks.push({ depth, isText: true });
            if (ch === "\\" && quote !== "#") {
                marks.push({ depth, isText: true });
                i++;
            } else if (ch === quote) quote = "";
            continue;
        }
        if (CLOSE.includes(ch)) depth--;
        marks.push({ depth, isText: ch === '"' || ch === "'" || ch === "#" });
        if (OPEN.includes(ch)) depth++;
        if (ch === '"' || ch === "'" || ch === "#") quote = ch;
    }
    return marks;
}

/** Items of an argument list or a literal. The commas of `lambda a, b:` and `for k, v in` separate nothing. */
function splitAtCommas(text: string): string[] {
    const marks = scan(text);
    const items: string[] = [];
    let start = 0;
    let isNaming = false;
    for (let i = 0; i < text.length; i++) {
        if (marks[i].isText || marks[i].depth !== 0) continue;
        const isWordStart = !/\w/.test(text[i - 1] ?? "");
        if (isWordStart && /^(lambda|for)\b/.test(text.slice(i))) isNaming = true;
        else if (text[i] === ":" || (isWordStart && /^in\b/.test(text.slice(i)))) isNaming = false;
        else if (text[i] === "," && !isNaming) {
            items.push(text.slice(start, i + 1).trim());
            start = i + 1;
        }
    }
    const last = text.slice(start).trim();
    return last ? [...items, last] : items;
}

/** `x for x in y if z` and `a if b else c`, cut in front of each keyword. */
function splitAtKeywords(text: string): string[] {
    const marks = scan(text);
    const all = [...text.matchAll(/ (?=(?:for|if|else|and|or) )/g)]
        .map((m) => m.index)
        .filter((i) => !marks[i].isText && marks[i].depth === 0);
    // In a comprehension, whatever comes before the first `for` is one expression.
    const firstFor = all.findIndex((i) => text.startsWith(" for ", i));
    const cuts = firstFor >= 0 ? all.slice(firstFor) : all;
    return [0, ...cuts].map((cut, i) => text.slice(cut, cuts[i]).trim());
}

/** Breaks code that sits inside open brackets, where Python allows a new line anywhere. */
function breakInside(text: string, indent: string, width: number): string[] {
    if (indent.length + text.length <= width) return [indent + text];
    const items = splitAtCommas(text);
    if (items.length > 1) return items.flatMap((item) => breakInside(item, indent, width));
    const parts = splitAtKeywords(text);
    if (parts.length > 1) {
        const isComprehension = /^(async )?for /.test(parts[1]);
        return parts.flatMap((part, i) => breakInside(part, i > 0 && !isComprehension ? `${indent}    ` : indent, width));
    }
    return breakAtBrackets(text, indent, width);
}

/** `head(` / contents / `)tail`, around the longest pair of brackets. */
function breakAtBrackets(text: string, indent: string, width: number): string[] {
    const marks = scan(text);
    let best = { open: -1, close: -1 };
    let open = -1;
    for (let i = 0; i < text.length; i++) {
        if (marks[i].isText || marks[i].depth !== 0) continue;
        // Not around an index: nums[i + 1] stays whole.
        if (OPEN.includes(text[i])) open = text[i] === "[" && /[\w)\]]/.test(text[i - 1] ?? "") ? -1 : i;
        else if (CLOSE.includes(text[i]) && open >= 0) {
            if (i - open > best.close - best.open) best = { open, close: i };
            open = -1;
        }
    }
    // A pair this short frees no room.
    if (best.close - best.open < 6) return [indent + text];
    return [
        indent + text.slice(0, best.open + 1),
        ...breakInside(text.slice(best.open + 1, best.close).trim(), `${indent}    `, width),
        indent + text.slice(best.close),
    ];
}

function breakLine(line: string, width: number, isInside: boolean): string[] {
    if (line.length <= width) return [line];
    const indent = line.match(/^\s*/)![0];
    const text = line.slice(indent.length);
    const marks = scan(text);

    const hash = [...text].findIndex((ch, i) => ch === "#" && marks[i].isText && !marks[i - 1]?.isText);
    if (hash === 0) return [line];
    if (hash > 0) return [indent + text.slice(hash), ...breakLine(indent + text.slice(0, hash).trimEnd(), width, isInside)];

    if (isInside) return breakInside(text, indent, width);
    if (COMPOUND.test(text)) {
        const colon = [...text].findIndex((ch, i) => ch === ":" && !marks[i].isText && marks[i].depth === 0);
        const body = text.slice(colon + 1).trim();
        if (colon > 0 && body) {
            return [indent + text.slice(0, colon + 1), `${indent}    ${body}`].flatMap((part) => breakLine(part, width, false));
        }
    }
    return breakAtBrackets(text, indent, width);
}

/**
 * Fits Python code to a narrow screen with line breaks a person would choose. Breaks only where
 * Python allows them, so the result is the same program. A line without such a place stays long.
 */
export function breakLongLines(code: string, width: number): string {
    if (/"""|'''/.test(code)) return code;
    let depth = 0;
    return code.split("\n").flatMap((line) => {
        const result = breakLine(line, width, depth > 0);
        const marks = scan(line);
        [...line].forEach((ch, i) => {
            if (marks[i].isText) return;
            if (OPEN.includes(ch)) depth++;
            else if (CLOSE.includes(ch)) depth--;
        });
        return result;
    }).join("\n");
}
