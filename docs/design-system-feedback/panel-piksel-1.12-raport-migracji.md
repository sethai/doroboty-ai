# Panel & Piksel 1.12.0 — raport z migracji aplikacji React

> Dla: właściciela i zespołu systemu Panel & Piksel.
> Źródło: pełna migracja aplikacji DoRoboty.ai (gałąź `redesign`, 2026-12-02 – 2026-12-03), wykonana według SKILL.md krok 0,
> design.md §0.6a, §6.25, §9.4, §9.5 i odpowiedzi na raport 1.11.
> Szczegóły ekranów, decyzje i dowody: `docs/tasks/panel-piksel-migration.md` w repozytorium aplikacji.

## Wynik

- 26 tras (publiczne i pięć person) działa na systemie. Pliki systemu skopiowane bez zmian do `src/panel-piksel/`
  (z `base.css` po zakończeniu migracji), style ekranów tylko w `src/app/pp-*.css` (układ, tokeny).
- Zachowanie po stronie Reacta (oficjalny tryb §9.5); bez `list-controls.js` i `ui-controls.js`. Base UI obsługuje okna,
  zakładki i listę wyboru, system daje wygląd przez atrybuty stanów.
- `check_screen.py` względem wyniku bazowego: na każdej trasie 0 pozostałych błędów reguł, 227–229 uwag naprawionych.
- `render_check.py`: 52/52 renderów bez przewijania w poziomie, oba fonty zadeklarowane i załadowane.
- Testy aplikacji: Vitest 37/37, Playwright 37/37. Zmienione asercje dotyczyły tylko wartości wizualnych poprzedniego
  systemu (rozmiary, promienie, tło `body`).

## 1. Narzędzia — uwagi z reprodukcją

### N1. `check_screen.py --url` pomija cały CSS aplikacji w Vite (tryb deweloperski) — **wysoki**

**Reprodukcja:** aplikacja Vite + Tailwind v4, system importowany w głównym CSS. Vite wstrzykuje cały CSS jako jeden
`<style data-vite-dev-id="…/globals.css">`. `check_screen.py --url http://127.0.0.1:3001/#/oferty --baseline …`
zwrócił „naprawione 228, pozostałe 0 błędów” jeszcze przed jakąkolwiek zmianą ekranu.

**Przyczyna:** blok zawiera `--paper:` / `.btn-primary`, więc trafia do `inlined_system` i jest usuwany z
`screen_css` — reguły hosta i ekranu nie są sprawdzane. Wynik jest fałszywie dobry.

**Obejście w projekcie:** `scripts/pp-check.py --split-system` podmienia blok na linki do plików systemu (sprawdzane po
hashu) i osobny arkusz hosta skompilowany bez systemu.

**Propozycja:** gdy znaleziono wklejony system w jednym bloku z innymi regułami, odciąć tylko reguły systemu (np. po
`@layer panel-piksel*` i `:root` z `tokens.css`) albo przynajmniej ostrzec „system wklejony razem z CSS hosta — wynik
niepełny”.

### N2. ERROR „zwijana nawigacja bez ui-controls.js” w oficjalnym trybie SPA — **średni**

`nav[data-collapsible]` w `aside.app-nav` z menu sterowanym przez React (`aria-expanded`, `.is-open`) daje ERROR na
każdej trasie panelu. Zachowanie działa (test E2E). **Propozycja:** pomijać tę regułę w trybie `--url` albo, gdy na
wyzwalaczu jest `aria-expanded` sterowane przez aplikację, zgłaszać INFO; ewentualnie atrybut `data-pp-behaviour="app"`.

### N3. Test klikania: fałszywe „MARTWA” — **średni**

- Przycisk otwierający okno w portalu (Base UI renderuje `div[role=alertdialog]` na końcu `body`) — migawka obejmuje
  tylko `<main>`.
- Pobieranie pliku (`Blob` + `a.download`) — brak zmiany w DOM.
- Już wybrana zakładka / bieżący link widoku, „Szukaj” przy pustym polu, link do bieżącej strony.

**Propozycja:** migawka `document.body` (lub nowych `[role=dialog|alertdialog]`), nasłuch `download` w CDP
(`Browser.setDownloadBehavior` + `Page.downloadWillBegin`), pomijanie kontrolek z `aria-selected="true"` /
`aria-current` / `aria-pressed="true"` albo osobna kategoria „bez efektu (stan bieżący)”.

