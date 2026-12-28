import CodeLines from "@/components/CodeLines";
import RichText from "@/components/RichText";
import MemoryDiagram from "@/components/memory/MemoryDiagram";
import { renderNewlines } from "@/utils/bidi";
import { breakLongLines } from "@/utils/breakLongLines";
import Bubble from "./Bubble";
import { memoryFor, optionLabel, type ExamItem } from "./types";

interface ExamQuestionProps {
    item: ExamItem;
    number: number;
    selected?: number;
    /** Marked in red: which answer is right, and why. */
    revealed: boolean;
    onSelect: (index: number) => void;
    /** Without it there is no way to check a single question (timed exam, results). */
    onCheck?: () => void;
}

/** Characters of code that fit on a phone. */
const PHONE_WIDTH = 38;

/** Theory questions carry a placeholder comment instead of code. */
const COMMENTS_ONLY = /^(\s*#.*\n?)*$/;

export default function ExamQuestion({ item, number, selected, revealed, onSelect, onCheck }: ExamQuestionProps) {
    const isCorrect = selected === item.correct;
    const memory = revealed ? memoryFor(item.key) : undefined;
    // Long lines get the whole width, with the answers below.
    const code = item.code && !COMMENTS_ONLY.test(item.code) ? item.code : undefined;
    const isWide = code !== undefined && code.split("\n").some((line) => line.length > 38);
    // Answers that name lines by number need the original lines.
    const namesLines = /שור(ה|ות) \d/.test([item.question, item.explanation, ...item.options].join(" "));
    const phoneCode = code && !namesLines ? breakLongLines(code, PHONE_WIDTH) : code;
    const titleId = `title-${number}`;

    return (
        <li
            id={`question-${number}`}
            tabIndex={-1}
            className="scroll-mt-20 py-8 border-t-2 border-on-surface outline-none grid grid-cols-[2.75rem_minmax(0,1fr)] md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1.05fr)] gap-x-2 md:gap-x-7 gap-y-6"
        >
            <span className="font-display text-4xl md:text-5xl font-light leading-none tabular-nums">{number}</span>

            <div className={`min-w-0 max-md:contents md:col-span-2 ${isWide ? "" : "xl:col-span-1"}`}>
                <h2 id={titleId} className={`min-w-0 font-bold leading-snug ${item.question.length <= 40 ? "text-2xl" : "text-xl"}`}>
                    <RichText>{item.question}</RichText>
                </h2>
                {code && (
                    <>
                        <CodeLines code={phoneCode!} bare className="md:hidden col-span-full text-sm leading-7" />
                        <CodeLines code={code} bare className="max-md:hidden mt-4 text-[15px] leading-7" />
                    </>
                )}
            </div>

            <div className={`min-w-0 max-md:col-span-full md:col-start-2 md:col-span-2 ${isWide ? "" : "xl:col-start-3 xl:col-span-1"}`}>
                <div role="radiogroup" aria-labelledby={titleId} className="flex flex-col gap-1">
                    {item.options.map((text, i) => {
                        const isCode = !/[\u0590-\u05FF]/.test(text);
                        const isChosen = selected === i;
                        const isAnswer = revealed && i === item.correct;
                        const isWrong = revealed && isChosen && !isCorrect;
                        return (
                            <label
                                key={i}
                                className={`flex items-center gap-4 min-h-13 py-1.5 px-1.5 rounded-lg has-focus-visible:outline-3 has-focus-visible:outline-info ${
                                    revealed ? "" : "cursor-pointer hover:bg-surface-container-high"
                                }`}
                            >
                                <input
                                    type="radio"
                                    name={item.key}
                                    checked={isChosen}
                                    disabled={revealed}
                                    onChange={() => onSelect(i)}
                                    className="sr-only"
                                    aria-label={`${optionLabel(i)}. ${renderNewlines(text)}${isAnswer ? ", התשובה הנכונה" : isWrong ? ", הבחירה שלך" : ""}`}
                                />
                                <Bubble index={i} isFilled={isChosen} isCircled={isAnswer} />
                                <span
                                    dir={isCode ? "ltr" : undefined}
                                    className={`min-w-0 break-words whitespace-pre-line ${isCode ? "font-mono text-[15px]" : ""} ${
                                        isWrong ? "line-through decoration-error decoration-3" : ""
                                    } ${isAnswer ? "font-bold" : ""}`}
                                >
                                    {isCode ? renderNewlines(text) : <RichText>{text}</RichText>}
                                </span>
                            </label>
                        );
                    })}
                </div>
                {onCheck && !revealed && selected !== undefined && (
                    <button
                        type="button"
                        onClick={onCheck}
                        className="mt-3 min-h-11 px-5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest font-bold transition-colors"
                    >
                        לבדוק את התשובה
                    </button>
                )}
            </div>

            <div aria-live="polite" className={`min-w-0 col-span-full md:col-start-2 ${revealed ? "" : "hidden"}`}>
                {revealed && (
                    <>
                        <p className="mb-1.5 text-xl font-bold text-error">
                            {isCorrect ? "נכון" : `${selected === undefined ? "השאלה נשארה ריקה. " : ""}התשובה היא ${optionLabel(item.correct)}`}
                        </p>
                        <p className="max-w-[65ch] text-lg leading-relaxed whitespace-pre-line">
                            <RichText>{item.explanation}</RichText>
                        </p>
                        {item.concepts && item.concepts.length > 0 && (
                            <p className="mt-2 text-on-surface-variant">
                                נושאים: {item.concepts.map((c, i) => <span key={c}>{i > 0 && ", "}<bdi>{c}</bdi></span>)}
                            </p>
                        )}
                        {memory && (
                            <div className="mt-6">
                                <h3 className="font-bold mb-3">הזיכרון בסוף הקוד</h3>
                                <MemoryDiagram objects={memory} />
                            </div>
                        )}
                    </>
                )}
            </div>
        </li>
    );
}
