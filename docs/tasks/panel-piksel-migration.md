# Migrate the prototype UI to Panel & Piksel 1.12.0

Status: **released** — plan approved by the owner 2026-12-02; all screens migrated and legacy styles removed 2026-12-03; merged to `main` (sethai/doroboty-ai#7, `ca6ad91`) and published 2026-12-03. Report for the system owner: `docs/design-system-feedback/panel-piksel-1.12-raport-migracji.md`.

## Intent

Change the look of every screen to the Panel & Piksel design system (skill `panel-piksel-ui` 1.12.0).
Text, routing, form field names, persisted data, analytics/experiment hooks and behaviour stay the same.

Sources read: `docs/design-system-feedback/panel-piksel-1.11-raport.md`, the owner's reply
(`design_system/docs/odpowiedz-raport-migracji-1.12.md`), skill `SKILL.md` step 0, `design-system.md`
§0.6a, §6.25, §9.4, §9.5, §10.

## Rules for this migration

1. Polish UI copy unchanged to the character. Copy that breaks system content rules (§6A) is listed as a
   proposal, not changed.
2. Kept as-is: hash routes, Zod schemas, `name` attributes, localStorage key/shape, E2E selectors
   (`.pp-job-title`, `.record-stage`, `.process-timeline`, `.record-meta`, `.record-actions`,
   `.pp-offer-page`, `.pp-offer-hero`, `.pp-offer-actions`, `.pp-offer-pay`, `.pp-salary-tag`,
   `.pp-search-form`, `.pp-intro-copy`, `.confetti-burst`), `useVisibleOnce` targets
   (`scope_card_section_viewed`, `employer_scope_card_impression`), PostHog page views.
   Host class names stay on elements that tests or analytics use; system classes are added next to them.
3. System files copied unchanged from the skill `assets/` to `src/panel-piksel/`; imported in
   `src/app/globals.css` in the §9.4 order. Local fonts via `fonts.css`. No `base.css`; each migrated
   screen root gets `class="pp-root"`.
4. Behaviour stays in React (§9.5 official mode): state through ARIA/`data-*` contract attributes.
   No `list-controls.js`, no `ui-controls.js`. Allowed: `ppToast`, `ppCelebrate`, `charts.js`
   (`initAll`/`destroy` in `useEffect`).
5. `testowy` components allowed. No dark mode. The people illustration stays as the only loud element,
   framed in `.panel`.
6. System files are never edited. Missing pieces are reported as candidates.

## Cascade (as implemented)

`src/app/globals.css`, first line: `@layer panel-piksel-legacy, theme, base, panel-piksel-base, panel-piksel,
components, utilities;`, then Tailwind/shadcn, host tokens and host sheets, then the system (`fonts.css`,
`tokens.css`, `components.css`, `icons.css`, `tokens.tailwind-v4.css`) and screen CSS (`src/app/pp-*.css`).

The planned `host` layer was tried and rejected: screenshots of 20 of 26 routes changed (host rules started to lose
to Tailwind utilities). Fallback in use: host sheets stay unlayered; their global element/attribute rules
(`h1–h6`, `:focus-visible`, `[data-slot=…]`, hover/cursor feedback in `interactions.css`) exclude migrated screens
with `:where(:not(.pp-root, .pp-root *))` (zero specificity, so unmigrated screens keep their cascade). After the
foundation all 52 screenshots (26 routes × 1280/390) were pixel-identical to the baseline.

## Name collisions

| Name                                                  | Host meaning                                                                                      | Resolution                                                                                                                                                                                                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.field`                                              | label wrapper in `Field()` (`workspace.tsx`), scope card editor (`scope-card.tsx`), 4 host sheets | System `.field input` styles leaked into host forms (5 routes changed). Host class renamed to `.form-field` (§9.4); migrated forms will use the system `.field`.                                                                                              |
| `.container`                                          | Tailwind v4 `container` utility (utilities layer, own max-width steps) — not in the §9.4 list     | It beat the system `.container` once the class appeared in markup (search 1232 px instead of 1168 px at 1280). `@source not inline("container")` in `globals.css`; the host never used the utility. Candidate for §9.4. Same check needed for `.table` later. |
| `.skip-link`                                          | host skip link (`shell.tsx`, `workspace.css`)                                                     | Same meaning: adopt the system `.skip-link` (K13), delete the host rule.                                                                                                                                                                                      |
| `.chart-legend`                                       | host rule in `workspace.css`, no JSX use                                                          | Dead rule, delete with the operator screen.                                                                                                                                                                                                                   |
| `.sr-only`                                            | Tailwind                                                                                          | Identical behaviour, keep.                                                                                                                                                                                                                                    |
| `--border`, `--shadow-sm`, `--font-sans`, `--chart-1` | shadcn/Tailwind tokens                                                                            | System only has them as aliases in `panel-piksel-legacy`; host values win. Screen CSS uses `--frame`, `--depth-*`, `--font-text`, `--chart-cat-*`.                                                                                                            |
| `pp-` prefix                                          | host Poster People classes (`.pp-job-card`, `--pp-radius`)                                        | No overlap with system classes or the adapter's `pp-` utilities (checked). Host `--pp-*` tokens are removed with their screens.                                                                                                                               |

## Screen map (current element → Panel & Piksel)

Recipes from `references/screen-recipes.md`. ✱ = `testowy` component (allowed, §0.6a).

### Shell (all routes)

| Current                                               | System                                                                                                               |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| public `topbar` + `brand-mark` + nav links            | `.site-header` + `.site-nav` (links `aria-current="page"`); `.nav-toggle` + `nav[data-collapsible]` with React state |
| skip link                                             | `.skip-link` ✱                                                                                                       |
| workspace `sidebar` + `workspace-avatar` + `nav-link` | `.app-shell` > `aside.app-nav` ✱ + `.app-nav-head` (`.avatar`) ; `hr.nav-sep`                                        |
| `demo-banner`, `prototype-notice`                     | `.notice.notice-info`                                                                                                |
| `prototype-error` (storage issue)                     | `.notice.notice-error` (stays until dismissed)                                                                       |
| footer                                                | `.site-footer`                                                                                                       |
| lucide icons                                          | `.icon .i-*` (see icon table)                                                                                        |

### Home `#/`

| Current                              | System                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| hero with people illustration        | `.panel` framing the illustration = the one loud element; copy in `.page-head` |
| CTA buttons                          | `.btn .btn-primary` / `.btn-secondary`                                         |
| 3 category cards (`prototype-panel`) | `.grid-panels` > `.panel`                                                      |
| latest jobs list                     | same job card as `#/oferty`                                                    |

### Job list `#/oferty` (first screen to migrate)

| Current                                                  | System                                                                                                                                                                                                                              |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pp-search-form` (query + location select + submit)      | `form.search-main.has-select` + `.select > select`, shadow `--depth-md` in frame colour (not loud)                                                                                                                                  |
| category buttons with counts (`aria-pressed`)            | group of buttons `role="group"` + `aria-pressed` styled as `.tabs`, counts in `.count`                                                                                                                                              |
| filter panel (radio groups)                              | `.panel-filters` + `.radio` / `.checkbox`, numbers `.opt-n` computed by React                                                                                                                                                       |
| mobile filter dialog (`ResponsivePanel`, Base UI Dialog) | `.drawer` on `div[role=dialog]` + `.modal-backdrop`; `.filters-toggle`                                                                                                                                                              |
| results heading + live count                             | `.page-head`-style heading + `.count`                                                                                                                                                                                               |
| "Lista / Mapa" links                                     | `nav.tabs` with links `aria-current="page"` ✱ (K5)                                                                                                                                                                                  |
| active filter chips                                      | `.chip.chip-remove` + `i-close` ✱                                                                                                                                                                                                   |
| "Wyczyść"                                                | text link button                                                                                                                                                                                                                    |
| job card                                                 | `.card` (title link `--ink`, underline on hover), `.card-meta`, `.chip`, salary `.amt-full` + `.amt-short`, date in pixel font, save toggle `.icon-btn` + `aria-pressed` + `i-bookmark`, "Zobacz rolę" `.btn-secondary.btn-compact` |
| pagination                                               | `.pagination` (`aria-current="page"`)                                                                                                                                                                                               |
| empty result                                             | `.empty` + `.sprite.s-search`                                                                                                                                                                                                       |
| map view                                                 | `.map` > `.map-canvas` + `button.map-pin` ✱ + `.panel.map-legend`                                                                                                                                                                   |

### Offer `#/oferty/:slug`

| Current                              | System                                                                      |
| ------------------------------------ | --------------------------------------------------------------------------- |
| breadcrumb/back link                 | `.breadcrumbs`                                                              |
| offer hero (title, company, eyebrow) | `.page-head`                                                                |
| key facts                            | `.facts`                                                                    |
| section nav                          | `nav.toc[data-toc]` ✱ — active section from React (`aria-current="true"`)   |
| salary / actions card (sticky)       | `.panel` in `.layout-main-side`, `.btn-primary` "Aplikuj", `.btn-secondary` |
| description sections                 | `.section` with Archivo prose                                               |
| skills                               | `.chip`                                                                     |
| related offers                       | `.list` of compact cards                                                    |

### Company `#/firmy/:slug`

`.page-head` + `.panel` (about) + `dl.desc` ✱ (facts, `dd[data-empty]`) + job cards.

### Content: `#/metodologia`, `#/polityka-prywatnosci`, 404

`.container` + `.section` + `.panel`; 404 → `.empty` with `.btn`.

### Person picker `#/auth/sign-in`

5 persona panels with button → keep buttons (behaviour = immediate navigation), panels `.grid-panels > .panel`, `.avatar` monogram. (`.choice-card` ✱ only if a radio + submit flow were wanted — not proposed, it would change behaviour.)

### Candidate workspace

| Screen                               | System                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `#/app` dashboard                    | `.stats > .stat` (pixel numbers), `.panel` + `.list` of recent items                                                                                                                                                                                                                                                                                 |
| `#/app/profil` (+ scope card editor) | `.panel` form: `.field` + label + input/textarea + `.field-count`, `.field-hint`, `.field.is-error` + `.field-error`, `.error-summary`; scope card facts → `dl.desc` ✱                                                                                                                                                                               |
| `#/app/profil/podglad`               | `dl.desc` ✱ + `.doc-preview` ✱ (CV)                                                                                                                                                                                                                                                                                                                  |
| `#/app/zapisane`                     | job cards                                                                                                                                                                                                                                                                                                                                            |
| `#/app/aplikacje`                    | `.table-wrap > .table` or `.list`; stage → `.badge.badge-status[data-status]` ✱ + icon; Match Score → `.score` ✱                                                                                                                                                                                                                                     |
| `#/aplikuj/:slug`                    | `.layout-main-side`; offer preview `.panel`; CV `.doc-preview` ✱; answer `textarea` + `.field-count`; consent `.checkbox`; submit `.btn-primary` + `.is-loading`; errors `.notice.notice-error`; success `.notice-success` + existing `.confetti-burst` restyled to square pixels (counts as the loud element; already disabled with reduced motion) |
| `#/app/aplikacje/:id(/wyslano)`      | record header `.page-head` + `.badge-status` ✱; tabs `.tabs` `role="tab"` (Base UI `data-selected`); timeline `ol.timeline` ✱ on `.process-timeline` (`.is-done`, `aria-current="step"`, `.is-stopped`); withdrawal → `.modal` on `div[role=dialog]` + `.btn-danger` ✱                                                                               |

### Employer workspace

| Screen                     | System                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `#/app/oferty`             | `.table-wrap > .table` (status `.badge-status` ✱), `.btn-primary` "Nowa oferta"                                                 |
| `#/app/oferty/:id`, `nowa` | form pattern §6.18 (`.field`, `.select`, `textarea`, `.error-summary`)                                                          |
| `#/app/organizacja`        | form pattern                                                                                                                    |
| `#/app/kandydaci`          | `.table-wrap > .table`, `.score` ✱, `.badge-status` ✱, scope card (experiment arm) in `.panel` keeping the `useVisibleOnce` ref |
| `#/app/kandydaci/:id`      | same record screen as candidate + stage select (`.select`), note `textarea`, `.btn-primary`                                     |

### Settings `#/app/settings`

`.panel` sections; export `.btn-secondary` + `i-download`; import `.upload` + `.file-list`; reset `.btn-danger` ✱ opening `.modal` (Base UI AlertDialog `div[role=dialog]` + `.modal-backdrop`); errors `.notice.notice-error`.

### Operator `#/app/case`

`.panel` + `.switch[role=switch]` (experiment flag, `aria-checked`), steps `ol.timeline` or numbered `.list`, experiment tables `.table-wrap > .table` with `<th>`; no charts.

### Recovery screen (error boundary)

Recipe "Ekran awarii" (K14): `.empty` + `.notice.notice-error` + buttons "Odśwież" / "Wróć na start" / "Pobierz kopię danych" (copy unchanged).

### Shared primitives (`src/components/ui`)

Base UI components keep the `render` API; only their classes change: `Button` variants → `.btn-primary` /
`.btn-secondary` / `.btn-compact` / `.icon-btn` / `.btn-danger` ✱; `Input`/`Textarea` → system input
styles inside `.field`; `Select` (Base UI) → `.select-trigger` + `.listbox` + `.option`; `Checkbox` →
`.checkbox` (`data-checked`); `Dialog`/`AlertDialog` → `.modal`/`.drawer` + `.modal-backdrop`;
`Badge` → `.badge`; `Skeleton` → `.skel`.

## Icons (lucide → system)

`Search`→`i-search`, `MapPin`→`i-pin`, `Monitor`→`i-monitor`, `Bookmark`→`i-bookmark`,
`BriefcaseBusiness`→`i-briefcase`, `Users`→`i-users`, `Bot`→`i-bot`, `FileText`→`i-file`,
`ArrowRight`→`i-arrow-right`, `ArrowUpRight`→`i-arrow-right`, `ChevronLeft/Right/Down/Up`→`i-chevron-*`,
`Check`/`CheckIcon`→`i-check`, `CheckCircle2`→`i-success`, `X`/`XIcon`→`i-close`,
`SlidersHorizontal`→`i-filter`, `ArrowLeft`→ **missing** (candidate `i-arrow-left`; interim `i-chevron-left`).
After the last screen `lucide-react` can be removed.

## Candidates (missing in 1.12)

1. Icon `arrow-left` (back links "Wróć do …").
2. Category filter as a button group with counts and a second line of description (`Build` / "Twórz AI"):
   `.tabs` + `aria-pressed` covers the state, but not the two-line label + `.count` anatomy.
3. Fixed "Najnowsze" sort label (no sort control) — no system pattern for a non-interactive sort indicator
   in a list header (`span.sorted` is defined for tables only).

## Tests pinned to the current look

These E2E assertions check Poster People values, not behaviour. They will be updated to the new system
values in the same change as their screen (behaviour and text assertions stay):

- `prototype.spec.ts:300`, `:475` body background `rgb(244, 244, 240)` → `--paper`.
- `:593` "canonical marketplace typography … Poster People breakpoints" (font sizes, search width 1200).
- `:665` card `border-radius: 24px`, inset shadow, search font metrics.
- `:482`, `:817` geometry checks (order of blocks, action gap) — kept if still true, values adjusted.

## Order of work

0. Foundation: copy system files, cascade layers, fonts; no visual change on unmigrated screens
   (screenshots of all routes compared).
1. Job list `#/oferty` (+ shared job card, filters, pagination, map).
2. Home, offer, company, content pages, 404, person picker, shell (public).
3. Candidate workspace + application form + record.
4. Employer workspace + record.
5. Settings, operator, recovery screen; remove dead Poster People CSS and `lucide-react`.

After each screen: `check_screen.py --baseline docs/pp-baseline.json`, `render_check.py --wait "main h1"`
(no dead controls, no horizontal scroll at 390 px, fonts OK), Vitest, Playwright, report.

## Progress

### Foundation (done)

System files in `src/panel-piksel/` (byte-identical to the skill, `VERSION` 1.12.0, excluded from Prettier);
`src/components/pp.tsx` (`Icon`, `ppButton`); `scripts/pp-check.py` (persona + split-system wrapper for the skill
checks). JS assets (`list-controls.js`, `ui-controls.js`, `table-sort.js`, `charts.js`) not copied — unused so far.

### Job list `#/oferty` (done)

- `JobsPage`, `LocalMap`, `JobCard`, `JobFiltersForm`, `JobPagination`, `ResponsivePanel` (Base UI dialog →
  `.drawer` + `.modal-backdrop`), `SalaryFact`/`CompanyLogo` `pp` variants; screen CSS `src/app/pp-jobs.css`.
- Host rules only used by these components removed (`marketplace-listing.css` deleted; most of
  `marketplace-components.css`; map rules in `workspace.css`); `.pp-salary-*` host rules exclude `.pp-root`.
- Kept hooks: `.pp-intro-copy`, `.pp-search-form`, `.pp-job-title`, `.pp-salary-tag`, `.pp-page-summary`,
  `[data-job-page-summary]`, `job_search_submitted` event.
- The job card is shared, so its lists on home, offer (related), company and saved screens are `.pp-root.pp-island`
  (system fonts/colours, host background) until those screens migrate.
- Evidence: `check_screen` with split system + host sheet ignored: OK (0/0) on `#/oferty` and `?view=map`;
  vs. baseline (host included): 61 fixed, 6 errors / 3 warnings re-keyed host rules of other screens, 67/102 remain
  (other screens). `render_check`: 1280/390 no horizontal scroll, Archivo + Press Start 2P loaded; click audit
  40/43, dead: "Szukaj" with empty query and panel "Wyczyść" with no filters (no-ops in the start state; baseline had
  4). Other routes: only screens containing the job card changed. Vitest 37/37, Playwright 37/37 after updating the
  two pinned assertions (`job list typography …`, `homepage surfaces …`).
- Copy proposals (not changed): chip label shows raw value ("Usuń filtr: remote"); option counts `.opt-n` and short
  amounts `.amt-short` (< 600 px) would add text, so they were not added.

### Home `#/` (done)

- `home.tsx` on system anatomy: intro band with framed illustration (loud element), `.btn-primary` / `.btn-secondary`
  CTAs, three `.panel`s (`.panel-head` + `.count` "01–03" + `.panel-more`), latest roles as job cards. The former
  Badge eyebrow is a plain `.pp-eyebrow` line: `.badge` would render the slogan in upper case.
- Shared compositions moved to `src/app/pp-base.css` (`.pp-intro`, `.pp-display` = type scale `display`, `.pp-lead`,
  `.pp-eyebrow`, `.pp-actions`, `.pp-art`, `.pp-island`); screen CSS `src/app/pp-home.css`.
- Host `.home-intro` / `.people-art` rules removed. Pinned E2E assertion on the three cards now checks the system
  panel (0 radius, 2 px frame, `6px 6px 0` ink shadow).
- Evidence: `check_screen` (split system, host sheet ignored) OK on `#/` and `#/oferty`; vs. baseline 59 fixed on `#/`,
  the same 6/3 re-keyed host rules. `render_check`: 1280/390 no horizontal scroll, fonts loaded, click audit 18/18,
  no dead controls. Route diff: only `#/` changed in this step.

### Offer `#/oferty/:slug` (done)

- `JobPage` on recipe §4: `.breadcrumbs` (replaces the back link here), hero `.card` (logo, company link, date,
  category `.chip`, h1 in the `h1` type scale, `.card-meta`, function chip, summary), sticky aside with `.panel`
  (salary `.amount`, `dl.desc` "Konkrety", full-width `.btn-primary` / `.btn-secondary` save toggle with
  `aria-pressed`, prototype note) and `nav.toc` "Sekcje oferty" (`aria-current="true"` from the URL hash — no
  scroll spy, so no new behaviour), `#role` as `.panel.prose`, `#employer` panel with the decorative illustration
  (loud element), related roles as job cards. Section focus/scroll restoration and `job_saved` analytics unchanged.
- `JobDescription` got a `pp` variant without host utility classes (`.list-square` for bullet lists); the
  application preview still uses the host variant.
- Host rules for every `.pp-offer-*` / `.pp-employer-*` class removed (`marketplace-offer.css` deleted).
- Category stays a `.chip`, not `.badge`, because `.badge` upper-cases the label.
- Tests: offer typography (h1 24 px, amount 12 px), action type (`.btn` 15 px / 700 / 44 px) and amount line height
  updated; test names no longer mention Poster People.
- Evidence: `check_screen` (split, host ignored) OK; vs. baseline 81 fixed, 5/3 re-keyed host rules of other
  screens. `render_check` as candidate: 1280/390 no horizontal scroll, fonts loaded, click audit 17/17, no dead
  controls. Route diff: only the offer changed; application form still pixel-identical to the baseline.

### Company `#/firmy/:slug` (done)

- `CompanyPage` on recipe §7: `.layout-main-side` with company `.card` (logo, h1, summary, description) and a
  `.panel` with `dl.desc` (Lokalizacja, Wielkość with pixel icons) and the external "Strona firmy" link
  (`i-external`, moved out of the `<dl>`, which only allows `dt`/`dd` groups); "Otwarte role" as job cards; the
  no-roles message sits in `.empty`. No loud element (recipe allows none). Only Tailwind utilities were used before,
  so no host CSS to remove; screen CSS `src/app/pp-company.css`.
- Evidence: `check_screen` (split, host ignored) OK; vs. baseline 81 fixed, 5/3 re-keyed host rules.
  `render_check`: 1280/390 no horizontal scroll, fonts loaded, click audit 6/6 — two "dead" links are the job
  cards' company links pointing to the current company page (same behaviour as before). Route diff: only the
  company page changed. Playwright company test (text, website link, navigation widths) passes.

### Content pages `#/metodologia`, `#/polityka-prywatnosci`, 404 (done)

- Methodology: eyebrow, `h1` (type scale), lead, four criteria `.panel`s with `.count` "01–04", closing `.callout`.
  Privacy: `h1` + `.panel.prose`. NotFound (`shell.tsx`, used by every unknown route/record): `.empty` with
  `sprite s-map`, `h1`, text and `.btn-primary` "Wróć do ofert". Shared `.pp-page` / `.pp-h1` / `.pp-prose-panel`
  in `pp-base.css`, screen CSS `pp-content.css`. Tailwind utilities only before, so no host CSS to remove.
- Evidence: `check_screen` (split, host ignored) OK on all three; vs. baseline 81 fixed each, 5/3 re-keyed host
  rules. `render_check`: 1280/390 no horizontal scroll, fonts loaded, click audit 0/0, 0/0, 1/1 — no dead controls.
  Route diff: only these three routes changed. The light strip under the footer on short pages comes from the
  unmigrated shell (`body` background) and was there before.

### Person picker `#/auth/sign-in` and public shell (done)

- Header: `.pp-root.site-header` with `.logo` (sprite `s-bot`, "DoRoboty" + ".ai" — same text, aria-label kept),
  `.site-nav` "Główna nawigacja" (`NavLink` adds `aria-current="page"`; secondary links still hidden under 768 px,
  so no collapsible menu was added), "Moje konto" / "Wybierz osobę" as compact `.btn-secondary`, "Zmień osobę" as
  `.icon-btn` with `i-logout`. Footer: `.pp-root.site-footer` with the same text and links (`i-external`).
  Skip link uses the system `.skip-link` (host rule removed; also used by the workspace shell, visible only on focus).
- The public shell is a flex column and `main` gets `--paper` when it contains a migrated screen, so short pages no
  longer show the host background under the footer.
- `.site-nav a` also matches the account button/icon link; screen CSS resets only the underline border/padding.
- Removed host rules: `header:has([aria-label="Główna nawigacja"])`, `header a[aria-label=…]`, `.skip-link`; the
  global `footer` background now excludes `.pp-root` (still used by `.record-footer`).
- Picker: `h1`, lead, two-column grid of `.panel`s (avatar monogram on `--avatar-1…5`, name, headline, full-width
  `.btn-secondary` "Wejdź jako …"). Selection still navigates immediately (no `.choice-card` + submit).
- Mixed screens: `#/aplikuj/:slug` and `#/app/settings` without a persona use the new public header/footer with
  unmigrated content until their turn.
- Evidence: `check_screen` (split, host ignored) OK on all 10 migrated public routes; vs. baseline 82–84 fixed per
  route, the same 5/3 re-keyed host rules. `render_check` on all public routes: no horizontal scroll, fonts loaded;
  dead controls only the known ones (job list no-ops, self company links) plus "Eksportuj dane" (download, no DOM
  change) and "Resetuj scenariusz" on the unmigrated settings page. Route diff: the 11 public-shell routes changed,
  all 15 workspace routes pixel-identical. Playwright 37/37 with no assertion changes.

### Workspace shell and overview `#/app` (done)

- Shell: `.app-shell` > `aside.pp-root.app-nav` (pixel logo + `.nav-toggle` row, `.app-nav-head` with avatar and
  name/headline, `nav#workspace-nav[data-collapsible]` with `NavLink`s → `aria-current="page"`, pixel icons
  `i-dashboard/user/bookmark/file/briefcase/users/building/settings/logout`, `hr.nav-sep` before „Ustawienia”) +
  content column with the zone/name bar (`.pp-app-topbar`) and `main.app-main`. Menu state stays in React
  (`aria-expanded`, `.is-open`), labels „Otwórz menu” / „Zamknij menu”, `aria-controls`, Escape and close-on-navigate
  unchanged. Below 900 px the collapsed bar shows only logo + toggle (as the old mobile header); the grid gets
  `auto 1fr` rows so the bar does not stretch. `main` gets `--paper` when it holds a migrated screen.
- Overview (shared by candidate and employer): `h1`, `.stats > .stat` (pixel values), `.btn-primary` /
  `.btn-secondary`. `BrandMark` (lucide robot) deleted; host `.sidebar`, `.topbar`, `.nav-link`, `.nav-active`,
  `.mobile-header`, `.workspace*`, `.main-content`, `.brand*` rules removed.
- Unmigrated workspace screens now sit in the new shell with system padding (24/16 px) — expected mixed state.
- Tool remark (candidate for the skill): `check_screen` reports "zwijana nawigacja bez ui-controls.js" as an ERROR
  for `nav[data-collapsible]` even when behaviour is implemented by the app (official SPA mode §9.5). The menu is
  verified by Playwright (mobile navigation test).
- Evidence: `check_screen` (split, host ignored) on `#/app` as candidate and employer: only that ERROR; vs. baseline
  90 fixed. `render_check` with click audit on all 16 role-gated routes: no horizontal scroll, fonts loaded; dead
  controls only on unmigrated screens (CSV/JSON downloads, already-selected „Odpowiedź” tab). Route diff: every
  workspace route changed (shell), public routes unchanged by code. Playwright 37/37.
- Test fix: "render failure shows recovery screen…" patched `toLocaleString` and set the same `#/app/case` hash the
  picker had already navigated to; whether the case page re-rendered depended on navigation timing (1/5 passes
  after the shell change). The test now waits for the picker navigation, opens `#/metodologia`, then patches and
  enters `#/app/case` (10/10 repeated passes). Recovery behaviour and assertions are unchanged.

### Candidate profile `#/app/profil`, `#/app/profil/podglad` (done)

- `.page-head` (h1 + `.btn-secondary` switch), profile `form.panel.pp-form` with native `input`/`textarea` in
  `.field` (labels via `htmlFor`, same `name`/`required`/`maxLength`), scope card form with `ScopeCardEditor pp`
  (`.field` + `.field-hint` under the textarea, `aria-describedby` kept), CV `section.panel` with `CvAttachment pp`
  (file row + compact „Otwórz CV (PDF)” / „Pobierz CV (PDF)”, same href/download), confirmations as
  `.notice.notice-success` with `role="status"` (same text). Preview: `.panel` with headline/location/bio and
  `ScopeCardFacts pp` (`dl.desc`, `dd[data-empty]`).
- Shared `pp` variants keep the application form, records and employer list on the host markup until migrated.
  Shared form styles (`.pp-form`, `.pp-fields`, `.pp-form-actions`, `.pp-form-intro`) in `pp-base.css`.
- Fixes found here: two host `h1` rules inside `@media` (≤600 / ≤767 px) lacked the `.pp-root` exclusion and
  enlarged the layered `.page-head h1`; both now excluded. The workspace column got its own left frame/background so
  the divider continues below the one-viewport sticky nav on long pages.
- Proposal (not changed, would change behaviour): forms still use native `required` bubbles; the system pattern is
  `form[data-validate]` with `.error-summary` and errors under fields (`check_screen` WARN).
- Evidence: `check_screen` (split, host ignored): only the known collapsible-nav ERROR (SPA false positive) and the
  `required`/`data-validate` WARN; vs. baseline 90 fixed. `render_check` with click audit: 1280/390 no horizontal
  scroll, fonts loaded, 3/3 and 1/1 controls, none dead. Route diff (clean state): profile routes changed, long
  workspace pages changed at 1280 by the divider fix; application form identical to the previous clean run.
  Playwright 37/37 with no assertion changes.

### Saved offers and application lists `#/app/zapisane`, `#/app/aplikacje`, `#/app/kandydaci` (done)

- Saved: `.page-head` + job cards; empty state `.empty` with `sprite s-bookmark` and „Przeglądaj oferty”.
- Applications (one component for candidate and employer): `.page-head`, success `.notice` for `?wyslano`, search
  `.field` (label via `htmlFor`), one `.card` per application (title link, `.score` via `MatchScore pp`, company/job
  line, `StatusBadge` = `.badge.badge-status[data-status]` + icon from `stageStatusTone`, employer summary), empty
  result in `.empty`. The E1 `ScopeCardLines` element and its `useVisibleOnce` ref are unchanged; only its host
  CSS was replaced by screen CSS (dashed separator, 14/20 text). Layout heights changed, so impression timing on
  this list is not comparable with data collected before the migration (flagged in the plan).
- Match Score colour bands dropped on migrated lists (`.score` is text only, design.md §6.25); `data-score-band`
  kept. Record screens still use the coloured host variant until migrated.
- New helpers: `StatusBadge` in `src/components/pp.tsx`, `stageStatusTone` in `features/applications/presentation`.
  Screen CSS `pp-records.css`; host `.application-scope-lines` rules removed.
- Evidence: `check_screen` (split, host ignored): only the known SPA collapsible-nav ERROR; vs. baseline 90 fixed.
  `render_check` (Anna, Marek, Karolina): 1280/390 no horizontal scroll, fonts loaded, no dead controls. Route diff:
  exactly the three routes changed. Playwright 37/37 with no assertion changes (incl. E1 impression events).

### Application form `#/aplikuj/:slug` (done)

- `.breadcrumbs` „Wróć do oferty”, `.page-head`, two columns (sticky offer `.panel` left, form `.panel` right; one
  column ≤ 900 px, offer first as before). Offer preview (only used here) rewritten on system classes: logo,
  location, `.amount`, `dl.desc`, summary, `<details>` with `.prose` description (`JobDescription pp`).
- Form: intro, sections separated by dashed lines (CV via `CvAttachment pp` row layout, scope card via
  `ScopeCardEditor pp`, answer `.field` with `.field-hint` / `.field-error` + `role="alert"`, consent `label.checkbox`
  with a native checkbox — same `id`, `aria-label`, `aria-invalid`, `aria-describedby`), `.btn-primary` / `.btn-secondary`,
  „Pomiń kartę” as a `.chip-clear` text button, status line kept. Existing-application state: `.notice-info` +
  `.btn-primary`.
- Kept: `scope_card_section_viewed` ref, abandonment/skip events, focus logic, field ids, `noValidate` custom
  validation, `.application-page` (axe hook) and `.application-send`. Confetti keeps its 30 spans, timing and
  reduced-motion behaviour; squares in `--highlight` / `--action` / `--featured`, `steps(12)` motion, styles moved to
  `pp-apply.css` (host rules and keyframes removed from `poster-people.css`).
- Host `application.css` reduced to `.cv-text` (record screens); all `.application-*` rules removed.
- Test hook regression caught by Playwright: the axe test includes `.application-page`; the class had been dropped
  with the old container and was restored. Remaining class hooks for later screens: `.experiment-panel`,
  `.recruiting-record`, `.record-*`, `.process-timeline`.
- `check_screen` WARN "required bez data-validate" does not apply here: the form is `noValidate` with errors under
  fields and focus on the first invalid control (same behaviour as before).
- Evidence: `check_screen` (split, host ignored): 0 errors, that WARN; vs. baseline 95 fixed. `render_check` as Anna:
  1280/390 no horizontal scroll, fonts loaded, 6/7 controls clicked (1 skipped), none dead. Error state checked in the
  browser (consent error, focus). Route diff: only this route. Playwright 37/37 (no assertion changes).

### Application record `#/app/aplikacje/:id(/wyslano)`, `#/app/kandydaci/:id` (done)

- `ApplicationRecord`: `.breadcrumbs`, `h1`, meta row (`.record-meta`) with `.badge-status.record-stage` (still the
  focus target after stage change/withdrawal, `tabIndex=-1`), `.score`, submission date; two columns ≤ 900 px one.
- `RecordSheet` (only used here): `.panel` with the scope card lead (`ScopeCardFacts pp` inside the
  `useVisibleOnce` wrapper — E1 detail impression unchanged), Base UI tabs as `.tabs` (`aria-selected`, arrow keys,
  `activateOnFocus`; `employer_tab_opened` unchanged), reading panels, recruiter note `.field`, footer actions.
- CV tab: `CvAttachment pp` preview → `figure.doc-preview` (name, „PDF”, context label, „Otwórz/Pobierz CV (PDF)”,
  iframe „Podgląd CV (PDF)” in the body, 480/360 px).
- `ProcessTimeline` (only used here) → `ol.timeline.process-timeline`: earlier steps `.is-done`, last step
  `aria-current="step"`, `.is-stopped` when it is „Proces zakończony” / „Wycofana” (always with its label).
- Candidate: „Wycofaj aplikację” `.btn-secondary`, confirming step „Potwierdź wycofanie” `.btn-danger` (K3 rule: only
  in a confirmation) + „Anuluj”; focus logic unchanged. Employer: next stages `.btn-primary`, rejection
  `.btn-secondary`.
- Host CSS: all `record-*`, `recruiting-*`, `process-timeline*`, `cv-*`, `scope-card*` (except the case page's
  intro/actions) and `.match-score` rules removed; `application.css` deleted; the global `footer` rule removed (no
  host footer left). Screen CSS `pp-record.css`.
- Now unused non-`pp` branches (kept for a final cleanup step): `CvAttachment`, `ScopeCardFacts`,
  `ScopeCardEditor`, `MatchScore`, `SalaryFact`, `JobDescription`, `CompanyLogo`.
- Evidence: `check_screen` (split, host ignored) candidate and employer record: only the SPA collapsible-nav ERROR;
  vs. baseline 114 fixed. `render_check`: 1280/390 no horizontal scroll, fonts loaded, no dead controls except the
  already-selected „Odpowiedź” tab (same as baseline). Route diff: exactly the three record routes. Playwright
  37/37 (no assertion changes).

### Employer screens `#/app/oferty`, `#/app/oferty/:id|nowa`, `#/app/organizacja` (done)

- Job list: `.page-head` + „Dodaj ofertę”, one `.card` per job (title link, compact „Zobacz ofertę”, count +
  `StatusBadge` Opublikowana/Szkic), `.empty`.
- Job editor: `.panel` form, native inputs/textarea in `.field` (labels via `htmlFor`, same `name`s and limits), AI
  proposal in a `.callout`, two-column `.pp-form-grid`, approval `label.checkbox`, form error `.notice-error`
  (`role="alert"`, same text). Publication flow, Zod validation and `job_published` unchanged.
- `FormSelect` (only used here) rebuilt on Base UI primitives with the system list-box anatomy (§9.5 I6): trigger
  `.select-trigger` inside `.select` (pixel chevron), portalled `.listbox` sized to the trigger, `.option` with
  `data-highlighted` / `data-selected` (✓). Checked in the browser: ArrowDown opens, arrows + Enter choose, the hidden
  value reaches `FormData` (`category=lead`). Not verified: focus return to the trigger after choosing.
- Organization: `.panel` form, `.notice-success`, link. Unused `Field` component and `.native-select` rules removed.
- Proposals (not changed, behaviour): „Opublikuj ofertę” / „Przygotuj opis z AI” keep native `disabled` (system:
  `aria-disabled` + `.btn-reason`); native `required` instead of `form[data-validate]`.
- Found on the way: the wrong-role message from `RequireRole` („Ten widok jest dostępny dla …”) is still the host
  `Empty` panel — to migrate with the remaining shared shell pieces.
- Evidence: `check_screen` (split, host ignored): the SPA collapsible-nav ERROR plus the two proposal WARNs; vs.
  baseline 116 fixed. `render_check` as Karolina: 1280/390 no horizontal scroll, fonts loaded; only „Opublikuj
  ofertę” reported (disabled until approval, as before). Route diff: exactly the four employer routes. Playwright
  37/37 (no assertion changes).

### Settings, case materials, recovery screen, shell notices (done)

- Settings: `.page-head`, two `.panel`s; export/import as `.btn-secondary` with `i-download` / `i-upload` (import is a
  label around the same hidden file input), „Pobierz poprzedni zapis”, reset `.btn-danger` (second action),
  `.notice-error` / `.notice-success`. `ConfirmDialog` rebuilt on Base UI `AlertDialog`: `.modal.pp-root` on
  `div[role=alertdialog]` + `.modal-backdrop`, `.modal-head/body/foot`, „Anuluj” `.btn-secondary`, action `.btn-danger`.
  Checked in the browser: opens, focus on „Anuluj”, Escape closes and returns focus to „Resetuj scenariusz”.
- Case (operator): `.page-head`, `.panel`s, baseline download as `.btn-secondary`, experiment flag as native
  `label.checkbox` (accessible name unchanged — E2E relies on the checkbox role), status line, numbered steps,
  assignment and report tables as `.table-wrap > .table` (scroll regions, `tabIndex`, labels unchanged; numeric
  columns `.num`; one-line cells, horizontal scroll inside the frame). `.experiment-panel` kept as the axe hook.
  Tailwind `table` utility excluded (`@source not inline("table")`), like `container`.
- Recovery screen (`AppErrorBoundary`): recipe „Ekran awarii” — `.pp-root` page, `.empty` with `role="alert"`,
  `sprite s-shield`, `h1`, unchanged copy, `.btn-primary` „Odśwież stronę”, `.btn-secondary` home / save download.
  Checked in the browser by forcing a render error.
- Shell leftovers: `Notice` (storage issue, `role="status"`) → `.notice-warning`; store error (`role="alert"`) →
  `.notice-error`; `Empty` → `.empty` (wrong-role message from `RequireRole`, its „Zmień osobę” link now
  `.btn-secondary`). `PageTitle` and `BackLink` deleted (unused).
- Host CSS for `prototype-*`, `experiment-*`, `scope-card-*`, `.error-message`, `.page-heading`, `.back-link` and the
  now-dead `.pp-salary-*` / `.experiment-panel` rules removed. Screen CSS `pp-settings.css`.
- Evidence: `check_screen` (split, host ignored) settings and case: only the SPA collapsible-nav ERROR; vs. baseline
  133 fixed on `#/app/case`. `render_check`: 1280/390 no horizontal scroll, fonts loaded; „dead” controls are the
  file downloads (no DOM change) and „Resetuj scenariusz” (opens a portalled dialog outside `<main>`; checked by
  hand). Route diff: only settings and case. One full Playwright run timed out on 5 tests under machine load
  (4.7 min); single test and full rerun passed 37/37 in 22.6 s.

### Final cleanup (done)

- Shared components are system-only (no `pp` prop): `CvAttachment`, `ScopeCardFacts`, `ScopeCardEditor`,
  `MatchScore`, `SalaryFact`, `JobDescription`, `CompanyLogo`; unused helper `applicationStatusClass` removed.
- Deleted: shadcn primitives except `form-select.tsx`, host sheets (`workspace`, `poster-people`, `marketplace*`,
  `records`, `interactions`), root `tokens.css`, `components.json`, Timeless fonts; dependencies `lucide-react`,
  `class-variance-authority`, `tw-animate-css`, `shadcn`. `scripts/package-participant.mjs` no longer lists the
  deleted root files (package build tested into a scratch directory).
- `globals.css`: Tailwind (`source("../")` — only `src/` is scanned, otherwise docs and notes generated stray
  utilities), system files incl. `base.css` (whole app migrated; `pp-root` classes kept, harmless), screen CSS,
  `container`/`table` utilities disabled. Body background is now `--paper`; the two E2E assertions on the body
  colour were updated (`rgb(240, 237, 216)`).
- Instruction docs (CLAUDE.md, AGENTS.md, GUI.md, README.md, BRIEF.md, docs/architecture.md) point to Panel & Piksel;
  the Poster People kit stays immutable in docs/design-system (illustration source, `design-system:check`).
- `scripts/pp-check.py --split-system` writes its host sheet to `.pp-check/` (git/Prettier-ignored): Vite served a
  stale copy from `node_modules/`.

### Fix after review: homepage sections off-centre on wide screens

`class="container section"` on the homepage sections: `.section { margin: 40px 0 }` (later in components.css)
overrode `.container { margin: 0 auto }`, so above 1216 px the sections stuck to the left. Now
`section.section > div.container`; measured at 2000/1280/390 px the section containers match the intro and the job
list (392–1608 px at 2000). No other element combines `.container` with a margin-setting class. Reported to the
system owner (S11 note in the 1.12 report).

### E1 walkthrough on the built app and nav hover fix

- The instructor guide (`docs/instructor/e1-weryfikacja-prototypu.md`, steps 1–6 and the checklist) was run as a
  scripted browser walkthrough on `npm run build` + `vite preview` (no PostHog key in the bundle): 33/33 checks,
  twice — flag and assignment (Z1), card only in `scope_card` on list and record (Z2), skip (Z3), card text
  identical (Z4), fixed summary (Z5), full event path with `publicationId`/`variant`, impressions only for
  `scope_card` on list and detail (Z6), report rows for both arms and the baseline (Z7), CSV/JSON downloads,
  profile card reuse, draft keeps the card, snapshot, 390 px without horizontal scroll, kill switch, no page errors,
  no external requests. Product analytics calls (`captureEvent` names, pageviews, PostHog init) match `main`.
- Found on the way: the current item of `aside.app-nav` became paper-on-paper under the pointer (system
  `.app-nav nav a:hover` outranks `[aria-current="page"]`). Workaround in `pp-app.css`; reported as S12.

### Release (2026-12-03)

- Merge: sethai/doroboty-ai#7 (`redesign` → `main`, merge commit `ca6ad91`); no CI on the repository, all checks run
  locally before the merge (`./scripts/verify`, skill checks, E1 walkthrough).
- Deploy: local `main` at `ca6ad91` uploaded with the Netlify MCP deploy (build on Netlify with `netlify.toml` and the
  PostHog variables set in Netlify). Deploy `6b1162758135dc582936a99c`, context production, published 12:37 UTC at
  https://doroboty-ai-4axq.netlify.app. Previous published deploy: `6b1024b04fb010eaaf0f62a2`.
- HTTP checks: `/`, `case/baseline.csv` and the CV PDF 200; `package.json`, `src/main.tsx`, `.env.development.local`
  and `docs/tasks/…` 404; hashed assets `public,max-age=31536000,immutable`; the bundle carries the PostHog token.
- Post-release smoke test (`docs/release-smoke-test.md`) in the in-app browser: deep link
  `#/oferty/ai-product-manager` opened with the Panel & Piksel look (Archivo and Press Start 2P loaded); Anna
  Kowalska sent an application, still listed after a reload; Karolina Wiśniewska saw it under „Kandydaci” and saved
  „W przeglądzie” (focus on the stage, history updated); every request went to the site's own host (PostHog through
  `/ingest`, all 200); no console errors. The browser held only the start scenario before the test; the scenario was
  reset afterwards (6 jobs, 1 example application, 0 E1 events).
