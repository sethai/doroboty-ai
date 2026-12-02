# Merge the render-error recovery screen into main

## Intent and acceptance

`doublecheck` has two commits that never reached `main`: `dd652fe` (render-error recovery screen, release smoke test, Node engines) and `9bead27` (production-readiness re-audit). The first production deploy was built from `doublecheck`. Later deploys come from `main`, so the live site lost the recovery screen. Bring both commits into `main` without losing the PostHog work merged since (sethai/doroboty-ai#2, #4).

- PostHog init, `PostHogErrorBoundary`, `PageviewTracker` and the `/ingest` proxy stay as on `main`.
- `AppErrorBoundary` wraps the app as on `doublecheck`, and `createRoot` keeps the generic `onCaughtError` console line.
- FEATURES.md keeps `main`'s SYS-03 and `doublecheck`'s SYS-09.

## Resolution

- `src/main.tsx`: `main`'s PostHog block, plus `createRoot(..., { onCaughtError })` from `doublecheck`, rendering `<PostHogErrorBoundary><App /></PostHogErrorBoundary>`.
- `src/features/prototype/app.tsx`: `AppErrorBoundary` > `PrototypeProvider` > `HashRouter` > `PageviewTracker` + routes.
- `FEATURES.md`: a row-by-ID comparison against the merge base showed `main` changed only SYS-03 (plus the closing limits line) and `doublecheck` changed only SYS-09. SYS-09 now also states the boundary order: render errors are handled by the recovery screen inside PostHog's boundary, so they never reach it. This matches the recovery screen's rule that private scenario text is never logged.
- `package.json`/lockfile auto-merged to `doublecheck`'s `engines` `>=24 <25` (the kit check rejects other Node versions).

## Validation

`./scripts/verify` on Node 24.22.2 after `npm ci`: formatting, 67-file kit, lint, types, 37 unit tests, packet (120 journeys), build, 37 Chromium journeys including "render failure shows recovery screen". Exit 0. Not checked in this task: the recovery screen in a PostHog-enabled build, and the live Netlify deploy (it updates only after this PR is merged and `main` is deployed).
