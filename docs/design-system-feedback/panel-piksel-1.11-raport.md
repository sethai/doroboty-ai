# Panel & Piksel 1.11.0 — raport z próby migracji aplikacji React

> Dla: agenta / zespołu utrzymującego design system Panel & Piksel.
> Źródło: analiza przed migracją aplikacji DoRoboty.ai (gałąź `redesign`, 2026-12-02). Kod aplikacji nie był jeszcze zmieniany.
> Wersja systemu: `VERSION` = 1.11.0, `components.json` 1.11.0, design.md v1.11.
> Raport jest po polsku, bo system i jego dokumentacja są po polsku.

## Kontekst projektu, na którym testowano

| Cecha           | Wartość                                                                                                                                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Stos            | React 19, TypeScript, Vite 7, Tailwind CSS v4 (`@tailwindcss/vite`, konfiguracja w CSS przez `@theme`), shadcn (`shadcn/tailwind.css`), Base UI (`@base-ui/react`) z API `render`, ikony `lucide-react` |
| Routing         | SPA, `HashRouter` (`/#/oferty`, `/#/app/...`), 23 trasy, część za wyborem roli                                                                                                                          |
| Stan            | React + `localStorage`; filtry, sortowanie i paginacja w adresie URL (`useSearchParams`)                                                                                                                |
| Obecny wygląd   | inny design system (prefiks klas `.pp-*` i tokeny `--pp-*`, `--gui-*`), ok. 4 200 linii CSS                                                                                                             |
| Testy           | Vitest + Playwright E2E (selektory m.in. `.pp-job-title`, `.record-stage`, `.process-timeline`)                                                                                                         |
| Wymagania hosta | brak zdalnych zależności w czasie działania, polskie treści, dostępność z klawiatury, 390 px bez przewijania w poziomie                                                                                 |

Ekrany: strona główna (hero + kategorie + lista ofert), lista ofert z wyszukiwarką, filtrami, zakładkami kategorii z licznikami, paginacją i widokiem mapy, szczegóły oferty, profil firmy, strony treściowe, wybór osoby, formularz aplikacji (z kartą „Mój zakres” i potwierdzeniem), panel kandydata (kafelki liczb, profil, zapisane, aplikacje), panel pracodawcy (oferty, edytor oferty, organizacja, kandydaci), kartoteka aplikacji z zakładkami i osią procesu, ustawienia (eksport/import/reset z oknem potwierdzenia), panel prowadzącego z tabelami eksperymentu, ekran awarii.

---

## 1. Błędy w narzędziach skillu (z reprodukcją)

### B1. `render_check.py` wywraca się w audycie kliknięć zamiast zgłosić problem — **wysoki**

**Reprodukcja:** zrzut DOM strony SPA (`chrome --headless=new --dump-dom http://127.0.0.1:3001/#/`, dodany `<base href>`, skrypty wykomentowane) → `python3 scripts/render_check.py home.html`.

**Wynik:** pomiary 1280/390 przechodzą i zrzuty się zapisują, po czym:

```
File "scripts/render_check.py", line 117, in click_audit
    return json.loads(m.group(1)...)
json.decoder.JSONDecodeError: Expecting value: line 1 column 1 (char 0)
```

**Przyczyna:** `re.search(r'RESULT(.*?)END', out)` przeszukuje cały zrzut DOM strony audytu, który zawiera też **źródło własnego skryptu** (`'RESULT' + JSON.stringify(...) + 'END'`). Gdy audyt nie zdąży wpisać wyniku do `<pre id="out">` (limit czasu, wyjątek, brak `<main>`), wyrażenie trafia w tekst skryptu, a `json.loads` dostaje `' + JSON.stringify(...`.

**Propozycja:** szukać wyniku tylko w `<pre id="out">` (np. znacznik bez wystąpienia w kodzie: `'RES' + 'ULT'`), otoczyć `json.loads` obsługą błędu i zgłaszać „audyt kliknięć nie zakończył się — sprawdź ręcznie” z kodem wyjścia ≠ 0. Przy okazji: limit 80 kontrolek × przeładowanie ramki to długi czas; warto wypisać, ile kontrolek pominięto.

