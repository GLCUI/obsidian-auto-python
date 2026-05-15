import {
  App,
  MarkdownView,
  Notice,
  Plugin,
  PluginSettingTab,
  Setting,
  TFile,
  WorkspaceLeaf,
} from "obsidian";
import {
  autoLabelPythonFences,
  AutoPythonSettings,
  DEFAULT_SETTINGS,
  relabelFenceAtCursor,
} from "./detector";

export default class ObsidianAutoPythonPlugin extends Plugin {
  settings: AutoPythonSettings = DEFAULT_SETTINGS;
  private isApplyingChange = false;
  private lastProcessedSignature: string | null = null;

  async onload() {
    await this.loadSettings();

    this.addSettingTab(new AutoPythonSettingTab(this.app, this));

    this.registerEvent(
      this.app.workspace.on("file-open", async () => {
        await this.processActiveMarkdownFile(true);
      }),
    );

    this.registerEvent(
      this.app.workspace.on("active-leaf-change", async (leaf) => {
        await this.processLeafIfMarkdown(leaf, true);
      }),
    );


    this.addCommand({
      id: "auto-label-current-python-fence",
      name: "Auto label current code block as Python when it looks like Python",
      editorCallback: async (editor, view) => {
        const file = view.file;
        if (!file || file.extension !== "md") {
          new Notice("Active file is not a Markdown note.");
          return;
        }

        const content = editor.getValue();
        const cursor = editor.getCursor();
        const cursorOffset = editor.posToOffset(cursor);
        const updated = relabelFenceAtCursor(content, cursorOffset, this.settings.minScore);

        if (updated === content) {
          new Notice("Current code block is not an unlabeled Python-like fence.");
          return;
        }

        await this.applyUpdatedContent(file, updated, false);
        new Notice("Current code block labeled as python.");
      },
    });
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  private async processLeafIfMarkdown(leaf: WorkspaceLeaf | null, isAutomatic: boolean): Promise<void> {
    if (!leaf) {
      return;
    }

    const view = leaf.view;
    if (!(view instanceof MarkdownView)) {
      return;
    }

    await this.processView(view, isAutomatic);
  }

  private async processActiveMarkdownFile(isAutomatic: boolean): Promise<boolean> {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view) {
      return false;
    }

    return this.processView(view, isAutomatic);
  }

  private async processView(view: MarkdownView, isAutomatic: boolean): Promise<boolean> {
    const file = view.file;
    if (!file || file.extension !== "md") {
      return false;
    }

    if (isAutomatic && !this.settings.autoDetectOnFileOpen) {
      return false;
    }

    const content = view.editor?.getValue() ?? (await this.app.vault.cachedRead(file));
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

  private async applyUpdatedContent(file: TFile, updated: string, isAutomatic: boolean): Promise<void> {
    this.isApplyingChange = true;
    try {
      await this.app.vault.modify(file, updated);
      this.lastProcessedSignature = `${file.path}:${updated.length}`;
      if (isAutomatic && this.settings.showNoticeOnAutoFix) {
        new Notice("Detected Python-like code blocks and added ```python.");
      }
    } finally {
      this.isApplyingChange = false;
    }
  }
}

class AutoPythonSettingTab extends PluginSettingTab {
  plugin: ObsidianAutoPythonPlugin;

  constructor(app: App, plugin: ObsidianAutoPythonPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "Auto Python Fence settings" });

    new Setting(containerEl)
      .setName("Auto detect when opening a Markdown file")
      .setDesc("Whenever you open or switch to a Markdown note, scan all unlabeled fenced code blocks and label Python-like ones as python.")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.autoDetectOnFileOpen)
          .onChange(async (value) => {
            this.plugin.settings.autoDetectOnFileOpen = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Show notice after automatic fix")
      .setDesc("Show a small Obsidian notice after Python-like code blocks are auto-labeled.")
      .addToggle((toggle) =>
        toggle
          .setValue(this.plugin.settings.showNoticeOnAutoFix)
          .onChange(async (value) => {
            this.plugin.settings.showNoticeOnAutoFix = value;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Python detection threshold")
      .setDesc("Lower values are more permissive. Set to 1 for the loosest matching.")
      .addSlider((slider) =>
        slider
          .setLimits(1, 6, 1)
          .setValue(this.plugin.settings.minScore)
          .setDynamicTooltip()
          .onChange(async (value) => {
            this.plugin.settings.minScore = value;
            await this.plugin.saveSettings();
          }),
      );
  }
}
