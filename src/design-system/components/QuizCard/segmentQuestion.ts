export interface Markings {
  cue: string;
  hint: string;
}

export interface QuestionSegment {
  text: string;
  mark: "cue" | "hint" | null;
}

interface Range {
  start: number;
  end: number;
  mark: "cue" | "hint";
}

function findRange(question: string, text: string, mark: Range["mark"]): Range | null {
  if (text.length === 0) return null;
  const start = question.indexOf(text);
  return start === -1 ? null : { start, end: start + text.length, mark };
}

/**
 * Splits a question into plain and marked segments. Only the first occurrence of the cue and
 * the hint is marked; missing parts are ignored; if the two overlap, only the cue is marked.
 */
export function segmentQuestion(question: string, markings?: Markings): QuestionSegment[] {
  if (!markings) return [{ text: question, mark: null }];

  const cue = findRange(question, markings.cue, "cue");
  let hint = findRange(question, markings.hint, "hint");
  if (cue && hint && hint.start < cue.end && cue.start < hint.end) hint = null;

  const ranges = [cue, hint]
    .filter((range): range is Range => range !== null)
    .sort((a, b) => a.start - b.start);

  const segments: QuestionSegment[] = [];
  let position = 0;
  for (const range of ranges) {
    if (range.start > position) {
      segments.push({ text: question.slice(position, range.start), mark: null });
    }
    segments.push({ text: question.slice(range.start, range.end), mark: range.mark });
    position = range.end;
  }
  if (position < question.length || segments.length === 0) {
    segments.push({ text: question.slice(position), mark: null });
  }
  return segments;
}
