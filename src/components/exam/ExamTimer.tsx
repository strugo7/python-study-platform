"use client";

import { useEffect, useState } from "react";

const WARN_MS = 10 * 60 * 1000;

function format(ms: number) {
    const s = Math.ceil(ms / 1000);
    return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function ExamTimer({ durationMs, onTimeUp }: { durationMs: number; onTimeUp: () => void }) {
    const [startedAt] = useState(() => Date.now());
    const [left, setLeft] = useState(durationMs);

    useEffect(() => {
        const id = setInterval(() => {
            const remaining = Math.max(0, durationMs - (Date.now() - startedAt));
            setLeft(remaining);
            if (remaining === 0) onTimeUp();
        }, 1000);
        return () => clearInterval(id);
    }, [durationMs, startedAt, onTimeUp]);

    const isLow = left < WARN_MS;
    return (
        <span className={`flex lg:flex-col items-baseline gap-x-2 text-2xl lg:text-4xl font-black ${isLow ? "text-error" : ""}`}>
            <span role="timer" aria-label="הזמן שנשאר" dir="ltr" className="tabular-nums">{format(left)}</span>
            <span aria-live="polite" className="text-sm font-bold">{isLow && "פחות מ־10 דקות"}</span>
        </span>
    );
}
