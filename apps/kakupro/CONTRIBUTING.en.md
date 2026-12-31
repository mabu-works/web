# Contributing

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

This app lives in the `mabu-works/web` monorepo at `apps/kakupro`.
See the root `CONTRIBUTING.md` for the shared workflow.

## Development workflow

1. **Open an issue first.** Every change starts with an issue (use the
   issue templates). Describe the purpose, the planned work, and the
   definition of done.
2. **Create a branch from `main`** named `<type>/kakupro-<issue-number>-<slug>`,
   e.g. `feat/kakupro-12-test-command`, `fix/kakupro-9-summary-resend`.
3. **Implement and test.** Run the project's checks locally; all must pass:
   - Web: `npm run check` (syntax) and `npm test` (unit tests, Node only,
     no dependencies to install).
   - Windows: `windows/build.sh` (or `windows/build.bat` on Windows)
     must produce `windows/dist/Kakupro.exe`.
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

Releases are cut from `main`: bump the version, tag `kakupro-vX.Y.Z`, and publish
a GitHub Release with notes only (no binaries are attached). The Windows
app is built by each user with `windows/build.bat` / `build.sh`.

## Notes

- Never commit secrets. Configuration goes in `.env` (see `.env.example`
  if present); `.env` is git-ignored.
- The profile data pools live in `js/profile-core.js` (Web) and
  `windows/Program.cs` (Windows). Keep both in sync; the unit tests pin
  the pool counts and contents rules for the Web copy.
