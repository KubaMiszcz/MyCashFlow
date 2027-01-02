# Architektura

Reguły gry opisuje [CONCEPTS.md](CONCEPTS.md). Tu jest implementacja.

## A. Stan obecny (0.2.10)

### Technologia
Angular 22.3 (`NgModule`, wykrywanie zmian przez zone.js, komponenty w trybie `Eager`), TypeScript 6.0, RxJS 7.8, Bootstrap 5.3 i `ng-bootstrap` 21, Font Awesome 7 — wszystko z npm, bez CDN. Build: `@angular/build:application`. Testy: Vitest + jsdom. Lint: ESLint z `angular-eslint`. Aplikacja czysto przeglądarkowa: bez backendu i kont; zapis lokalny w przeglądarce.

### Struktura `JakZyc/src/app`
| Element | Rola |
|---|---|
| `app.module.ts`, `app-routing.module.ts` | jeden moduł; trasy `game`, `player-info`, `bank`, `report`, `help` |
| `app.component` | układ: pasek, komunikaty o zapisie i turze, widok, stopka, modale i nakładki |
| `finance/` | **reguły finansowe w czystym TypeScripcie** (bez Angulara) |
| `nav-bar` | zwarta nawigacja (imię gracza prowadzi do jego danych), data gry; osadza modal tury |
| `next-week` | „Następny tydzień” pod planszą (przyklejony do dołu) i skrót spacji |
| `board-summary` | cztery kafelki 2×2 na telefonie; tylko pokazują i zgłaszają, który panel otworzyć |
| `next-turn-modal`, `event-card` | losowanie kategorii, karta z warunkami płatności i decyzja |
| `game-board`, `player-card`, `cash-table` | plansza: stan gracza, ostrzeżenia, postęp do marzenia, tabele. Każdy panel ma jeden szablon w `game-board`, używany na planszy i w oknie panelu na telefonie |
| `info-card-modal` | szczegóły pozycji; z karty kredytu spłata części lub całości, z karty rzeczy sprzedaż |
| `chart` | wykresy raportu: geometria w `chart.ts` (czyste liczby), SVG w komponencie; bez biblioteki |
| `keyboard/shortcuts.ts` | które naciśnięcie klawisza wolno potraktować jako skrót |
| `bank-page` | limit, pożyczka gotówkowa, nadpłaty, sprzedaż |
| `sale-notice-modal` | okna sprzedaży z planszy: „nic nie zaznaczono” i lista sprzedanych; zaznaczenie trzyma `game-board` |
| `game-overlay` | przekazanie tury i koniec gry |
| `player-info-page` | dane gracza, zawód, marzenie, nowa gra |
| `report-page` | opcjonalny raport; liczy go `buildReport()` z `financial-report.ts` |
| `help-page`, `footer`, `pipes/pln.pipe.ts` | pomoc, stopka, format kwot |

### Reguły finansowe (`finance/`)
| Plik | Zawartość |
|---|---|
| `loan.ts` | liczba rat, rata, harmonogram, rata po nadpłacie, warianty nadpłaty (całe złote) |
| `balance.ts` | dochody, wydatki, kapitał, wartość i miesięczny przepływ rzeczy, limit, majątek netto, kwota liczona do marzenia (`dreamFunds` = gotówka − kapitał) |
| `card-payment.ts` | z czego zostanie opłacona karta |
| `settlement.ts` | rozliczenie miesiąca |
| `deck.ts` | losowanie kategorii i karty, przerwy między powtórkami, losowanie kwot karty |
| `buyback.ts` | roczny harmonogram ofert odkupu, cena, opis dopasowany do rodzaju rzeczy |
| `progress.ts` | postęp do marzenia i do wypłaty, ostrzeżenia — wspólne dla panelu gracza i kafelka |
| `summary.ts` | fakty na ekrany końca gry i do raportu |

