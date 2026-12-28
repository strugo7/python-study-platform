import type { MemoryObject } from "@/components/memory/MemoryDiagram";
import memoryStates from "@/data/memoryStates.json";

export interface ExamItem {
    /** Unique across the whole site, e.g. "3-q1", "exam2:14", "timed:7". */
    key: string;
    title?: string;
    question: string;
    code?: string;
    options: string[];
    correct: number;
    explanation: string;
    concepts?: string[];
}

export const optionLabel = (index: number) => "אבגדהו"[index];

/** What the variables point to when the question's code ends, if it could be run. */
export const memoryFor = (key: string) => (memoryStates as Record<string, MemoryObject[]>)[key];