### N4. Trasy wymagające stanu aplikacji (role, localStorage) — **średni**

Oba skrypty startują z pustym profilem, więc trasy za wyborem roli pokazują ekran wyboru osoby. W projekcie: nakładka
wybiera osobę przez UI aplikacji. **Propozycja:** opcje `--init-script plik.js` (CDP
`Page.addScriptToEvaluateOnNewDocument`) i/lub `--local-storage klucz=plik.json`.

### N5. Test klikania zmienia stan i wpływa na kolejne adresy — **niski**

Jedna karta / jeden profil dla wielu adresów: kliknięcia (np. zmiana etapu, zapis) zmieniają `localStorage`, a
kolejne rendery z tej samej listy pokazują inny stan. **Propozycja:** nowy kontekst (CDP `Target.createBrowserContext`)
na adres albo przywracanie `localStorage` przed każdym przeładowaniem.

### N6. WARN „required bez data-validate” przy formularzach z `noValidate` — **niski**

Formularz z `noValidate`, błędami pod polami (`.field-error`, `role="alert"`) i fokusem na pierwszym błędzie dostaje to
samo ostrzeżenie. **Propozycja:** nie ostrzegać, gdy formularz ma `novalidate`.

## 2. System i dokumentacja

| #   | Uwaga                                                                                                                                                                                                                                                                                                | Propozycja                                                                                                                        |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| S1  | Tailwind v4 generuje utility `container` i `table` (warstwa `utilities` wygrywa z `@layer panel-piksel`), gdy klasa pojawi się w markupie. `.container` dostał progi `max-width` Tailwinda (szerokość 1232 zamiast 1168 px). Nie ma tego na liście §9.4.                                             | Dopisać do §9.4: `@source not inline("container"); @source not inline("table");` (oraz ewentualnie inne nazwy wspólne z utility). |
| S2  | Tailwind domyślnie skanuje cały projekt (dokumentację, notatki), generując zbędne utility (`rounded-*`, `animate-pulse`).                                                                                                                                                                            | W §9.4: `@import "tailwindcss" source("../");` (tylko katalog kodu).                                                              |
| S3  | Stopniowa migracja: `@layer host` dla arkuszy hosta zmieniła 20 z 26 tras (reguły hosta zaczęły przegrywać z utility). Działało: arkusze hosta poza warstwami + globalne reguły elementów z `:where(:not(.pp-root, .pp-root *))` (zero specyficzności). Uwaga na reguły elementów wewnątrz `@media`. | Opisać ten wzorzec w §9.4 jako sposób na globalne reguły hosta.                                                                   |
| S4  | Nazwa `.field` w hoście w innym znaczeniu — styl `.field input` systemu wszedł do pól hosta (5 tras). Rozwiązanie: przemianowanie klasy hosta.                                                                                                                                                       | Bez zmian w systemie; przykład do listy kolizji w §9.4.                                                                           |
| S5  | `.site-nav a` trafia też w `a.btn` i `a.icon-btn` w nawigacji (podkreślenie `border-bottom`, padding).                                                                                                                                                                                               | `.site-nav a:not(.btn):not(.icon-btn)` albo zapis w §6.11, że akcje konta stoją poza `.site-nav`.                                 |
| S6  | `.app-shell`: `aside.app-nav` ma `height: 100vh` i jest lepki — na długich stronach prawa ramka kończy się po wysokości ekranu. Na telefonie siatka z `min-height: 100vh` rozciąga oba wiersze (pusty obszar pod paskiem).                                                                           | `grid-template-rows: auto 1fr` < 900 px; ramka na kolumnie treści (`border-left` + `margin-left: -2px`) albo tło siatki.          |
| S7  | `.badge` ma `text-transform: uppercase` — nie nadaje się do etykiet z zachowaniem wielkości liter (kategoria „Lead”, slogan). Użyte `.chip` i zwykły tekst.                                                                                                                                          | Wariant bez wersalików (`.badge-plain`) albo zapis w §6.2, kiedy `.chip`.                                                         |
| S8  | `.icon-btn` nie ma stanu `aria-pressed` (przełącznik „Zapisz ofertę” w karcie) — użyto `.btn.btn-secondary.btn-compact` z samą ikoną.                                                                                                                                                                | `.icon-btn[aria-pressed="true"]` jak `[aria-expanded]`.                                                                           |
| S9  | Preflight Tailwinda daje `hr { border-top-width: 1px }` (WARN na każdej stronie); `.nav-sep` ma własne 2 px.                                                                                                                                                                                         | W §9.4: `hr` w `base.css`/`.pp-root` z `border-top: var(--frame)` albo pomijanie reguł preflightu w `check_screen`.               |
| S10 | `.drawer .panel-filters h2 { display: none }` ukrywa nagłówek panelu filtrów w szufladzie — przy migracji ukrywa istniejący tekst („Po Twojemu”).                                                                                                                                                    | Zapis w §6.17, że nagłówek jest zastępowany tytułem szuflady.                                                                     |

