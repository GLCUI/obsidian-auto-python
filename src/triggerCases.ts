import { shouldAttemptFenceCloseAutoLabel } from "./trigger";

interface TriggerCase {
  name: string;
  currentLine: string;
  previousLine: string;
  content: string;
  expected: boolean;
}

const triggerCases: TriggerCase[] = [
  {
    name: "detect when cursor stays on closing fence line",
    currentLine: "```",
    previousLine: "print(a)",
    content: "```\nimport numpy as np\na=1+2\nprint(a)\n```",
    expected: true,
  },
  {
    name: "detect when cursor moved to blank line after closing fence",
    currentLine: "",
    previousLine: "```",
    content: "```\nimport numpy as np\na=1+2\nprint(a)\n```\n",
    expected: true,
  },
  {
    name: "skip when previous line is not a closing fence",
    currentLine: "",
    previousLine: "print(a)",
    content: "```\nimport numpy as np\na=1+2\nprint(a)",
    expected: false,
  },
];

for (const testCase of triggerCases) {
  const actual = shouldAttemptFenceCloseAutoLabel({
    currentLine: testCase.currentLine,
    previousLine: testCase.previousLine,
    content: testCase.content,
    cursorLine: 0,
  });

  if (actual !== testCase.expected) {
    throw new Error(`${testCase.name}: expected ${testCase.expected}, got ${actual}`);
  }
}

console.log("All trigger cases passed.");
