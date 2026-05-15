# obsidian-auto-python

[English](./README.md) | [简体中文](./README.zh-CN.md)

功能
- 在 Obsidian 的某个 vault 中，打开或切换到 `.md` 文件时，自动扫描当前笔记中未标注语言的 ``` 代码块。
- 如果代码块内容像 Python，会自动补成 ` ```python `。
- 可设置一个快捷键：当当前光标放在代码块中时，按下快捷键即可自动将此代码块标注并按 Python 渲染。

快捷键设置
1. 打开 Obsidian -> Settings -> 快捷键。
2. 搜索 `Auto label current code block as Python when it looks like Python`。
3. 给这个命令绑定你自己的快捷键。

安装到 Obsidian
1. 打开你的 vault 目录。
2. 把 `release/` 里的构建文件复制到 `.obsidian/plugins/obsidian-auto-python/`。
3. 需要复制的文件：
   - `main.js`
   - `manifest.json`
   - `versions.json`
4. 回到 Obsidian，打开 Settings -> 第三方插件。
5. 关闭安全模式。
6. 启用 `Auto Python Fence` 插件。

开发
- 安装依赖：`npm install`
- 构建：`npm run build`
- 监听开发：`npm run dev`
- 测试：`npm run test:detector`

Release
- 发布产物位于 `release/` 目录。
