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

## Merge and deploy (2026-12-02)

sethai/doroboty-ai#5 merged as `8e4a337`. No GitHub Actions run exists for this repository, so CI did not check it; the local gate above is the only automated check. Deployed `main` at `8e4a337` with Netlify's MCP deploy (build on Netlify): deploy `6b1024b04fb010eaaf0f62a2`. The local working tree also had an uncommitted note in `docs/tasks/posthog-integration.md`; `docs/` is not published.

Live checks on https://doroboty-ai-4axq.netlify.app:

- `/` and `case/baseline.csv` return 200; `BRIEF.md` and `package.json` return 404.
- The bundle contains the recovery screen, `api_host:"/ingest"` and `capture_pageview:false`; `/ingest/static/array.js` returns 200.
- In the in-app browser, as Prowadzący, the e2e approach (override `Number.prototype.toLocaleString`, then move from `#/app/settings` to `#/app/case`) showed „Coś poszło nie tak” with all three buttons. The console had only "Render error: recovery screen shown.".
- All requests went to the site's own host; PostHog traffic used `/ingest/...`, all 200.
- PostHog (project 347013), last 30 minutes: no `$exception` event and no event property containing the forced error text.

When the persona picker had already opened `#/app/case`, setting the same hash did not re-render and no error appeared. A route change was needed. This may explain the earlier one-off failure of the render-failure journey.
