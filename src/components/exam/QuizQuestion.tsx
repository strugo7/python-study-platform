"use client";

import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { motion } from "framer-motion";
import MemoryDiagram, { type MemoryObject } from "@/components/memory/MemoryDiagram";
import { fixCodeDirection, renderNewlines } from "@/utils/bidi";

interface AnswerOption {
    id: string;
    label: string; // א, ב, ג, ד
    text: string;
}

interface QuizQuestionProps {
    title: string;
    questionNumber: number;
    totalQuestions: number;
    questionText: string;
    codeSnippet?: string[];
    /** What the variables point to when the code ends; shown after checking. */
    memory?: MemoryObject[];
    concepts?: string[];
    options: AnswerOption[];
    selectedAnswer?: string;
    correctAnswer?: string;
    showFeedback?: boolean;
    feedbackText?: string;
    onSelectAnswer: (answerId: string) => void;
    onNextQuestion: () => void;
    onPreviousQuestion: () => void;
}

const HEBREW = /[\u0590-\u05FF]/;

export default function QuizQuestion({
    title,
    questionNumber,
    totalQuestions,
    questionText,
    codeSnippet,
    memory,
    concepts = [],
    options,
    selectedAnswer,
    correctAnswer,
    showFeedback = false,
    feedbackText,
    onSelectAnswer,
    onNextQuestion,
    onPreviousQuestion,
}: QuizQuestionProps) {
    const isCorrect = selectedAnswer === correctAnswer;
    const correctLabel = options.find((o) => o.id === correctAnswer)?.label;
    const isLast = questionNumber === totalQuestions;
    const nextLabel = !showFeedback ? "לבדוק את התשובה" : isLast ? "לתוצאות" : "לשאלה הבאה";

    return (
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-6 pb-16">
            <div className="flex items-baseline justify-between gap-4 mb-3 text-on-surface-variant">
                <span className="font-bold text-on-surface">{title}</span>
                <span>שאלה {questionNumber} מתוך {totalQuestions}</span>
            </div>
            <div aria-hidden="true" className="flex gap-1 mb-10">
                {Array.from({ length: totalQuestions }, (_, i) => (
                    <span
                        key={i}
                        className={`h-2 flex-1 rounded-xs ${
                            i + 1 < questionNumber ? "bg-info" : i + 1 === questionNumber ? "bg-primary" : "bg-surface-container-highest"
                        }`}
                    />
                ))}
            </div>

            <div className="grid lg:grid-cols-2 items-start gap-8 lg:gap-12">
                <div className="min-w-0 flex flex-col gap-4">
                    <h1
                        className={`font-display font-black leading-tight text-on-surface mb-2 ${
                            questionText.length <= 32 ? "text-4xl lg:text-5xl" : "text-2xl lg:text-3xl"
                        }`}
                    >
                        {questionText}
                    </h1>

                    {codeSnippet && (
                        <pre dir="ltr" className="rounded-xl p-5 sm:px-6 overflow-x-auto bg-surface-container-lowest font-mono text-[15px] sm:text-base leading-8 text-on-surface">
                            {codeSnippet.map((line, idx) => (
                                <div key={idx} className="flex">
                                    <span aria-hidden="true" className="w-9 shrink-0 select-none text-on-surface-variant/70">{idx + 1}</span>
                                    <span>{line || " "}</span>
                                </div>
                            ))}
                        </pre>
                    )}

                    <div aria-live="polite">
                        {showFeedback && (
                            <motion.div
                                className="rounded-xl p-5 sm:p-6 bg-[var(--surface-container)]"
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.25 }}
                            >
                                <h2 className={`flex items-center gap-2 text-2xl font-bold mb-2 ${isCorrect ? "text-success" : "text-error"}`}>
                                    {isCorrect ? <Check aria-hidden="true" className="w-6 h-6" /> : <X aria-hidden="true" className="w-6 h-6" />}
                                    {isCorrect ? "נכון" : `לא מדויק. התשובה היא ${correctLabel}`}
                                </h2>
                                <p className="text-on-surface leading-relaxed max-w-[65ch]">{fixCodeDirection(feedbackText ?? "")}</p>

                                {memory && (
                                    <div className="mt-6">
                                        <h3 className="font-bold mb-3 text-on-surface">הזיכרון בסוף הקוד</h3>
                                        <MemoryDiagram objects={memory} />
                                    </div>
                                )}

                                {concepts.length > 0 && (
                                    <p className="mt-6 text-sm text-on-surface-variant">
                                        נושאים בשאלה: {concepts.map((c, i) => <span key={c}>{i > 0 && ", "}<bdi dir="auto">{c}</bdi></span>)}
                                    </p>
                                )}
                            </motion.div>
                        )}
                    </div>
                </div>

                <div className="min-w-0 flex flex-col gap-2.5">
                    <div role="group" aria-label="תשובות" className="flex flex-col gap-2.5">
                        {options.map((option) => {
                            const isSelected = selectedAnswer === option.id;
                            const showAsCorrect = showFeedback && correctAnswer === option.id;
                            const showAsIncorrect = showFeedback && isSelected && !showAsCorrect;
                            const lines = renderNewlines(option.text).split("\n");
                            const isCode = !HEBREW.test(option.text);
                            const stateClass = showAsCorrect
                                ? "border-success bg-success/15"
                                : showAsIncorrect
                                    ? "border-error bg-error/10"
                                    : isSelected
                                        ? "border-primary bg-primary/15"
                                        : `border-transparent bg-[var(--surface-container)] ${showFeedback ? "" : "hover:bg-surface-container-highest"}`;

                            return (
                                <button
                                    key={option.id}
                                    type="button"
                                    onClick={() => onSelectAnswer(option.id)}
                                    disabled={showFeedback}
                                    aria-pressed={isSelected}
                                    className={`w-full min-h-20 px-5 py-4 flex items-center gap-5 rounded-xl border-2 text-start text-on-surface transition-colors ${stateClass}`}
                                >
                                    <span className="w-6 shrink-0 text-2xl font-black">{option.label}</span>
                                    <span dir={isCode ? "ltr" : undefined} className={`min-w-0 break-words ${isCode ? "font-mono text-left" : "text-lg"}`}>
                                        {lines.map((line, i) => (
                                            <span key={i} className="block">{isCode ? line : fixCodeDirection(line)}</span>
                                        ))}
                                    </span>
                                    {(showAsCorrect || showAsIncorrect) && (
                                        <span className={`ms-auto shrink-0 flex items-center gap-1.5 text-sm font-bold ${showAsCorrect ? "text-success" : "text-error"}`}>
                                            {showAsCorrect ? <Check aria-hidden="true" className="w-4 h-4" /> : <X aria-hidden="true" className="w-4 h-4" />}
                                            {showAsCorrect ? "נכון" : "הבחירה שלך"}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <div className="flex gap-2.5 mt-3">
                        {questionNumber > 1 && (
                            <button
                                type="button"
                                onClick={onPreviousQuestion}
                                className="min-h-14 px-5 flex items-center gap-2 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface transition-colors"
                            >
                                <ArrowRight aria-hidden="true" className="w-4 h-4" />
                                הקודמת
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onNextQuestion}
                            disabled={!selectedAnswer}
                            className="flex-1 min-h-14 px-6 flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary-hover text-on-primary text-lg font-bold transition-colors disabled:bg-surface-container-high disabled:text-on-surface-variant"
                        >
                            {selectedAnswer ? nextLabel : "בוחרים תשובה כדי להמשיך"}
                            {showFeedback && <ArrowLeft aria-hidden="true" className="w-5 h-5" />}
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}
