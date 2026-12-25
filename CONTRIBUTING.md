# Contributing

[English](CONTRIBUTING.md) | [日本語](CONTRIBUTING.ja.md)

## Workflow

1. Create an issue describing the target app, purpose, and definition of done.
2. Create a branch from `main` in the form `<type>/<app>-<issue-number>-<slug>`. For changes spanning multiple apps, use `<type>/repo-<issue-number>-<slug>`.
3. Run the target app's tests and static checks.
4. Open a pull request and link the issue with `Closes #<number>`.
5. Merge into `main` with "Rebase and merge", then delete the branch.

## Commit messages

Use Conventional Commits with the target app as the scope.

```text
feat(amidaya): add result sharing
fix(bosai): keep stream reconnects bounded
docs(repo): update deployment guide
```

## Verification commands

```sh
npm run check:app -- amidaya
npm run test:app -- amidaya
```

For changes affecting the whole repository root, run `npm run check` and `npm test`.

## Adding a new app

Generate the scaffold and registry entries instead of copying an existing app by hand:

```sh
npm run new:app -- <name> --title "<display name>" --description "<Japanese description>" --description-en "<English description>"
npm run check:app -- <name>
npm run test:app -- <name>
```

Then create the Vercel project (Root Directory `apps/<name>`), add its project ID to
`vercel-projects.json`, and run the full `npm run check`. The scaffold-generator idea follows
[IT-Tools](https://github.com/CorentinTh/it-tools); no text, code, or assets were copied.

## Releases

When bumping an app's version, update that app's `package.json` and `CHANGELOG.md`. If you use Git tags and GitHub Releases, use the `<app>-vX.Y.Z` form to avoid collisions. Windows executables are generated with each app's build steps.

## Notes

- Do not commit secrets. Put configuration in `.env` or the deployment environment variables.
- When changing localStorage keys or storage formats, make sure existing data can be migrated.
- When changing what a Service Worker caches, check whether the cache name needs updating.

## Issues and pull requests

- Create one issue per small topic. Split large work into small topics,
  open an issue for each, and link the child issues from the parent issue,
  which keeps only the overall picture.
- As work progresses, add memo comments to the issue at each milestone:
  progress, decisions and their reasons, verification results, and
  remaining work. Before closing an issue, comment the outcome (commits,
  tests/CI, anything unverified) so the issue alone tells the story.
- Use the issue templates (bug report / feature request / task).
  Labels: type `bug` / `enhancement` / `task` / `documentation`,
  priority `priority: high` / `priority: low`,
  state `blocked` / `needs decision`.
- Keep pull requests small and scoped to one issue; link it with
  `Closes #<number>`. Write verification results in the pull request
  and merge only with CI green.
- Commit messages are in English
  [Conventional Commits](https://www.conventionalcommits.org/) format
  and commits are GPG-signed.
- Never write secrets or personal information in issues or pull
  requests; mask them first.
