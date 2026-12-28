// Prints the exam questions (TypeScript data files) as JSON, for generate_memory.py.
const fs = require("fs");
const path = require("path");
const ts = require("typescript");

require.extensions[".ts"] = (module, file) =>
    module._compile(ts.transpile(fs.readFileSync(file, "utf8"), { module: "commonjs", target: "es2022" }), file);

const data = path.join(__dirname, "..", "src", "data");
const { finalExams } = require(path.join(data, "finalExams.ts"));
const { timedExam } = require(path.join(data, "timedExam.ts"));
const { questionBank } = require(path.join(data, "examQuestions.ts"));

const pick = (prefix, questions) => questions.map((q) => ({ id: `${prefix}:${q.id}`, code: q.code }));
console.log(JSON.stringify([
    ...Object.entries(finalExams).flatMap(([id, exam]) => pick(id, exam.questions)),
    ...pick("timed", timedExam),
    ...pick("bank", questionBank),
]));
