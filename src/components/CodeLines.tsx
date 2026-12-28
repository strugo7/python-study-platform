import { splitHebrewRuns } from "@/utils/bidi";

interface CodeLinesProps {
    code: string;
    /** 1-based line to highlight. */
    currentLine?: number;
    /** The current line is where the program failed. */
    isError?: boolean;
    className?: string;
    /** Just the code on the page: no box and no line numbers. */
    bare?: boolean;
}

export default function CodeLines({ code, currentLine, isError = false, className = "text-[15px] sm:text-base leading-8", bare = false }: CodeLinesProps) {
    return (
        <pre dir="ltr" className={`overflow-x-hidden font-mono text-on-surface ${bare ? "" : "rounded-xl py-5 bg-surface-container-lowest"} ${className}`}>
            <code className="block">
                {code.split("\n").map((line, i) => {
                    // A line that is still too long wraps, and its rest is indented under it.
                    const hang = `${line.length - line.trimStart().length + 4}ch`;
                    const isCurrent = currentLine === i + 1;
                    return (
                        <span
                            key={i}
                            aria-current={isCurrent ? "step" : undefined}
                            className={`flex ${bare ? "" : "px-5 sm:px-6"} ${isCurrent ? (isError ? "bg-error/25" : "bg-primary/20") : ""}`}
                        >
                            {!bare && (
                                <span aria-hidden="true" className={`w-9 shrink-0 select-none ${isCurrent ? (isError ? "text-error" : "text-primary") : "text-on-surface-variant/70"}`}>
                                    {i + 1}
                                </span>
                            )}
                            <span className="min-w-0 flex-1 whitespace-pre-wrap break-words" style={{ paddingLeft: hang, textIndent: `-${hang}` }}>
                                {splitHebrewRuns(line).map((part, j) => (part.hebrew ? <bdi key={j}>{part.text}</bdi> : part.text))}
                                {line === "" && " "}
                            </span>
                        </span>
                    );
                })}
            </code>
        </pre>
    );
}