- Not run on the published address: the full E1 walkthrough (run on the identical local build), screen reader,
  physical phones.

### Final evidence (2026-12-03)

- `check_screen` (split system) on all 26 routes vs. baseline: 0 remaining errors, 227–229 fixed per route; new
  only the SPA collapsible-nav false positive (15 workspace routes) and the native-`disabled` WARN (job editor);
  remaining WARNs: Tailwind preflight `hr` 1 px, `required` without `data-validate` (forms).
- `render_check` with click audit on all 26 routes: 52/52 renders without horizontal scroll, Archivo and
  Press Start 2P declared and loaded. Reported "dead" controls are all explained: no-ops in the start state
  (job list „Szukaj”/„Wyczyść”), self links (company page), already-selected tab „Odpowiedź”, approval-gated
  „Opublikuj ofertę”, file downloads (no DOM change) and „Resetuj scenariusz” (portalled dialog, checked by hand).
- ./scripts/verify: format, design-system check, lint, types, Vitest 37/37, packet, build, Playwright 37/37.

### Not verified

- Screen reader on any screen; full manual keyboard pass (Playwright covers the flows it scripts).
- Focus return to the list-box trigger after choosing an option (job editor).
- Visual states not reached by the route list: stopped timeline, custom-text CV, no-roles company, confetti motion.

