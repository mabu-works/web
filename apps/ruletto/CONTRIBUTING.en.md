# Contributing

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

This app lives in the `mabu-works/web` monorepo at `apps/ruletto`.
See the root `CONTRIBUTING.md` for the shared workflow.

## Development workflow

1. **Open an issue first.** Every change starts with an issue (use the
   issue templates). Describe the purpose, the planned work, and the
   definition of done.
2. **Create a branch from `main`** named `<type>/ruletto-<issue-number>-<slug>`,
   e.g. `feat/ruletto-12-test-command`, `fix/ruletto-9-summary-resend`.
3. **Implement and test.** Run the checks locally; all of them must pass:
   - `node --check` on every `.js` file
   - JSON validation of every `.json` file
   - `npm test` (unit tests for the pure logic in `js/wheel-core.js`)
4. **Open a pull request.** Fill in the PR template and link the issue
   with `Closes #<number>`.
5. **Merge with "Rebase and merge"** to keep the history of `main`
   linear, then delete the branch.

## Commit messages

Commit messages use **Conventional Commits with English subjects**:

```
feat: add master data counts display
fix: persist the posted date to stop re-sending after restarts
docs: update documentation for v1.1.1
```

Types in use: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`.

## Releases

Releases are cut from `main`: bump the version, tag `ruletto-vX.Y.Z`, and publish
a GitHub Release with notes only (no binaries are attached). The Windows
app in `windows/` is built locally with `windows/build.bat` /
`windows/build.sh` and is not attached to releases.

## Notes

- Never commit secrets. This project has no server side and no secrets;
  user data stays in the browser (localStorage) or in the share-link hash.
