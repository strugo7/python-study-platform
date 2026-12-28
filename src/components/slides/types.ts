/** A value as text, or a reference to an object in `Step.o`. */
export type Slot = string | { ref: string };

export interface HeapObject {
    /** Type to show: list, dict, class Dog. */
    k: string;
    /** A number or a string drawn as an object of its own. */
    value?: string;
    c: [label: string | null, value: Slot][];
}

/** One stop of the program, recorded by scripts/generate_decks.py. */
export interface Step {
    /** 1-based line. */
    l: number;
    /** Open frames, the module first. Its name is empty. */
    f: { n: string; v: [name: string, value: Slot][] }[];
    o: Record<string, HeapObject>;
    /** Everything printed so far. */
    out: string;
    /** Explanation, or the question when `q` is set. */
    t: string;
    q?: string[];
    /** Index of the right answer in `q`. */
    a?: number;
    /** Value being returned. */
    r?: string;
    /** Error raised here. */
    e?: string;
}

export interface Scene {
    section: string;
    title: string;
    idea: string;
    rule: string;
    code: string;
    steps: Step[];
}
