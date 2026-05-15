"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/detectionCases.ts
var detectionCases_exports = {};
__export(detectionCases_exports, {
  detectionCases: () => detectionCases
});
var detectionCases;
var init_detectionCases = __esm({
  "src/detectionCases.ts"() {
    "use strict";
    detectionCases = [
      {
        input: "```\ndef hello():\n    print('hi')\n```",
        expected: "```python\ndef hello():\n    print('hi')\n```"
      },
      {
        input: "```\nconst x = 1;\n```",
        expected: "```\nconst x = 1;\n```"
      },
      {
        input: "```\nfor item in data:\n    print(item)\n```",
        expected: "```python\nfor item in data:\n    print(item)\n```"
      },
      {
        input: "```\nimport numpy as np\na=1+2\nprint(a) \n```",
        expected: "```python\nimport numpy as np\na=1+2\nprint(a) \n```",
        cursorNeedle: "a=1+2",
        cursorExpected: "```python\nimport numpy as np\na=1+2\nprint(a) \n```"
      },
      {
        input: "```\nvalue = 1\n```",
        expected: "```python\nvalue = 1\n```"
      },
      {
        input: "```\nfrom pathlib import Path\npath = Path('a')\n```",
        expected: "```python\nfrom pathlib import Path\npath = Path('a')\n```"
      },
      {
        input: "```\nprint(data)\n```",
        expected: "```python\nprint(data)\n```"
      },
      {
        input: "```\nuser_name='cuigl'\n```",
        expected: "```python\nuser_name='cuigl'\n```"
      },
      {
        input: "```\nconst x = 1;\n```",
        expected: "```\nconst x = 1;\n```",
        cursorNeedle: "const x = 1;",
        cursorExpected: "```\nconst x = 1;\n```"
      }
    ];
  }
});

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => ObsidianAutoPythonPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");