Uzupełnienie (2026-12-03, po zgłoszeniu z przeglądarki 2000 px): `.section { margin: 40px 0 }` jest w
`components.css` po `.container { margin: 0 auto }`, więc element z obiema klasami (`class="container section"`)
traci środkowanie — przy szerokości większej niż 1216 px treść przykleja się do lewej. Obejście: `section.section >
div.container`. **Propozycja:** `.section { margin-block: 40px; }` (nie nadpisuje marginesów poziomych) albo zapis w §6.11,
że `.section` i `.container` stoją na osobnych elementach.

Uzupełnienie S12 (2026-12-03, przejście eksperymentu E1): w `aside.app-nav` bieżąca pozycja pod kursorem znika —
`.app-nav nav a:hover { background: var(--paper) }` ma wyższą specyficzność niż `.app-nav nav [aria-current="page"]`
(tło `--ink`, tekst `--on-ink`), więc tło i tekst mają ten sam kolor. Obejście w aplikacji:
`.app-nav nav [aria-current="page"]:hover { background: var(--ink); color: var(--on-ink); }`.
**Propozycja:** `.app-nav nav a:not([aria-current="page"]):hover` albo osobna reguła hover dla bieżącej pozycji.

## 3. Kandydaci (§0.5)

| #   | Kandydat                                                                     | Ekran                            | Szkic                                                                                               |
| --- | ---------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------- |
| C1  | Ikona `arrow-left`                                                           | okruszki / powroty               | jak `arrow-right`, lustrzana; dziś zastąpione `.breadcrumbs` bez ikony                              |
| C2  | Przycisk kategorii z dwuliniowym opisem i licznikiem w grupie `aria-pressed` | lista ofert                      | `.tabs` + `b` + `small` + `.count` (odwrócony kolor w stanie wybranym) — zbudowane w stylach ekranu |
| C3  | Nieinteraktywny wskaźnik sortowania listy kart („Najnowsze”)                 | lista ofert                      | odpowiednik `span.sorted` poza tabelą                                                               |
| C4  | Linia nad nagłówkiem (eyebrow)                                               | strona główna, oferta, formularz | 700 13 px `--ink-3`; dziś `.pp-eyebrow` w stylach ekranu                                            |
| C5  | Rozmiar `display` / `h1` jako klasy                                          | wszystkie ekrany                 | `.display` (40/44, 32/36 < 600 px) i `.h1` — dziś powtarzane w stylach ekranu                       |
| C6  | Stopka strony z siatką „marka + nawigacja + prawa”                           | szkielet publiczny               | rozszerzenie `.site-footer`                                                                         |
| C7  | Wiersz pliku z akcjami (bez podglądu)                                        | profil, formularz aplikacji      | lżejszy wariant `.doc-preview` (ikona, nazwa, `.btn-compact`)                                       |

## 4. Co zostało w aplikacji jako propozycje (zmiana działania — nie wdrożone)

`aria-disabled` + powód zamiast `disabled` (edytor oferty), `form[data-validate]` z podsumowaniem błędów, liczby przy
opcjach filtrów (`.opt-n`), skrócone kwoty < 600 px (`.amt-short`), czytelne etykiety chipów filtrów („remote” →
„Zdalnie”).

## 5. Czego nie sprawdzono

- Czytnik ekranu (żaden ekran).
- Powrót fokusu na wyzwalacz listy wyboru po wyborze opcji (Base UI).
- Stany niedostępne z listy tras: zatrzymana oś procesu, CV jako tekst, firma bez ofert, ruch konfetti.
- Tryb ciemny (nie włączany — decyzja §0.6a).
