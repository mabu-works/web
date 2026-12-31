# Contributing

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

This app lives in the `mabu-works/web` monorepo at `apps/mikuji`.
See the root `CONTRIBUTING.md` for the shared workflow.

## Development workflow

1. **Open an issue first.** Every change starts with an issue (use the
   issue templates). Describe the purpose, the planned work, and the
   definition of done.
2. **Create a branch from `main`** named `<type>/mikuji-<issue-number>-<slug>`,
   e.g. `feat/mikuji-12-test-command`, `fix/mikuji-9-summary-resend`.
3. **Implement and test.** Run the project's build and test commands
   locally; both must pass.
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

## Project-specific commands

- Web app: no build step. Open `index.html` via any static file server.
- Unit tests: `npm test` (Node's built-in test runner, no dependencies).
- Syntax check: `npm run check`.
- Windows app: `windows/build.bat` (Windows) or `windows/build.sh`
  (this Linux environment) produces `windows/dist/Mikuji.exe`.

## Releases

Releases are cut from `main`: bump the version, tag `mikuji-vX.Y.Z`, and publish
a GitHub Release with notes only (no binaries are attached), unless the
project documents otherwise.

## Notes

- Never commit secrets. Configuration goes in `.env` (see `.env.example`
  if present); `.env` is git-ignored.
- The fortune result is deterministic (date + name). Any change to the
  hash, the PRNG, the weights, or the pick order changes every result;
  treat such a change as a breaking spec change and record it in
  DESIGN.md and CHANGELOG.md.
