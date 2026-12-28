"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import CodeLines from "@/components/CodeLines";
import RichText from "@/components/RichText";
import ButtonLink, { buttonStyles } from "@/components/ButtonLink";
import MemoryStage from "./MemoryStage";
import type { Scene, Step } from "./types";

type Slide =
    | { kind: "idea" | "rule"; scene: number }
    | { kind: "step"; scene: number; step: number }
    | { kind: "end"; scene: number };

interface SlidePlayerProps {
    moduleId: number;
    title: string;
    scenes: Scene[];
    firstScene: number;
    next?: { id: number; title: string };
}

const HEBREW = /[\u0590-\u05FF]/;
const quiet = `${buttonStyles.secondary} disabled:opacity-40`;

function Question({ step, choice, onChoose }: { step: Step; choice?: number; onChoose: (i: number) => void }) {
    const isAnswered = choice !== undefined;
    return (
        <div>
            <p className="mb-4 text-xl lg:text-2xl font-bold text-on-surface"><RichText raw>{step.t}</RichText></p>
            <div role="group" aria-label="תשובות" className="flex flex-wrap gap-2">
                {step.q!.map((option, i) => {
                    const isRight = i === step.a;
                    const tone = !isAnswered
                        ? "bg-surface-container-highest hover:bg-outline-variant text-on-surface"
                        : isRight
                            ? "bg-info text-[var(--background-dark)] font-bold"
                            : i === choice
                                ? "bg-error/20 text-on-surface outline-2 outline-error"
                                : "bg-surface-container-high text-on-surface-variant";
                    return (
                        <button
                            key={option}
                            type="button"
                            dir="auto"
                            disabled={isAnswered}
                            onClick={() => onChoose(i)}
                            className={`min-h-12 px-5 py-2.5 rounded-lg text-lg text-start whitespace-pre-wrap transition-colors ${HEBREW.test(option) ? "" : "font-mono"} ${tone}`}
                        >
                            <RichText raw>{option}</RichText>
                        </button>
                    );
                })}
            </div>
            <p aria-live="polite" className="mt-3 min-h-7 text-on-surface">
                {isAnswered && (choice === step.a ? "נכון. בצעד הבא רואים למה." : "לא בדיוק. בצעד הבא רואים למה.")}
            </p>
        </div>
    );
}

