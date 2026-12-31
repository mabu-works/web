# Contributing

[English](CONTRIBUTING.en.md) | [日本語](CONTRIBUTING.md)

This app lives in the `mabu-works/web` monorepo at `apps/wadaiya`.
See the root `CONTRIBUTING.md` for the shared workflow.

## Development workflow

1. **Open an issue first.** Every change starts with an issue (use the
   issue templates). Describe the purpose, the planned work, and the
   definition of done.
2. **Create a branch from `main`** named `<type>/<issue-number>-<slug>`,
   e.g. `feat/12-topic-filter`, `fix/9-history-count`, `docs/3-readme`.
3. **Implement and test.** Run the tests locally; they must pass.
   There is no build step for the web app (plain static files).
4. **Open a pull request.** Fill in the PR template and link the issue
   with `Closes #<number>`.
5. **Merge with "Rebase and merge"** to keep the history of `main`
   linear, then delete the branch.

## Commit messages

Commit messages use **Conventional Commits with English subjects**:

```
feat: add a category filter to the gacha
fix: keep the remaining count in sync after clearing history
docs: update documentation for v1.0.0
```

Types in use: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`.

## Tests

```bash
npm test   # node --test tests/*.test.mjs
```

The tests pin the topic bank (109 topics in 7 categories, no duplicates,
and the Windows app's embedded copy in sync) and the draw logic.

## Releases

Releases are cut from `main`: bump the version, tag `wadaiya-vX.Y.Z`, and publish
a GitHub Release with notes only, unless the project documents otherwise.
The Windows app is the documented exception: its release attaches the
built `Wadaiya.exe` (see README).

## Notes

- Never commit secrets. This project has no secrets and no external API
  dependencies; `.env*` is git-ignored as a matter of habit.
- The site is deployed to Vercel from the CLI only
  (`vercel deploy --prod`); pushing to `main` does not deploy.
