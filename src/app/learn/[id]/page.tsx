"use client";

import { use, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import ButtonLink, { buttonStyles } from "@/components/ButtonLink";
import Simulator from "@/components/memory/Simulator";
import type { Module } from "@/data/curriculum.types";
import RichText from "@/components/RichText";
import decks from "@/data/decks/index.json";
import { getModuleByStringId, getNextModule, getPreviousModule } from "@/data/curriculumLoader";
import { isolateHebrewInPre } from "@/utils/bidi";

function SummaryVideo({ module: lesson }: { module: Module }) {
    const [isMissing, setIsMissing] = useState(false);
    if (isMissing) {
        return <p className="p-6 rounded-xl bg-[var(--surface-container)] text-on-surface">סרטון הסיכום של המודול הזה עדיין לא זמין. כל החומר נמצא בפרקים.</p>;
    }
    return (
        <>
            <video className="w-full aspect-video rounded-xl bg-black" controls src={`/videos/module-${lesson.id}.mp4`} onError={() => setIsMissing(true)} />
            <p className="mt-4 text-on-surface-variant">סרטון סיכום בעברית על כל נושאי המודול, הופק באמצעות NotebookLM.</p>
        </>
    );
}

function Lesson({ lesson }: { lesson: Module }) {
    const sections = lesson.theory_sections ?? [];
    const example = lesson.interactive_code;
    const questionCount = (lesson.practice_questions?.length ?? 0) + (lesson.exam_prep_questions?.length ?? 0);
    const nextModule = getNextModule(lesson.id);
    const prevModule = getPreviousModule(lesson.id);

    const parts = [
        ...sections.map((s) => ({ id: s.id, title: s.title })),
        ...(example ? [{ id: "sim", title: "סימולטור" }] : []),
        { id: "video", title: "סיכום וידאו" },
    ];
    const [index, setIndex] = useState(0);
    const part = parts[index];
    const section = sections[index];

    const topics = (decks.find((d) => d.id === lesson.id)?.scenes ?? [])
        .map((scene, i) => ({ ...scene, number: i + 1 }));
    const partTopics = topics.filter((t) => t.section === part.id);

    const open = (next: number) => {
        setIndex(next);
        document.getElementById("part")?.scrollIntoView();
    };

    return (
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 lg:pt-14 pb-16">
            <div className="flex items-start gap-5 lg:gap-8">
                <span className="font-display text-5xl lg:text-8xl font-light leading-none text-primary tabular-nums">{lesson.id}</span>
                <div>
                    <h1 className="font-display text-4xl lg:text-7xl font-black leading-none text-on-surface">{lesson.title}</h1>
                    <p className="mt-3 text-lg text-on-surface-variant"><bdi>{lesson.subtitle}</bdi></p>
                </div>
            </div>

            <div id="part" className="mt-10 lg:mt-14 scroll-mt-20 grid lg:grid-cols-[250px_minmax(0,1fr)] items-start gap-8 lg:gap-14">
                <nav aria-label="פרקי השיעור" className="lg:sticky lg:top-24">
                    <label className="lg:hidden block">
                        <span className="block mb-2 font-bold text-on-surface">פרק</span>
                        <select
                            value={index}
                            onChange={(e) => open(Number(e.target.value))}
                            className="w-full min-h-13 px-4 rounded-lg border border-[rgb(var(--outline-rgb))] bg-[var(--surface-container)] text-on-surface text-lg"
                        >
                            {parts.map((p, i) => <option key={p.id} value={i}>{p.title}</option>)}
                        </select>
                    </label>
                    <ol className="hidden lg:flex flex-col gap-1">
                        {parts.map((p, i) => (
                            <li key={p.id} className={i === sections.length ? "mt-4" : ""}>
                                <button
                                    type="button"
                                    onClick={() => open(i)}
                                    aria-current={i === index ? "step" : undefined}
                                    className={`w-full min-h-11 px-4 py-2 rounded-lg text-start leading-snug transition-colors ${
                                        i === index ? "bg-primary text-on-primary font-bold" : "text-on-surface hover:bg-surface-container-high"
                                    }`}
                                >
                                    {p.title}
                                </button>
                            </li>
                        ))}
                    </ol>
                    {topics.length > 0 && (
                        <Link href={`/slides/${lesson.id}`} className="mt-4 flex items-center min-h-12 px-4 rounded-lg text-primary hover:bg-surface-container-high transition-colors">
                            למצגת של המודול
                        </Link>
                    )}
                    {questionCount > 0 && (
                        <Link href={`/exam?module=${lesson.id}`} className="hidden lg:block px-4 py-3 rounded-lg text-primary hover:bg-surface-container-high transition-colors">
                            לתרגול, {questionCount} שאלות
                        </Link>
                    )}
                </nav>

                <article className="min-w-0">
                    <h2 className="font-display text-3xl lg:text-4xl font-bold leading-tight text-on-surface mb-6">
                        {part.id === "sim" ? example.title : part.title}
                    </h2>

                    {index === 0 && lesson.learningObjectives?.length > 0 && (
                        <section className="mb-10 p-5 sm:p-6 rounded-xl bg-[var(--surface-container)]">
                            <h3 className="font-bold text-lg text-on-surface mb-3">בסוף המודול תדעו</h3>
                            <ul className="grid sm:grid-cols-2 gap-x-10 gap-y-2 list-disc ps-5 marker:text-primary text-on-surface">
                                {lesson.learningObjectives.map((o) => <li key={o}>{o}</li>)}
                            </ul>
                        </section>
                    )}

                    {section && (
                        <div
                            key={section.id}
                            className="theory-html text-lg"
                            dangerouslySetInnerHTML={{ __html: isolateHebrewInPre(section.content_html) }}
                        />
                    )}
                    {partTopics.length > 0 && (
                        <section className="mt-10 p-5 sm:p-6 rounded-xl bg-[var(--surface-container)]">
                            <h3 className="font-bold text-lg text-on-surface">לראות את זה קורה בזיכרון</h3>
                            <ul className="mt-2">
                                {partTopics.map((topic) => (
                                    <li key={topic.number}>
                                        <Link href={`/slides/${lesson.id}?topic=${topic.number}`} className="flex items-center min-h-12 px-3 -mx-3 rounded-lg text-lg text-primary hover:bg-surface-container-highest transition-colors">
                                            <span><RichText raw>{topic.title}</RichText></span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {part.id === "sim" && (
                        <>
                            <p className="mb-6 text-lg text-on-surface-variant">{example.description}</p>
                            <Simulator example={example} />
                        </>
                    )}
                    {part.id === "video" && <SummaryVideo module={lesson} />}

                    <div className="mt-12 flex flex-wrap gap-2.5">
                        {index < parts.length - 1 ? (
                            <button type="button" onClick={() => open(index + 1)} className={buttonStyles.primary}>
                                הבא: {parts[index + 1].title}
                            </button>
                        ) : (
                            <ButtonLink href={`/exam?module=${lesson.id}`} variant="primary">לתרגול, {questionCount} שאלות</ButtonLink>
                        )}
                        {index > 0 && <button type="button" onClick={() => open(index - 1)} className={buttonStyles.secondary}>לפרק הקודם</button>}
                    </div>
                </article>
            </div>

            <nav aria-label="מעבר בין מודולים" className="mt-20 grid sm:grid-cols-2 gap-2">
                {prevModule ? (
                    <Link href={`/learn/${prevModule.id}`} className="p-6 rounded-xl bg-[var(--surface-container)] hover:bg-surface-container-highest transition-colors">
                        <span className="block text-on-surface-variant">המודול הקודם</span>
                        <span className="block mt-1 font-display text-2xl font-bold text-on-surface">{prevModule.title}</span>
                    </Link>
                ) : <span className="hidden sm:block" />}
                <Link
                    href={nextModule ? `/learn/${nextModule.id}` : "/exam/final"}
                    className="p-6 rounded-xl bg-[var(--surface-container)] hover:bg-surface-container-highest transition-colors sm:text-end"
                >
                    <span className="block text-on-surface-variant">{nextModule ? "המודול הבא" : "סיימתם את החומר"}</span>
                    <span className="block mt-1 font-display text-2xl font-bold text-on-surface">{nextModule ? nextModule.title : "למאגר המבחנים"}</span>
                </Link>
            </nav>
        </main>
    );
}

export default function LearnPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const lesson = getModuleByStringId(id);

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            {lesson ? <Lesson key={lesson.id} lesson={lesson} /> : (
                <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-14">
                    <h1 className="font-display text-4xl font-black mb-6">המודול הזה לא נמצא</h1>
                    <ButtonLink href="/#modules" variant="primary">לכל המודולים</ButtonLink>
                </main>
            )}
        </div>
    );
}