### Open decisions

- Participants: GUI.md/AGENTS.md point to the global skill `panel-piksel-ui` and to docs/tasks, neither of which is in
  the participant package; vendor the skill references into docs/ or ship the skill with the course materials.
- Poster People kit in docs/design-system: keep as reference (current) or remove together with
  `design-system:check`.
- E1: list and detail layouts changed, so impression timings before/after the migration are not comparable.
- Behaviour proposals left out: `aria-disabled` + reason instead of `disabled`, `form[data-validate]` with error
  summary, filter option counts (`.opt-n`), short amounts below 600 px (`.amt-short`), readable filter chip labels.

## Baseline (before any change)

- Routes: `docs/pp-trasy.txt` (public) and `docs/pp-trasy-<persona>.txt` (role-gated).
- Result: `docs/pp-baseline.json` — 26 routes, each 94 ERROR / 134–136 WARN (the whole bundle's CSS is
  checked on every route, so counts barely differ per route).
- Role-gated routes are rendered through a wrapper that selects the persona in the app's own picker
  (the skill scripts start with empty localStorage). Verified: `/app` → "Witaj, Anna",
  `/app/case` → "Materiały case study".

## Open decisions for the owner

- Project instructions (`CLAUDE.md`, `AGENTS.md`, `GUI.md`, `docs/design-system/`) make Poster People
  mandatory; this migration replaces it.
- E1 experiment (`scope_card` arm): layout changes affect `employer_scope_card_impression` timing.
