export const DEFAULT_COMMAND_PATTERN =
  "(^|[;&|]\\s*)(?:(?:env|sudo|command)\\s+)?(?:[A-Za-z_][A-Za-z0-9_]*=\\S+\\s+)*(?:[^\\s;&|]*/)?codex(?=\\s|$)";

export interface CompiledCommandPattern {
  regex: RegExp;
  usedFallback: boolean;
}

export function compileCommandPattern(
  pattern: string | undefined,
): CompiledCommandPattern {
  const candidate = pattern || DEFAULT_COMMAND_PATTERN;
  try {
    return { regex: new RegExp(candidate), usedFallback: false };
  } catch {
    return { regex: new RegExp(DEFAULT_COMMAND_PATTERN), usedFallback: true };
  }
}

export function isCodexCommand(commandLine: string, regex: RegExp): boolean {
  regex.lastIndex = 0;
  return regex.test(commandLine.trim());
}
