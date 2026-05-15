declare const require: any;
declare const module: any;

export interface AutoPythonSettings {
  autoDetectOnFileOpen: boolean;
  showNoticeOnAutoFix: boolean;
  minScore: number;
}

export const DEFAULT_SETTINGS: AutoPythonSettings = {
  autoDetectOnFileOpen: true,
  showNoticeOnAutoFix: false,
  minScore: 1,
};

const FENCE_REGEX = /^```([\w-]*)[ \t]*\n([\s\S]*?)^```[ \t]*$/gm;

const STRONG_NON_PYTHON_PATTERNS = [
  /\bconst\s+\w+\s*=/,
  /\blet\s+\w+\s*=/,
  /\bvar\s+\w+\s*=/,
  /=>/,
  /console\.log\s*\(/,
  /;\s*$/m,
  /function\s*\(/,
];

const DIRECT_PYTHON_HINTS = [
  /(^|\n)\s*import\s+[a-zA-Z0-9_.,\s]+$/m,
  /(^|\n)\s*from\s+[a-zA-Z0-9_.]+\s+import\s+.+$/m,
  /(^|\n)\s*print\s*\(.+\)\s*$/m,
  /(^|\n)\s*[a-zA-Z_][\w]*\s*=\s*.+$/m,
];

const PYTHON_KEYWORDS = [
  "def ",
  "class ",
  "import ",
  "from ",
  "lambda ",
  "async def ",
  "await ",
  "yield ",
  "with ",
  "except",
  "elif ",
  "self",
  "__name__",
  "None",
  "True",
  "False",
  "print(",
  "pass",
  "return ",
  "raise ",
  "as ",
];

export function looksLikePython(body: string, minScore = DEFAULT_SETTINGS.minScore): boolean {
  const trimmed = body.trim();
  if (!trimmed) {
    return false;
  }

  for (const pattern of STRONG_NON_PYTHON_PATTERNS) {
    if (pattern.test(trimmed)) {
      return false;
    }
  }

  for (const hint of DIRECT_PYTHON_HINTS) {
    if (hint.test(trimmed)) {
      return true;
    }
  }

  const lines = trimmed
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  let score = 0;

  for (const line of lines) {
    if (line.startsWith("#") || line.startsWith("@") || /^\w+(\[[^\]]+\])?\s*=\s*.+/.test(line)) {
      score += 1;
    }

    if (/for\s+\w+\s+in\s+.+:/.test(line) || /if\s+.+:/.test(line) || /while\s+.+:/.test(line)) {
      score += 2;
    }

    if (/try:|else:|finally:/.test(line)) {
      score += 2;
    }

    if (/^[a-zA-Z_]\w*\([^)]*\)$/.test(line)) {
      score += 1;
    }
  }

  for (const keyword of PYTHON_KEYWORDS) {
    if (trimmed.includes(keyword)) {
      score += 2;
    }
  }

  if (/^f["'].*["']$/m.test(trimmed) || /:\s*$/.test(trimmed)) {
    score += 1;
  }

  return score >= minScore;
}

export function autoLabelPythonFences(content: string, minScore = DEFAULT_SETTINGS.minScore): string {
  return content.replace(FENCE_REGEX, (block, language: string, body: string) => {
    if (language.trim().length > 0) {
      return block;
    }

    if (!looksLikePython(body, minScore)) {
      return block;
    }

    return `\`\`\`python\n${body}\`\`\``;
  });
}

export function relabelMostRecentClosedFence(content: string, minScore = DEFAULT_SETTINGS.minScore): string {
  const matches = Array.from(content.matchAll(FENCE_REGEX));
  const lastMatch = matches.length > 0 ? matches[matches.length - 1] : undefined;

  if (!lastMatch || lastMatch.index === undefined) {
    return content;
  }

  const [block, language, body] = lastMatch;
  if (language.trim().length > 0 || !looksLikePython(body, minScore)) {
    return content;
  }

  const replacement = `\`\`\`python\n${body}\`\`\``;
  return `${content.slice(0, lastMatch.index)}${replacement}${content.slice(lastMatch.index + block.length)}`;
}

export function relabelFenceAtCursor(content: string, cursorOffset: number, minScore = DEFAULT_SETTINGS.minScore): string {
  const matches = Array.from(content.matchAll(FENCE_REGEX));

  for (const match of matches) {
    if (match.index === undefined) {
      continue;
    }

    const [block, language, body] = match;
    const blockStart = match.index;
    const blockEnd = blockStart + block.length;

    if (cursorOffset < blockStart || cursorOffset > blockEnd) {
      continue;
    }

    if (language.trim().length > 0 || !looksLikePython(body, minScore)) {
      return content;
    }

    const replacement = `\`\`\`python\n${body}\`\`\``;
    return `${content.slice(0, blockStart)}${replacement}${content.slice(blockEnd)}`;
  }

  return content;
}

if (typeof require !== "undefined" && require.main === module) {
  import("./detectionCases").then(({ detectionCases }) => {
    for (const testCase of detectionCases) {
      const actual = autoLabelPythonFences(testCase.input, testCase.minScore);
      if (actual !== testCase.expected) {
        throw new Error(`Detection case failed.\nExpected:\n${testCase.expected}\nActual:\n${actual}`);
      }
    }

    console.log("All detection cases passed.");
  });
}
