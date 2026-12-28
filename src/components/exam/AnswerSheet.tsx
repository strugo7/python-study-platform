"use client";

import { useState, type ReactNode } from "react";
import Bubble from "./Bubble";
import type { ExamItem } from "./types";

interface AnswerSheetProps {
    items: ExamItem[];
    answers: Record<string, number>;
    checked: Record<string, boolean>;
    timer?: ReactNode;
    onSelect: (key: string, index: number) => void;
    onGoTo: (number: number) => void;
    onSubmit: () => void;
}

/** The sheet beside the paper. On phones it is a bar at the bottom that opens up. */
export default function AnswerSheet({ items, answers, checked, timer, onSelect, onGoTo, onSubmit }: AnswerSheetProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isConfirming, setIsConfirming] = useState(false);
    const empty = items.flatMap((q, i) => (answers[q.key] === undefined ? [i + 1] : []));

    const goTo = (number: number) => {
        setIsOpen(false);
        setIsConfirming(false);
        onGoTo(number);
    };

    return (
        <aside
            aria-label="דף תשובות"
            className="paper fixed lg:sticky bottom-0 inset-x-0 lg:inset-x-auto lg:bottom-auto lg:top-20 z-40 lg:z-auto max-h-[75dvh] lg:max-h-[calc(100dvh-6rem)] flex flex-col gap-3 px-5 lg:px-6 py-3 lg:py-6 max-lg:border-t-2 border-on-surface"
        >
            <div className="flex lg:flex-col items-center lg:items-start justify-between gap-x-4 gap-y-1">
                {timer}
                <p className="max-lg:text-sm whitespace-nowrap">סומנו {items.length - empty.length} מתוך {items.length}</p>
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    aria-expanded={isOpen}
                    className="lg:hidden min-h-11 px-3 rounded-lg bg-surface-container-high font-bold text-sm whitespace-nowrap"
                >
                    {isOpen ? "לסגור" : "דף תשובות"}
                </button>
            </div>

            <ol className={`${isOpen ? "" : "max-lg:hidden"} min-h-0 overflow-y-auto flex flex-col gap-1`}>
                {items.map((q, i) => (
                    <li key={q.key} className="flex items-center gap-2 lg:gap-1.5">
                        <button
                            type="button"
                            onClick={() => goTo(i + 1)}
                            aria-label={`לשאלה ${i + 1}, ${answers[q.key] === undefined ? "ריקה" : "סומנה"}`}
                            className={`w-9 h-10 lg:h-7 shrink-0 rounded-md text-start ps-1 tabular-nums hover:bg-surface-container-highest ${answers[q.key] === undefined ? "" : "font-bold"}`}
                        >
                            {i + 1}
                        </button>
                        {/* A shortcut for the mouse. The radio buttons on the paper are the accessible controls. */}
                        <span aria-hidden="true" className="flex gap-3 lg:gap-1.5">
                            {q.options.map((_, k) => (
                                <button
                                    key={k}
                                    type="button"
                                    tabIndex={-1}
                                    disabled={checked[q.key]}
                                    onClick={() => onSelect(q.key, k)}
                                    className="rounded-full enabled:hover:bg-surface-container-highest"
                                >
                                    <Bubble index={k} isFilled={answers[q.key] === k} className="size-10 lg:size-7 text-lg lg:text-sm" />
                                </button>
                            ))}
                        </span>
                    </li>
                ))}
            </ol>

            {isConfirming && empty.length > 0 ? (
                <div role="alert" className="flex flex-col gap-2">
                    <p className="font-bold">{empty.length === 1 ? "שאלה אחת עדיין ריקה." : `${empty.length} שאלות עדיין ריקות.`}</p>
                    <button type="button" onClick={() => goTo(empty[0])} className="min-h-11 px-4 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-bold transition-colors">
                        לשאלה {empty[0]}
                    </button>
                    <button type="button" onClick={onSubmit} className="min-h-11 px-4 rounded-lg bg-surface-container-high hover:bg-surface-container-highest transition-colors">
                        להגיש בכל זאת
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => (empty.length > 0 ? setIsConfirming(true) : onSubmit())}
                    className="shrink-0 min-h-12 px-4 bg-primary hover:bg-primary-hover text-on-primary text-lg font-bold transition-colors"
                >
                    להגיש את המבחן
                </button>
            )}
        </aside>
    );
}
