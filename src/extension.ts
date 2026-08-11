import * as vscode from "vscode";
import {
  DEFAULT_COMMAND_PATTERN,
  compileCommandPattern,
  isCodexCommand,
} from "./commandDetection";
import { macClipboardContainsImage } from "./clipboardDetection";

const CONTEXT_KEY = "codexSmartImagePaste.codexActive";
const CONFIG_SECTION = "codexSmartImagePaste";

export function activate(context: vscode.ExtensionContext): void {
  const executionsByTerminal = new Map<
    vscode.Terminal,
    Set<vscode.TerminalShellExecution>
  >();

  let commandRegex = new RegExp(DEFAULT_COMMAND_PATTERN);
  let warnedInvalidPattern = false;

  const statusBar = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100,
  );
  statusBar.name = "Codex Smart Image Paste";
  statusBar.text = "$(file-media) Codex: smart ⌘V";
  statusBar.tooltip =
    "Cmd+V pastes images through Codex and text through VS Code's native terminal paste.";

  const loadConfiguration = (): void => {
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
    const configuredPattern = config.get<string>(
      "commandPattern",
      DEFAULT_COMMAND_PATTERN,
    );
    const compiled = compileCommandPattern(configuredPattern);
    commandRegex = compiled.regex;

    if (compiled.usedFallback && !warnedInvalidPattern) {
      warnedInvalidPattern = true;
      void vscode.window.showWarningMessage(
        "Codex Smart Image Paste: commandPattern is invalid; using the default pattern.",
      );
    }
  };

  const isActiveTerminalRunningCodex = (): boolean => {
    const activeTerminal = vscode.window.activeTerminal;
    return Boolean(activeTerminal && executionsByTerminal.get(activeTerminal)?.size);
  };

  const refreshContext = async (): Promise<void> => {
    const active = isActiveTerminalRunningCodex();
    await vscode.commands.executeCommand("setContext", CONTEXT_KEY, active);

    const showStatusBar = vscode.workspace
      .getConfiguration(CONFIG_SECTION)
      .get<boolean>("showStatusBar", true);

    if (active && showStatusBar) {
      statusBar.show();
    } else {
      statusBar.hide();
    }
  };

  loadConfiguration();
  void refreshContext();

  context.subscriptions.push(
    statusBar,
    vscode.window.onDidStartTerminalShellExecution((event) => {
      if (!isCodexCommand(event.execution.commandLine.value, commandRegex)) {
        return;
      }

      let executions = executionsByTerminal.get(event.terminal);
      if (!executions) {
        executions = new Set<vscode.TerminalShellExecution>();
        executionsByTerminal.set(event.terminal, executions);
      }
      executions.add(event.execution);
      void refreshContext();
    }),
    vscode.window.onDidEndTerminalShellExecution((event) => {
      const executions = executionsByTerminal.get(event.terminal);
      if (!executions) {
        return;
      }

      executions.delete(event.execution);
      if (executions.size === 0) {
        executionsByTerminal.delete(event.terminal);
      }
      void refreshContext();
    }),
    vscode.window.onDidChangeActiveTerminal(() => {
      void refreshContext();
    }),
    vscode.window.onDidCloseTerminal((terminal) => {
      executionsByTerminal.delete(terminal);
      void refreshContext();
    }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (!event.affectsConfiguration(CONFIG_SECTION)) {
        return;
      }
      loadConfiguration();
      void refreshContext();
    }),
    vscode.commands.registerCommand(
      "codexSmartImagePaste.pasteImage",
      async () => {
        const terminal = vscode.window.activeTerminal;
        if (!terminal || !executionsByTerminal.get(terminal)?.size) {
          return;
        }

        if (await macClipboardContainsImage()) {
          terminal.sendText("\u0016", false);
          return;
        }

        await vscode.commands.executeCommand("workbench.action.terminal.paste");
      },
    ),
    {
      dispose: () => {
        executionsByTerminal.clear();
        void vscode.commands.executeCommand("setContext", CONTEXT_KEY, false);
      },
    },
  );
}

export function deactivate(): void {}