### Usługi
- **`GameService`** — stan partii i kolejność zdarzeń; liczy przez `finance/`. Strumienie `player$`, `currentEvent$`, `turnPending$`, `handover$`, `saveProblem$`, sumy; operacje `startNewTurn`, `finishTurn`, `borrow`, `borrowForCard` (pożyczka na otwartej karcie), `prepay` (reguła w `canPrepay`), `payOffLoan`, `sellAsset`, `sellAssets` (wszystkie albo żadna), `confirmHandover`. Liczy też tygodnie tury w hot-seat (`turnLength`, `weeksLeftInTurn`) i planuje oferty odkupu na rok każdego gracza. Poza `borrowForCard` operacje pieniężne są odrzucane przy otwartej karcie, przekazaniu tury, po końcu gry i dla gracza, który odpadł (`canAct`).
- **`GameSettingsService`** — wszystkie parametry: limit, stawki, terminy, udział kredytu awaryjnego, cena odsprzedaży, oferty odkupu (szanse dodatkowych ofert i ceny), długości tury w hot-seat, przerwa między powtórkami kart, koszty domowe, minimalna pensja, kalendarz.
- **`HelperService`**, **`RandomService`** (jedyne źródło losowości; podmieniane w testach), **`SaveService`**.

### Testy
Vitest. Reguły: `finance/*.spec.ts` i `services/*.spec.ts` (kredyty, limit, kredyt awaryjny, utrata pracy, koniec gry, zapis i migracja, hot-seat, długie losowe partie). Ekrany: testy obok komponentów. `testing/game-test-setup.ts` daje `createGame()`, `createGameWith(pensja)`, `playCard()`; `testing/test-cards.ts` — karty o okrągłych kwotach, niezależne od katalogu. Symulacja balansu: `JakZyc/tools/balance-simulation.spec.ts`.

### Modele danych
| Model | Pola (najważniejsze) |
|---|---|
| `IPlayer` | `job`, `totalCash`, `goal`, `incomes[]`, `expenses[]`, `assets[]`, `history[]`, `status`, `unemployedPaydays`, `insolvent`, `takenCards`, `seenCards`, `appraisal` |
| `IIncome` | `name`, `value` (koszt ujemny), `type`, `duration`, `assetId`; dla kredytu `loanId`, `loanKind`, `principal`, `rate` |
| `IEvent` | karta: `value`, `type`, `isRejectable`, `weight`, `cooldown`, `asset`, `kind`, `onCredit`, `cashOnly`, `effect`; przedziały `range`, `salaryPercent`, `monthlyRange`; oferta odkupu: `assetId`, `assetValue`, `paid` |
| `IHistoryEntry` | operacja: tydzień, rodzaj, zmiana i stan gotówki, raty, odsetki; od 0.2.7 `debtAfter`, `netWorthAfter` |

Katalogi: `JOBS_LIST`, `GAME_GOALS_LIST`, `ALL_EVENTS_LIST`, `EVENT_TYPES_LIST`, `PLAYER_NAMES_LIST`. Ujemne `id` kart to pozycje specjalne (pensja, koszty domowe, urodziny, spokojny tydzień); karty od 100 w górę. Numery 1–73 należały do dawnego katalogu i mogą występować w starych zapisach.

### Katalogi a stan gracza
- Katalogi zawodów, marzeń, zdarzeń i kategorii są zamrażane (`deepFreeze`) — próba zapisu rzuca wyjątek.
- `createEmptyPlayer()` daje za każdym razem nowego gracza z własnymi obiektami zagnieżdżonymi.
- Zmiana zawodu przed startem idzie przez `GameService.chooseStartingJob()`, które od nowa ustawia gotówkę, pensję i koszty domowe; po rozpoczęciu gry nic nie robi.
- Gracz dostaje **kopie** zawodu i marzenia. `GameService.jobOffers` to kopia katalogu zawodów dla partii, z wylosowaną pensją przy wylosowanym zawodzie.
- Pozycja majątku ma w `value` wartość rzeczy, w `paid` cenę nabycia, a pozycja przychodu lub wydatku miesięczny przepływ (z `duration`, gdy kończy się sama).
- Kwoty losowane są zapisywane w kopii karty przy losowaniu; wylosowana wartość rzeczy trafia do majątku raz, przy przyjęciu karty.
- Karta informacyjna korzysta z `GameService.describeItem()`: kopia wpisu z katalogu, a dla pensji i kosztów domowych z kwotami gracza.

