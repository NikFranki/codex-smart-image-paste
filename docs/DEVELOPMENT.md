# Development

## Setup

```bash
git clone https://github.com/NikFranki/codex-smart-image-paste.git
cd codex-smart-image-paste
npm install
npm test
```

## Debug

Open the project in VS Code and press `F5`. This compiles the TypeScript source
and launches an Extension Development Host.

In the development host:

1. Open an integrated terminal.
2. Run `codex`.
3. Confirm that `Codex: smart ⌘V` appears in the status bar.
4. Paste a clipboard image with `Cmd+V`.
5. Copy and paste ordinary text with `Cmd+V` without exiting Codex.
6. Exit Codex and verify that ordinary text paste still works.

## Architecture

VS Code shell integration reports terminal command start and end events. The
extension stores the Codex executions associated with each terminal and sets a
context key only when the active terminal has a running Codex execution.

The contributed `Cmd+V` keybinding includes both `terminalFocus` and that context
key. When either condition is false, VS Code's native paste command wins.

## Tests

```bash
npm test
```

The test suite covers command recognition, false positives, custom patterns,
invalid-pattern fallback, and macOS clipboard image-type recognition.
