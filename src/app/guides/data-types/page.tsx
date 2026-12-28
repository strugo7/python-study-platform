import Header from "@/components/Header";
import CodeLines from "@/components/CodeLines";
import MemoryDiagram, { type MemoryObject } from "@/components/memory/MemoryDiagram";
import { fixCodeDirection } from "@/utils/bidi";

// Data types information
const dataTypes = [
    {
        name: "int",
        hebrewName: "מספר שלם",
        description: "מספרים שלמים ללא נקודה עשרונית",
        examples: ["42", "-17", "0", "1000000"],
        operations: ["+", "-", "*", "/", "//", "%", "**"],
        mutable: false,
        notes: "חלוקה (/) תמיד מחזירה float"
    },
    {
        name: "float",
        hebrewName: "מספר עשרוני",
        description: "מספרים עם נקודה עשרונית",
        examples: ["3.14", "-0.001", "2.0", "1e10"],
        operations: ["+", "-", "*", "/", "//", "%", "**"],
        mutable: false,
        notes: "זהירות מבעיות דיוק: 0.1 + 0.2 != 0.3"
    },
    {
        name: "str",
        hebrewName: "מחרוזת",
        description: "רצף של תווים",
        examples: ["'hello'", "\"world\"", "'''multi\\nline'''"],
        operations: ["+", "*", "[]", "[:]", "in"],
        mutable: false,
        notes: "Immutable - לא ניתן לשנות תו בודד"
    },
    {
        name: "bool",
        hebrewName: "בוליאני",
        description: "ערך אמת או שקר",
        examples: ["True", "False"],
        operations: ["and", "or", "not"],
        mutable: false,
        notes: "True == 1, False == 0"
    },
    {
        name: "list",
        hebrewName: "רשימה",
        description: "אוסף מסודר וניתן לשינוי",
        examples: ["[1, 2, 3]", "['a', 'b']", "[]"],
        operations: ["+", "*", "[]", "[:]", "in", "append", "extend", "pop"],
        mutable: true,
        notes: "Mutable - ניתן לשנות, להוסיף ולמחוק איברים"
    },
    {
        name: "tuple",
        hebrewName: "טאפל",
        description: "אוסף מסודר שלא ניתן לשינוי",
        examples: ["(1, 2, 3)", "('a',)", "()"],
        operations: ["+", "*", "[]", "[:]", "in"],
        mutable: false,
        notes: "Immutable - לא ניתן לשנות לאחר יצירה"
    },
    {
        name: "dict",
        hebrewName: "מילון",
        description: "אוסף של זוגות מפתח-ערך",
        examples: ["{'a': 1}", "{1: 'one'}", "{}"],
        operations: ["[]", "in", "keys()", "values()", "items()", "get()"],
        mutable: true,
        notes: "מפתחות חייבים להיות hashable (immutable)"
    },
    {
        name: "set",
        hebrewName: "קבוצה",
        description: "אוסף לא מסודר של ערכים ייחודיים",
        examples: ["{1, 2, 3}", "set()", "set([1,2,2])"],
        operations: ["|", "&", "-", "^", "add()", "remove()"],
        mutable: true,
        notes: "איברים חייבים להיות hashable"
    },
    {
        name: "NoneType",
        hebrewName: "None",
        description: "ייצוג של 'כלום' או 'אין ערך'",
        examples: ["None"],
        operations: ["is", "is not"],
        mutable: false,
        notes: "השווה תמיד עם 'is None' ולא '== None'"
    }
];