### B2. Test fontów w `render_check.py` daje fałszywe „OK” — **wysoki**

**Reprodukcja:** ta sama strona **nie deklaruje** ani nie ładuje Press Start 2P (w zrzucie 0 wystąpień nazwy), a raport mówi:

```
1280px: ... fonty: Archivo OK, Press Start 2P OK
```

**Przyczyna:** `document.fonts.check('10px "Press Start 2P"', 'łż')` zwraca `true`, gdy w `FontFaceSet` **nie ma żadnej** pasującej deklaracji (wg specyfikacji nic nie trzeba ładować, więc przeglądarka użyje fontu zastępczego). Test nie odróżnia „załadowany” od „niezadeklarowany”.

**Propozycja:** sprawdzać `[...document.fonts].some(f => f.family.replace(/"/g,'') === 'Press Start 2P' && f.status === 'loaded')` albo porównać szerokość próbki „Zażółć 0123” z fontem zastępczym (`monospace`). To samo dla Archivo.

### B3. Skrypty kontrolne przyjmują tylko lokalny plik HTML — brak trybu dla aplikacji SPA — **wysoki dla migracji**

`check_screen.py` i `render_check.py` działają na `file://…`. W aplikacji React/Vue/Svelte ekran powstaje w przeglądarce, więc:

- trzeba ręcznie zrzucić DOM każdej trasy (działa, ale to obejście, którego skill nie opisuje);
- **audyt martwych kontrolek nie ma sensu na zrzucie**: bez JavaScriptu każda kontrolka React wygląda na martwą, a z JavaScriptem strona z innego źródła (`http://`) w ramce `file://` jest niedostępna dla skryptu (polityka tego samego źródła).

SKILL.md w kroku 0.5 każe „sprawdzić na zbudowanym HTML (`npm run build` / podgląd)”, ale zbudowana aplikacja SPA to pusty `<div id="root">` + skrypty modułowe, których Chrome nie uruchomi z `file://`.

**Propozycja:** tryb `--url http://127.0.0.1:3001/#/oferty` (lista tras w pliku), oczekiwanie na selektor (`--wait main h1`), audyt kliknięć uruchamiany **w tej samej karcie** (Chrome DevTools Protocol albo `--remote-debugging-port`) zamiast ramki `file://`. Dla `check_screen.py`: opcja analizy wyrenderowanego DOM z adresu oraz opisany w SKILL.md przepis na migrację SPA.

### B4. `check_screen.py` zgłasza szum z wnętrza frameworków — **średni**

Na niezmienionej stronie: **93 ERROR / 139 WARN**. Część dotyczy rzeczy, których autor ekranu nie pisał:

```
WARN  *, ::before, ::after, ::backdrop: --tw-shadow: #0000 — kolor spoza palety SNES/akcentów NES
WARN  *, ::before, ::after, ::backdrop: --tw-ring-shadow: #0000 — …
```

To wewnętrzne zmienne Tailwinda (przezroczyste `#0000`). Przy migracji raport przed/po jest przez to mało czytelny.

**Propozycja:** ignorować własności `--tw-*` i wartości w pełni przezroczyste (`#0000`, `transparent`), dodać `--ignore-selector` / `--ignore-file` oraz tryb porównania z wynikiem bazowym (`--baseline raport.json`), żeby w migracji widać było tylko nowe i naprawione problemy.

---

## 2. Niespójności w dokumentacji skillu

