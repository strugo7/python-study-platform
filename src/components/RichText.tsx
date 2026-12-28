import { Fragment } from "react";
import { fixCodeDirection, renderNewlines } from "@/utils/bidi";

// `code`, and **bold** only around Hebrew so that Python's ** operator is left alone.
const MARKS = /(`[^`\n]+`|\*\*[^*\n]*[\u0590-\u05FF][^*\n]*\*\*)/;

/** Question and explanation text: newlines, `code`, **bold** and code direction inside Hebrew. */
export default function RichText({ children, raw = false }: { children: string; /** Keep a written \n as it is. */ raw?: boolean }) {
    return (raw ? children : renderNewlines(children)).split(MARKS).map((part, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{fixCodeDirection(part)}</Fragment>;
        if (part.startsWith("`")) {
            return (
                <code key={i} dir="auto" className="px-1.5 py-0.5 rounded-md bg-surface-container-lowest text-primary font-mono text-[0.9em]">
                    {part.slice(1, -1)}
                </code>
            );
        }
        return <strong key={i}>{fixCodeDirection(part.slice(2, -2))}</strong>;
    });
}
