# Post-release smoke test

Run this right after publishing a static build (`npm run build` → `dist/`) to a shared address. It takes about 3 minutes in a fresh private browser window. Use only the prepared personas; never enter real data.

Record the published commit, address, date, person and result (for example in the production-readiness report).

## Steps (UI wording is Polish)

1. **Address.** Open the published address over `https://`. The home page loads with the illustration in a framed panel and the Panel & Piksel look (Archivo text, pixel numbers, ink frames); the browser shows no certificate warning.
2. **Deep link.** Open `<address>/#/oferty/ai-product-manager` directly in a new tab. The offer page appears (no host 404).
3. **Candidate journey.** Go to `#/auth/sign-in`, choose „Wejdź jako Anna Kowalska”, open the offer, click apply, fill both answers, tick the approval and send. The application list shows the new application.
4. **Persistence.** Reload the page. The application is still listed.
5. **Employer view.** Choose „Wejdź jako Karolina Wiśniewska”, open „Kandydaci” and confirm the new application is visible and a decision can be saved.
6. **Network.** In developer tools (Network tab) confirm no requests go to hosts other than the published address.
7. **Clean up.** Open `#/app/settings` and reset the scenario so the next person starts from the baseline.

## Rollback condition

Restore the previous published build (host rollback or redeploy the previous commit's `dist/`) if any of these happen:

- step 1 or 2 fails (blank page, host 404, certificate warning),
- the candidate journey or reload loses data (steps 3–5),
- the recovery screen „Coś poszło nie tak” appears during the steps,
- the app requests an external host (step 6).

After rollback, repeat steps 1–4 on the restored version and tell participants which address/version to use.
