"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  DEFAULT_COMMAND_PATTERN,
  compileCommandPattern,
  isCodexCommand,
} = require("../out/commandDetection");

const defaultRegex = new RegExp(DEFAULT_COMMAND_PATTERN);

test("recognizes common Codex CLI invocations", () => {
  const commands = [
    "codex",
    "codex --search",
    "/opt/homebrew/bin/codex",
    "command codex",
    "sudo codex --version",
    "env codex",
    "OPENAI_LOG=debug codex",
    "echo before; codex --search",
  ];

  for (const command of commands) {
    assert.equal(isCodexCommand(command, defaultRegex), true, command);
  }
});

test("does not match unrelated commands or arguments mentioning Codex", () => {
  const commands = [
    "echo codex",
    "which codex",
    "codex-helper",
    "npm view @openai/codex",
    'printf "codex"',
  ];

  for (const command of commands) {
    assert.equal(isCodexCommand(command, defaultRegex), false, command);
  }
});

test("supports a custom command pattern", () => {
  const { regex, usedFallback } = compileCommandPattern("^cx(?:\\s|$)");
  assert.equal(usedFallback, false);
  assert.equal(isCodexCommand("cx --search", regex), true);
  assert.equal(isCodexCommand("codex", regex), false);
});

test("falls back when a custom command pattern is invalid", () => {
  const { regex, usedFallback } = compileCommandPattern("[");
  assert.equal(usedFallback, true);
  assert.equal(isCodexCommand("codex", regex), true);
});
