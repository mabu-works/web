# Contributing

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

This app lives in the `mabu-works/web` monorepo at `apps/shindanya`.
See the root `CONTRIBUTING.md` for the shared workflow.

## Development workflow

1. **Open an issue first.** Every change starts with an issue (use the
   issue templates). Describe the purpose, the planned work, and the
   definition of done.
2. **Create a branch from `main`** named `<type>/shindanya-<issue-number>-<slug>`,
   e.g. `feat/shindanya-12-test-command`, `fix/shindanya-9-summary-resend`.
3. **Implement and test.** Run the project's checks locally; both must pass:
   - `npm run check` — JavaScript syntax check
   - `npm test` — unit tests for the pure diagnosis logic (Node's built-in
     test runner, no dependencies)
   - For the Windows companion under `windows/`, run `windows/build.sh`
     (or `build.bat` on Windows) and confirm the publish succeeds.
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

Releases are cut from `main`: bump the version, tag `shindanya-vX.Y.Z`, and publish
a GitHub Release with notes only (no binaries are attached).

## Notes

- Never commit secrets. This site has no build step and no runtime
  configuration; it is deployed as static files.
- The diagnosis data (themes and result texts) is content shared with the
  Windows companion. When editing it, keep both `app.js` and
  `windows/Program.cs` in sync — the unit tests pin the web copy.