const conversionTable = [
    { from: "str", to: "int", func: "int('42')", result: "42", warning: "יזרוק ValueError אם לא מספר" },
    { from: "str", to: "float", func: "float('3.14')", result: "3.14", warning: "יזרוק ValueError אם לא מספר" },
    { from: "int", to: "str", func: "str(42)", result: "'42'", warning: "" },
    { from: "int", to: "float", func: "float(42)", result: "42.0", warning: "" },
    { from: "float", to: "int", func: "int(3.99)", result: "3", warning: "חותך (לא מעגל!) לכיוון אפס" },
    { from: "list", to: "tuple", func: "tuple([1,2])", result: "(1, 2)", warning: "" },
    { from: "tuple", to: "list", func: "list((1,2))", result: "[1, 2]", warning: "" },
    { from: "str", to: "list", func: "list('abc')", result: "['a','b','c']", warning: "" },
    { from: "list", to: "str", func: "''.join(['a','b'])", result: "'ab'", warning: "רק לרשימות של strings" },
    { from: "list", to: "set", func: "set([1,2,2])", result: "{1, 2}", warning: "מסיר כפילויות" },
];

const falsyValues = [
    { value: "False", type: "bool" },
    { value: "None", type: "NoneType" },
    { value: "0", type: "int" },
    { value: "0.0", type: "float" },
    { value: "''", type: "str (ריק)" },
    { value: "[]", type: "list (ריקה)" },
    { value: "()", type: "tuple (ריק)" },
    { value: "{}", type: "dict (ריק)" },
    { value: "set()", type: "set (ריק)" },
];

