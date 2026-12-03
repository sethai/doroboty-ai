# Working on DoRoboty.ai Case

This is an AIPH3 teaching prototype, separate from the public production portal.
Read BRIEF.md, docs/case/CASE_PROTOCOL.md, TODO.md and relevant FEATURES.md entries before product work.

## Start and boundaries

- Participant setup: Node.js 24, npm ci, npm run dev (http://127.0.0.1:3001).
- Role selection is a simulation, not security.
- Share plain Zod schemas between forms and domain operations.
- Preserve human editing and approval. Use synthetic data only.
- Keep historical case evidence separate from prototype state. Include only baseline in participant packages; source history and instructor materials must not be distributed.

## Workflow

1. Record intent and acceptance criteria in docs/tasks/ for changes larger than one line.
2. Do not let multiple agents write in one worktree.
3. Implement and run ./scripts/verify before claiming completion; explain actual failures.
4. Perform a separate review pass before merging. Record durable lessons when useful.

## Product behavior register

FEATURES.md describes current behavior, not a roadmap. Update it in the same change/commit for added, changed, removed or simulated flows. Preserve stable IDs, route/role/data boundaries and source/test references. Do not equate source coverage with an executed test or deployment. For changes without behavioral impact, record that the register was reviewed and did not need updating.

## Required design system

Every screen uses **Panel & Piksel 1.12.0** (skill `panel-piksel-ui`). [GUI.md](GUI.md) is the short entry point;
the migration record with the screen map, cascade decisions, collisions and per-screen evidence is
[docs/tasks/panel-piksel-migration.md](docs/tasks/panel-piksel-migration.md).

- System files: `src/panel-piksel/` (fonts, tokens, base, components, icons, Tailwind v4 adapter), byte-identical to
  the skill and excluded from Prettier. Never edit them; missing components or icons are candidates (design.md §0.5).
- Screens compose system classes (`.panel`, `.card`, `.field`, `.btn`, `.tabs`, `.timeline`, `.badge-status`, …).
  Screen CSS lives in `src/app/pp-*.css`: layout only, system tokens, no new colours, shadows or radii.
- Behaviour stays in React (design.md §9.5): Base UI keeps dialogs, tabs and list boxes; state is expressed through
  the contract attributes (`aria-pressed`, `aria-current`, `aria-selected`, `aria-expanded`, `data-*`).
- Keep analytics/experiment elements (`useVisibleOnce` targets) and test hook classes listed in the migration record.
- Checks: `python3 scripts/pp-check.py check|render [--persona ID] [--split-system] …` wraps the skill's
  `check_screen.py` / `render_check.py` for the running dev server (routes in `docs/pp-trasy*.txt`, baseline in
  `docs/pp-baseline.json`), plus desktop/mobile, keyboard and error-state checks and ./scripts/verify.

The Poster People kit in docs/design-system remains immutable as a historical reference and illustration source and
is still verified by `npm run design-system:check`; it is not a visual target any more.

## Standards

- Code, comments and authored engineering documentation are English; end-user UI and canonical AIPH source wording are Polish.
- Use npm, Node.js 24 and package-lock.json. No second package manager.
- Features belong in src/features; src/components/ui contains shared Base UI primitives.
- For UI changes follow GUI.md and the Panel & Piksel skill; keep Base UI for behaviour (dialogs, tabs, list boxes) and system classes for appearance. Do not restore Poster People styles or the removed theme guides.
- Use React Router hash routes.
- Never log private free text or introduce secrets into the frontend.

## Validation

- npm run check verifies formatting, lint, types, unit tests, static build and browser journeys. ./scripts/verify runs the same gate.
- npm run dev never installs browser binaries or system tools. Browser tests require a provisioned Playwright Chromium; if missing, report it. Do not install OS dependencies automatically.
- Check mobile/desktop, keyboard access, error states and data recovery.
- Report what actually ran. Local checks do not prove CI, publishing or human approval.
