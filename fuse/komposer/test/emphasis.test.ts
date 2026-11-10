// SPDX-License-Identifier: Apache-2.0
// A step's emphasis in Komposer: the YAML edit, what the diagram reads from
// parsed and unparsable text, the card's class, where an emphasis error is
// shown, and how Compare finds and copies it. Real workflow text, the real
// engine parser.

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { parseWorkflowText } from "../../flow/src/parse.ts";
import { copyStepEdits, differences, hasDifferences, stepDiff } from "../src/model/compare.ts";
import { applyEdit } from "../src/model/yamlEdit.ts";
import { problemsForText } from "../src/validate.ts";
import { EMPHASES, emphasisClass, openWorkflow, stepViews } from "../src/workflowView.ts";

const TEXT = `version: 1
name: demo
steps:
  - id: one
    title: One
    phase: Build
    mode: unattended
    instruction: Do it.
  - id: two
    emphasis: tint
    instruction: Do it too.
`;

const view = (text: string) =>
  stepViews(openWorkflow({ location: "project", dir: "", file: "demo.yml", path: "/p/demo.yml", onDisk: true, text, hash: "" }));

describe("the emphasis field", () => {
  test("the engine accepts every style Komposer offers", () => {
    for (const { value } of EMPHASES) {
      const parsed = parseWorkflowText(TEXT.replace("emphasis: tint", `emphasis: ${value}`));
      expect(parsed.ok).toBe(true);
      if (parsed.ok) expect(parsed.workflow.steps[1].emphasis).toBe(value);
    }
  });

  test("setting an emphasis writes the key after phase and before mode", () => {
    const edited = applyEdit(TEXT, { op: "setStepField", step: 0, key: "emphasis", value: "bar" });
    expect(edited).toContain("    phase: Build\n    emphasis: bar\n    mode: unattended\n");
    expect(parseWorkflowText(edited).ok).toBe(true);
  });

  test("choosing none removes the key", () => {
    expect(applyEdit(TEXT, { op: "setStepField", step: 1, key: "emphasis", value: null })).toBe(TEXT.replace("    emphasis: tint\n", ""));
  });

  test("the view carries the emphasis as written, and the card takes a class only for a valid one", () => {
    const steps = view(TEXT);
    expect(steps[0].emphasis).toBeUndefined();
    expect(steps[1].emphasis).toBe("tint");
    expect(emphasisClass(steps[0].emphasis)).toBe("");
    expect(emphasisClass(steps[1].emphasis)).toBe(" emph-tint");
    expect(emphasisClass("loud")).toBe("");
  });

  test("an invalid emphasis is shown as written, with its error at the emphasis, and a valid pick corrects it", () => {
    const bad = TEXT.replace("emphasis: tint", "emphasis: loud");
    expect(view(bad)[1].emphasis).toBe("loud");
    expect(problemsForText(bad)).toEqual([{ stepIndex: 1, field: "emphasis", message: "Emphasis is bar, tint, hatch or frame." }]);
    const fixed = applyEdit(bad, { op: "setStepField", step: 1, key: "emphasis", value: "frame" });
    expect(problemsForText(fixed)).toEqual([]);
  });

  test("every style has its card rule in the stylesheet", () => {
    const css = readFileSync(`${import.meta.dir}/../src/styles.css`, "utf8");
    for (const { value } of EMPHASES) expect(css).toContain(`.step-card.emph-${value}`);
  });

  test("Compare finds a changed emphasis, applies it, and copies it with the step", () => {
    const right = view(TEXT);
    const left = view(TEXT.replace("    emphasis: tint\n", ""));
    const d = stepDiff(left[1], right[1]);
    expect(d.emphasis).toBe(true);
    expect(hasDifferences(d)).toBe(true);
    const [diff] = differences(left[1], right[1], 1);
    expect(diff.label).toBe("emphasis → tint");
    expect(diff.edits).toEqual([{ op: "setStepField", step: 1, key: "emphasis", value: "tint" }]);
    const copied = copyStepEdits(right, 1, left.slice(0, 1), 1).reduce((t, edit) => applyEdit(t, edit), "version: 1\nname: demo\nsteps:\n  - id: one\n    instruction: Do it.\n");
    expect(view(copied)[1].emphasis).toBe("tint");
  });
});
