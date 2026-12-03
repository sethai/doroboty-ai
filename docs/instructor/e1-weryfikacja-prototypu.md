# DoRoboty.ai — instrukcja dla osób prowadzących zaliczenie

Instrukcja pokazuje, jak uruchomić prototyp, przeprowadzić eksperyment E1 i sprawdzić, czy prototyp realizuje wyniki supersprintu: problem O1, pomysł I1 (karta „Mój zakres”) i brief deweloperski eksperymentu E1.

> **Materiał prowadzącego.** Plik leży w `docs/instructor/` i nie trafia do paczki uczestnika (`npm run package:participant` kopiuje tylko listę plików z `scripts/package-participant.mjs`). Nie udostępniaj go uczestnikom razem z historią repozytorium.

Stan opisany w tym dokumencie: gałąź `main` od commita `8e4a337` (2 grudnia 2026). Po zmianie wyglądu na design system Panel & Piksel (gałąź `redesign`, 3 grudnia 2026) kroki 1–6 z sekcji 4 i checklistę z sekcji 5 przeprowadzono ponownie w zbudowanej wersji: nazwy przycisków, komunikaty, raport i zdarzenia są bez zmian. Zmienił się tylko wygląd. Jeśli prototyp się zmieni, sprawdź nazwy przycisków na ekranie.

## Spis treści

