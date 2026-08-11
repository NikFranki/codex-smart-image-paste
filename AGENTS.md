# Project instructions

## Commands

```bash
npm install
npm run compile
npm test
npm run package
```

Press `F5` in VS Code to launch an Extension Development Host.

## Architecture

- `src/extension.ts` tracks terminal shell executions and owns the conditional
  `Cmd+V` behavior.
- `src/commandDetection.ts` contains pure command recognition logic.
- `test/commandDetection.test.js` tests the compiled command detection module.
- The extension requires VS Code terminal shell integration. Do not replace the
  event-driven tracking with process polling unless the API can no longer report
  terminal command lifecycle events.

## Release process

1. Update `version` in `package.json`.
2. Update `CHANGELOG.md`.
3. Run `npm test`.
4. Run `npm run package`.
5. Upload the generated VSIX or run `npm run publish:marketplace -- -p <PAT>`.

Marketplace publisher ID is `Franki`. Published version numbers cannot be reused.
