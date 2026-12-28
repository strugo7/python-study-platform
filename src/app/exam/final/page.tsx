"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import ButtonLink, { buttonStyles } from "@/components/ButtonLink";
import ExamRunner from "@/components/exam/ExamRunner";
import { getShuffledExam, getAllFinalExams, type FinalExam } from "@/data/finalExams";
import { timedExam } from "@/data/timedExam";
import { questionBank } from "@/data/examQuestions";

const TOPIC_PREFIX = "תרגול נושא: ";

function ExamGrid({ exams }: { exams: FinalExam[] }) {
    return (
        <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {exams.map((exam) => (
                <li
                    key={exam.id}
                    className="group relative flex flex-col gap-3 min-h-44 p-5 rounded-xl bg-[var(--surface-container)] hover:bg-surface-container-highest focus-within:bg-surface-container-highest transition-colors"
                >
                    <h3 className="font-display text-xl font-bold leading-tight text-on-surface">
                        <Link href={`/exam/final?id=${exam.id}`} className="after:absolute after:inset-0 after:rounded-xl group-hover:text-primary transition-colors">
                            {exam.title.replace(TOPIC_PREFIX, "")}
                        </Link>
                    </h3>
                    <p className="text-on-surface-variant leading-relaxed">{exam.description}</p>
                    <p className="mt-auto pt-3 text-sm text-on-surface">{exam.questions.length} שאלות, רמה {exam.difficulty}</p>
                </li>
            ))}
        </ol>
    );
}

function Library() {
    const exams = getAllFinalExams();
    const topics = exams.filter((e) => e.title.startsWith(TOPIC_PREFIX));
    const full = exams.filter((e) => !topics.includes(e));
    const total = exams.reduce((sum, e) => sum + e.questions.length, 0);

    return (
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 lg:pt-14 pb-16">
            <h1 className="font-display text-5xl lg:text-7xl font-black leading-none text-on-surface">מאגר מבחנים</h1>
            <p className="mt-4 text-lg text-on-surface-variant">
                {full.length} מבחנים מסכמים ו־{topics.length} תרגולים לפי נושא, {total} שאלות.
            </p>

            <section className="mt-10 p-6 lg:p-8 rounded-xl bg-primary text-on-primary flex flex-wrap items-center justify-between gap-6">
                <div>
                    <h2 className="font-display text-2xl lg:text-3xl font-black">מבחן סיום עם טיימר</h2>
                    <p className="mt-1 text-lg">שעתיים, {timedExam.length} שאלות, תשובות רק בסוף. הכי קרוב למבחן האמיתי.</p>
                </div>
                <Link href="/exam/timed" className="px-6 py-3.5 rounded-lg bg-background-dark text-on-surface text-lg font-bold hover:bg-surface-container-highest transition-colors">
                    למבחן הסיום
                </Link>
            </section>

            <section className="mt-14">
                <h2 className="font-display text-3xl font-bold text-on-surface">מבחנים מסכמים</h2>
                <p className="mt-1 mb-5 text-on-surface-variant">בלי הגבלת זמן, עם הסבר אחרי כל שאלה.</p>
                <ExamGrid exams={full} />
            </section>

            <section className="mt-14">
                <h2 className="font-display text-3xl font-bold text-on-surface mb-5">תרגול לפי נושא</h2>
                <ExamGrid exams={topics} />
            </section>

            <section className="mt-14 flex flex-wrap items-center justify-between gap-6 p-6 rounded-xl bg-[var(--surface-container)]">
                <div>
                    <h2 className="font-display text-2xl font-bold text-on-surface">מבחן מתחלף</h2>
                    <p className="mt-1 text-on-surface-variant">20 שאלות מתוך מאגר מלכודות של {questionBank.length}. כל פעם הרכב אחר.</p>
                </div>
                <ButtonLink href="/exam/advanced">למבחן מתחלף</ButtonLink>
            </section>
        </main>
    );
}

function FinalExamRun({ examId, onRestart }: { examId: string; onRestart: () => void }) {
    const [exam] = useState(() => getShuffledExam(examId));

    if (!exam) {
        return (
            <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-14">
                <h1 className="font-display text-4xl font-black mb-6">המבחן הזה לא נמצא</h1>
                <ButtonLink href="/exam/final" variant="primary">למאגר המבחנים</ButtonLink>
            </main>
        );
    }

    return (
        <ExamRunner
            title={exam.title}
            items={exam.questions.map((q) => ({ ...q, key: `${examId}:${q.id}` }))}
            resultActions={
                <>
                    <button type="button" onClick={onRestart} className={buttonStyles.primary}>לעשות שוב</button>
                    <ButtonLink href="/exam/final">למאגר המבחנים</ButtonLink>
                </>
            }
        />
    );
}

function FinalExamContent() {
    const examId = useSearchParams().get("id");
    const [attempt, setAttempt] = useState(0);
    if (!examId) return <Library />;
    return <FinalExamRun key={`${examId}-${attempt}`} examId={examId} onRestart={() => setAttempt(attempt + 1)} />;
}

export default function FinalExamPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <Suspense>
                <FinalExamContent />
            </Suspense>
        </div>
    );
}
