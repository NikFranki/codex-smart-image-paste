# Changelog

All notable changes to this extension are documented here.

## 0.1.1

- Detect the macOS clipboard content type before handling `Cmd+V`.
- Send `Ctrl+V` to Codex only when the clipboard contains an image.
- Preserve VS Code's native terminal paste for ordinary text.
- Fall back to native paste if clipboard inspection fails.

## 0.1.0

- Detect Codex CLI executions independently for each integrated terminal.
- Map `Cmd+V` to clipboard-image paste only in the active Codex terminal.
- Restore native paste automatically when Codex exits or terminal focus changes.
- Add configurable command detection and an optional status-bar indicator.
