# Production-readiness preparation fixes

## Intent and acceptance

Close the three agent-fixable preparation findings from `docs/production-readiness.html`:

1. **Render failure recovery (observability-preparation).** An unexpected React render error must not leave a blank page. Show a Polish recovery screen (existing NotFound anatomy: Geist Serif H1, body text, shared Base UI buttons) with: reload, return to the home page, and download of the raw local save so work is not lost. Nothing is logged (no private free text in console or telemetry). Covered by a Playwright journey that forces a render error.
2. **Post-release smoke plan (smoke-plan).** A short Polish/English checklist in `docs/` for a person to run right after publishing a static build, with an explicit rollback condition.
3. **Node version consistency (node-version-consistency).** `package.json` engines must match the Node version that `./scripts/verify` actually supports (the immutable kit check requires Node 24; `.nvmrc` is 24).

Also: exclude the generated `docs/production-readiness.html` from Prettier so the gate stays green (the renderer output must not be reformatted).

Out of scope: hosting choice, incident owner, support channel, multi-tab detection (human decisions recorded in the report).

## Validation

Implemented `AppErrorBoundary` (outermost, so provider failures are also caught) reusing the NotFound anatomy: `prototype-section`, Geist Serif H1, primary + outline Base UI buttons. `onCaughtError` logs only a generic line. Added `docs/release-smoke-test.md`, narrowed engines to `>=24 <25` in package.json and the lockfile root, and ignored the generated report in Prettier.

`./scripts/verify` passed under Node 24.x on 2026-11-12: formatting, 67-file kit + examples, lint, types, 37 unit tests, packet, build and 37 Chromium journeys. The new journey forces a render error on `/#/app/case`, checks the alert heading, that the forced error text is absent from console errors, the downloaded copy byte-equals the stored save, 390px has no horizontal overflow, axe has no violations, and keyboard Enter on „Odśwież stronę” restores the case page with the save unchanged. The first run caught `role="alert"` on `<main>` (axe aria-allowed-role); moved to an inner wrapper.

Browser check (Vite on port 3012, separate from another session's 3001): recovery screen at ~398px and 1280px, visible focus ring on the first button, Enter reloads to „Materiały case study”, console shows only „Render error: recovery screen shown.”

Separate review: diff inspected; immutable kit untouched; `git diff --check` clean. Known limit: the screen replaces the whole shell (no header), and errors in event handlers are not caught by React boundaries; both acceptable for a last-resort screen.