// Comprehensive operations table from lecturer's materials
const operationsTable = [
    // int operations
    { type: "int", operation: "+", example: "3 + 4", result: "7", explanation: "מחבר שני מספרים ויוצר מספר חדש", mutable: false },
    { type: "int", operation: "*", example: "3 * 4", result: "12", explanation: "מכפיל את הערכים ומחזיר מספר חדש", mutable: false },
    { type: "int", operation: "/", example: "7 / 2", result: "3.5", explanation: "חילוק רגיל – תמיד מחזיר float", mutable: false },
    { type: "int", operation: "//", example: "7 // 2", result: "3", explanation: "חילוק שלם – לוקח רק את החלק השלם", mutable: false },
    { type: "int", operation: "%", example: "7 % 2", result: "1", explanation: "מחזיר את השארית של החילוק", mutable: false },
    { type: "int", operation: "**", example: "2 ** 3", result: "8", explanation: "מעלה מספר בחזקה", mutable: false },
    // float operations
    { type: "float", operation: "round()", example: "round(3.6)", result: "4", explanation: "מעגל את המספר לערך הקרוב ביותר", mutable: false },
    { type: "float", operation: "+", example: "1.5 + 2.5", result: "4", explanation: "חיבור מספרים עשרוניים", mutable: false },
    // bool operations
    { type: "bool", operation: "and", example: "True and False", result: "False", explanation: "אמת רק אם שני הערכים אמת", mutable: false },
    { type: "bool", operation: "or", example: "True or False", result: "True", explanation: "אמת אם לפחות אחד אמת", mutable: false },
    { type: "bool", operation: "not", example: "not True", result: "False", explanation: "הופך אמת לשקר ולהפך", mutable: false },
    // str operations
    { type: "str", operation: "חיתוך [:]", example: '"hello"[1:4]', result: '"ell"', explanation: "מחזיר חלק מהמחרוזת לפי אינדקסים, לא משנה את המשתנה בזיכרון", mutable: false },
    { type: "str", operation: "upper()", example: '"hi".upper()', result: '"HI"', explanation: "יוצר מחרוזת חדשה (בזיכרון) עם אותיות גדולות", mutable: false },
    { type: "str", operation: "lower()", example: '"HI".lower()', result: '"hi"', explanation: "יוצר מחרוזת חדשה (בזיכרון) עם אותיות קטנות", mutable: false },
    { type: "str", operation: "replace()", example: '"hi".replace("h","b")', result: '"bi"', explanation: "מחליף תווים, יוצר מחרוזת חדשה בזיכרון ומחזיר לנו אותה", mutable: false },
    { type: "str", operation: "split()", example: '"a,b".split(",")', result: '["a","b"]', explanation: "מפרק מחרוזת לרשימה לפי מפריד", mutable: false },
    { type: "str", operation: "+", example: '"hi" + "!"', result: '"hi!"', explanation: "מחבר מחרוזות ויוצר חדשה בזיכרון", mutable: false },
    // tuple operations
    { type: "Tuple", operation: "אינדקס", example: "(1,2,3)[0]", result: "1", explanation: "גישה לאיבר לפי מיקום", mutable: false },
    { type: "Tuple", operation: "חיתוך", example: "(1,2,3)[1:]", result: "(2,3)", explanation: "מחזיר tuple חדש עם חלק מהערכים", mutable: false },
    { type: "Tuple", operation: "count()", example: "(1,1,2).count(1)", result: "2", explanation: "סופר כמה פעמים ערך מופיע", mutable: false },
    // list operations
    { type: "List", operation: "append()", example: "[1,2].append(3)", result: "[1,2,3]", explanation: "מוסיף איבר לסוף הרשימה", mutable: true },
    { type: "List", operation: "pop()", example: "[1,2,3].pop()", result: "3", explanation: "מסיר ומחזיר איבר מהרשימה", mutable: true },
    { type: "List", operation: "sort()", example: "[3,1,2].sort()", result: "[1,2,3]", explanation: "ממיין את הרשימה עצמה", mutable: true },
    { type: "List", operation: '"".join()', example: '"".join(["a","b"])', result: '"ab"', explanation: "מחבר רשימת מחרוזות למחרוזת אחת", mutable: false },
    // dict operations
    { type: "Dict", operation: "insert()", example: 'd["a"] = 1', result: '{"a": 1}', explanation: "מוסיף מפתח וערך למילון", mutable: true },
    { type: "Dict", operation: "get()", example: 'd.get("a")', result: "1 / None", explanation: "מחזיר ערך (בלי שגיאה אם לא קיים)", mutable: false },
    { type: "Dict", operation: "keys()", example: "d.keys()", result: "dict_keys", explanation: "מחזיר אוסף של כל המפתחות", mutable: false },
    // set operations
    { type: "Set", operation: "add()", example: "{1,2}.add(3)", result: "{1,2,3}", explanation: "מוסיף איבר ייחודי לקבוצה", mutable: true },
    { type: "Set", operation: "remove()", example: "{1,2}.remove(1)", result: "{2}", explanation: "מסיר איבר (שגיאה אם לא קיים)", mutable: true },
    { type: "Set", operation: "discard()", example: "{1,2}.discard(5)", result: "{1,2}", explanation: "מסיר איבר (אין שגיאה אם לא קיים)", mutable: true },
    { type: "Set", operation: "pop()", example: "{1,2}.pop()", result: "האיבר שנשלף", explanation: "שולף ומסיר איבר אקראי", mutable: true },
    { type: "Set", operation: "| (Union)", example: "{1} | {2}", result: "{1,2}", explanation: "מאחד קבוצות (כל האיברים בלי כפילויות)", mutable: false },
    { type: "Set", operation: "& (Intersection)", example: "{1,2} & {2,3}", result: "{2}", explanation: "מחזיר רק איברים משותפים (בלי כפילויות)", mutable: false },
    { type: "Set", operation: "- (Difference)", example: "{1,2} - {2}", result: "{1}", explanation: "מחזיר איברים שנמצאים רק בראשונה", mutable: false },
];

const typeRows = (name: string) => operationsTable.filter((row) => row.type.toLowerCase() === name);

const one = (names: string[], value: string, isNew = false): MemoryObject => ({ names, type: "", cells: [{ value, isNew }] });

