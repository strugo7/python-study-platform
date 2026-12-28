"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import Header from "@/components/Header";
import CodeLines from "@/components/CodeLines";

// Exception node interface
interface ExceptionNode {
    name: string;
    description: string;
    children: ExceptionNode[];
    common?: boolean;
}

// Exception hierarchy data
const exceptionTree: ExceptionNode = {
    name: "BaseException",
    description: "הבסיס לכל החריגות",
    children: [
        {
            name: "SystemExit",
            description: "נזרקת על ידי sys.exit()",
            children: []
        },
        {
            name: "KeyboardInterrupt",
            description: "כאשר המשתמש לוחץ Ctrl+C",
            children: []
        },
        {
            name: "GeneratorExit",
            description: "כאשר Generator נסגר",
            children: []
        },
        {
            name: "Exception",
            description: "הבסיס לכל החריגות הרגילות",
            children: [
                {
                    name: "StopIteration",
                    description: "סיום איטרציה",
                    children: []
                },
                {
                    name: "ArithmeticError",
                    description: "שגיאות חישוב",
                    children: [
                        { name: "FloatingPointError", description: "שגיאה בחישוב נקודה צפה", children: [] },
                        { name: "OverflowError", description: "תוצאה גדולה מדי", children: [] },
                        { name: "ZeroDivisionError", description: "חלוקה באפס", children: [], common: true }
                    ]
                },
                {
                    name: "AssertionError",
                    description: "assert נכשל",
                    children: [],
                    common: true
                },
                {
                    name: "AttributeError",
                    description: "תכונה לא קיימת",
                    children: [],
                    common: true
                },
                {
                    name: "EOFError",
                    description: "input() קיבל EOF",
                    children: []
                },
                {
                    name: "ImportError",
                    description: "שגיאת ייבוא",
                    children: [
                        { name: "ModuleNotFoundError", description: "מודול לא נמצא", children: [], common: true }
                    ]
                },
                {
                    name: "LookupError",
                    description: "שגיאות חיפוש",
                    children: [
                        { name: "IndexError", description: "אינדקס מחוץ לטווח", children: [], common: true },
                        { name: "KeyError", description: "מפתח לא קיים במילון", children: [], common: true }
                    ]
                },
                {
                    name: "NameError",
                    description: "שם משתנה לא מוגדר",
                    children: [
                        { name: "UnboundLocalError", description: "משתנה מקומי לא אותחל", children: [], common: true }
                    ],
                    common: true
                },
                {
                    name: "OSError",
                    description: "שגיאות מערכת הפעלה",
                    children: [
                        { name: "FileExistsError", description: "קובץ כבר קיים", children: [] },
                        { name: "FileNotFoundError", description: "קובץ לא נמצא", children: [], common: true },
                        { name: "PermissionError", description: "אין הרשאה", children: [] },
                        { name: "TimeoutError", description: "זמן המתנה עבר", children: [] }
                    ]
                },
                {
                    name: "RuntimeError",
                    description: "שגיאה כללית בזמן ריצה",
                    children: [
                        { name: "RecursionError", description: "רקורסיה עמוקה מדי", children: [], common: true }
                    ]
                },
                {
                    name: "SyntaxError",
                    description: "שגיאת תחביר",
                    children: [
                        { name: "IndentationError", description: "שגיאת הזחה", children: [], common: true }
                    ],
                    common: true
                },
                {
                    name: "TypeError",
                    description: "טיפוס לא מתאים לפעולה",
                    children: [],
                    common: true
                },
                {
                    name: "ValueError",
                    description: "ערך לא מתאים",
                    children: [],
                    common: true
                }
            ]
        }
    ]
};

