"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import ButtonLink, { buttonStyles } from "@/components/ButtonLink";
import ExamRunner from "@/components/exam/ExamRunner";
import type { ExamItem } from "@/components/exam/types";
import { questionBank } from "@/data/examQuestions";

const QUESTIONS_PER_EXAM = 20;

/** The exam number is the seed, so the same number always gives the same exam. */
function buildExam(examNumber: number): ExamItem[] {
    const random = (seed: number) => {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    };
    const shuffle = <T,>(list: T[], seed: number) => {
        const shuffled = [...list];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(random(seed + i) * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    };
    return shuffle(questionBank, examNumber * 1000).slice(0, QUESTIONS_PER_EXAM).map((q) => {
        // In the bank most right answers sit at ב, so their order is mixed too.
        const options = shuffle(q.options, examNumber * 1000 + q.id * 10);
        return {
            key: `bank:${q.id}`,
            question: q.question,
            code: q.code,
            options,
            correct: options.indexOf(q.options[q.correctAnswer]),
            explanation: q.explanation,
            concepts: q.trapProfile ? [q.category, q.trapProfile] : [q.category],
        };
    });
}

function AdvancedExamContent() {
    const examNumber = Math.max(1, parseInt(useSearchParams().get("exam") ?? "1") || 1);
    const [attempt, setAttempt] = useState(0);
    const items = useMemo(() => buildExam(examNumber), [examNumber]);

    return (
        <ExamRunner
            key={`${examNumber}-${attempt}`}
            title={`מבחן מתחלף ${examNumber}`}
            items={items}
            resultActions={
                <>
                    <ButtonLink href={`/exam/advanced?exam=${examNumber + 1}`} variant="primary">להרכב הבא</ButtonLink>
                    <button type="button" onClick={() => setAttempt(attempt + 1)} className={buttonStyles.secondary}>לעשות שוב</button>
                    <ButtonLink href="/exam/final">למאגר המבחנים</ButtonLink>
                </>
            }
        />
    );
}

export default function AdvancedExamPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <Suspense>
                <AdvancedExamContent />
            </Suspense>
        </div>
    );
}
