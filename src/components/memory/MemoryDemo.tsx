"use client";

import { useState } from "react";
import MemoryDiagram, { type MemoryObject } from "./MemoryDiagram";

const cells = (...values: string[]) => values.map((value) => ({ value }));
const base = cells("1", "2", "3");
const changed = [...base, { value: "99", isNew: true }];

const STEPS: { code: string; text: string; objects: MemoryObject[] }[] = [
    {
        code: "a = [1, 2, 3]",
        text: "a מצביע לרשימה חדשה בזיכרון.",
        objects: [{ names: ["a"], type: "list", cells: base }],
    },
    {
        code: "b = a",
        text: "b מצביע לאותה רשימה בדיוק. לא נוצר עותק.",
        objects: [{ names: ["a", "b"], type: "list", cells: base }],
    },
    {
        code: "c = a[:]",
        text: "c הוא עותק: רשימה חדשה, במקום אחר בזיכרון.",
        objects: [{ names: ["a", "b"], type: "list", cells: base }, { names: ["c"], type: "list", cells: base }],
    },
    {
        code: "b.append(99)",
        text: "הוספנו 99 דרך b, ולכן גם a השתנה. העותק c נשאר כמו שהיה.",
        objects: [{ names: ["a", "b"], type: "list", cells: changed }, { names: ["c"], type: "list", cells: base }],
    },
    {
        code: "print(a)",
        text: "הפלט: \u2066[1, 2, 3, 99]\u2069. זו מלכודת קלאסית במבחן.",
        objects: [{ names: ["a", "b"], type: "list", cells: changed }, { names: ["c"], type: "list", cells: base }],
    },
];

export default function MemoryDemo() {
    const [step, setStep] = useState(3);
    const isLast = step === STEPS.length - 1;
    const buttonBase = "min-h-12 rounded-lg transition-colors";

    return (
        <section aria-label="הדגמה: משתנים בזיכרון" className="rounded-2xl overflow-hidden bg-surface-container-lowest">
            <div dir="ltr" className="grid sm:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
                <ol className="py-5 font-mono text-[15px]">
                    {STEPS.map((s, i) => (
                        <li key={s.code}>
                            <button
                                type="button"
                                onClick={() => setStep(i)}
                                aria-current={i === step ? "step" : undefined}
                                className={`w-full flex gap-4 px-5 py-2.5 text-left transition-colors ${
                                    i === step
                                        ? "bg-primary/20 text-on-surface"
                                        : i < step
                                            ? "text-on-surface hover:bg-surface-container"
                                            : "text-on-surface-variant hover:bg-surface-container"
                                }`}
                            >
                                <span className={i === step ? "text-primary" : "text-on-surface-variant"}>{i + 1}</span>
                                <span className="whitespace-pre">{s.code}</span>
                            </button>
                        </li>
                    ))}
                </ol>
                <div className="min-h-64 min-w-0 p-6 flex items-center bg-surface-container-low">
                    <div className="min-w-0 w-full">
                        <MemoryDiagram objects={STEPS[step].objects} />
                    </div>
                </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 bg-surface-container">
                <p aria-live="polite" className="flex-1 basis-60 min-h-12 flex items-center text-on-surface">
                    <span>{STEPS[step].text}</span>
                </p>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setStep(Math.max(0, step - 1))}
                        disabled={step === 0}
                        className={`${buttonBase} px-4 bg-surface-container-highest text-on-surface hover:bg-outline-variant disabled:opacity-40`}
                    >
                        הקודם
                    </button>
                    <button
                        type="button"
                        onClick={() => setStep(isLast ? 0 : step + 1)}
                        className={`${buttonBase} px-5 bg-primary hover:bg-primary-hover text-on-primary font-bold`}
                    >
                        {isLast ? "מההתחלה" : "השורה הבאה"}
                    </button>
                </div>
            </div>
        </section>
    );
}