const commonExamples = [
    {
        exception: "ZeroDivisionError",
        code: `x = 5 / 0  # חלוקה באפס`,
        fix: `if divisor != 0:\n    x = 5 / divisor`
    },
    {
        exception: "IndexError",
        code: `lst = [1, 2, 3]\nprint(lst[5])  # אינדקס לא קיים`,
        fix: `if index < len(lst):\n    print(lst[index])`
    },
    {
        exception: "KeyError",
        code: `d = {"a": 1}\nprint(d["b"])  # מפתח לא קיים`,
        fix: `print(d.get("b", "default"))\n# או\nif "b" in d:\n    print(d["b"])`
    },
    {
        exception: "TypeError",
        code: `"hello" + 5  # לא ניתן לחבר str ו-int`,
        fix: `"hello" + str(5)`
    },
    {
        exception: "ValueError",
        code: `int("hello")  # לא ניתן להמיר`,
        fix: `try:\n    x = int(s)\nexcept ValueError:\n    x = 0`
    },
    {
        exception: "NameError",
        code: `print(undefined_var)  # משתנה לא מוגדר`,
        fix: `x = 10\nprint(x)`
    },
    {
        exception: "UnboundLocalError",
        code: `x = 10\ndef foo():\n    print(x)  # נקרא לפני הגדרה\n    x = 20`,
        fix: `x = 10\ndef foo():\n    global x\n    print(x)\n    x = 20`
    },
    {
        exception: "AttributeError",
        code: `"hello".append("!")  # str אין לו append`,
        fix: `lst = ["hello"]\nlst.append("!")`
    }
];

const orderExamples = [
    {
        title: "הכללית קודם",
        code: `try:\n    x = 1 / 0\nexcept ArithmeticError:\n    print("שגיאת חישוב")\nexcept ZeroDivisionError:\n    print("חלוקה באפס")`,
        output: "שגיאת חישוב",
        text: "ZeroDivisionError יורשת מ־ArithmeticError, ולכן ה־except הראשון תופס אותה. השני לא ירוץ אף פעם.",
    },
    {
        title: "הספציפית קודם",
        code: `try:\n    x = 1 / 0\nexcept ZeroDivisionError:\n    print("חלוקה באפס")\nexcept ArithmeticError:\n    print("שגיאת חישוב")`,
        output: "חלוקה באפס",
        text: "קודם בודקים את המקרה המדויק, ורק אחריו את המשפחה הרחבה. זה הסדר הנכון.",
    },
];

/** From BaseException down to the given exception. */
function pathTo(name: string, node = exceptionTree): ExceptionNode[] {
    if (node.name === name) return [node];
    for (const child of node.children) {
        const path = pathTo(name, child);
        if (path.length > 0) return [node, ...path];
    }
    return [];
}

function Tree({ node, path, onSelect }: { node: ExceptionNode; path: string[]; onSelect: (name: string) => void }) {
    const isSelected = path.at(-1) === node.name;
    const isAncestor = !isSelected && path.includes(node.name);
    return (
        <li>
            <button
                type="button"
                onClick={() => onSelect(node.name)}
                aria-pressed={isSelected}
                className={`min-h-9 px-3 py-1 rounded-md font-mono text-[15px] text-left transition-colors ${
                    isSelected ? "bg-primary text-on-primary font-medium" : isAncestor ? "bg-primary/20 text-on-surface" : "text-on-surface hover:bg-surface-container-highest"
                }`}
            >
                {node.name}
                {node.common && <span className={`ms-3 font-sans text-sm ${isSelected ? "" : "text-primary"}`}>נפוצה</span>}
            </button>
            {node.children.length > 0 && (
                <ul className="ms-4 ps-3 border-s border-outline-variant">
                    {node.children.map((child) => <Tree key={child.name} node={child} path={path} onSelect={onSelect} />)}
                </ul>
            )}
        </li>
    );
}

