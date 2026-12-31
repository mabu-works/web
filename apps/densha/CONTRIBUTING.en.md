# Contributing

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

This app lives in the `mabu-works/web` monorepo at `apps/densha`.
See the root `CONTRIBUTING.md` for the shared workflow.

## Development workflow

1. **Open an issue first.** Every change starts with an issue (use the
   issue templates). Describe the purpose, the planned work, and the
   definition of done.
2. **Create a branch from `main`** named `<type>/densha-<issue-number>-<slug>`,
   e.g. `feat/densha-12-test-command`, `fix/densha-9-summary-resend`.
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

This is a no-build static site (vanilla JS + Vercel serverless functions).

- `npm test` — run the parser unit tests (Node's built-in test runner,
  fixtures under `test/fixtures/`).
- `npm run dev` — start the local dev server (`scripts/dev-server.js`)
  that serves `public/` and dispatches `/api/*` to the functions.
- Syntax check: `node --check <file>` for every JavaScript file
  (also enforced by CI, together with JSON validation and a
  required-files check).

## Releases

Releases are cut from `main`: bump the version, tag `densha-vX.Y.Z`, and publish
a GitHub Release with notes only (no binaries are attached), unless the
project documents otherwise.

## Notes

- Never commit secrets. This site needs no secrets and no environment
  variables: all data comes from public pages fetched server-side.
