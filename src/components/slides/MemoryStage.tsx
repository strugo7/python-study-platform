"use client";

import { motion } from "framer-motion";
import { useLayoutEffect, useRef, useState } from "react";
import type { HeapObject, Slot, Step } from "./types";

interface Arrow { key: string; path: string; x: number; y: number; tone: string }

const isRef = (slot: Slot): slot is { ref: string } => typeof slot !== "string";
const same = (a?: Slot, b?: Slot) => JSON.stringify(a) === JSON.stringify(b);

/** Every object sits to the right of everything that points at it, so arrows never run backwards. */
function columns(step: Step): string[][] {
    const depth = new Map<string, number>();
    const place = (slot: Slot, level: number, path: string[]) => {
        if (!isRef(slot) || path.includes(slot.ref)) return;
        if ((depth.get(slot.ref) ?? -1) >= level) return;
        depth.set(slot.ref, level);
        step.o[slot.ref].c.forEach(([, inner]) => place(inner, level + 1, [...path, slot.ref]));
    };
    step.f.forEach((frame) => frame.v.forEach(([, slot]) => place(slot, 0, [])));
    const result: string[][] = [];
    depth.forEach((level, id) => (result[level] ??= []).push(id));
    return result;
}

function ObjectCard({ id, object, before, isShared }: { id: string; object: HeapObject; before?: HeapObject; isShared: boolean }) {
    const tint = isShared ? "bg-primary/20" : "bg-info/20";
    const isNew = ([label, value]: HeapObject["c"][number]) =>
        !!before && !before.c.some(([l, v]) => l === label && same(v, value));

    if (object.value !== undefined) {
        return <div data-object={id} className={`flex items-center min-h-11 px-3.5 rounded-md whitespace-pre ${tint}`}>{object.value}</div>;
    }
    const isSequence = object.k === "list" || object.k === "tuple" || object.k === "set";
    // Cells with arrows are stacked: in a row, an arrow would cross the cells after it.
    const isPlain = !object.c.some(([, value]) => isRef(value));
    const isRow = isSequence && isPlain;
    return (
        <div data-object={id} className="w-max">
            <p className="mb-1 text-sm text-on-surface-variant">{object.k}</p>
            {object.c.length === 0 && <p className="flex items-center min-h-11 px-3.5 rounded-md border border-dashed border-outline-variant text-on-surface-variant" dir="rtl">ריק</p>}
            <ul className={isRow || (object.k === "dict" && isPlain) ? "flex flex-wrap gap-1 max-w-80" : `flex flex-col gap-1 ${isSequence ? "pl-2" : ""}`}>
                {object.c.map((cell, i) => {
                    const [label, value] = cell;
                    const chip = `flex items-center gap-2 min-h-11 px-3.5 rounded-md whitespace-pre ${isNew(cell) ? "bg-primary text-on-primary font-medium" : tint}`;
                    return (
                        <li key={label ?? i} className={isRow ? "text-center" : "flex items-center gap-2"}>
                            {isSequence && !isRow && label !== null && <span className="text-xs text-on-surface-variant">{label}</span>}
                            <span data-from={isRef(value) ? value.ref : undefined} data-key={`${id}.${label ?? i}`} data-changed={isNew(cell) || undefined} className={chip}>
                                {!isSequence && <span>{label}:</span>}
                                {isRef(value) ? <Dot /> : <bdi>{value}</bdi>}
                            </span>
                            {isRow && label !== null && <span className="text-xs leading-5 text-on-surface-variant">{label}</span>}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

/** Where an arrow starts, in a cell that holds a reference. */
function Dot() {
    return <span className="w-2.5 h-2.5 mx-auto rounded-full bg-current" />;
}

/** Names on the left, objects on the right, and arrows for every reference. */
export default function MemoryStage({ step, previous }: { step: Step; previous?: Step }) {
    const box = useRef<HTMLDivElement>(null);
    const [arrows, setArrows] = useState<Arrow[]>([]);
    const [size, setSize] = useState({ width: 0, height: 0 });

    const pointers = new Map<string, number>();
    [...step.f.flatMap((f) => f.v), ...Object.values(step.o).flatMap((o) => o.c)].forEach(([, slot]) => {
        if (isRef(slot)) pointers.set(slot.ref, (pointers.get(slot.ref) ?? 0) + 1);
    });

    useLayoutEffect(() => {
        const root = box.current;
        if (!root) return;
        const measure = () => {
            const origin = root.getBoundingClientRect();
            const found = [...root.querySelectorAll<HTMLElement>("[data-from]")].flatMap((from) => {
                const id = from.dataset.from!;
                const target = root.querySelector<HTMLElement>(`[data-object="${id}"]`);
                if (!target) return [];
                const a = from.getBoundingClientRect();
                const b = target.getBoundingClientRect();
                const x1 = a.right - origin.left;
                const y1 = a.top + a.height / 2 - origin.top;
                const x2 = b.left - origin.left - 5;
                const y2 = b.top + Math.min(b.height / 2, 46) - origin.top;
                const bend = Math.max(24, Math.abs(x2 - x1) / 2);
                const count = root.querySelectorAll(`[data-from="${id}"]`).length;
                return [{
                    key: from.dataset.key!, x: x2, y: y2,
                    path: `M${x1} ${y1} C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`,
                    tone: count > 1 ? "text-primary" : "text-info",
                }];
            });
            setArrows(found);
            setSize({ width: root.scrollWidth, height: root.scrollHeight });
        };
        measure();
        // In a tall picture, bring what this line changed into view.
        const cell = root.querySelector<HTMLElement>("[data-changed]");
        const changed = cell?.dataset.from ? root.querySelector(`[data-object="${cell.dataset.from}"]`) : cell;
        const view = root.parentElement;
        if (changed && view) {
            const c = changed.getBoundingClientRect();
            const v = view.getBoundingClientRect();
            if (c.top < v.top) view.scrollTop -= v.top - c.top + 24;
            else if (c.bottom > v.bottom) view.scrollTop += c.bottom - v.bottom + 24;
        }
        const observer = new ResizeObserver(measure);
        observer.observe(root);
        return () => observer.disconnect();
    }, [step]);

    if (step.f.every((frame) => frame.v.length === 0) && step.f.length === 1) {
        return <p dir="rtl" className="text-on-surface-variant">עדיין אין משתנים בזיכרון.</p>;
    }

    return (
        <div ref={box} dir="ltr" className="relative w-max min-w-full flex items-start gap-14 sm:gap-20 font-mono text-base text-on-surface">
            <div className="shrink-0 flex flex-col gap-4">
                {step.f.map((frame, i) => {
                    const isActive = i === step.f.length - 1;
                    const names = (
                        <ul className="flex flex-col gap-2">
                            {frame.v.map(([name, slot]) => {
                                const old = previous?.f[i]?.n === frame.n ? previous.f[i].v.find(([n]) => n === name)?.[1] : undefined;
                                const changed = !!previous && !same(old, slot);
                                return (
                                    <li key={name} className="flex items-center">
                                        <span
                                            data-from={isRef(slot) ? slot.ref : undefined}
                                            data-key={`${i}.${name}`}
                                            data-changed={changed || undefined}
                                            className={`flex items-center justify-center min-w-14 min-h-11 px-3 rounded-lg bg-surface-container-highest ${changed ? "outline-2 outline-primary" : ""}`}
                                        >
                                            {name}
                                        </span>
                                        <span className="sr-only">מצביע אל {isRef(slot) ? step.o[slot.ref].value ?? step.o[slot.ref].k : ""}</span>
                                        {!isRef(slot) && (
                                            <>
                                                <span aria-hidden="true" className="w-7 h-0.5 bg-info" />
                                                <span className={`flex items-center min-h-11 px-3.5 rounded-md whitespace-pre ${changed ? "bg-primary text-on-primary font-medium" : "bg-info/20"}`}>
                                                    <bdi>{slot}</bdi>
                                                </span>
                                            </>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    );
                    if (step.f.length === 1) return <div key={i}>{names}</div>;
                    return (
                        <motion.section
                            key={`${i}${frame.n}`}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.25 }}
                            className={`p-3 rounded-xl border ${isActive ? "border-primary" : "border-outline-variant"}`}
                        >
                            <h4 className={`mb-2 text-sm ${isActive ? "text-primary" : "text-on-surface-variant"}`}>
                                {frame.n ? `${frame.n}()` : <span dir="rtl" className="font-sans">התוכנית</span>}
                            </h4>
                            {frame.v.length > 0 ? names : <p dir="rtl" className="font-sans text-sm text-on-surface-variant">אין משתנים</p>}
                        </motion.section>
                    );
                })}
            </div>

            {columns(step).map((ids, i) => (
                <div key={i} className="shrink-0 flex flex-col gap-5">
                    {ids.map((id) => (
                        <motion.div key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
                            <ObjectCard id={id} object={step.o[id]} before={previous?.o[id]} isShared={(pointers.get(id) ?? 0) > 1} />
                        </motion.div>
                    ))}
                </div>
            ))}

            <svg aria-hidden="true" width={size.width} height={size.height} className="absolute inset-0 pointer-events-none" fill="none">
                {arrows.map(({ key, path, x, y, tone }) => (
                    <g key={key} className={tone}>
                        <motion.path initial={{ d: path, opacity: 0 }} animate={{ d: path, opacity: 1 }} transition={{ duration: 0.35 }} stroke="currentColor" strokeWidth={2.5} />
                        <motion.circle initial={{ cx: x, cy: y }} animate={{ cx: x, cy: y }} transition={{ duration: 0.35 }} r={4.5} fill="currentColor" />
                    </g>
                ))}
            </svg>
        </div>
    );
}