1. [Co wyszło z supersprintu](#1-co-wyszło-z-supersprintu)
2. [Jak działa prototyp](#2-jak-działa-prototyp)
3. [Uruchomienie](#3-uruchomienie)
4. [Przeprowadzenie eksperymentu E1 krok po kroku](#4-przeprowadzenie-eksperymentu-e1-krok-po-kroku)
5. [Checklista zaliczenia](#5-checklista-zaliczenia)
6. [Raport i zdarzenia — jak czytać wyniki](#6-raport-i-zdarzenia--jak-czytać-wyniki)
7. [Sprawdzenie automatyczne](#7-sprawdzenie-automatyczne)
8. [Ograniczenia i znane różnice](#8-ograniczenia-i-znane-różnice)
9. [Sprzątanie po zaliczeniu](#9-sprzątanie-po-zaliczeniu)

---

## 1. Co wyszło z supersprintu

| Element             | Treść                                                                                                                                                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Problem O1**      | Z samego zgłoszenia rekruter nie wie, co kandydat zrobił **osobiście**. Zwykle wychodzi to dopiero na rozmowie.                                                                                                                                                                                             |
| **Pomysł I1**       | Karta „Mój zakres”: kandydat opisuje jeden projekt w czterech krótkich polach. Karta trafia do pracodawcy **bez zmian** i jest widoczna na górze zgłoszenia.                                                                                                                                                |
| **Eksperyment E1**  | Czy pokazanie karty pracodawcy zmienia to, kogo zaprasza na rozmowę i z kim kontynuuje po pierwszej rozmowie? Jednostka eksperymentu: **oferta**. Każda nowa oferta dostaje losowo wariant `control` (pracodawca nie widzi karty) albo `scope_card` (widzi kartę). Kandydat zawsze widzi ten sam formularz. |
| **Główna miara**    | „% kontynuujemy” — odsetek pierwszych rozmów zakończonych decyzją „Kolejny etap”, osobno dla każdej oferty i wariantu.                                                                                                                                                                                      |
| **Wymagania Z1–Z7** | Z1 flaga i przydział wariantu, Z2 widoki pracodawcy zależne od wariantu, Z3 karta opcjonalna („Pomiń kartę”), Z4 brak asystenta pisania, Z5 podsumowanie dla pracodawcy nie pochodzi z karty, Z6 zdarzenia, Z7 raport na ofertę. Szczegóły i sposób sprawdzenia: [sekcja 5](#5-checklista-zaliczenia).      |

Cztery pola karty:

| Pole                              | Co wpisuje kandydat                                        |
| --------------------------------- | ---------------------------------------------------------- |
| Projekt i kontekst                | Czego dotyczył projekt, dla kogo i w jakim zespole.        |
| Mój własny wkład                  | Co zrobił(a) samodzielnie: decyzje, analizy, kod, rozmowy. |
| Wkład innych osób                 | Co robili inni i czego kandydat nie robił sam.             |
| Rezultat i czego nie mogę pokazać | Wynik oraz materiały, których nie może udostępnić.         |

Wszystkie pola są opcjonalne. Puste pole pracodawca widzi jako „brak informacji w zgłoszeniu” (pole nigdy nie znika).

Decyzje podjęte przy wdrożeniu (11 listopada 2026):

- Brak asystenta pisania. Tekst karty trafia do pracodawcy dokładnie tak, jak go wpisano.
- Jedna karta w profilu kandydata. Formularz aplikacji wypełnia się nią automatycznie, można ją zmienić dla konkretnej aplikacji i zapisać z powrotem w profilu.
- Decyzje rekrutera korzystają z istniejących etapów, bez nowych: „W przeglądzie” = wstrzymanie, „Zaproszenie na rozmowę” = zaproszenie, „Proces zakończony” przed zaproszeniem = odrzucenie. Po „Pierwsza rozmowa odbyta”: „Kolejny etap” = kontynuujemy, „Proces zakończony” = odrzucenie.
- Lista kandydatów pracodawcy jest wspólna dla całej firmy.
- Oferty opublikowane przed włączeniem eksperymentu mają wariant „brak” i są okresem bazowym. Historyczny plik `case/baseline.csv` jest osobnym materiałem.
- Eksperyment włącza i wyłącza persona „Prowadzący” na stronie „Materiały case study”.

Pełny zapis: [docs/tasks/scope-card.md](../tasks/scope-card.md) i [docs/tasks/e1-scope-card-experiment.md](../tasks/e1-scope-card-experiment.md).

---

## 2. Jak działa prototyp

**Czym jest.** Statyczna aplikacja w przeglądarce (React, Vite) z ofertami pracy, aplikacjami kandydatów i procesem rekrutacji. Nie ma serwera, kont ani bazy danych. To prototyp dydaktyczny, oddzielony od publicznego portalu DoRoboty.ai.

**Persony zamiast kont.** Na stronie „Zmień osobę” (`#/auth/sign-in`) wybierasz jedną z przygotowanych osób. Wybór roli to symulacja, a nie zabezpieczenie: każda osoba z dostępem do przeglądarki widzi wszystkie dane.

| Persona             | Rola                   | Co ma na start                                                                          |
| ------------------- | ---------------------- | --------------------------------------------------------------------------------------- |
| Anna Kowalska       | kandydatka             | Pusta karta „Mój zakres”, brak aplikacji.                                               |
| Marek Nowak         | kandydat               | Wypełniona karta w profilu, przykładowa aplikacja na „AI Product Manager” (BrightLabs). |
| Karolina Wiśniewska | pracodawca, BrightLabs | Oferty „AI Product Manager” i „AI Operations Specialist”.                               |
| Tomasz Zieliński    | pracodawca, Northstar  | Oferty Northstar Health.                                                                |
| Prowadzący          | prowadzący             | Strona „Materiały case study”: dane bazowe i panel eksperymentu E1.                     |

**Dane.** Cały scenariusz (oferty, profile, aplikacje, etapy) jest zapisany w `localStorage` tej przeglądarki pod kluczem `doroboty.prototype.v1`. Zdarzenia E1 są w osobnym kluczu `doroboty.prototype.e1-events.v1` (maks. 5000, najstarsze są usuwane).

Konsekwencje:

- Zmiany przetrwają przeładowanie strony, ale **każda przeglądarka, profil i adres mają osobny scenariusz**. Link do prototypu udostępnia interfejs, a nie dane.
- Wszystkie persony w jednej przeglądarce dzielą ten sam scenariusz. Dzięki temu jedna osoba może przejść całą ścieżkę kandydat → pracodawca → prowadzący.
- Scenariusz przenosi się plikiem JSON: Ustawienia → „Eksportuj dane” / „Importuj dane”. Zdarzenia E1 nie są częścią tego pliku. Pobiera się je osobno na stronie prowadzącego.
- „Resetuj scenariusz” w Ustawieniach przywraca dane startowe i czyści dziennik zdarzeń E1.

**Co jest symulacją.**

- Match Score i podsumowanie kandydata to stałe wartości persony, a nie ocena. Podsumowanie nigdy nie korzysta z karty (`summarySource: scenario_fixture`).
- „Przygotuj opis z AI” w formularzu oferty tylko składa gotową propozycję z briefu. Nie ma modelu językowego.
- Eksperyment E1 działa wyłącznie w przeglądarce, na fikcyjnych personach. Pokazuje przydział, ekspozycję, zdarzenia i raport, ale **nie mierzy prawdziwych decyzji rekruterów**.

**Analityka PostHog (opcjonalna, osobna od E1).** Wersja na Netlify wysyła anonimowe zdarzenia produktowe i nagrania sesji (z maskowaniem tekstu) do PostHog przez `/ingest` na tym samym adresie. Lokalnie PostHog działa tylko, gdy w `.env.development.local` są ustawione oba klucze. Raport E1 nie korzysta z PostHog. Jego źródłem jest wyłącznie lokalny dziennik zdarzeń.

**Najważniejsze adresy** (prefiks `#/` po adresie aplikacji):

| Adres                  | Kto        | Co tam jest                                                     |
| ---------------------- | ---------- | --------------------------------------------------------------- |
| `#/auth/sign-in`       | wszyscy    | Wybór persony („Wejdź jako …”).                                 |
| `#/app/case`           | Prowadzący | Panel eksperymentu E1, przydział wariantów, raport, pobieranie. |
| `#/app/oferty/nowa`    | pracodawca | Formularz nowej oferty.                                         |
| `#/app/profil`         | kandydat   | Profil i formularz „Mój zakres”.                                |
| `#/aplikuj/<oferta>`   | kandydat   | Formularz aplikacji z sekcją „Mój zakres”.                      |
| `#/app/kandydaci`      | pracodawca | Lista kandydatów firmy.                                         |
| `#/app/kandydaci/<id>` | pracodawca | Zgłoszenie: karta, Odpowiedź/CV, zmiana etapu, historia.        |
| `#/app/settings`       | wszyscy    | Eksport, import i reset scenariusza.                            |

---

## 3. Uruchomienie

### Wariant A: opublikowana wersja (najprościej)

Otwórz https://doroboty-ai-4axq.netlify.app w przeglądarce. Najlepiej w **oknie prywatnym**, żeby zacząć od danych startowych i nie mieszać ich z wcześniejszymi testami.

Pamiętaj, że ta wersja wysyła anonimową analitykę do PostHog (patrz [sekcja 2](#2-jak-działa-prototyp)). Nie wpisuj prawdziwych danych osobowych.

### Wariant B: lokalnie z kodu (żeby sprawdzić też testy)

Wymagania: Node.js 24 i npm. Inna wersja Node nie przejdzie kontroli design systemu w `./scripts/verify`.

```bash
node -v
```

```bash
npm ci
```

```bash
npm run dev
```

Otwórz http://127.0.0.1:3001.

- Bez pliku `.env.development.local` aplikacja nie wysyła żadnych zapytań poza swój adres.
- Jeśli plik istnieje (z kluczami PostHog), wersja deweloperska wysyła analitykę. Żeby tego uniknąć, zbuduj i uruchom wersję produkcyjną, która tego pliku nie czyta:

```bash
npm run build && npm run preview
```

### Przed rozpoczęciem

1. Wejdź na `#/app/settings` i kliknij „Resetuj scenariusz”, potem potwierdź „Resetuj”. Masz teraz dane startowe i pusty dziennik zdarzeń.
2. Używaj **jednej karty przeglądarki**. Prototyp nie synchronizuje zmian między kartami.

---

## 4. Przeprowadzenie eksperymentu E1 krok po kroku

Całość zajmuje około 15–20 minut. Wszystko dzieje się w jednej przeglądarce. Personę zmieniasz linkiem „Zmień osobę” w menu albo przez `#/auth/sign-in`.

### Krok 1. Prowadzący włącza eksperyment

1. „Zmień osobę” → **„Wejdź jako Prowadzący”**. Otworzy się strona „Materiały case study”.
2. W sekcji „Eksperyment E1: karta „Mój zakres”” zaznacz pole **„Eksperyment włączony: …”**.
3. Sprawdź komunikat pod polem: **„Stan: włączony. Zapisane zdarzenia: 0.”**
4. W tabeli „Oferty i przydział wariantu” wszystkie istniejące oferty mają wariant **„brak (poza eksperymentem)”**. To okres bazowy. Włączenie flagi nie zmienia ofert już opublikowanych.

### Krok 2. Pracodawca publikuje oferty, aż pojawią się oba warianty

1. „Zmień osobę” → **„Wejdź jako Karolina Wiśniewska”** (BrightLabs). Otworzy się „Moje oferty”.
2. Kliknij **„Dodaj ofertę”**.
3. Wpisz „Nazwa stanowiska” i „Brief — kogo szukasz i do jakiego zadania?”.
4. Kliknij **„Przygotuj opis z AI”**, a potem **„Użyj propozycji”**. Wypełni to „Krótkie podsumowanie” i „Opis oferty”.
5. Zaznacz **„Zatwierdzam treść oferty do publikacji.”**. Zrób to **po** „Użyj propozycji”, bo wstawienie propozycji odznacza zatwierdzenie.
6. Kliknij **„Opublikuj ofertę”**. Wrócisz do „Moje oferty”.
7. Powtórz dla drugiej oferty.
8. Sprawdź warianty: jako Prowadzący na `#/app/case`, w tabeli „Oferty i przydział wariantu”. Nowe oferty mają wariant **„control (bez karty)”** albo **„scope_card (z kartą)”** i datę w kolumnie „Przydzielono”.

Wariant wynika z identyfikatora oferty (losowo 50/50). **Dwie oferty nie gwarantują obu wariantów.** Publikuj kolejne, aż będziesz mieć co najmniej jedną ofertę `control` i jedną `scope_card`. W przejściu kontrolnym 2 grudnia pierwsza oferta dostała `scope_card`, druga `control`.

Zapisz sobie nazwy ofert i ich warianty. Będą potrzebne w kolejnych krokach.

### Krok 3. Kandydaci aplikują

Przejdź co najmniej te ścieżki (każda daje inne zdarzenia i wiersze raportu):

| Ścieżka | Persona | Oferta       | Co zrobić w sekcji „Mój zakres”                                        |
| ------- | ------- | ------------ | ---------------------------------------------------------------------- |
| A       | Anna    | `scope_card` | Wpisz „Mój własny wkład” i „Wkład innych osób”, zostaw resztę pustą.   |
| B       | Anna    | `control`    | Wypełnij kartę tak samo (formularz musi wyglądać identycznie jak w A). |
| C       | Marek   | `scope_card` | Karta wypełnia się z profilu. Kliknij **„Pomiń kartę”**.               |

Jak wysłać aplikację:

1. „Zmień osobę” → **„Wejdź jako Anna Kowalska”** (albo Marek Nowak).
2. Otwórz ofertę: „Wszystkie oferty” → nazwa oferty → **„Aplikuj”**.
3. W sekcji „Mój zakres” wypełnij pola albo kliknij „Pomiń kartę”. Pojawi się komunikat „Pominięto kartę.” i przycisk „Wypełnij kartę”, który przywraca sekcję.
4. Wpisz odpowiedź w „Dlaczego pasujesz do tej roli?” (minimum 20 znaków).
5. Zaznacz **„Zatwierdzam treść aplikacji i przesłanie profilu oraz przykładowego CV pracodawcy.”**
6. Kliknij **„Wyślij aplikację”**. Pojawi się „Aplikacja została wysłana.”

Dodatkowo, dla sprawdzenia ponownego użycia karty z profilu:

1. Jako Anna wejdź na `#/app/profil`, w formularzu „Mój zakres” wpisz „Mój własny wkład” i kliknij **„Zapisz kartę”**.
2. Komunikat: „Karta „Mój zakres” została zapisana w profilu.”
3. Otwórz formularz aplikacji na inną ofertę. Pole „Mój własny wkład” jest już wypełnione tym tekstem.

Na co patrzeć:

- Formularz kandydata w ofercie `control` i `scope_card` **wygląda tak samo**, łącznie z tekstem „Pracodawca zobaczy tę kartę na górze zgłoszenia…”.
- Wszystkie pola karty mają dopisek „(opcjonalnie)”. Można wysłać aplikację bez karty.
- Nie ma przycisku ani podpowiedzi, które przepisują tekst karty.

### Krok 4. Pracodawca przegląda kandydatów i podejmuje decyzje

1. „Zmień osobę” → **„Wejdź jako Karolina Wiśniewska”** → **„Kandydaci”**.
2. Na liście sprawdź:
   - przy aplikacji na ofertę **`scope_card`** są dwie linie: „Mój własny wkład: …” i „Wkład innych osób: …” (do ok. 140 znaków), albo „brak informacji w zgłoszeniu”, jeśli kandydat pominął kartę;
   - przy aplikacji na ofertę **`control`** i na oferty bazowe tych linii **nie ma**, nawet jeśli kandydat wypełnił kartę.
3. Kliknij imię kandydata, żeby otworzyć zgłoszenie.
   - **`scope_card`**: na samej górze arkusza „Materiały kandydata” jest sekcja „Mój zakres” z czterema polami, **przed** zakładkami „Odpowiedź” i „CV”. Puste pola: „brak informacji w zgłoszeniu”. Tekst jest identyczny z wpisanym przez kandydata.
   - **`control`**: arkusz zaczyna się od zakładek „Odpowiedź” / „CV”. Karty nie ma.
   - Match Score i „Podsumowanie” są w obu wariantach takie same i nie zawierają treści karty.
4. W zgłoszeniu kliknij zakładkę **„CV”**, a potem zmieniaj etap przyciskami pod notatką, po kolei:
   **„W przeglądzie”** → **„Zaproszenie na rozmowę”** → **„Pierwsza rozmowa odbyta”** → **„Kolejny etap”** (albo „Proces zakończony”).
   Etap jest widoczny w nagłówku, a każda zmiana trafia do „Historii procesu”.
5. Dla porównania przeprowadź podobną ścieżkę dla aplikacji na ofertę `control`. Dla co najmniej jednego zgłoszenia wybierz po rozmowie „Proces zakończony”, żeby raport miał obie decyzje.

### Krok 5. Prowadzący czyta raport i pobiera dane

1. „Zmień osobę” → **„Wejdź jako Prowadzący”**.
2. Komunikat statusu pokazuje liczbę zapisanych zdarzeń (po krokach 3–4 jest ich kilkanaście).
3. Tabela **„Raport na ofertę”**: jeden wiersz na ofertę, z kolumnami opisanymi w [sekcji 6](#6-raport-i-zdarzenia--jak-czytać-wyniki). Sprawdź, czy liczby zgadzają się z krokami 3–4.
4. Kliknij **„Pobierz raport (CSV)”** (plik `e1-raport-ofert.csv`) i **„Pobierz zdarzenia (JSON)”** (plik `e1-zdarzenia.json`).

Przykład z przejścia kontrolnego (jedna aplikacja z kartą na ofertę `scope_card`, zaproszenie i „Kolejny etap”):

| Oferta                             | Okres       | Wariant              | Aplikacje | Z kartą | % przejrzanych | Zaproszenia | % zaproszonych | Dni do 1. zaproszenia | Rozmowy z decyzją | Kontynuujemy | % kontynuujemy | % kontynuujemy (z kartą) | Porzucone formularze |
| ---------------------------------- | ----------- | -------------------- | --------- | ------- | -------------- | ----------- | -------------- | --------------------- | ----------------- | ------------ | -------------- | ------------------------ | -------------------- |
| Test E1 Specjalista ds. rekrutacji | eksperyment | control (bez karty)  | 0         | 0       | —              | 0           | —              | —                     | 0                 | 0            | —              | —                        | 0                    |
| Test E1 Analityk danych            | eksperyment | scope_card (z kartą) | 1         | 1       | 100%           | 1           | 100%           | 0                     | 1                 | 1            | 100%           | 100%                     | 0                    |

### Krok 6. Wyłączenie eksperymentu (kill switch)

1. Jako Prowadzący odznacz „Eksperyment włączony”. Status: **„Stan: wyłączony.”**
2. Jako Karolina otwórz „Kandydaci”. Linii z kartą **nie ma** przy żadnej aplikacji, także przy ofertach `scope_card`. W zgłoszeniu też nie ma sekcji „Mój zakres”.
3. Jako Prowadzący sprawdź tabelę „Oferty i przydział wariantu”: oferty **zachowały** swoje warianty, a raport i zdarzenia **nie zniknęły**.
4. Nowa oferta opublikowana przy wyłączonej fladze dostaje wariant „brak”.

---

## 5. Checklista zaliczenia

Każdy punkt: co zrobić, czego oczekiwać i gdzie jest dowód w kodzie lub testach. Punkt „✓” zaliczasz, gdy oczekiwany wynik zgadza się z tym, co widzisz.

### Wymagania briefu E1 (Z1–Z7)

| #   | Wymaganie                                   | Jak sprawdzić                                                                         | Oczekiwany wynik                                                                                                                                                                  | Dowód w kodzie / testach                                                                                                                      |
| --- | ------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Z1  | Flaga i przydział wariantu                  | Krok 1 i 2; potem edytuj opublikowaną ofertę i ponownie zajrzyj do tabeli przydziału. | Flaga domyślnie wyłączona. Nowe oferty przy włączonej fladze: `control` lub `scope_card` z datą przydziału. Edycja nie zmienia wariantu. Przy wyłączonej: „brak”.                 | `experiment.ts` (`assignScopeCardVariant`, FNV-1a), testy „splits 100 job ids roughly 50/50…”, „assigns a variant only while the flag is on…” |
| Z2  | Pracodawca widzi kartę tylko w `scope_card` | Krok 4: lista i zgłoszenie dla obu wariantów oraz oferty bazowej.                     | Karta i dwie linie na liście tylko przy `scope_card` i włączonej fladze. `control` i „brak” wyglądają jak przed wprowadzeniem karty. Match Score i kolejność bez zmian.           | `employerSeesScopeCard`, test „shows the card to employers only for scope_card jobs…”, e2e „scope card is reused… only in the scope_card arm” |
| Z3  | Karta opcjonalna                            | Krok 3, ścieżka C („Pomiń kartę”) i wysłanie z pustymi polami.                        | Aplikacja wysyła się bez karty. „Pomiń kartę” zwija sekcję, „Wypełnij kartę” ją przywraca.                                                                                        | test „accepts applications without a card…”, e2e (skip)                                                                                       |
| Z4  | Brak asystenta pisania                      | Porównaj tekst wpisany przez kandydata z tekstem w zgłoszeniu pracodawcy.             | Tekst identyczny co do znaku (poza spacjami na początku i końcu). W zdarzeniu `application_submitted`: `writing_assistant_used: false`.                                           | test „keeps the submitted card character for character…”                                                                                      |
| Z5  | Podsumowanie nie pochodzi z karty           | Porównaj „Podsumowanie” w zgłoszeniu z kartą; to samo zgłoszenie w obu wariantach.    | Podsumowanie to stały tekst persony, bez treści karty.                                                                                                                            | `summarySource: "scenario_fixture"`, ten sam test co Z4                                                                                       |
| Z6  | Zdarzenia                                   | Krok 5: pobierz `e1-zdarzenia.json`.                                                  | Są zdarzenia z [listy w sekcji 6](#zdarzenia-e1-e1-zdarzeniajson). Każde ma `publicationId` i `variant` zgodne z ofertą. `employer_scope_card_impression` tylko dla `scope_card`. | `event-log.ts`, test „records the candidate → employer event path…”, testy `event-log.test.ts`                                                |
| Z7  | Raport na ofertę                            | Krok 5: tabela i `e1-raport-ofert.csv`.                                               | Jeden wiersz na ofertę, wiersze dla obu wariantów i okresu bazowego, liczby zgodne z wykonanymi krokami.                                                                          | `publicationMetrics`, test „reports one row per job for both arms and the baseline”                                                           |

### Kryteria akceptacji

| ✓   | Kryterium                                                                                                         | Gdzie sprawdzić                       |
| --- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| ☐   | Przydział wariantów jest deterministyczny i daje mniej więcej 50/50.                                              | test jednostkowy (sekcja 7)           |
| ☐   | Widoki pracodawcy dla `control` i „brak” nie mają żadnych elementów karty.                                        | krok 4                                |
| ☐   | Kandydat widzi ten sam formularz w obu wariantach.                                                                | krok 3                                |
| ☐   | Aplikację można wysłać bez karty i przez „Pomiń kartę”.                                                           | krok 3, ścieżka C                     |
| ☐   | Karta trafia do pracodawcy znak w znak.                                                                           | krok 4                                |
| ☐   | Źródło podsumowania jest zapisane i nie jest nim karta.                                                           | krok 4                                |
| ☐   | Ścieżka zdarzeń kandydat → lista → zgłoszenie → zaproszenie → decyzja po rozmowie ma `publicationId` i `variant`. | krok 5, plik JSON                     |
| ☐   | Raport ma wiersze dla obu wariantów i okresu bazowego.                                                            | krok 5                                |
| ☐   | Wyłączenie flagi ukrywa kartę bez utraty danych i przydziałów.                                                    | krok 6                                |
| ☐   | Przy szerokości 390 px nie ma przewijania w poziomie (lista, zgłoszenie, panel prowadzącego).                     | narzędzia deweloperskie, tryb mobilny |

### Pomysł I1 (karta „Mój zakres”)

| ✓   | Kryterium                                                                                        | Gdzie sprawdzić                                                   |
| --- | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| ☐   | Kandydat zapisuje kartę w profilu, a po przeładowaniu i w nowej aplikacji karta jest wypełniona. | krok 3 (dodatkowo), `#/app/profil/podglad`                        |
| ☐   | „Zapisz szkic” w formularzu aplikacji zachowuje też kartę.                                       | formularz aplikacji → „Zapisz szkic” → powrót                     |
| ☐   | Wysłana karta to migawka: późniejsza zmiana karty w profilu nie zmienia wysłanego zgłoszenia.    | zmień kartę w profilu, otwórz stare zgłoszenie                    |
| ☐   | Kandydat widzi swoją wysłaną kartę w „Moje aplikacje” → zgłoszenie (przed zakładkami).           | `#/app/aplikacje/<id>`                                            |
| ☐   | Stare zapisy i importy bez karty nadal się wczytują.                                             | test „accepts applications without a card… keeps old saves valid” |

---

## 6. Raport i zdarzenia — jak czytać wyniki

### Kolumny raportu („Raport na ofertę”, `e1-raport-ofert.csv`)

| Kolumna w aplikacji          | Kolumna w CSV                          | Znaczenie                                                                                                        |
| ---------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Oferta                       | `title`                                | Nazwa oferty.                                                                                                    |
| Okres                        | `period`                               | „eksperyment” (`control`/`scope_card`) albo „bazowy” (wariant „brak”).                                           |
| Wariant                      | `scope_card_variant`                   | `none`, `control` albo `scope_card`.                                                                             |
| Aplikacje                    | `n_applications`                       | Liczba wysłanych aplikacji na ofertę.                                                                            |
| Z kartą                      | `n_with_card`                          | Aplikacje z wypełnionym polem „Mój własny wkład”.                                                                |
| % przejrzanych               | `pct_screened`                         | Aplikacje, w których pracodawca podjął decyzję wstępną (przegląd, zaproszenie albo odrzucenie).                  |
| Zaproszenia / % zaproszonych | `n_invited` / `pct_invited`            | Aplikacje z etapem „Zaproszenie na rozmowę”.                                                                     |
| Dni do 1. zaproszenia        | `days_to_first_interview`              | Dni od publikacji oferty do pierwszego zaproszenia. W prototypie zaproszenie i termin rozmowy to ten sam moment. |
| Rozmowy z decyzją            | `n_interviews`                         | Aplikacje z decyzją po „Pierwsza rozmowa odbyta”.                                                                |
| Kontynuujemy                 | `n_continue`                           | Z tego decyzja „Kolejny etap”.                                                                                   |
| % kontynuujemy               | `pct_continue_of_interviews`           | **Główna miara**: kontynuujemy ÷ rozmowy z decyzją.                                                              |
| % kontynuujemy (z kartą)     | `pct_continue_of_interviews_with_card` | To samo, tylko dla zaproszonych aplikacji z kartą.                                                               |
| Porzucone formularze         | `n_abandoned_forms`                    | Formularze aplikacji opuszczone bez wysłania (zdarzenie `application_form_abandoned`).                           |

„—” oznacza brak danych do policzenia (np. dzielenie przez zero).

### Zdarzenia E1 (`e1-zdarzenia.json`)

Każde zdarzenie ma: `event`, `ts` (czas), `publicationId` (oferta), `variant`, opcjonalnie `applicationId` i `actorId` (persona) oraz `attrs`.

| Zdarzenie                          | Kiedy powstaje                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `scope_card_section_viewed`        | Kandydat zobaczył sekcję „Mój zakres” (atrybut: czy wypełniona z profilu).                                                            |
| `scope_card_skipped`               | Kandydat kliknął „Pomiń kartę”.                                                                                                       |
| `application_submitted`            | Wysłanie aplikacji (atrybuty: `has_card`, liczba wypełnionych pól, długość wkładu, czy zapisano w profilu, `writing_assistant_used`). |
| `application_form_abandoned`       | Kandydat zaczął wypełniać formularz i przeszedł na inną stronę aplikacji albo zamknął kartę bez wysyłania.                            |
| `employer_candidate_list_viewed`   | Pracodawca otworzył listę kandydatów (jedno zdarzenie na każdą ofertę na liście).                                                     |
| `employer_scope_card_impression`   | Karta była widoczna dla pracodawcy co najmniej 1 s (na liście lub w zgłoszeniu). Tylko `scope_card`.                                  |
| `employer_application_opened`      | Pracodawca otworzył zgłoszenie.                                                                                                       |
| `employer_tab_opened`              | Pracodawca przełączył zakładkę „Odpowiedź” / „CV”.                                                                                    |
| `employer_screening_decision`      | Decyzja wstępna: „W przeglądzie”, „Zaproszenie na rozmowę” albo odrzucenie przed zaproszeniem.                                        |
| `interview_scheduled`              | Zaproszenie na rozmowę.                                                                                                               |
| `post_interview_decision_recorded` | Decyzja po pierwszej rozmowie („Kolejny etap” albo „Proces zakończony”).                                                              |

Szybka kontrola spójności: w pliku JSON każde zdarzenie ma `variant` równy wariantowi swojej oferty z tabeli przydziału. Zdarzenia `employer_scope_card_impression` występują tylko z `variant: "scope_card"`.

---

## 7. Sprawdzenie automatyczne

Wymaga wariantu B (lokalny kod, Node 24) i zainstalowanej przeglądarki testowej Playwright Chromium.

```bash
./scripts/verify
```

Polecenie uruchamia kolejno: formatowanie, kontrolę design systemu, lint, typy, testy jednostkowe, kontrolę danych bazowych, build i testy w przeglądarce. Na `8e4a337`: 37 testów jednostkowych i 37 ścieżek w przeglądarce, wszystkie zaliczone.

Testy, które dotyczą bezpośrednio karty i E1:

| Plik                                       | Test                                                                                       | Co potwierdza                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| `src/features/prototype/model.test.ts`     | „splits 100 job ids roughly 50/50 and is deterministic”                                    | Z1                                                |
|                                            | „assigns a variant only while the flag is on and keeps it after edits”                     | Z1                                                |
|                                            | „shows the card to employers only for scope_card jobs while the flag is on”                | Z2, wyłączenie flagi                              |
|                                            | „accepts applications without a card, snapshots the card and keeps old saves valid”        | Z3, I1 (migawka)                                  |
|                                            | „keeps the submitted card character for character and records the summary source”          | Z4, Z5                                            |
|                                            | „records the candidate → employer event path with publication and variant”                 | Z6                                                |
|                                            | „reports one row per job for both arms and the baseline”                                   | Z7                                                |
| `src/features/prototype/event-log.test.ts` | trzy testy dziennika zdarzeń (osobny klucz, limit, odporność na błędy zapisu, reset)       | Z6                                                |
| `tests/e2e/prototype.spec.ts`              | „scope card is reused from the profile and shown to employers only in the scope_card arm”  | I1, Z2, Z3, Z6, Z7, 390/320 px, dostępność panelu |
|                                            | „switching offers in-app starts a fresh form and attributes abandonment to the left offer” | porzucone formularze                              |

Test e2e ustawia warianty ofert bezpośrednio w zapisie scenariusza, zamiast losować je przez publikację. Losowanie przez publikację sprawdza ręczny krok 2.

Zaliczony `./scripts/verify` potwierdza zachowanie kodu. Nie potwierdza testu z prawdziwą osobą ani efektu karty na decyzje rekrutacyjne.

---

## 8. Ograniczenia i znane różnice

Świadome uproszczenia prototypu. Nie są błędami przy zaliczeniu, ale osoba prezentująca prototyp powinna umieć je wyjaśnić.

- **Symulacja, nie pomiar.** Dane i decyzje są fikcyjne, a zdarzenia zostają w jednej przeglądarce. Raport pokazuje mechanizm, a nie wynik eksperymentu.
- **Ten sam tekst pomocy w obu wariantach.** Kandydat w ofercie `control` czyta „Pracodawca zobaczy tę kartę…”, choć pracodawca jej nie zobaczy. Tak wymaga brief (identyczny formularz). To decyzja etyczna do omówienia przy projektowaniu prawdziwego pilotażu.
- **Zaproszenie = termin rozmowy.** Prototyp nie ma kalendarza, więc „Dni do 1. zaproszenia” liczy się od zaproszenia.
- **Odrzucenie po zaproszeniu, a przed rozmową**, nie jest ani decyzją wstępną, ani decyzją po rozmowie.
- **Okres bazowy** to lokalne oferty z wariantem „brak”, a nie 8 tygodni danych historycznych. Historyczny `case/baseline.csv` (strona prowadzącego, „Pobierz dane etapu początkowego”) jest osobny i nie łączy się z raportem E1.
- **„Kontrola wygląda jak wcześniej”** jest sprawdzana brakiem elementów karty, a nie porównaniem zrzutów ekranu.
- **Dziennik zdarzeń** ma limit 5000 (najstarsze są usuwane) i nie jest wysyłany nigdzie poza przeglądarkę.
- **Role to symulacja.** Każdy z dostępem do przeglądarki widzi wszystkie dane i może przełączać persony.

---

## 9. Sprzątanie po zaliczeniu

1. Pobierz pliki, które chcesz zachować (raport CSV, zdarzenia JSON, ewentualnie eksport scenariusza z Ustawień).
2. `#/app/settings` → **„Resetuj scenariusz”** → **„Resetuj”**. Usuwa wszystkie lokalne zmiany i dziennik zdarzeń E1.
3. Jeśli korzystasz z okna prywatnego, wystarczy je zamknąć.
