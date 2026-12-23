import { describe, expect, it } from "vite-plus/test";
import { segmentQuestion } from "./segmentQuestion";

const question = "Welcher Fluss fliesst durch Basel und mündet in die Nordsee?";

const joined = (segments: { text: string }[]) => segments.map((s) => s.text).join("");

describe("segmentQuestion", () => {
  it("returns the question unchanged when the segments are joined", () => {
    const segments = segmentQuestion(question, { cue: "Basel", hint: "Nordsee" });
    expect(joined(segments)).toBe(question);
  });

  it("marks the cue and the hint", () => {
    expect(segmentQuestion(question, { cue: "Basel", hint: "Nordsee" })).toEqual([
      { text: "Welcher Fluss fliesst durch ", mark: null },
      { text: "Basel", mark: "cue" },
      { text: " und mündet in die ", mark: null },
      { text: "Nordsee", mark: "hint" },
      { text: "?", mark: null },
    ]);
  });

  it("marks the hint before the cue when it comes first", () => {
    expect(segmentQuestion(question, { cue: "Nordsee", hint: "Fluss" })).toEqual([
      { text: "Welcher ", mark: null },
      { text: "Fluss", mark: "hint" },
      { text: " fliesst durch Basel und mündet in die ", mark: null },
      { text: "Nordsee", mark: "cue" },
      { text: "?", mark: null },
    ]);
  });

  it("marks only the first occurrence of the cue and the hint", () => {
    const text = "Zoo, Zoo und Tiere, Tiere";
    const segments = segmentQuestion(text, { cue: "Zoo", hint: "Tiere" });
    expect(segments.filter((s) => s.mark === "cue")).toEqual([{ text: "Zoo", mark: "cue" }]);
    expect(segments.filter((s) => s.mark === "hint")).toEqual([{ text: "Tiere", mark: "hint" }]);
    expect(segments[0]).toEqual({ text: "Zoo", mark: "cue" });
    expect(joined(segments)).toBe(text);
  });

  it("does not mark an empty or missing cue or hint and raises no error", () => {
    expect(segmentQuestion(question, { cue: "Zürich", hint: "" })).toEqual([
      { text: question, mark: null },
    ]);
    expect(segmentQuestion(question, { cue: "", hint: "Nordsee" })).toEqual([
      { text: "Welcher Fluss fliesst durch Basel und mündet in die ", mark: null },
      { text: "Nordsee", mark: "hint" },
      { text: "?", mark: null },
    ]);
  });

  it("marks only the cue when the cue and hint overlap", () => {
    const segments = segmentQuestion(question, { cue: "durch Basel", hint: "Basel und" });
    expect(segments.filter((s) => s.mark !== null)).toEqual([{ text: "durch Basel", mark: "cue" }]);
    expect(joined(segments)).toBe(question);
  });

  it("returns a single unmarked segment without markings", () => {
    expect(segmentQuestion(question)).toEqual([{ text: question, mark: null }]);
  });
});