| #   | Gdzie                                            | Problem                                                                                                                                                                                                                   | Propozycja                                                                                                                    |
| --- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| D1  | SKILL.md §3 „stany”                              | Wymienia `.callout-danger` jako stan do użycia, a `components.json` ma go jako `deprecated` od 1.9 (zamiennik `.notice.notice-error`), i `check_screen` ostrzega przed nim                                                | Usunąć z listy, wpisać `.notice-error`                                                                                        |
| D2  | SKILL.md, „Pliki skillu” → `examples/ikony.html` | „Brakującą [ikonę] dorysuj w `scripts/build_icons.py` i uruchom skrypt” — to edycja `assets/` systemu, sprzeczna z „Nie edytuj” i z procesem §0.5 (kandydat → decyzja właściciela)                                        | Zamienić na: „brakującą ikonę zgłoś jako kandydata (§0.5); do czasu decyzji użyj najbliższej istniejącej albo samej etykiety” |
| D3  | design.md (tabela „Start dla agenta”, §0, §12)   | Odwołania do plików, których nie ma w paczce skillu: `screens/landing/index.html`, `docs/kandydaci.html`, `docs/decyzje-v1-1.html`, `tests/visual/` (wzorce dla `visual_regression.py`)                                   | Dołączyć albo oznaczyć jako „tylko w repozytorium systemu”                                                                    |
| D4  | SKILL.md krok 0.2                                | „przenieś tokeny do `theme.extend`” — to Tailwind v3. W v4 (CSS-first) motyw ustawia się w CSS przez `@theme` / `@theme inline`, bez `tailwind.config.js`                                                                 | Opisać oba warianty, dodać gotowy plik mapowania dla v4 (patrz I1)                                                            |
| D5  | SKILL.md krok 0.2                                | „skopiuj `assets/` → np. `public/panel-piksel/`” — w projektach z bundlerem (Vite, Next, webpack) pliki z `public/` nie przechodzą przez bundler (brak hashy, kolejność względem CSS aplikacji zależy od `<link>` w HTML) | Dla bundlerów: kopiować do `src/…` i importować w pliku wejściowym; `public/` tylko dla czystego HTML                         |
| D6  | design.md §3.1, `starter.html`                   | Fonty wyłącznie z Google Fonts (patrz I5); brak wzmianki o hostowaniu lokalnym                                                                                                                                            | Dodać sekcję „fonty lokalnie”                                                                                                 |

---

## 3. Problemy integracji z frameworkiem (architektura systemu)

### I1. Tokeny bez prefiksu kolidują z Tailwind v4 i shadcn — **wysoki**

