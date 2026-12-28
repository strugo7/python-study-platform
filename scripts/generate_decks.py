"""Runs the examples in scripts/decks/*.txt and records memory, output and explanation after every line.

    python3 scripts/generate_decks.py

The format of the files is described in scripts/decks/README.md.
"""
import builtins
import contextlib
import inspect
import io
import json
import os
import re
import sys
import tempfile
import types
from pathlib import Path

HERE = Path(__file__).parent
OUT = HERE.parent / "src" / "data" / "decks"
MAX_STEPS = 60
NEGATIVE = re.compile(r"(?<![\w`(\[=,-])(?<![=,] )-\d+(\.\d+)?")  # keeps the minus on the left inside Hebrew
BRANCH = re.compile(r"\s*(if|elif|while|for)\b")


def is_instance(value):
    return type(value).__module__ == "__main__" and not isinstance(value, (type, types.FunctionType))


def class_fields(cls):
    return [(k, v) for k, v in vars(cls).items() if not k.startswith("__") and not callable(v) and not isinstance(v, (property, staticmethod, classmethod))]


def remembered(function):
    """What a function carries between calls: a container as default value, and names closed over."""
    if not isinstance(function, types.FunctionType):
        return []
    parameters = inspect.signature(function).parameters.values()
    pairs = [(p.name, p.default) for p in parameters if isinstance(p.default, (list, dict, set))]
    for name, cell in zip(function.__code__.co_freevars, function.__closure__ or ()):
        with contextlib.suppress(ValueError):  # not filled yet
            pairs.append((name, cell.cell_contents))
    return [(k, v) for k, v in pairs if v is not function]


def is_object(value):
    """Worth drawing apart from its name, so that sharing shows."""
    return isinstance(value, (list, dict, set, tuple)) or is_instance(value) or (isinstance(value, type) and value.__module__ == "__main__") or bool(remembered(value))


def short(value):
    if value is None or isinstance(value, (int, float, str, bool)):
        text = repr(value)
        return text if len(text) <= 34 else text[:32] + "…"
    if isinstance(value, types.FunctionType):
        return "lambda" if value.__name__ == "<lambda>" else f"{value.__name__}()"
    if isinstance(value, types.GeneratorType):
        return "generator"
    if isinstance(value, io.IOBase):
        return "קובץ סגור" if value.closed else "קובץ פתוח"
    if isinstance(value, BaseException):
        return f"{type(value).__name__}: {value}"
    return type(value).__name__


def require(condition, message):
    """SystemExit, because an example's own `except` must not swallow it."""
    if not condition:
        raise SystemExit(message)


