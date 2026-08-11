# 解决 VS Code 终端中 Codex 无法使用 `Cmd+V` 粘贴图片

## 问题

Codex CLI 支持图片输入。在 macOS 终端里复制截图后，按 `Ctrl+V` 可以把图片
附加到 Codex 输入框，但用户更习惯整个系统通用的 `Cmd+V`。

直接在 VS Code 的 `keybindings.json` 中把 `Cmd+V` 映射为 `Ctrl+V` 虽然能
粘贴图片，却会影响所有集成终端：普通 zsh 无法继续用 `Cmd+V` 粘贴文本，用户
还得记住 `Cmd+Shift+V`，增加了新的认知负担。

理想行为应该是：

```text
编辑器                         Cmd+V → 普通粘贴
普通 VS Code 集成终端          Cmd+V → 文本粘贴
Codex 终端 + 图片剪贴板         Cmd+V → 图片粘贴
Codex 终端 + 文本剪贴板         Cmd+V → 文本粘贴
退出 Codex                    Cmd+V → 自动恢复文本粘贴
```

## 为什么 iTerm2 容易实现，而 VS Code 不行

iTerm2 支持 Automatic Profile Switching，可以根据前台进程自动切换 Profile，
因此能在运行 Codex 时启用专用快捷键，退出后恢复。

VS Code 的快捷键 `when` 条件虽然能判断终端是否获得焦点，却没有一个可以直接
写入 `keybindings.json` 的“当前终端正在运行 Codex”条件。仅靠配置文件无法实现
精确的自动切换。

不过，VS Code Extension API 可以接收 Terminal Shell Execution 的开始和结束
事件。这使扩展能够知道：

- 哪个终端启动了 Codex；
- Codex 是否仍在运行；
- 用户当前切换到了哪个终端；
- Codex 什么时候退出。

## 解决方案：Codex Smart Image Paste

`Codex Smart Image Paste` 是一个小型 VS Code 扩展。它不会永久覆盖 `Cmd+V`，
而是为每个终端独立跟踪 Codex 的生命周期。

工作流程如下：

```text
zsh 执行 codex
    ↓
Shell Integration 报告命令开始
    ↓
扩展标记该终端正在运行 Codex
    ↓
当前焦点位于该终端时，Cmd+V 先检查 macOS 剪贴板类型
  ├─ 含图片格式：发送 0x16（Ctrl+V）
  └─ 普通文本：调用 VS Code 原生终端粘贴
    ↓
Codex 退出或用户切换到其他终端
    ↓
扩展取消上下文，VS Code 原生 Cmd+V 自动恢复
```

这里的 `0x16` 是 `Ctrl+V` 对应的控制字符，也是 Codex CLI 用于读取剪贴板图片
的快捷键。关键点是不能无条件发送它，否则在 Codex 会话内复制普通文本时，
`Cmd+V` 也会被误当成图片粘贴。

扩展通过 macOS `clipboard info` 判断剪贴板是否包含 PNG、JPEG、TIFF、GIF 等
图片格式。只有检测到图片时才发送 `Ctrl+V`；普通文本调用 VS Code 原生终端
粘贴。检测失败时也优先回退到原生粘贴，避免吞掉用户的文本。

## 安装

从 VS Code Marketplace 安装：

1. 打开 Extensions。
2. 搜索 `Codex Smart Image Paste`。
3. 点击 Install。

本地 VSIX 安装：

1. 按 `Cmd+Shift+P` 打开命令面板。
2. 运行 `Extensions: Install from VSIX...`。
3. 选择扩展的 `.vsix` 文件。
4. 运行 `Developer: Reload Window`。

## 使用

在 VS Code 中打开一个新的集成终端：

```bash
codex
```

复制图片或使用以下快捷键把截图保存到剪贴板：

```text
Cmd + Ctrl + Shift + 4
```

回到 Codex 输入框，按：

```text
Cmd+V
```

输入框出现 `[Image #1]` 即表示成功。状态栏会显示：

```text
Codex: smart ⌘V
```

在 Codex 内复制普通文本后，同一个 `Cmd+V` 会执行原生文本粘贴。退出 Codex
后，不需要做任何操作，`Cmd+V` 仍保持普通文本粘贴。

## 多终端场景

扩展按终端分别记录状态：

- Terminal A 正在运行 Codex：图片剪贴板用 `Cmd+V` 粘贴图片，文本剪贴板用
  `Cmd+V` 粘贴文本。
- 切换到普通 Terminal B：在 B 中 `Cmd+V` 仍粘贴文本。
- 切回 A：图片粘贴重新生效。
- A 中退出 Codex：A 自动恢复普通文本粘贴。

因此不会出现全局快捷键方案影响其他终端的问题。

## 前提条件

扩展依赖 VS Code Terminal Shell Integration。VS Code 默认会为受支持的 zsh
终端自动开启。如果无法识别 Codex，检查：

```json
{
  "terminal.integrated.shellIntegration.enabled": true
}
```

修改后需要新建一个终端，再运行 Codex。

如果安装或重载扩展时 Codex 已经在运行，需要退出并重新启动一次 Codex，让扩展
捕获新的命令开始事件。

## 自定义 Codex 启动命令

默认情况下，扩展能识别：

```bash
codex
codex --search
/opt/homebrew/bin/codex
OPENAI_LOG=debug codex
env codex
command codex
```

如果使用别名 `cx` 启动 Codex，可以设置：

```json
{
  "codexSmartImagePaste.commandPattern": "^cx(?:\\s|$)"
}
```

## 已知限制

- 依赖 VS Code Shell Integration 正确报告命令生命周期。
- 在 tmux 内启动 Codex 时，VS Code 可能只能识别到 tmux，导致自动检测失效。
- 当前扩展面向 macOS，因为需要解决的是 `Cmd+V` 与终端 `Ctrl+V` 的差异。

## 总结

这个方案没有要求用户学习新的快捷键，也不会破坏普通终端的粘贴行为。扩展把
复杂度留在实现内部，让用户继续按照 macOS 的肌肉记忆操作：复制图片，然后按
`Cmd+V`。

项目地址：<https://github.com/NikFranki/codex-smart-image-paste>