Wspólne nazwy znalezione w hoście: `--border`, `--font-sans`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`, `--chart-1`. W Tailwind v4 `--font-sans` i `--shadow-*` to klucze motywu (z nich powstają `font-sans`, `shadow-sm`), a shadcn definiuje `--border` i `--chart-1…5` jako kolory. Po dołączeniu `tokens.css`:

- `--border` systemu to skrót **całej ramki** (`2px solid …`), a shadcn/Tailwind traktuje `--border` jako **kolor** (`border-border`, `--color-border: var(--border)`), więc klasy hosta dostają nieprawidłową wartość;
- `shadow-sm` z Tailwinda zmienia znaczenie zależnie od kolejności arkuszy.

**Propozycja:** (a) wersja tokenów z prefiksem (`--pp-ink`, `--pp-shadow-sm`; uwaga: `--pp-` bywa już zajęty, rozważyć `--ppx-` albo konfigurowalny prefiks w `sync_system.py`) albo (b) oficjalny plik `tokens.tailwind-v4.css` z blokiem `@theme inline`, który mapuje tokeny na przestrzeń nazw Tailwinda (`--color-ink`, `--shadow-pp-sm`, `--font-pixel`) bez nadpisywania `--border`/`--chart-*`. Do tego tabela kolizji w design.md §9.

### I2. Brak `@layer` — style systemu wygrywają z klasami narzędziowymi — **wysoki**

`components.css` nie używa warstw kaskady (0 wystąpień `@layer`). Tailwind v4 umieszcza klasy narzędziowe w `@layer utilities`, a CSS spoza warstw **zawsze** wygrywa z warstwami, niezależnie od specyficzności. Skutek: `class="panel mt-6"` nie zmieni marginesu, jeśli `.panel` ustawia `margin`. Autor ekranu nie widzi przyczyny.

**Propozycja:** owinąć `components.css` w `@layer panel-piksel` (albo udokumentować `@import "…/components.css" layer(components);`) i opisać kolejność `@layer theme, base, panel-piksel, components, utilities;`.

### I3. Globalne selektory elementów — **średni**

`components.css` styluje gołe elementy: `body` (tło, kolor, font 16/24), `fieldset`, `legend`. W hoście z własnym resetem (Tailwind preflight, shadcn) zmienia to wygląd wszystkich formularzy, także tych spoza migrowanego zakresu.

**Propozycja:** przenieść je do opcjonalnego `base.css` albo ograniczyć do `.pp-root` / `[data-pp]`, żeby dało się migrować stopniowo (strona po stronie, a SKILL.md tego wymaga).

### I4. Skrypty zachowań zmieniają DOM, którym zarządza framework — **wysoki**

- `list-controls.js` zmienia kolejność elementów listy, ukrywa karty i dopisuje przyciski-chipy; React/Vue przy następnym renderze nadpisze te zmiany albo zgłosi niezgodność drzewa.
- `ui-controls.js` przenosi formularz do szuflady (`data-drawer-source`), ustawia `aria-checked`/`aria-expanded` i wartości pól, poza stanem komponentu.
- `initAll(root)` istnieje (`window.ppListControls`, `ppUi`, `ppTableSort`, `ppCharts`) i jest idempotentne (`__ppList`), ale nie jest opisane w dokumentacji, nie ma funkcji sprzątającej (`destroy`) i nie ma informacji, który skrypt jest bezpieczny w SPA.

**Propozycja:** rozdział „System w frameworku”: (1) dla każdego interaktywnego komponentu **kontrakt stanu** (jakie atrybuty ARIA/`data-*` i klasy oznaczają który stan), żeby framework mógł sam realizować zachowanie; (2) lista skryptów bezpiecznych do użycia w SPA (np. `ppToast`, `charts.js`) i niebezpiecznych (`list-controls.js` na listach renderowanych przez framework); (3) API `destroy(root)`.

### I5. Fonty tylko z Google Fonts — **średni**

`starter.html` i design.md §3.1 ładują Archivo i Press Start 2P z `fonts.googleapis.com`. Paczka nie zawiera plików fontów ani `@font-face`. Problemy:

- aplikacje offline / z CSP `font-src 'self'` / bez zdalnych zależności nie mogą użyć instrukcji wprost;
- RODO: ładowanie Google Fonts z serwerów Google przekazuje adres IP użytkownika (znane orzeczenia w UE);
- `render_check.py` przez B2 nie wykryje braku fontu.

**Propozycja:** dołączyć `fonts/` (woff2, podzbiór `latin` + `latin-ext`, licencje OFL) i `fonts.css` z `@font-face`, albo opisać pakiety npm `@fontsource/archivo` i `@fontsource/press-start-2p`.

### I6. Style nakładek przypięte do natywnego `<dialog>` i natywnego `<select>` — **średni**

- `dialog.modal`, `dialog.drawer`, `::backdrop` działają tylko na elemencie `<dialog>`. Biblioteki „headless” (Base UI, Radix, Headless UI, React Aria) renderują `div[role=dialog]` i osobny element tła, więc `.modal` w nich nie działa.
- `.select` styluje tylko natywny `<select>` (`.field .select select`). Rozwijana lista z biblioteki (popup + `role=listbox` + opcje z `data-highlighted`/`data-selected`) nie ma stylów: brak `.listbox`, `.option`, stanu podświetlenia i wybrania.
- Stany komponentów są zapisane przez `aria-*` (`aria-selected`, `aria-current`, `aria-pressed`), a biblioteki często dają `data-selected`, `data-open`, `data-disabled`, `data-checked`.

**Propozycja:** selektory `.modal` / `.modal-backdrop` niezależne od elementu (zachować `dialog.modal` jako przypadek szczególny), komponent listy wyboru niestandardowej, tabela odpowiedników stanów: `aria-selected` ↔ `[data-selected]`, `[open]` ↔ `[data-open]`, `:disabled` ↔ `[data-disabled]`.

### I7. Ogólne nazwy klas bez przestrzeni nazw — **niski**

`.card`, `.panel`, `.list`, `.field`, `.tabs`, `.table`, `.select`, `.menu`, `.empty`, `.section`, `.container` łatwo kolidują z kodem hosta. W tym projekcie już teraz `.field` jest użyte w hoście z innym znaczeniem (edytor karty „Mój zakres”), a `.sr-only` ma dwie definicje (Tailwind i system). Przy migracji stopniowej dwa znaczenia tej samej klasy działają jednocześnie.

**Propozycja:** opcjonalny prefiks klas generowany przez `sync_system.py` (np. `--prefix pp-`), albo przynajmniej lista „klas, które warto sprawdzić pod kątem kolizji” w kroku 0.1 migracji.

### I8. Ryzyko dla pomiarów przy zmianie wyglądu — **informacyjnie**

Host prowadzi eksperyment (pomiar „wyświetlenia ≥ 1 s” elementu przez `IntersectionObserver`) i analitykę odsłon. Zmiana układu (wysokości paneli, kolejność) zmienia te pomiary. SKILL.md w migracji pilnuje treści, linków i pól formularzy, ale nie wspomina o analityce ani o eksperymentach.

**Propozycja:** w kroku 0.4 dopisać: „zachowaj atrybuty i elementy używane przez analitykę/eksperymenty; jeśli trwa test A/B, uzgodnij termin migracji z właścicielem eksperymentu”.

---

## 4. Brakujące komponenty (kandydaci wg §0.5)

Każdy był potrzebny na realnym ekranie. Szkic = złożenie z prymitywów systemu, które zastosuję w hoście do czasu decyzji.

| #   | Kandydat                                                                             | Ekran                                                                                 | Dlaczego istniejące klocki nie wystarczą                                                                                                                   | Szkic propozycji                                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| K1  | **Szkielet aplikacji z boczną nawigacją** (sidebar + górny pasek + nagłówek mobilny) | panel kandydata i pracodawcy                                                          | `.site-header` + `.site-nav` to nawigacja pozioma serwisu; brak pionowej nawigacji panelu z awatarem osoby i aktywną pozycją                               | `aside.app-nav` z ramką 2 px, `nav` z linkami `aria-current="page"` (tło `--ink`, tekst `--on-ink` jak `.tabs`), `.avatar` + nazwa; < 900 px zwijany jak `.site-nav[data-collapsible]` |
| K2  | **Oś procesu (tylko do odczytu)**                                                    | kartoteka aplikacji                                                                   | `.steps-progress` to postęp kreatora (`aria-current="step"`), bez dat, opisów i stanów „zakończony/odrzucony”                                              | `ol.timeline > li` z kwadratem 12 px (pełny = zakończony, obrys = przyszły, `--status-error` + ikona = przerwany), data w `--font-pixel`, opis Archivo                                 |
| K3  | **Przycisk niszczący**                                                               | ustawienia (reset danych), wycofanie aplikacji, potwierdzenie w oknie                 | Jest `.btn-primary` (`--action`) i `.btn-secondary`; `--danger` ma tylko pole z błędem i `.notice-error`                                                   | `.btn-danger`: tło `--danger`, tekst `--on-ink`, te same wymiary i fokus co `.btn`; zasada: tylko w oknie potwierdzenia albo jako druga akcja                                          |
| K4  | **Usuwalny chip aktywnego filtra**                                                   | lista ofert                                                                           | `list-controls.js` tworzy `button.chip` z tekstem `„etykieta ×”`: brak stylu stanu hover/focus dla chipa-przycisku, a znak „×” czytnik odczyta jako „razy” | `.chip-remove` (button): `.chip` + `.icon.i-close` z `aria-hidden`, `aria-label="Usuń filtr: …"`, fokus jak `.btn`; przycisk „Wyczyść” jako link tekstowy                              |
| K5  | **Przełącznik widoku (segmentowy, linki)**                                           | lista ofert: Lista / Mapa                                                             | `.tabs` z `role=tab` przełącza panele, a `role=group` + `aria-pressed` sortuje; widok jest tu zmianą adresu (`aria-current="page"`)                        | Dopuścić `.tabs` jako `nav` z linkami `aria-current="page"` (styl już istnieje w CSS) i opisać ten wariant w §6.11                                                                     |
| K6  | **Spis sekcji strony (kotwice)**                                                     | szczegóły oferty                                                                      | Brak nawigacji wewnątrz strony                                                                                                                             | `nav.toc` z linkami `#sekcja`, aktywna pozycja `aria-current="true"`, na mobile przewijana w poziomie jak `.tabs`                                                                      |
| K7  | **Karta wyboru (radio-karta)**                                                       | wybór osoby (5 person)                                                                | `.card` nie ma stanu „wybrana”, `.radio` to małe pole                                                                                                      | `label.choice-card` z ukrytym `input[type=radio]`, wybrana = cień `--shadow-md` + ramka `--action`, fokus pierścieniem                                                                 |
| K8  | **Znacznik statusu**                                                                 | etap aplikacji (np. „Zaproszenie”, „Odrzucona”), status oferty (Opublikowana / Szkic) | Są tokeny `--status-*` (§2.7), ale nie ma komponentu: `.badge` ma tylko `.badge-new` i `.badge-seg`                                                        | `.badge.badge-status[data-status=info                                                                                                                                                  | success | warning | error]`z obowiązkową ikoną`.icon` i tekstem (zasada 8: kolor nie jest jedynym nośnikiem) |
| K9  | **Lista opisów z pustą wartością**                                                   | karta „Mój zakres”, dane firmy                                                        | `.facts` to siatka kafelków; brak wzorca `dl` w panelu i stylu dla wartości „nie podano”                                                                   | `dl.desc` (dt Archivo 800 14 px, dd 16 px); `dd[data-empty]` w `--ink-3` i kursywie                                                                                                    |
| K10 | **Wskaźnik dopasowania (wynik liczbowy)**                                            | lista i kartoteka aplikacji („Match Score”)                                           | `.stat` jest kafelkiem pulpitu, `.count` licznikiem; brak małego wskaźnika „liczba + etykieta” w wierszu                                                   | `.score`: liczba `--font-pixel` 14 px w ramce 2 px + etykieta Archivo 12 px; bez kolorów NES                                                                                           |
| K11 | **Podgląd dokumentu / załącznika**                                                   | aplikacja (CV)                                                                        | `.upload` + `.file-list` obsługują wysyłanie, nie podgląd treści                                                                                           | `.doc-preview`: ramka 2 px, tło `--surface`, przewijanie w ramce, nagłówek z nazwą pliku i `.icon.i-download`                                                                          |
| K12 | **Mapa z pinezkami**                                                                 | lista ofert, widok „Mapa”                                                             | brak                                                                                                                                                       | `.map-pin` jako `.icon-btn` z liczbą w `--font-pixel`, wybrany = tło `--ink`; legenda w `.panel`. Do decyzji: czy mapa w ogóle pasuje do systemu                                       |
| K13 | **Link „przejdź do treści”**                                                         | każda strona                                                                          | Podstawowy wzorzec dostępności, nieopisany w §8                                                                                                            | `.skip-link`: ukryty do fokusu, potem `.btn-secondary` w lewym górnym rogu, `z-index: var(--z-tooltip)`                                                                                |
| K14 | **Ekran awarii aplikacji**                                                           | ostatnia linia obrony (błąd renderowania)                                             | `.load-error` dotyczy fragmentu; brak wzorca strony błędu z akcjami „Odśwież / Wróć / Pobierz kopię”                                                       | Przepis w `screen-recipes.md` §9 (obok 404) z `.empty` + `.notice-error`                                                                                                               |
| K15 | **Informacja zwrotna po sukcesie (świętowanie)**                                     | wysłanie aplikacji (animacja konfetti)                                                | Brak zasad: czy to „głośny element”, jak z `prefers-reduced-motion`                                                                                        | Decyzja w §1/§4.5: dozwolona krótka animacja pikselowa (`--ease-steps`), wyłączona przy `prefers-reduced-motion`, liczy się jako głośny element ekranu                                 |

