"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import CodeLines from "@/components/CodeLines";
import MemoryDiagram from "./MemoryDiagram";
import type { InteractiveCode } from "@/data/curriculum.types";
import { fixCodeDirection } from "@/utils/bidi";
import { stepObjects } from "@/utils/stepObjects";
import { traceBranches } from "@/utils/traceBranches";

const PLAY_MS = 1800;
const buttonBase = "min-h-12 px-4 rounded-lg transition-colors disabled:opacity-40";
const quiet = `${buttonBase} bg-surface-container-highest text-on-surface hover:bg-outline-variant`;

export default function Simulator({ example }: { example: InteractiveCode }) {
    const needsInput = !example.steps?.length;
    const [age, setAge] = useState(needsInput ? 16 : undefined);
    const [index, setIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const codeRef = useRef<HTMLDivElement>(null);

    const steps = useMemo(
        () => (age === undefined ? example.steps ?? [] : traceBranches(example.code, age)),
        [example, age]
    );
    const step = steps[index];
    const isLast = index === steps.length - 1;
    const playing = isPlaying && !isLast;

    useEffect(() => {
        if (!playing) return;
        const id = setTimeout(() => setIndex(index + 1), PLAY_MS);
        return () => clearTimeout(id);
    }, [playing, index]);

    // Long programs scroll inside their own box; the page itself stays put.
    useEffect(() => {
        const box = codeRef.current;
        const line = box?.querySelector<HTMLElement>("[aria-current=step]");
        if (box && line) box.scrollTop += line.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2;
    }, [index, steps]);

    if (!step) return null;

    const handleAge = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const value = Number(new FormData(event.currentTarget).get("age"));
        setAge(Math.trunc(value));
        setIndex(0);
        setIsPlaying(false);
    };

    return (
        <section aria-label={`סימולטור: ${example.title}`} className="rounded-2xl overflow-hidden bg-surface-container-lowest">
            {needsInput && (
                <form onSubmit={handleAge} className="flex flex-wrap items-center gap-3 px-5 py-4 bg-surface-container-high">
                    <label htmlFor="sim-age" className="text-on-surface">הכנס את גילך:</label>
                    <input
                        id="sim-age" name="age" type="number" step={1} required defaultValue={age} dir="ltr"
                        className="w-24 min-h-12 px-3 rounded-lg border border-[rgb(var(--outline-rgb))] bg-surface-container-lowest text-on-surface font-mono"
                    />
                    <button type="submit" className={quiet}>להריץ עם הגיל הזה</button>
                </form>
            )}
            <div dir="ltr" className="grid md:grid-cols-2">
                <div ref={codeRef} className="min-w-0 max-h-80 md:max-h-[30rem] overflow-y-auto">
                    <CodeLines code={example.code} currentLine={step.lineNumber} className="text-sm leading-8" />
                </div>
                <div className="min-w-0 min-h-72 p-6 flex flex-col justify-between gap-6 bg-surface-container-low">
                    <div>
                        {step.callStack && step.callStack.length > 1 && (
                            <p className="mb-4 text-sm text-on-surface-variant font-mono">{step.callStack.join(" → ")}</p>
                        )}
                        {step.variables.length > 0
                            ? <MemoryDiagram objects={stepObjects(step, steps[index - 1])} />
                            : <p dir="rtl" className="text-on-surface-variant">עדיין אין משתנים בזיכרון.</p>}
                    </div>
                    {step.output.length > 0 && (
                        <div>
                            <h4 dir="rtl" className="mb-1.5 text-sm font-bold text-on-surface">הפלט עד עכשיו</h4>
                            <pre className="p-3 rounded-lg bg-surface-container-lowest text-sm leading-6 font-mono text-on-surface whitespace-pre-wrap">
                                {step.output.map((line, i) => <bdi key={i} className="block text-left">{fixCodeDirection(line)}</bdi>)}
                            </pre>
                        </div>
                    )}
                </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 bg-[var(--surface-container)]">
                <div aria-live={playing ? "off" : "polite"} className="flex-1 basis-64 min-h-14 flex flex-col justify-center">
                    <p className="text-on-surface">{fixCodeDirection(step.description ?? "")}</p>
                    <p className="text-sm text-on-surface-variant">צעד {index + 1} מתוך {steps.length}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setIsPlaying(!playing)} disabled={isLast} className={quiet}>
                        {playing ? "לעצור" : "להריץ לבד"}
                    </button>
                    <button type="button" onClick={() => { setIndex(index - 1); setIsPlaying(false); }} disabled={index === 0} className={quiet}>הקודם</button>
                    <button
                        type="button"
                        onClick={() => { setIndex(isLast ? 0 : index + 1); setIsPlaying(false); }}
                        className={`${buttonBase} px-5 bg-primary hover:bg-primary-hover text-on-primary font-bold`}
                    >
                        {isLast ? "מההתחלה" : "הצעד הבא"}
                    </button>
                </div>
            </div>
        </section>
    );
}