class Scene:
    def __init__(self, text, source):
        head, code, tail = text.split("\n---\n")
        first, *fields = head.strip().split("\n")
        self.section, self.title = (p.strip() for p in first.lstrip("# ").split("|"))
        meta = dict(f.split(": ", 1) for f in fields + tail.strip().split("\n"))
        self.idea, self.rule = meta["idea"], meta["rule"]
        self.inputs = [v.strip() for v in meta["input"].split(" | ")] if "input" in meta else []
        self.shows_values = meta.get("values") == "shared"
        self.where = f"{source} {self.section} {self.title}"
        self.lines, self.notes, self.questions = [], {}, {}
        question = None
        for raw in code.strip("\n").split("\n"):
            if raw.strip().startswith("#?"):
                question = [p.strip() for p in raw.strip()[2:].split(" | ")]
                continue
            line, _, note = raw.partition("  #: ")
            number = len(self.lines) + 1
            self.lines.append(line.rstrip())
            if note:
                note, _, failed = note.partition(" #! ")
                before, _, after = note.partition(" #= ")
                self.notes[number] = (before, after, failed)
            if question:
                self.questions[number] = question
                question = None
        self.code = "\n".join(self.lines)

    # ── running ───────────────────────────────────────────
    def run(self):
        self.steps, self.ids, self.alive = [], {}, []
        self.out = io.StringIO()
        self.stack, self.pending = [], {}
        self.open_with, self.outcomes = set(), {}
        env = {"__name__": "__main__"}
        inputs = iter(self.inputs)

        def fake_input(prompt=""):
            value = next(inputs)
            print(f"{prompt}{value}")
            return value

        real_input, builtins.input = builtins.input, fake_input
        try:
            with contextlib.redirect_stdout(self.out):
                sys.settrace(self.trace)
                try:
                    exec(compile(self.code, "<scene>", "exec"), env)
                except Exception as error:
                    sys.settrace(None)
                    self.steps[-1]["e"] = f"{type(error).__name__}: {error}"
                finally:
                    sys.settrace(None)
        finally:
            builtins.input = real_input
        asked = {s["l"] for s in self.steps if "q" in s}
        mixed = [line for line, seen in self.outcomes.items() if len(seen) == 2 and line in self.notes]
        assert not mixed, f"{self.where}: lines {mixed} both work and fail, add #!"
        assert asked == set(self.questions), f"{self.where}: question on a line that never ran"
        silent = set(self.notes) - {s["l"] for s in self.steps}
        assert not silent, f"{self.where}: lines that never ran {silent}"
        assert len(self.steps) <= MAX_STEPS, f"{self.where}: {len(self.steps)} steps"
        return {"section": self.section, "title": self.title, "idea": self.idea, "rule": self.rule, "code": self.code, "steps": self.steps}

    def trace(self, frame, event, arg):
        if frame.f_code.co_filename != "<scene>":
            return None
        name = frame.f_code.co_name
        is_body = name == "<module>"
        if not is_body and (name.startswith("<") or not frame.f_code.co_flags & inspect.CO_OPTIMIZED):
            return None  # lambdas, generator expressions and class bodies
        if event == "call":
            if self.stack:
                self.close(self.stack[-1], called=True)
            self.stack.append(frame)
        elif event == "line":
            if self.pending.get(frame, {}).get("line") == frame.f_lineno:
                return self.trace  # a comprehension reports its own line on every round
            self.close(frame, next_line=frame.f_lineno)
            self.ask(frame)
            self.pending[frame] = {"line": frame.f_lineno, "before": dict(frame.f_locals), "called": False}
        elif event == "exception":
            self.close(frame, error=arg)
        elif event == "return":
            self.close(frame, returned=(arg,) if not is_body else None)
            self.stack.pop()
        return self.trace

    def ask(self, frame):
        line = frame.f_lineno
        if line not in self.questions or any(s["l"] == line and "q" in s for s in self.steps):
            return
        text, *options = self.questions[line]
        correct = [i for i, o in enumerate(options) if o.startswith("*")]
        require(len(correct) == 1, f"{self.where}: mark one right answer")
        self.steps.append({**self.state(line), "t": text, "q": [o.lstrip("*").replace("\\n", "\n") for o in options], "a": correct[0]})

    def close(self, frame, next_line=None, called=False, returned=None, error=None):
        """The line that was running in this frame is over, or paused inside a call."""
        pending = self.pending.get(frame)
        if not pending or (called and pending["called"]):
            return
        line = pending["line"]
        if called:
            pending["called"] = True
        else:
            del self.pending[frame]
        before, after, failed = self.notes.get(line, ("", "", ""))
        note = after if pending["called"] and not called else before
        if self.lines[line - 1].lstrip().startswith("with "):
            # Python visits the line again when the block ends, to close the file.
            leaving = (frame, line) in self.open_with
            (self.open_with.discard if leaving else self.open_with.add)((frame, line))
            note = after if leaving else before
        if error:
            note = failed or note
        if not called and note is not failed:
            self.outcomes.setdefault(line, set()).add(bool(error))
        self.check_answer(line, called, error)
        if BRANCH.match(self.lines[line - 1]) and "||" in note:
            note = note.split("||")[0 if next_line == line + 1 or called else 1]
        if not note.strip():
            if error is None:
                return
            note = ""
        scope = {**frame.f_globals, **frame.f_locals, **{f"_{k}": v for k, v in pending["before"].items()}}
        if error:
            scope["_error"] = error[1]
        if returned:
            scope["_result"] = returned[0]
        try:
            text = eval("f'''" + note.strip() + "'''", scope)
        except Exception as problem:
            raise SystemExit(f"{self.where} line {line}: {problem!r} in {note}")
        text = NEGATIVE.sub("\u2066\\g<0>\u2069", text)
        if not text:
            text = f"השורה נכשלה: {type(error[1]).__name__}."
        step = {**self.state(line), "t": text}
        if returned and re.match(r"\s*return\b", self.lines[line - 1]):
            text = repr(returned[0])
            step["r"] = short(returned[0]) if " at 0x" in text or len(text) > 40 else text
        if error:
            step["e"] = f"{type(error[1]).__name__}: {error[1]}"
        self.steps.append(step)

    def check_answer(self, line, called, error):
        question = next((s for s in self.steps if s["l"] == line and "q" in s), None)
        if called or not question or not re.match(r"\s*print\(", self.lines[line - 1]):
            return
        printed = self.out.getvalue()[len(question["out"]):].strip()
        answer = question["q"][question["a"]]
        right = "שגיאה" in answer or "Error" in answer if error else answer == printed
        require(right, f"{self.where} line {line}: marked {answer!r}, Python printed {printed!r} {error and error[1]!r}")

    # ── memory ────────────────────────────────────────────
    def ref(self, value, objects):
        as_value = self.shows_values and isinstance(value, (int, str))
        if not is_object(value) and not as_value:
            return short(value)
        key = id(value)
        if key not in self.ids:
            self.ids[key] = f"o{len(self.ids) + 1}"
            self.alive.append(value)  # so that Python doesn't hand its id to another object
        name = self.ids[key]
        if name not in objects:
            objects[name] = entry = {"k": type(value).__name__, "c": []}
            if as_value:
                pairs = []
                entry["value"] = short(value)
            elif isinstance(value, dict):
                pairs = [(short(k), v) for k, v in value.items()]
            elif isinstance(value, (list, tuple)):
                pairs = [(str(i), v) for i, v in enumerate(value)]
            elif isinstance(value, set):
                pairs = [(None, v) for v in sorted(value, key=repr)]
            elif isinstance(value, types.FunctionType):
                entry["k"] = short(value)
                pairs = remembered(value)
            elif isinstance(value, type):
                entry["k"] = f"class {value.__name__}"
                pairs = class_fields(value)
            else:
                pairs = list(vars(value).items())
            entry["c"] = [[label, self.ref(item, objects)] for label, item in pairs]
        return {"ref": name}

    def state(self, line):
        objects, frames = {}, []
        for frame in self.stack:
            names = []
            is_module = frame.f_code.co_name == "<module>"
            for name, value in list(frame.f_locals.items()):
                if name.startswith("__") or isinstance(value, types.ModuleType):
                    continue
                if isinstance(value, types.FunctionType) and value.__name__ == name and not remembered(value):
                    continue
                if isinstance(value, type) and not class_fields(value):
                    continue
                names.append([name, self.ref(value, objects)])
            frames.append({"n": "" if is_module else frame.f_code.co_name, "v": names})
        return {"l": line, "f": frames, "o": objects, "out": self.out.getvalue()}


def main():
    OUT.mkdir(exist_ok=True)
    total = 0
    home = os.getcwd()
    index = []
    for path in sorted(HERE.glob("decks/*.txt"), key=lambda p: int(p.stem)):
        scenes = []
        for text in re.split(r"^====\n", path.read_text(encoding="utf-8"), flags=re.M):
            with tempfile.TemporaryDirectory() as folder:
                os.chdir(folder)
                try:
                    scenes.append(Scene(text, path.name).run())
                finally:
                    os.chdir(home)
        (OUT / f"{path.stem}.json").write_text(json.dumps({"scenes": scenes}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
        index.append({"id": int(path.stem), "scenes": [{"section": s["section"], "title": s["title"]} for s in scenes]})
        total += len(scenes)
        print(path.name, [len(s["steps"]) for s in scenes])
    (OUT / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(total, "scenes")


if __name__ == "__main__":
    main()
