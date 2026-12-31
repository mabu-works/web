# Contributing

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

This app lives in the `mabu-works/web` monorepo at `apps/kujiya`.
See the root `CONTRIBUTING.md` for the shared workflow.

## Development workflow

1. **Open an issue first.** Every change starts with an issue (use the
   issue templates). Describe the purpose, the planned work, and the
   definition of done.
2. **Create a branch from `main`** named `<type>/kujiya-<issue-number>-<slug>`,
   e.g. `feat/kujiya-12-test-command`, `fix/kujiya-9-summary-resend`.
3. **Implement and test.** Run the checks locally before opening a PR:
   - `npm run check` — syntax-check all JavaScript files
   - `npm test` — run the unit tests for the draw logic
   - For the Windows app: `windows/build.sh` (or `windows/build.bat` on
     Windows) must produce `windows/dist/Kujiya.exe`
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

Releases are cut from `main`: bump the version, tag `kujiya-vX.Y.Z`, and publish
a GitHub Release with notes only (no binaries are attached), unless the
project documents otherwise.

## Notes

- Never commit secrets. Configuration goes in `.env` (see `.env.example`
  if present); `.env` is git-ignored.
- The site itself is a static page: open `index.html` via any static file
  server to try it locally. There is no build step.
