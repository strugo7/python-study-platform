import type { SimStepState, SimVariable } from "@/data/curriculum.types";

/**
 * Steps through the age-category program of module 1 for the age the learner typed.
 * Knows only what that program uses: int(input()), if/elif/else on one number, literals and print.
 */
export function traceBranches(code: string, input: number): SimStepState[] {
    const steps: SimStepState[] = [];
    const values = new Map<string, string | number>();
    const output: string[] = [];
    let fresh = "";
    let branchTaken = false; // some branch of the current if-chain already ran
    let inBranch = false; // the current indented block is the one that runs

    const add = (lineNumber: number, description: string) => {
        const variables: SimVariable[] = [...values].map(([name, value], i) => ({
            name,
            value,
            type: typeof value === "number" ? "int" : "str",
            address: String(i),
            isNew: name === fresh,
        }));
        steps.push({ lineNumber, variables, output: [...output], description });
        fresh = "";
    };

    for (const [index, line] of code.split("\n").entries()) {
        const text = line.trim();
        const number = index + 1;
        if (!text || text.startsWith("#")) continue;
        if (line.startsWith(" ") && !inBranch) continue;

        const condition = text.match(/^(if|elif) (\w+) < (\d+):$/);
        if (condition || text === "else:") {
            if (condition?.[1] === "if") branchTaken = false;
            if (branchTaken) {
                inBranch = false;
                continue; // Python doesn't even check the rest of the chain
            }
            inBranch = condition ? Number(values.get(condition[2])) < Number(condition[3]) : true;
            branchTaken = inBranch;
            add(number, condition
                ? `בודקים: \u2066${values.get(condition[2])} < ${condition[3]}\u2069. ${inBranch ? "נכון, נכנסים לבלוק." : "לא נכון, ממשיכים לתנאי הבא."}`
                : "אף תנאי לא התקיים, ולכן נכנסים ל־else.");
            continue;
        }

        const assignment = text.match(/^(\w+) = (.+)$/);
        if (assignment) {
            const [, name, expression] = assignment;
            const value = expression.includes("input(") ? input : /^\d+$/.test(expression) ? Number(expression) : expression.slice(1, -1);
            values.set(name, value);
            fresh = name;
            add(number, expression.includes("input(")
                ? `input מחזיר טקסט, ו־int הופך אותו למספר ${"\u2066"}${value}${"\u2069"}.`
                : `${name} מצביע עכשיו ל־${value}.`);
            continue;
        }

        const print = text.match(/^print\((f?)'(.*)'\)$/);
        if (print) {
            const missing = print[1] && [...print[2].matchAll(/\{(\w+)\}/g)].find((m) => !values.has(m[1]));
            if (missing) {
                output.push(`NameError: name '${missing[1]}' is not defined`);
                add(number, `${missing[1]} אף פעם לא קיבל ערך, ולכן התוכנית נעצרת עם NameError.`);
                return steps;
            }
            output.push(print[2].replace(/\{(\w+)\}/g, (_, name) => String(values.get(name))));
            add(number, "מדפיסים שורה לפלט.");
        }
    }
    return steps;
}