// src/detector.ts
var DEFAULT_SETTINGS = {
  autoDetectOnFileOpen: true,
  showNoticeOnAutoFix: false,
  minScore: 1
};
var FENCE_REGEX = /^```([\w-]*)[ \t]*\n([\s\S]*?)^```[ \t]*$/gm;
var STRONG_NON_PYTHON_PATTERNS = [
  /\bconst\s+\w+\s*=/,
  /\blet\s+\w+\s*=/,
  /\bvar\s+\w+\s*=/,
  /=>/,
  /console\.log\s*\(/,
  /;\s*$/m,
  /function\s*\(/
];
var DIRECT_PYTHON_HINTS = [
  /(^|\n)\s*import\s+[a-zA-Z0-9_.,\s]+$/m,
  /(^|\n)\s*from\s+[a-zA-Z0-9_.]+\s+import\s+.+$/m,
  /(^|\n)\s*print\s*\(.+\)\s*$/m,
  /(^|\n)\s*[a-zA-Z_][\w]*\s*=\s*.+$/m
];
var PYTHON_KEYWORDS = [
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
  "as "
];
function looksLikePython(body, minScore = DEFAULT_SETTINGS.minScore) {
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
  const lines = trimmed.split("\n").map((line) => line.trim()).filter(Boolean);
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
function autoLabelPythonFences(content, minScore = DEFAULT_SETTINGS.minScore) {
  return content.replace(FENCE_REGEX, (block, language, body) => {
    if (language.trim().length > 0) {
      return block;
    }
    if (!looksLikePython(body, minScore)) {
      return block;
    }
    return `\`\`\`python
${body}\`\`\``;
  });
}
function relabelFenceAtCursor(content, cursorOffset, minScore = DEFAULT_SETTINGS.minScore) {
  const matches = Array.from(content.matchAll(FENCE_REGEX));
  for (const match of matches) {
    if (match.index === void 0) {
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
    const replacement = `\`\`\`python
${body}\`\`\``;
    return `${content.slice(0, blockStart)}${replacement}${content.slice(blockEnd)}`;
  }
  return content;
}
if (typeof require !== "undefined" && require.main === module) {
  Promise.resolve().then(() => (init_detectionCases(), detectionCases_exports)).then(({ detectionCases: detectionCases2 }) => {
    for (const testCase of detectionCases2) {
      const actual = autoLabelPythonFences(testCase.input, testCase.minScore);
      if (actual !== testCase.expected) {
        throw new Error(`Detection case failed.
Expected:
${testCase.expected}
Actual:
${actual}`);
      }
    }
    console.log("All detection cases passed.");
  });
}

// src/main.ts
var ObsidianAutoPythonPlugin = class extends import_obsidian.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULT_SETTINGS;
    this.isApplyingChange = false;
    this.lastProcessedSignature = null;
  }
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new AutoPythonSettingTab(this.app, this));
    this.registerEvent(
      this.app.workspace.on("file-open", async () => {
        await this.processActiveMarkdownFile(true);
      })
    );
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", async (leaf) => {
        await this.processLeafIfMarkdown(leaf, true);
      })
    );
    this.addCommand({
      id: "auto-label-current-python-fence",
      name: "Auto label current code block as Python when it looks like Python",
      editorCallback: async (editor, view) => {
        const file = view.file;
        if (!file || file.extension !== "md") {
          new import_obsidian.Notice("Active file is not a Markdown note.");
          return;
        }
        const content = editor.getValue();
        const cursor = editor.getCursor();
        const cursorOffset = editor.posToOffset(cursor);
        const updated = relabelFenceAtCursor(content, cursorOffset, this.settings.minScore);
        if (updated === content) {
          new import_obsidian.Notice("Current code block is not an unlabeled Python-like fence.");
          return;
        }
        await this.applyUpdatedContent(file, updated, false);
        new import_obsidian.Notice("Current code block labeled as python.");
      }
    });
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  async processLeafIfMarkdown(leaf, isAutomatic) {
    if (!leaf) {
      return;
    }
    const view = leaf.view;
    if (!(view instanceof import_obsidian.MarkdownView)) {
      return;
    }
    await this.processView(view, isAutomatic);
  }
  async processActiveMarkdownFile(isAutomatic) {
    const view = this.app.workspace.getActiveViewOfType(import_obsidian.MarkdownView);
    if (!view) {
      return false;
    }
    return this.processView(view, isAutomatic);
  }
  async processView(view, isAutomatic) {
    const file = view.file;
    if (!file || file.extension !== "md") {
      return false;
    }
    if (isAutomatic && !this.settings.autoDetectOnFileOpen) {
      return false;
    }
    const content = view.editor?.getValue() ?? await this.app.vault.cachedRead(file);
    const signature = `${file.path}:${content.length}`;
    if (isAutomatic && this.lastProcessedSignature === signature) {
      return false;
    }
    const updated = autoLabelPythonFences(content, this.settings.minScore);
    if (isAutomatic) {
      this.lastProcessedSignature = signature;
    }
    if (updated === content) {
      return false;
    }
    await this.applyUpdatedContent(file, updated, isAutomatic);
    return true;
  }
  async applyUpdatedContent(file, updated, isAutomatic) {
    this.isApplyingChange = true;
    try {
      await this.app.vault.modify(file, updated);
      this.lastProcessedSignature = `${file.path}:${updated.length}`;
      if (isAutomatic && this.settings.showNoticeOnAutoFix) {
        new import_obsidian.Notice("Detected Python-like code blocks and added ```python.");
      }
    } finally {
      this.isApplyingChange = false;
    }
  }
};
var AutoPythonSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "Auto Python Fence settings" });
    new import_obsidian.Setting(containerEl).setName("Auto detect when opening a Markdown file").setDesc("Whenever you open or switch to a Markdown note, scan all unlabeled fenced code blocks and label Python-like ones as python.").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.autoDetectOnFileOpen).onChange(async (value) => {
        this.plugin.settings.autoDetectOnFileOpen = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Show notice after automatic fix").setDesc("Show a small Obsidian notice after Python-like code blocks are auto-labeled.").addToggle(
      (toggle) => toggle.setValue(this.plugin.settings.showNoticeOnAutoFix).onChange(async (value) => {
        this.plugin.settings.showNoticeOnAutoFix = value;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Python detection threshold").setDesc("Lower values are more permissive. Set to 1 for the loosest matching.").addSlider(
      (slider) => slider.setLimits(1, 6, 1).setValue(this.plugin.settings.minScore).setDynamicTooltip().onChange(async (value) => {
        this.plugin.settings.minScore = value;
        await this.plugin.saveSettings();
      })
    );
  }
};
