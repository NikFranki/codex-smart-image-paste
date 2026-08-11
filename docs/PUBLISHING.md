# Publishing to the VS Code Marketplace

Publisher ID: `Franki`

Repository: `https://github.com/NikFranki/codex-smart-image-paste`

## First publication

1. Create the GitHub repository named `codex-smart-image-paste` under
   `NikFranki`.
2. Push this project to the repository.
3. Run:

   ```bash
   npm ci
   npm test
   npm run package
   ```

4. Open [Visual Studio Marketplace management](https://marketplace.visualstudio.com/manage).
5. Choose **New extension → Visual Studio Code**.
6. Upload the generated `codex-smart-image-paste-<version>.vsix`.

The `publisher` field in `package.json` must remain `Franki` unless the Marketplace
publisher account changes.

## Publish with a Personal Access Token

```bash
npm run publish:marketplace -- -p <VSCE_PAT>
```

Do not commit the PAT. Use a secret manager or CI secret.

## Release an update

1. Make and test the change.
2. Update `CHANGELOG.md`.
3. Increase `version` in `package.json` according to semantic versioning.
4. Run `npm install --package-lock-only` so `package-lock.json` matches.
5. Run `npm test` and `npm run package`.
6. Upload or publish the new VSIX.

Marketplace version numbers are immutable and cannot be reused.
