@AGENTS.md

Start with npm ci and npm run dev. Do not infer work from historical course material. Keep durable task notes in docs/tasks and review the actual diff before claiming completion.

## UI work uses the Panel & Piksel design system

All screens run on **Panel & Piksel 1.12.0** (skill `panel-piksel-ui`; migration record in
docs/tasks/panel-piksel-migration.md). Read GUI.md first, then the skill's SKILL.md, `references/design-system.md`
(design.md) and `references/screen-recipes.md` for the screen type you touch.

System files in `src/panel-piksel/` are copied unchanged from the skill — never edit them; report missing pieces as
candidates (design.md §0.5). Compose screens from system classes; screen CSS goes to `src/app/pp-*.css` (layout only,
system tokens, no new colours or shadows); helpers live in `src/components/pp.tsx`. Behaviour stays in React (design.md
§9.5: state through ARIA / `data-*` attributes, no `list-controls.js` on React lists). Preserve hash routing, Zod,
persona data, localStorage, analytics/experiment hooks and test hook classes. Validate at 1280 and 390 px with
`python3 scripts/pp-check.py` (skill checks, persona and split-system modes), keyboard/state checks and ./scripts/verify;
update FEATURES.md for actual behaviour changes and report actual evidence.

The Poster People kit in docs/design-system stays immutable as a historical reference (and the source of the people
illustration); `npm run design-system:check` still verifies it. It is no longer a visual target.
