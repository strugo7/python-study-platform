"use client";

import { useState } from "react";
import Header from "@/components/Header";
import ButtonLink, { buttonStyles } from "@/components/ButtonLink";
import ExamRunner from "@/components/exam/ExamRunner";
import type { ExamItem } from "@/components/exam/types";
import { timedExam, shuffleExamAnswers, EXAM_DURATION_MS } from "@/data/timedExam";

const RULES = [
    "הטיימר מתחיל בלחיצה ולא נעצר עד ההגשה.",
    "אפשר לדלג בין שאלות ולשנות תשובות עד הסוף.",
    "התשובות, ההסברים והציון מופיעים רק אחרי ההגשה.",
    "רענון או סגירה של הדף מאפסים את המבחן.",
];

export default function TimedExamPage() {
    const [items, setItems] = useState<ExamItem[] | null>(null);

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            {items ? (
                <ExamRunner
                    title="מבחן סיום"
                    items={items}
                    durationMs={EXAM_DURATION_MS}
                    resultActions={
                        <>
                            <ButtonLink href="/exam/final" variant="primary">למאגר המבחנים</ButtonLink>
                            <ButtonLink href="/">לדף הבית</ButtonLink>
                        </>
                    }
                />
            ) : (
                <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 lg:pt-20 pb-16">
                    <div className="grid lg:grid-cols-2 gap-10 lg:gap-12">
                        <div>
                            <h1 className="font-display text-6xl lg:text-8xl font-black leading-none text-on-surface">מבחן סיום</h1>
                            <p className="mt-6 text-2xl text-on-surface">שעתיים, {timedExam.length} שאלות מכל החומר.</p>
                        </div>
                        <div className="flex flex-col items-start gap-8">
                            <div>
                                <h2 className="font-display text-xl font-bold mb-3 text-on-surface">לפני שמתחילים</h2>
                                <ul className="flex flex-col gap-2.5 list-disc ps-5 marker:text-primary text-lg text-on-surface">
                                    {RULES.map((rule) => <li key={rule}>{rule}</li>)}
                                </ul>
                            </div>
                            <div className="flex flex-wrap gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => setItems(shuffleExamAnswers(timedExam).questions.map((q) => ({ ...q, key: `timed:${q.id}` })))}
                                    className={buttonStyles.primary}
                                >
                                    להתחיל, הטיימר רץ
                                </button>
                                <ButtonLink href="/exam/final">למאגר המבחנים</ButtonLink>
                            </div>
                        </div>
                    </div>
                </main>
            )}
        </div>
    );
}