/** How a value of each type sits in memory. */
const pictures: Record<string, MemoryObject[]> = {
    int: [one(["x"], "42")],
    float: [one(["x"], "3.14")],
    str: [{ names: ["x"], type: "str", cells: [..."hello"].map((c) => ({ value: `'${c}'` })) }],
    bool: [one(["x"], "True")],
    list: [{ names: ["x"], type: "list", cells: ["1", "2", "3"].map((value) => ({ value })) }],
    tuple: [{ names: ["x"], type: "tuple", cells: ["1", "2", "3"].map((value) => ({ value })) }],
    dict: [{ names: ["x"], type: "dict", cells: [{ label: "'a'", value: "1" }, { label: "'b'", value: "2" }] }],
    set: [{ names: ["x"], type: "set", cells: ["1", "2", "3"].map((value) => ({ value })) }],
    NoneType: [one(["x"], "None")],
};

const comparison = [
    {
        title: "Mutable: האובייקט עצמו משתנה",
        code: "a = [1, 2]\nb = a\nb += [3]",
        objects: [{ names: ["a", "b"], type: "list", cells: [{ value: "1" }, { value: "2" }, { value: "3", isNew: true }] }],
        text: "שני השמות עדיין מצביעים לאותה רשימה, ולכן גם a רואה את 3.",
    },
    {
        title: "Immutable: נוצר אובייקט חדש",
        code: "a = (1, 2)\nb = a\nb += (3,)",
        objects: [
            { names: ["a"], type: "tuple", cells: [{ value: "1" }, { value: "2" }] },
            { names: ["b"], type: "tuple", cells: [{ value: "1" }, { value: "2" }, { value: "3", isNew: true }] },
        ],
        text: "אי אפשר לשנות טאפל, ולכן b עובר להצביע לטאפל חדש ו־a נשאר כמו שהיה.",
    },
];

const Code = ({ children }: { children: string }) => <code dir="auto" className="font-mono text-[0.95em] text-on-surface whitespace-nowrap">{children}</code>;
const th = "py-3 pe-6 text-start font-bold text-on-surface whitespace-nowrap";
const td = "py-3 pe-6 align-top text-on-surface-variant";

