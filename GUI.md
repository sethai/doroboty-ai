# GUI — DoRoboty.ai on Panel & Piksel

The whole application uses the **Panel & Piksel 1.12.0** design system (skill `panel-piksel-ui`): white panels with a
2 px ink frame and hard shadows, dense lists, Archivo for text and Press Start 2P only for numbers and short labels,
one loud element per screen. Migration record (screen map, decisions, collisions, evidence):
[docs/tasks/panel-piksel-migration.md](docs/tasks/panel-piksel-migration.md).

## Read

1. Skill `panel-piksel-ui`: SKILL.md, `references/design-system.md` (§0.6a migration decisions, §6 components,
   §6.25 application panels, §9.4 framework/Tailwind, §9.5 SPA state contracts, §10 don'ts) and
   `references/screen-recipes.md` for the screen type.
2. `src/panel-piksel/components.css` for exact anatomy; `examples/komponenty.html` in the skill for live patterns.

## Implement

- Never edit `src/panel-piksel/*` (copied unchanged from the skill). Missing pieces → candidates (design.md §0.5).
- Compose system classes in React; screen CSS in `src/app/pp-*.css` (layout only, `var(--…)` tokens).
  Helpers: `Icon`, `ppButton`, `StatusBadge` in `src/components/pp.tsx`; list box `src/components/ui/form-select.tsx`.
- Behaviour in React + Base UI; express state with the contract attributes (design.md §9.5). Keep routes, Zod, persona
  data, localStorage, analytics/experiment hooks and test hook classes.
- Content rules (design.md §6A) apply to new copy; do not rewrite existing Polish copy without a request.
- Tailwind v4 is only the reset and utility layer; its `container` / `table` utilities are disabled because they
  collide with system classes.

## Verify

- `python3 scripts/pp-check.py render --url http://127.0.0.1:3001/#/… --wait "main h1"` (1280/390 px, fonts, click
  audit; `--persona candidate-anna|candidate-marek|employer-brightlabs|employer-northstar|operator` for role routes).
- `python3 scripts/pp-check.py check --split-system --url …` (rules; add `--ignore-file 'pp-check/host\.css'` to
  skip Tailwind/screen bundles, `--baseline docs/pp-baseline.json` for the pre-migration comparison).
- Keyboard, focus and error states by hand; ./scripts/verify. Report what actually ran.

The Poster People kit in docs/design-system stays as an immutable historical reference (people illustration source)
and is still checked by `npm run design-system:check`; it is not a visual target.
