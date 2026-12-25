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

## Releases

When bumping an app's version, update that app's `package.json` and `CHANGELOG.md`. If you use Git tags and GitHub Releases, use the `<app>-vX.Y.Z` form to avoid collisions. Windows executables are generated with each app's build steps.

## Notes

- Do not commit secrets. Put configuration in `.env` or the deployment environment variables.
- When changing localStorage keys or storage formats, make sure existing data can be migrated.
- When changing what a Service Worker caches, check whether the cache name needs updating.
