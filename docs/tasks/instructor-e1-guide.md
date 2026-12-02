# Instructor guide for verifying the scope card and E1

## Intent and acceptance

Course graders need one Polish document that explains how to run the prototype, run the E1 experiment end to end and check that the supersprint outcomes are implemented: problem O1, idea I1 (scope card) and the E1 brief (Z1–Z7, acceptance items).

- Lives in `docs/instructor/`, outside the participant package list in `scripts/package-participant.mjs`.
- Uses the exact Polish UI labels of `main` at `8e4a337`.
- Maps each Z1–Z7 requirement to a manual check, the expected result and the covering code/tests.
- States prototype limits and the analytics boundary (PostHog vs the local E1 log).

## Validation (2026-12-02)

Walked the flow manually in a local production build (`vite preview` on port 3012, no PostHog keys). As Prowadzący: enabled the flag (status "włączony", 0 events). As Karolina: published two jobs. Publishing needs „Użyj propozycji” before approval, because inserting the proposal clears the approval checkbox. The jobs got `scope_card` and `control`. As Anna: applied to the `scope_card` job with two card fields. As Karolina: the list showed both card lines on that job only (Marek's baseline application had none), and the detail showed the card before the tabs with empty fields marked. Moved through „W przeglądzie” → „Zaproszenie na rozmowę” → „Pierwsza rozmowa odbyta” → „Kolejny etap”. As Prowadzący: the report row matched (1 application, 1 with card, 100% continue), and the log held 11 events with matching variants.

Report CSV column names, event names, stage labels and seed data were checked against `experiment.ts`, `case.tsx`, `model.ts` and `people.json`. Not walked manually: „Pomiń kartę”, the flag-off check and the 390 px layout. The e2e journey covers these.

FEATURES.md reviewed: documentation only, no behavior change, no update needed.
