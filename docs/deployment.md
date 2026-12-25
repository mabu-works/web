# Deployment Guide

[English](deployment.md) | [日本語](deployment.ja.md)

## Vercel project settings

Each app is deployed as its own Vercel project.

- Git repository: `mabu-works/web`
- Production Branch: `main`
- Root Directory: `apps/<name>`
- Framework Preset: Other
- Build Command / Output Directory: unset in principle
- Domains and environment variables: maintained on the project side

The `ignoreCommand` in `apps/<name>/vercel.json` skips the build on pushes that do not change the target app or the shared scripts.

## Environment variables

- `bosai`: `A2S_TOKEN` is required. `A2S_UPSTREAM_BASE` can change the upstream URL if needed.
- `densha`, `sabasute`: no required environment variables.

Never write secrets in the repository; set them in the Vercel project's environment variables.

## Post-deployment checks

1. The top page, CSS, JavaScript, icons, manifest, and Service Worker return 200
2. `bosai` responds at `/api/a2s/status`, `densha` at `/api/overview`, and `sabasute` at `/api/web-status`
3. Security headers and the `/sw.js` cache headers are present
4. A push changing only an unrelated app skips builds for the other projects
5. PWA installation, offline display, and existing localStorage data are not broken

## Rollback

If something goes wrong, revert to the previous healthy Production Deployment from Vercel's Deployments. If a code fix is needed, fix only the target app and redeploy it.