### Brakujące ikony (`icons.css` 1.11: 39 ikon `.i-*`)

Potrzebne w tej aplikacji i niedostępne: **bookmark** (zapisz ofertę; `heart` ma inne znaczenie), **briefcase** (oferty pracodawcy), **users** (kandydaci), **building** (organizacja), **settings** (ustawienia), **dashboard** (przegląd), **logout** / zmień osobę, **file** (aplikacje / dokument), **monitor** (praca zdalna), **arrow-right** (CTA „Zobacz oferty →”; `chevron-right` to nawigacja, nie akcja), **refresh** (ponów / odśwież), **map** (widok mapy), **bot** (znak marki — opcjonalnie).

---

## 5. Pytania do decyzji właściciela systemu

1. **Ilustracje nie-pikselowe.** Host ma ilustrację ludzi w innej stylistyce (kreska, płaskie kolory). Czy wolno ją zachować w ramce `.panel` jako „głośny element”, czy system wymaga ilustracji pikselowych / `.sprite`?
2. **Dwa kandydaci na głośny element na jednej stronie** (lista ofert: ilustracja hero i `.search-main`). Czy `.search-main` bez kolorowego cienia przestaje się liczyć jako głośny element? Zasada 4 wymienia oba warianty, ale nie rozstrzyga takiego połączenia.
3. **Lista wyników z filtrami w adresie URL** (sortowanie, filtry i strony jako parametry zapytania, przeładowanie przez router). Przepis §3 zakłada `list-controls.js`, czyli filtrowanie po stronie DOM. Czy dopuszczalny jest wariant „ten sam wygląd i atrybuty ARIA, zachowanie po stronie aplikacji”? Jeśli tak, opisać to jako oficjalny tryb.
4. **Kolejność kroku 0 a status komponentów.** Wiele komponentów potrzebnych w migracji ma status `preview` (`notice`, `overlays`, `form-controls`, `icons`, `mobile-nav`). Czy wolno ich używać w produkcie, czy migracja powinna czekać na `stable`?
5. **Tryb ciemny.** Host nie ma trybu ciemnego. Czy migracja powinna od razu ustawić `data-theme="auto"`, skoro tryb ciemny ma status `preview` i jest w „Otwartych decyzjach” (§11)?

---

## 6. Co zostało faktycznie sprawdzone

- Przeczytane: `SKILL.md`, `references/design-system.md` (§0, §0.5, §3.1, §9, §11, §12), `references/screen-recipes.md` §1, `assets/components.json`, nagłówki i funkcje inicjalizacji `ui-controls.js`, `list-controls.js`, `table-sort.js`, `charts.js`, selektory w `components.css` i `tokens.css`, lista plików `assets/icons/`.
- Uruchomione na zrzucie DOM strony głównej aplikacji (przed migracją): `check_screen.py` (93 ERROR / 139 WARN, głównie zaokrąglenia, ramki 1 px i fonty obecnego motywu, czyli zgodnie z oczekiwaniem) oraz `render_check.py` (1280 i 390 px bez przewijania w poziomie, zrzuty poprawne; test fontów = fałszywe OK, B2; audyt kliknięć = wyjątek, B1).
- **Niesprawdzone:** zachowanie `ui-controls.js` / `list-controls.js` uruchomionych wewnątrz Reacta (wniosek I4 wynika z lektury kodu, nie z próby), tryb ciemny, czytnik ekranu, `visual_regression.py` (brak wzorców w paczce, D3).