export default function DataTypesGuide() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 lg:pt-14 pb-16">
                <h1 className="font-display text-5xl lg:text-7xl font-black leading-none text-on-surface">טיפוסי נתונים</h1>
                <p className="mt-4 text-lg text-on-surface-variant max-w-[60ch]">השאלה הכי חשובה על כל טיפוס: כשמשנים אותו, האובייקט עצמו משתנה או שנוצר אחד חדש?</p>

                <div className="mt-10 grid lg:grid-cols-2 gap-2">
                    {comparison.map((c) => (
                        <section key={c.title} className="min-w-0 p-5 sm:p-7 rounded-xl bg-[var(--surface-container)]">
                            <h2 className="font-display text-2xl font-bold text-on-surface mb-4">{c.title}</h2>
                            <CodeLines code={c.code} />
                            <div className="mt-6 min-h-32"><MemoryDiagram objects={c.objects} /></div>
                            <p className="mt-4 text-on-surface">{c.text}</p>
                        </section>
                    ))}
                </div>

                <nav aria-label="קפיצה לטיפוס" className="sticky top-14 z-30 mt-14 -mx-5 px-5 sm:mx-0 sm:px-0 py-3 bg-background-dark border-b border-border-dark">
                    <ul className="flex gap-1 overflow-x-auto" dir="ltr">
                        {dataTypes.map((dt) => (
                            <li key={dt.name}>
                                <a href={`#${dt.name}`} className="block px-4 py-2.5 rounded-lg font-mono text-on-surface hover:bg-primary hover:text-on-primary transition-colors">{dt.name}</a>
                            </li>
                        ))}
                    </ul>
                </nav>

                {dataTypes.map((dt) => (
                    <section key={dt.name} id={dt.name} className="scroll-mt-32 py-12 border-b border-border-dark grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-8 lg:gap-14">
                        <div className="min-w-0">
                            <h2 className="flex flex-wrap items-baseline gap-x-4 font-display text-on-surface">
                                <bdi className="text-4xl lg:text-5xl font-black">{dt.name}</bdi>
                                {dt.hebrewName !== dt.name && <span className="text-xl">{dt.hebrewName}</span>}
                            </h2>
                            <p className="mt-3 text-lg text-on-surface">{dt.description}, <span className={dt.mutable ? "text-primary font-bold" : "text-info font-bold"}>{dt.mutable ? "Mutable" : "Immutable"}</span></p>
                            <div className="mt-6"><MemoryDiagram objects={pictures[dt.name]} /></div>
                            <p className="mt-6 text-on-surface max-w-[48ch]">{fixCodeDirection(dt.notes)}</p>
                        </div>
                        <div className="min-w-0">
                            <h3 className="font-bold text-on-surface mb-2">כותבים את זה כך</h3>
                            <ul className="flex flex-wrap gap-2" dir="ltr">
                                {dt.examples.map((ex) => <li key={ex} className="px-3 py-1.5 rounded-md bg-surface-container-lowest"><Code>{ex}</Code></li>)}
                            </ul>
                            <h3 className="font-bold text-on-surface mt-6 mb-2">פעולות</h3>
                            <ul className="flex flex-wrap gap-2" dir="ltr">
                                {dt.operations.map((op) => <li key={op} className="px-3 py-1.5 rounded-md bg-surface-container-high"><Code>{op}</Code></li>)}
                            </ul>
                            {typeRows(dt.name).length > 0 && (
                                <div className="mt-6 overflow-x-auto">
                                    <table className="w-full text-[15px]">
                                        <thead>
                                            <tr>
                                                <th className={th}>דוגמה</th>
                                                <th className={th}>תוצאה</th>
                                                <th className={th}>מה קורה</th>
                                                {dt.mutable && <th className={th}>האובייקט המקורי</th>}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {typeRows(dt.name).map((row) => (
                                                <tr key={row.operation} className="border-t border-border-dark">
                                                    <td className={td}><Code>{row.example}</Code></td>
                                                    <td className={td}><Code>{row.result}</Code></td>
                                                    <td className={`${td} min-w-56`}>{row.explanation}</td>
                                                    {dt.mutable && <td className={`${td} whitespace-nowrap ${row.mutable ? "text-primary" : ""}`}>{row.mutable ? "משתנה" : "לא משתנה"}</td>}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </section>
                ))}

                <div className="mt-14 grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] items-start gap-12 lg:gap-14">
                    <section className="min-w-0">
                        <h2 className="font-display text-3xl font-bold text-on-surface mb-4">המרות בין טיפוסים</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full text-[15px]">
                                <thead>
                                    <tr><th className={th}>מטיפוס</th><th className={th}>לטיפוס</th><th className={th}>קוד</th><th className={th}>תוצאה</th><th className={th}>לשים לב</th></tr>
                                </thead>
                                <tbody>
                                    {conversionTable.map((row) => (
                                        <tr key={row.func} className="border-t border-border-dark">
                                            <td className={td}><Code>{row.from}</Code></td>
                                            <td className={td}><Code>{row.to}</Code></td>
                                            <td className={td}><Code>{row.func}</Code></td>
                                            <td className={td}><Code>{row.result}</Code></td>
                                            <td className={`${td} min-w-44`}>{row.warning}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                    <section className="min-w-0">
                        <h2 className="font-display text-3xl font-bold text-on-surface mb-4">מה נחשב False</h2>
                        <p className="mb-5 text-on-surface-variant">רק הערכים האלה. כל ערך אחר נחשב True בתנאי.</p>
                        <ul className="grid grid-cols-3 gap-1.5">
                            {falsyValues.map((fv) => (
                                <li key={fv.value} className="p-4 rounded-lg bg-[var(--surface-container)]">
                                    <bdi dir="ltr" className="block font-mono text-lg text-on-surface">{fv.value}</bdi>
                                    <span className="text-sm text-on-surface-variant">{fv.type}</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </main>
        </div>
    );
}
