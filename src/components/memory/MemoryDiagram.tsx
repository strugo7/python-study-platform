"use client";

import { AnimatePresence, motion } from "framer-motion";

export interface MemoryObject {
    /** Variables pointing at this object. Two or more names means they share it. */
    names: string[];
    type: string;
    cells: { value: string; label?: string; shared?: boolean; isNew?: boolean }[];
}

const NAME_H = 44;
const GAP = 8;
const ARROW_W = 64;

/** Draws which variables point at which objects. Code reads left to right, so the picture does too. */
export default function MemoryDiagram({ objects }: { objects: MemoryObject[] }) {
    const hasInnerSharing = objects.some((o) => o.cells.some((c) => c.shared));

    return (
        <div>
            <ul dir="ltr" className="flex flex-col gap-6 overflow-x-auto py-1">
                <AnimatePresence initial={false}>
                    {objects.map((object) => {
                        const isShared = object.names.length > 1;
                        const height = object.names.length * NAME_H + (object.names.length - 1) * GAP;
                        return (
                            <motion.li
                                key={object.names[0]}
                                className="flex items-center"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.25 }}
                            >
                                <span className="shrink-0 flex flex-col font-mono text-base" style={{ gap: GAP }}>
                                    {object.names.map((name) => (
                                        <span
                                            key={name}
                                            className="flex items-center justify-center min-w-14 px-3 rounded-lg bg-surface-container-highest text-on-surface"
                                            style={{ height: NAME_H }}
                                        >
                                            {name}
                                        </span>
                                    ))}
                                </span>

                                <span className="sr-only">מצביע אל</span>
                                <svg
                                    aria-hidden="true"
                                    width={ARROW_W}
                                    height={height}
                                    className={`shrink-0 ${isShared ? "text-primary" : "text-info"}`}
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={2.5}
                                >
                                    {object.names.map((name, i) => {
                                        const y = i * (NAME_H + GAP) + NAME_H / 2;
                                        const end = height / 2;
                                        return (
                                            <motion.path
                                                key={name}
                                                d={`M0 ${y} C${ARROW_W / 2} ${y} ${ARROW_W / 2} ${end} ${ARROW_W - 8} ${end}`}
                                                initial={{ pathLength: 0 }}
                                                animate={{ pathLength: 1 }}
                                                transition={{ duration: 0.45, ease: "easeOut" }}
                                            />
                                        );
                                    })}
                                    <circle cx={ARROW_W - 9} cy={height / 2} r={4.5} fill="currentColor" stroke="none" />
                                </svg>

                                <span className="flex flex-wrap gap-1 font-mono text-base">
                                    {object.cells.length === 0 && (
                                        <span className="flex items-center h-11 px-3 rounded-md border border-dashed border-outline-variant text-on-surface-variant text-sm">
                                            {object.type}()
                                        </span>
                                    )}
                                    {object.cells.map((cell, i) => (
                                        <motion.span
                                            key={`${cell.label ?? ""}-${i}`}
                                            initial={{ opacity: 0, x: -8 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            className={`flex items-center gap-2 h-11 px-3.5 rounded-md whitespace-pre ${
                                                cell.isNew || cell.shared
                                                    ? "bg-primary text-on-primary font-medium"
                                                    : isShared
                                                        ? "bg-primary/20 text-on-surface"
                                                        : "bg-info/20 text-on-surface"
                                            }`}
                                        >
                                            {cell.label !== undefined && !/^\d+$/.test(cell.label) && (
                                                <span className="opacity-75">{cell.label}:</span>
                                            )}
                                            {cell.value}
                                        </motion.span>
                                    ))}
                                </span>
                            </motion.li>
                        );
                    })}
                </AnimatePresence>
            </ul>
            {hasInnerSharing && (
                <p className="mt-4 text-sm text-on-surface-variant">
                    התאים המודגשים הם אותו אובייקט פנימי בזיכרון, ולכן שינוי באחד נראה גם בשני.
                </p>
            )}
        </div>
    );
}
