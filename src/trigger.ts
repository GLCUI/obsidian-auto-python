export interface FenceCloseDetectionContext {
  currentLine: string;
  previousLine: string;
  content: string;
  cursorLine: number;
}

export function shouldAttemptFenceCloseAutoLabel(context: FenceCloseDetectionContext): boolean {
  const currentLineTrimmed = context.currentLine.trim();
  const previousLineTrimmed = context.previousLine.trim();

  if (currentLineTrimmed === "```" || currentLineTrimmed.endsWith("```")) {
    return previousLineTrimmed.length > 0;
  }

  if (previousLineTrimmed !== "```") {
    return false;
  }

  return /(^|\n)```\n[\s\S]*\n```(?:\n)?$/.test(context.content);
}
