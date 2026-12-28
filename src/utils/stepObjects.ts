import type { ComplexValue, SimStepState, SimVariable } from "@/data/curriculum.types";
import type { MemoryObject } from "@/components/memory/MemoryDiagram";

type Cell = MemoryObject["cells"][number];
type Primitive = string | number | boolean | null;

function repr(value: Primitive): string {
    if (value === null) return "None";
    if (typeof value === "boolean") return value ? "True" : "False";
    return typeof value === "string" ? `'${value}'` : String(value);
}

function heapCells(object: ComplexValue): Cell[] {
    if (object.type === "list") return object.items.map((v, i) => ({ value: repr(v), label: String(i) }));
    if (object.type === "dict") return object.entries.map((e) => ({ value: repr(e.value), label: e.key }));
    return object.attributes.map((a) => ({
        value: a.value !== null && typeof a.value === "object" ? `[${a.value.items.map(repr).join(", ")}]` : repr(a.value),
        label: a.name,
    }));
}

/** Containers without a heap object already hold their Python text, e.g. "['a', 'b']". */
const variableText = (v: SimVariable) => (v.type === "str" ? repr(v.value) : typeof v.value === "string" ? v.value : repr(v.value));

/** Turns a simulator step into the memory picture, marking what changed since the previous step. */
export function stepObjects(step: SimStepState, previous?: SimStepState): MemoryObject[] {
    const byAddress = new Map<string, MemoryObject>();
    const objects: MemoryObject[] = [];
    for (const variable of step.variables) {
        const heap = step.heapObjects?.find((o) => o.address === variable.pointsTo);
        if (!heap) {
            objects.push({
                names: [variable.name],
                type: variable.type,
                cells: [{ value: variableText(variable), isNew: variable.isNew || variable.changed }],
            });
            continue;
        }
        const known = byAddress.get(heap.address);
        if (known) {
            known.names.push(variable.name);
            continue;
        }
        const before = previous?.heapObjects?.find((o) => o.address === heap.address);
        const beforeCells = before && heapCells(before);
        const object: MemoryObject = {
            names: [variable.name],
            type: heap.type === "object" ? heap.className : heap.type,
            cells: heapCells(heap).map((cell, i) => ({
                ...cell,
                isNew: beforeCells !== undefined && (beforeCells[i]?.value !== cell.value || beforeCells[i]?.label !== cell.label),
            })),
        };
        byAddress.set(heap.address, object);
        objects.push(object);
    }
    return objects;
}
