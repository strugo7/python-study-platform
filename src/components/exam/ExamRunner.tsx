"use client";

import { useCallback, useState, type ReactNode } from "react";
import AnswerSheet from "./AnswerSheet";
import ExamQuestion from "./ExamQuestion";
import ExamTimer from "./ExamTimer";
import type { ExamItem } from "./types";

interface ExamRunnerProps {
    title: string;
    items: ExamItem[];
    /** With a time limit, answers and explanations stay hidden until the end. */
    durationMs?: number;
    /** Buttons and links of the results. */
    resultActions: ReactNode;
}

const goTo = (number: number) => {
    const question = document.getElementById(`question-${number}`);
    question?.scrollIntoView();
    question?.focus({ preventScroll: true });
};

/** The red circle a teacher draws around the grade. */
function Grade({ value }: { value: number }) {
    return (
        <p className="relative shrink-0 w-48 h-36 flex items-center justify-center text-error font-display font-black text-7xl tabular-nums">
            <svg viewBox="0 0 190 140" aria-hidden="true" className="absolute inset-0 w-full h-full">
                <path
                    d="M168 42 C140 4 44 2 18 52 C-4 100 60 136 112 130 C170 124 196 74 160 34 C146 20 120 12 98 12"
                    fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"
                />
            </svg>
            <span className="sr-only">הציון: </span>{value}
        </p>
    );
}

/** One exam form, from first mark to grade. Remount it (change its key) for a new one. */
export default function ExamRunner({ title, items, durationMs, resultActions }: ExamRunnerProps) {
    const [answers, setAnswers] = useState<Record<string, number>>({});
    const [checked, setChecked] = useState<Record<string, boolean>>({});
    const [isDone, setIsDone] = useState(false);
    const [onlyMistakes, setOnlyMistakes] = useState(true);

    const finish = useCallback(() => {
        setIsDone(true);
        window.scrollTo(0, 0);
    }, []);

    const select = (key: string, index: number) => setAnswers({ ...answers, [key]: index });
    const isTimed = durationMs !== undefined;
    const numbered = items.map((item, i) => ({ item, number: i + 1, isCorrect: answers[item.key] === item.correct }));
    const mistakes = numbered.filter((q) => !q.isCorrect);
    const correctCount = items.length - mistakes.length;
    const shown = isDone && onlyMistakes && mistakes.length > 0 ? mistakes : numbered;

    const filterClass = (active: boolean) =>
        `min-h-11 px-4 rounded-lg transition-colors ${active ? "bg-primary text-on-primary font-bold" : "bg-surface-container-high hover:bg-surface-container-highest"}`;

    return (
        <div className="flex-1 bg-desk">
            <div className="max-w-[1360px] mx-auto lg:px-8 lg:py-8 grid lg:grid-cols-[minmax(0,1fr)_15rem] items-start gap-7">
                <main className="paper min-w-0 px-5 sm:px-8 lg:px-12 pt-8 lg:pt-10 pb-40 lg:pb-8">
                    <div className="flex flex-wrap items-center justify-between gap-6 mb-8">
                        <div>
                            <h1 className="font-display text-4xl lg:text-6xl font-black leading-none">{title}</h1>
                            <p className="mt-4 text-lg lg:text-xl">
                                {isDone
                                    ? `${correctCount} מתוך ${items.length} נכונות.${mistakes.length > 0 ? "" : " אין מה לתקן."}`
                                    : `${items.length} שאלות. ${isTimed ? "התשובות וההסברים מופיעים רק אחרי ההגשה." : "אפשר לבדוק כל תשובה מיד אחרי שמסמנים."}`}
                            </p>
                            {isDone && <div className="mt-6 flex flex-wrap gap-2.5">{resultActions}</div>}
                        </div>
                        {isDone && <Grade value={Math.round((correctCount / items.length) * 100)} />}
                    </div>

                    {isDone && mistakes.length > 0 && (
                        <div role="group" aria-label="אילו שאלות להציג" className="flex gap-2 mb-8">
                            <button type="button" aria-pressed={onlyMistakes} onClick={() => setOnlyMistakes(true)} className={filterClass(onlyMistakes)}>
                                לתיקון, {mistakes.length}
                            </button>
                            <button type="button" aria-pressed={!onlyMistakes} onClick={() => setOnlyMistakes(false)} className={filterClass(!onlyMistakes)}>
                                כל השאלות, {items.length}
                            </button>
                        </div>
                    )}

                    <ol>
                        {shown.map(({ item, number }) => (
                            <ExamQuestion
                                key={item.key}
                                item={item}
                                number={number}
                                selected={answers[item.key]}
                                revealed={isDone || Boolean(checked[item.key])}
                                onSelect={(i) => select(item.key, i)}
                                onCheck={isTimed ? undefined : () => setChecked({ ...checked, [item.key]: true })}
                            />
                        ))}
                    </ol>
                </main>

                {isDone ? (
                    <aside aria-label="סיכום" className="paper hidden lg:block sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto p-6">
                        <h2 className="mb-3 font-display text-2xl font-bold">דף תשובות</h2>
                        <ol>
                            {numbered.map(({ item, number, isCorrect }) => (
                                <li key={item.key}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (isCorrect) setOnlyMistakes(false);
                                            // After the full list is on the page.
                                            requestAnimationFrame(() => goTo(number));
                                        }}
                                        className={`w-full min-h-8 px-1 flex items-center justify-between rounded-md hover:bg-surface-container-high ${isCorrect ? "" : "text-error font-bold"}`}
                                    >
                                        <span className="tabular-nums">{number}</span>
                                        <span>{isCorrect ? "נכון" : "לתיקון"}</span>
                                    </button>
                                </li>
                            ))}
                        </ol>
                    </aside>
                ) : (
                    <AnswerSheet
                        items={items}
                        answers={answers}
                        checked={checked}
                        timer={isTimed && <ExamTimer durationMs={durationMs} onTimeUp={finish} />}
                        onSelect={select}
                        onGoTo={goTo}
                        onSubmit={finish}
                    />
                )}
            </div>
        </div>
    );
}