export default function ExceptionsGuide() {
    const [selected, setSelected] = useState("ZeroDivisionError");
    const path = pathTo(selected);
    const catchers = [...path].reverse();

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 lg:pt-14 pb-16">
                <h1 className="font-display text-5xl lg:text-7xl font-black leading-none text-on-surface">עץ החריגות</h1>
                <p className="mt-4 text-lg text-on-surface-variant max-w-[60ch]">except תופס את החריגה שכתבתם ואת כל מי שיורש ממנה. בוחרים חריגה בעץ ורואים מי יתפוס אותה.</p>

                <div className="mt-10 grid lg:grid-cols-2 items-start gap-2 lg:gap-14">
                    <div className="order-last lg:order-none min-w-0 p-5 sm:p-6 rounded-xl bg-[var(--surface-container)] overflow-x-auto">
                        <ul dir="ltr"><Tree node={exceptionTree} path={path.map((n) => n.name)} onSelect={setSelected} /></ul>
                    </div>
                    {/* On phones the answer sticks above the tree, so a tap shows its result. */}
                    <section aria-live="polite" className="sticky top-14 lg:top-24 z-10 min-w-0 py-4 lg:py-0 bg-background-dark">
                        <h2 className="font-mono text-2xl lg:text-4xl font-medium text-on-surface break-words"><bdi>{selected}</bdi></h2>
                        <p className="mt-2 text-lg lg:text-xl text-on-surface">{path.at(-1)?.description}</p>
                        <h3 className="mt-4 lg:mt-10 mb-3 font-bold text-on-surface">מי תופס אותה, מהמדויק לכללי</h3>
                        <ol dir="ltr" className="flex flex-wrap lg:flex-col items-start gap-1.5">
                            {catchers.map((node, i) => (
                                <li key={node.name} className={`px-3 lg:px-4 py-1.5 lg:py-2.5 rounded-lg font-mono text-sm lg:text-base ${i === 0 ? "bg-primary text-on-primary" : "bg-primary/20 text-on-surface"}`}>
                                    <span className="hidden lg:inline">except </span>{node.name}<span className="hidden lg:inline">:</span>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>

                <section className="mt-20">
                    <h2 className="font-display text-3xl lg:text-4xl font-bold text-on-surface">הסדר קובע</h2>
                    <p className="mt-2 mb-6 text-lg text-on-surface-variant">פייתון עוצר ב־except הראשון שמתאים. אותו קוד, סדר הפוך, פלט אחר.</p>
                    <div className="grid lg:grid-cols-2 gap-2">
                        {orderExamples.map((o) => (
                            <div key={o.title} className="min-w-0 p-5 sm:p-7 rounded-xl bg-[var(--surface-container)]">
                                <h3 className="font-display text-2xl font-bold text-on-surface mb-4">{o.title}</h3>
                                <CodeLines code={o.code} />
                                <p className="mt-4 text-on-surface">מודפס: <strong>{o.output}</strong></p>
                                <p className="mt-2 text-on-surface-variant max-w-[58ch]">{o.text}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="mt-20">
                    <h2 className="font-display text-3xl lg:text-4xl font-bold text-on-surface mb-4">חריגות נפוצות ואיך מטפלים בהן</h2>
                    <ul>
                        {commonExamples.map((ex) => (
                            <li key={ex.exception} className="py-7 border-t border-border-dark grid lg:grid-cols-[240px_minmax(0,1fr)_minmax(0,1fr)] items-start gap-4 lg:gap-6">
                                <h3 className="font-mono text-lg text-on-surface"><bdi>{ex.exception}</bdi></h3>
                                <div className="min-w-0">
                                    <h4 className="mb-2 flex items-center gap-2 text-error font-bold"><X aria-hidden="true" className="w-4 h-4" /> גורם לשגיאה</h4>
                                    <CodeLines code={ex.code} className="text-sm leading-7" />
                                </div>
                                <div className="min-w-0">
                                    <h4 className="mb-2 flex items-center gap-2 text-info font-bold"><Check aria-hidden="true" className="w-4 h-4" /> פתרון</h4>
                                    <CodeLines code={ex.fix} className="text-sm leading-7" />
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            </main>
        </div>
    );
}
