"""Build src/data/memoryStates.json: what every variable points to when a question's code ends.

Runs each question's code with real Python, so the pictures can't drift from the language.
Re-run after editing questions:  python3 scripts/generate_memory.py
"""
import contextlib
import io
import json
import re
import signal
import subprocess
import types
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent
ROOT = SCRIPTS.parent / "src" / "data"
# Code that waits for input, touches files or imports modules is not run.
UNSAFE = re.compile(r"\b(input|open|import|eval|exec)\b")
# The picture would contradict the answer marked in the data; the marked answers need a decision first.
DISPUTED = {"timed:12", "bank:7", "exam4:14", "exam7:3"}
HIDDEN = (types.FunctionType, type, types.ModuleType, map, filter, zip, types.GeneratorType)
CONTAINERS = (list, tuple, dict, set, frozenset)


def is_instance(value):
    return type(value).__module__ == "__main__"


def short(value):
    if isinstance(value, types.FunctionType):
        return value.__name__ if value.__name__ != "<lambda>" else "lambda"
    if is_instance(value):
        return type(value).__name__
    if isinstance(value, (list, tuple)) and any(is_instance(v) or callable(v) for v in value):
        return "[" + ", ".join(short(v) for v in value) + "]"
    return repr(value)


def cells(value):
    """(label, item) pairs; the label is an index, a key or an attribute name."""
    if isinstance(value, (list, tuple)):
        return [(str(i), v) for i, v in enumerate(value)]
    if isinstance(value, dict):
        return [(repr(k), v) for k, v in value.items()]
    if isinstance(value, (set, frozenset)):
        return [(None, v) for v in sorted(value, key=repr)]
    if is_instance(value):
        return [(k, v) for k, v in vars(value).items()]
    return [(None, value)]


def snapshot(code):
    env = {"__name__": "__main__"}
    with contextlib.redirect_stdout(io.StringIO()):
        try:
            exec(code, env)
        except TimeoutError:
            raise
        except Exception:
            pass  # Some questions end in an error on purpose; show memory as it was then.

    groups = {}
    for name, value in env.items():
        if name.startswith("__") or isinstance(value, HIDDEN):
            continue
        # Python caches small ints and strings; showing that as sharing would mislead.
        shared = isinstance(value, CONTAINERS) or is_instance(value)
        key = id(value) if shared else name
        groups.setdefault(key, (value, []))[1].append(name)

    inner = {}
    for value, _ in groups.values():
        for _, item in cells(value):
            if isinstance(item, CONTAINERS):
                inner[id(item)] = inner.get(id(item), 0) + 1

    result = []
    for value, names in groups.values():
        # e.g. a loop variable left pointing inside a dict: drawing it apart would look like a copy.
        if id(value) in inner:
            continue
        entry = {"names": names, "type": type(value).__name__, "cells": []}
        for label, item in cells(value):
            cell = {"value": short(item)}
            if label is not None:
                cell["label"] = label
            if inner.get(id(item), 0) > 1 and isinstance(item, CONTAINERS):
                cell["shared"] = True
            entry["cells"].append(cell)
        result.append(entry)
    return result


def stop(*_):
    raise TimeoutError


def main():
    signal.signal(signal.SIGALRM, stop)
    curriculum = json.loads((ROOT / "curriculum.json").read_text(encoding="utf-8"))["curriculum"]
    questions = [
        question
        for module in curriculum["modules"]
        for question in (module.get("practice_questions") or []) + (module.get("exam_prep_questions") or [])
    ]
    questions += json.loads(subprocess.check_output(["node", str(SCRIPTS / "dump_exams.cjs")]))
    states = {}
    for question in questions:
        code = question.get("code")
        if not code or UNSAFE.search(code) or question["id"] in DISPUTED:
            continue
        try:
            signal.setitimer(signal.ITIMER_REAL, 1)  # some questions loop forever on purpose
            memory = snapshot(code)
        except TimeoutError:
            continue
        finally:
            signal.setitimer(signal.ITIMER_REAL, 0)
        if memory:
            states[question["id"]] = memory
    out = ROOT / "memoryStates.json"
    out.write_text(json.dumps(states, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(states)} memory states written to {out.name}")


if __name__ == "__main__":
    main()