### Przepływ tury
1. `startNewTurn()` odmawia przy otwartej karcie, nieprzejętej turze, po końcu gry i gdy gracz musi najpierw coś sprzedać.
2. Przesuwa datę o tydzień; w pierwszym tygodniu miesiąca rozlicza miesiąc, w razie potrzeby przyznaje kredyt awaryjny i sprawdza bankructwo.
3. Wybiera kartę: gdy po wypłacie trzeba coś sprzedać — stałą „Najpierw rachunki”; inaczej urodzinową w pierwszym tygodniu roku, zaplanowaną ofertę odkupu albo losuje najpierw kategorię, potem kartę.
4. Zapisuje całość jednym zapisem i otwiera modal, którego nie da się zamknąć bez decyzji.
5. `finishTurn(wynik)` działa raz; odrzucić można tylko kartę `isRejectable`, przyjąć tylko opłacalną (`cardPlan().possible`). Stosuje skutki, sprawdza wygraną i bankructwo, po ostatnim tygodniu tury przekazuje urządzenie, zapisuje.

### Zapis
- `SaveService` trzyma jedną partię w `localStorage` pod kluczem `jakzyc.save`; dostęp przez token `GAME_STORAGE` (w testach `MemoryStorage`).
- Zapis zawiera całą historię; przed nadpisaniem własnego, niezmienionego tekstu nie jest on ponownie parsowany.
- Schemat w wersji 4 (`models/save-game.model.ts`): `version`, `revision`, `seats[] {player, jobOffers}`, `currentSeat`, `currentEvent`, `turnPending`, `handover`, `turnLength`, `turnWeeks`. Historia i `buybackPlan` (rok i pozostałe tygodnie z ofertą) są częścią gracza.
- Wersje 1–3 czyta `models/save-migration.ts`; przed pierwszym nadpisaniem oryginał trafia pod `jakzyc.save.v1`, `.v2` lub `.v3`. Zapis 0.2.7 dostaje tury tygodniowe. Wersja 0.2.7 zapisu w wersji 4 nie wczyta (i go nie nadpisze). Tygodnie zapisane przed 0.2.7 nie mają `debtAfter` ani `netWorthAfter` i gra ich nie zgaduje.
- Zapisu uszkodzonego, z nowszej wersji lub zmienionego w innym oknie gra nie nadpisuje; robi to dopiero „Nowa gra”.
- Zmiana kształtu zapisu wymaga podniesienia `SAVE_VERSION` i migracji.

### Znane ograniczenia
- Edycja imienia trafia do zapisu dopiero po „Aktualizuj” albo przy następnej operacji.
- Wejście z adresu na dowolny ekran przekierowuje przy starcie na planszę lub dane gracza.
- Pozostałe problemy architektoniczne: [AUDIT-MILESTONE-0.2.6.md](AUDIT-MILESTONE-0.2.6.md), punkt 6.

### CI i publikacja
`.github/workflows/ci.yml`: `npm ci`, lint, testy i build produkcyjny dla pull requestów oraz gałęzi `develop` i `release/**`; dla tagów `v*` dodatkowo artefakt z plikami statycznymi. Publikacja na hosting jest ręczna ([README.md](README.md)).

Build produkcyjny dodaje hash zawartości do nazw plików JS, CSS i fontów (`outputHashing: "all"`). Bez hasha są `index.html`, `favicon.*` i `assets/`; o ich odświeżaniu decydują nagłówki serwera. Aplikacja nie ma service workera.

Uwaga do audytu E1.1: brak możliwości odmowy zakupów jest **zamierzoną** mechaniką, nie błędem.

### Decyzje techniczne
- Angular i TypeScript zostają; bez przejścia na Blazor lub Vanilla JS.
- Migracja z Angular 12 (E1.3a) przeniosła kod do nowej konfiguracji bez zmiany zachowania. `NgModule` i wstrzykiwanie przez konstruktor zostają; standalone i signals to osobna, opcjonalna praca.
- TypeScript przypięty jako `~6.0`: Angular 22 przyjmuje tylko tę linię.
- Zgodności zapisów pilnują testy z prawdziwymi zapisami z poprzednich wersji (`testing/fixtures/`).

## B. Planowane (niezaimplementowane)

### Po modernizacji
Pomysł z notatek: `IDeal` jako osobny typ okazji.

### Handel w hot-seat i gra sieciowa
Odłożone.

### Dystrybucja (E1.7–E1.9)
Najpierw desktop, potem redesign i mobile. Android przez Capacitor: [MODERNIZATION.md](MODERNIZATION.md), punkt 3.
