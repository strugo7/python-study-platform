import { optionLabel } from "./types";

interface BubbleProps {
    index: number;
    isFilled: boolean;
    /** Circled in red as the right answer. */
    isCircled?: boolean;
    className?: string;
}

/** The answer circle of the form, on the question and on the answer sheet. */
export default function Bubble({ index, isFilled, isCircled = false, className = "size-10 text-xl" }: BubbleProps) {
    return (
        <span
            aria-hidden="true"
            className={`shrink-0 flex items-center justify-center rounded-full border-2 border-on-surface font-bold leading-none transition-colors ${
                isFilled ? "bg-on-surface text-background-dark" : ""
            } ${isCircled ? "outline-4 outline-offset-3 outline-error" : ""} ${className}`}
        >
            {optionLabel(index)}
        </span>
    );
}
