export interface DetectionCase {
  input: string;
  expected: string;
  minScore?: number;
  cursorNeedle?: string;
  cursorExpected?: string;
}

export const detectionCases: DetectionCase[] = [
  {
    input: "```\ndef hello():\n    print('hi')\n```",
    expected: "```python\ndef hello():\n    print('hi')\n```",
  },
  {
    input: "```\nconst x = 1;\n```",
    expected: "```\nconst x = 1;\n```",
  },
  {
    input: "```\nfor item in data:\n    print(item)\n```",
    expected: "```python\nfor item in data:\n    print(item)\n```",
  },
  {
    input: "```\nimport numpy as np\na=1+2\nprint(a) \n```",
    expected: "```python\nimport numpy as np\na=1+2\nprint(a) \n```",
    cursorNeedle: "a=1+2",
    cursorExpected: "```python\nimport numpy as np\na=1+2\nprint(a) \n```",
  },
  {
    input: "```\nvalue = 1\n```",
    expected: "```python\nvalue = 1\n```",
  },
  {
    input: "```\nfrom pathlib import Path\npath = Path('a')\n```",
    expected: "```python\nfrom pathlib import Path\npath = Path('a')\n```",
  },
  {
    input: "```\nprint(data)\n```",
    expected: "```python\nprint(data)\n```",
  },
  {
    input: "```\nuser_name='cuigl'\n```",
    expected: "```python\nuser_name='cuigl'\n```",
  },
  {
    input: "```\nconst x = 1;\n```",
    expected: "```\nconst x = 1;\n```",
    cursorNeedle: "const x = 1;",
    cursorExpected: "```\nconst x = 1;\n```",
  },
];