export default function SlidePlayer({ moduleId, title, scenes, firstScene, next }: SlidePlayerProps) {
    const slides = useMemo<Slide[]>(() => [
        ...scenes.flatMap((scene, i): Slide[] => [
            { kind: "idea", scene: i },
            ...scene.steps.map((_, step): Slide => ({ kind: "step", scene: i, step })),
            { kind: "rule", scene: i },
        ]),
        { kind: "end", scene: scenes.length - 1 },
    ], [scenes]);
    const startOf = (scene: number) => slides.findIndex((s) => s.scene === scene);

    const [index, setIndex] = useState(() => startOf(firstScene));
    const [choices, setChoices] = useState<Record<number, number>>({});
    const codeRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLElement>(null);

    const slide = slides[index];
    const scene = scenes[slide.scene];
    const step = slide.kind === "step" ? scene.steps[slide.step] : undefined;
    const isWide = scene.code.split("\n").some((line) => line.length > 42);
    const go = (to: number) => setIndex(Math.min(slides.length - 1, Math.max(0, to)));

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const isOnControl = (event.target as HTMLElement).closest("button, a, select");
            // Hebrew reads right to left, so left is forward.
            if (event.key === "ArrowLeft" || event.key === "PageDown" || (event.key === " " && !isOnControl)) setIndex((i) => Math.min(slides.length - 1, i + 1));
            else if (event.key === "ArrowRight" || event.key === "PageUp") setIndex((i) => Math.max(0, i - 1));
            else return;
            event.preventDefault();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [slides.length]);

    // A refresh, or a shared link, opens the same topic.
    useEffect(() => {
        window.history.replaceState(null, "", `/slides/${moduleId}?topic=${slide.scene + 1}`);
    }, [moduleId, slide.scene]);

    useEffect(() => {
        const box = codeRef.current;
        const line = box?.querySelector<HTMLElement>("[aria-current=step]");
        if (box && line) box.scrollTop += line.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2;
    }, [index]);

    useEffect(() => { stageRef.current?.scrollTo(0, 0); }, [slide.scene, slide.kind]);

    const toggleFullscreen = () => {
        if (document.fullscreenElement) void document.exitFullscreen();
        else void document.documentElement.requestFullscreen?.();
    };

    const answered = Object.entries(choices);
    const right = answered.filter(([i, choice]) => {
        const s = slides[Number(i)];
        return s.kind === "step" && scenes[s.scene].steps[s.step].a === choice;
    }).length;
    const questionCount = scenes.reduce((sum, s) => sum + s.steps.filter((x) => x.q).length, 0);
    const nextLabel = slide.kind === "idea" ? "להריץ את הקוד"
        : slide.kind === "rule" ? (slide.scene === scenes.length - 1 ? "לסיום" : "לנושא הבא")
            : step?.q ? "להריץ ולראות" : "הצעד הבא";

    return (
        <div className="h-dvh flex flex-col bg-background-dark">
            <header className="shrink-0 px-4 sm:px-8 pt-3 pb-3">
                <div className="flex items-center gap-3">
                    <Link href={`/learn/${moduleId}`} aria-label="לצאת מהמצגת, חזרה לשיעור" className="flex items-center justify-center w-11 h-11 -ms-2 rounded-lg text-on-surface hover:bg-surface-container-high transition-colors">
                        <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg>
                    </Link>
                    <h1 className="font-display text-lg font-bold text-on-surface truncate">{title}</h1>
                    <label className="ms-auto min-w-0">
                        <span className="sr-only">נושא</span>
                        <select value={slide.scene} onChange={(e) => go(startOf(Number(e.target.value)))} className="w-full max-w-72 min-h-11 px-3 rounded-lg bg-surface-container-high text-on-surface truncate">
                            {scenes.map((s, i) => <option key={i} value={i}>{i + 1}. {s.title}</option>)}
                        </select>
                    </label>
                    <button type="button" onClick={toggleFullscreen} className="hidden md:block min-h-11 px-4 rounded-lg text-on-surface hover:bg-surface-container-high transition-colors">מסך מלא</button>
                </div>
                <div role="progressbar" aria-label="התקדמות במצגת" aria-valuemin={1} aria-valuemax={slides.length} aria-valuenow={index + 1} className="mt-3 flex gap-1">
                    {scenes.map((s, i) => {
                        const start = startOf(i);
                        const length = s.steps.length + 2;
                        const done = Math.min(1, Math.max(0, (index - start + 1) / length));
                        return (
                            <span key={i} className="h-1 rounded-full overflow-hidden bg-surface-container-highest" style={{ flexGrow: length }}>
                                <span className="block h-full bg-primary transition-[width] duration-200" style={{ width: `${done * 100}%` }} />
                            </span>
                        );
                    })}
                </div>
            </header>

            <main ref={stageRef} className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8">
                {slide.kind === "step" && step && (
                    <div className="min-h-full grid lg:grid-rows-[minmax(0,1fr)_auto] gap-3 lg:h-full">
                        <div dir="ltr" className={`min-h-0 grid gap-3 max-lg:contents ${isWide ? "lg:grid-cols-2" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"}`}>
                            <div ref={codeRef} className="max-lg:order-1 min-h-0 max-lg:max-h-52 overflow-y-auto rounded-xl bg-surface-container-lowest">
                                <CodeLines code={scene.code} currentLine={step.l} isError={!!step.e} className={isWide ? "text-sm leading-8 lg:text-base lg:leading-9" : "text-[15px] leading-8 lg:text-lg lg:leading-9"} />
                            </div>
                            <div className="max-lg:order-3 min-h-0 min-w-0 flex flex-col rounded-xl overflow-hidden bg-surface-container-low">
                                <div className="flex-1 min-h-44 overflow-auto p-5 lg:p-7">
                                    <MemoryStage key={slide.scene} step={step} previous={scene.steps[slide.step - 1]} />
                                </div>
                                {step.out && (
                                    <div className="shrink-0 max-h-40 overflow-y-auto px-5 lg:px-7 py-3 bg-surface-container-highest">
                                        <h3 dir="rtl" className="text-sm text-on-surface-variant">הפלט</h3>
                                        <pre className="font-mono text-base leading-7 text-on-surface whitespace-pre-wrap">
                                            {step.out.replace(/\n$/, "").split("\n").map((line, i) => <bdi key={i} className="block min-h-7 text-left">{line}</bdi>)}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="max-lg:order-2 lg:min-h-36 py-2 lg:py-4">
                            {step.q
                                ? <Question key={index} step={step} choice={choices[index]} onChoose={(i) => setChoices({ ...choices, [index]: i })} />
                                : (
                                    <div aria-live="polite">
                                        <p className="max-w-[68ch] text-xl lg:text-2xl leading-relaxed text-on-surface"><RichText raw>{step.t}</RichText></p>
                                        {step.r && <p className="mt-2 text-on-surface-variant">הערך שחוזר: <code className="font-mono text-primary">{step.r}</code></p>}
                                        {step.e && <p className="mt-2 text-error"><code className="font-mono break-words">{step.e}</code></p>}
                                    </div>
                                )}
                        </div>
                    </div>
                )}

                {(slide.kind === "idea" || slide.kind === "rule") && (
                    <div className="min-h-full flex flex-col justify-center max-w-5xl mx-auto py-8">
                        {slide.kind === "idea" ? (
                            <>
                                <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-black leading-[1.08] text-on-surface text-balance"><RichText raw>{scene.title}</RichText></h2>
                                <p className="mt-6 max-w-[42ch] text-xl sm:text-2xl lg:text-3xl leading-relaxed text-on-surface-variant"><RichText raw>{scene.idea}</RichText></p>
                            </>
                        ) : (
                            <div className="p-7 sm:p-12 rounded-2xl bg-surface-container-high">
                                <h2 className="text-xl text-primary font-bold">מה לזכור</h2>
                                <p className="mt-4 font-display text-2xl sm:text-4xl lg:text-5xl font-bold leading-snug text-on-surface text-balance"><RichText raw>{scene.rule}</RichText></p>
                            </div>
                        )}
                    </div>
                )}

                {slide.kind === "end" && (
                    <div className="min-h-full flex flex-col justify-center max-w-5xl mx-auto py-8">
                        <h2 className="font-display text-4xl sm:text-6xl font-black text-on-surface">סיימתם את המצגת</h2>
                        <p className="mt-5 text-xl sm:text-2xl text-on-surface-variant">
                            {answered.length > 0
                                ? `עניתם נכון על ${right} מתוך ${answered.length} שאלות${answered.length < questionCount ? `. במצגת יש ${questionCount}` : ""}.`
                                : `במצגת יש ${questionCount} שאלות. אפשר לחזור אליהן בכל רגע.`}
                        </p>
                        <div className="mt-8 flex flex-wrap gap-2.5">
                            <ButtonLink href={`/exam?module=${moduleId}`} variant="primary">לתרגל את הנושא</ButtonLink>
                            {next && <ButtonLink href={`/slides/${next.id}`}>למצגת הבאה: {next.title}</ButtonLink>}
                            <button type="button" onClick={() => { setChoices({}); go(0); }} className={buttonStyles.secondary}>מההתחלה</button>
                        </div>
                    </div>
                )}
            </main>

            <nav aria-label="מעבר בין שקופיות" className="shrink-0 flex items-center gap-2.5 px-4 sm:px-8 py-3 sm:py-4">
                <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className={quiet}>הקודם</button>
                <p className="flex-1 text-center text-sm sm:text-base text-on-surface-variant tabular-nums">
                    {slide.kind === "step" ? `צעד ${slide.step + 1} מתוך ${scene.steps.length}` : slide.kind === "end" ? "" : `נושא ${slide.scene + 1} מתוך ${scenes.length}`}
                </p>
                {slide.kind !== "end" && <button type="button" onClick={() => go(index + 1)} className={buttonStyles.primary}>{nextLabel}</button>}
            </nav>
        </div>
    );
}
