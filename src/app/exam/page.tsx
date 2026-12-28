"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import ButtonLink, { buttonStyles } from "@/components/ButtonLink";
import ExamRunner from "@/components/exam/ExamRunner";
import type { ExamItem } from "@/components/exam/types";
import { getRandomExamQuestions, getQuestionsByModule, getModuleById, getAllModules } from "@/data/curriculumLoader";
import type { PracticeQuestion } from "@/data/curriculum.types";

function toItem(q: PracticeQuestion): ExamItem {
    return {
        key: q.id,
        question: q.question_text,
        code: q.code,
        options: q.options.map((o) => o.text),
        correct: q.options.findIndex((o) => o.id === q.correct_answer),
        explanation: q.explanation,
        concepts: q.cumulative_concepts,
    };
}

function PracticeRun({ moduleId, onRestart }: { moduleId?: number; onRestart: () => void }) {
    const [items] = useState(() => (moduleId ? getQuestionsByModule(moduleId) : getRandomExamQuestions(10)).map(toItem));
    const title = moduleId ? getModuleById(moduleId)?.title : "תרגול אקראי";

    if (items.length === 0 || !title) {
        return (
            <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-14">
                <h1 className="font-display text-4xl font-black mb-6">אין שאלות למודול הזה</h1>
                <ButtonLink href="/exam" variant="primary">לתרגול אקראי</ButtonLink>
            </main>
        );
    }

    return (
        <ExamRunner
            title={title}
            items={items}
            resultActions={
                <>
                    <button type="button" onClick={onRestart} className={buttonStyles.primary}>
                        {moduleId ? "לתרגל שוב" : "עשר שאלות חדשות"}
                    </button>
                    {moduleId && <ButtonLink href={`/learn/${moduleId}`}>לשיעור</ButtonLink>}
                    <ButtonLink href="/">לדף הבית</ButtonLink>
                </>
            }
        />
    );
}

function PracticeContent() {
    const moduleParam = useSearchParams().get("module");
    const [attempt, setAttempt] = useState(0);
    const chip = (active: boolean) =>
        `block px-4 py-2 rounded-lg text-sm transition-colors ${active ? "bg-primary text-on-primary font-bold" : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"}`;

    return (
        <>
            <nav aria-label="בחירת מודול לתרגול" className="border-b border-border-dark">
                <ul className="flex gap-1 overflow-x-auto max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-2.5 whitespace-nowrap">
                    <li>
                        <Link href="/exam" aria-current={moduleParam ? undefined : "page"} className={chip(!moduleParam)}>כל השאלות</Link>
                    </li>
                    {getAllModules().map((m) => {
                        const active = moduleParam === String(m.id);
                        return (
                            <li key={m.id}>
                                <Link href={`/exam?module=${m.id}`} aria-current={active ? "page" : undefined} className={chip(active)}>
                                    {m.id}. {m.title}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>
            {/* A new key is a fresh run: another module, or another attempt. */}
            <PracticeRun
                key={`${moduleParam}-${attempt}`}
                moduleId={moduleParam ? parseInt(moduleParam) : undefined}
                onRestart={() => setAttempt(attempt + 1)}
            />
        </>
    );
}

export default function ExamPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <Suspense>
                <PracticeContent />
            </Suspense>
        </div>
    );
}
