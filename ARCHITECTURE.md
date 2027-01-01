# Architektura

Reguły gry opisuje [CONCEPTS.md](CONCEPTS.md). Tu jest implementacja.

## A. Stan obecny (0.2.6 w przygotowaniu)

### Technologia
Angular 22.3 (`NgModule`, wykrywanie zmian przez zone.js, komponenty w trybie `Eager`), TypeScript 6.0, RxJS 7.8, Bootstrap 5.3 i `ng-bootstrap` 21, Font Awesome 7 — wszystko z npm, bez CDN. Build: `@angular/build:application`. Testy: Vitest + jsdom. Lint: ESLint z `angular-eslint`. Aplikacja czysto przeglądarkowa: bez backendu i kont; zapis lokalny w przeglądarce.

### Struktura `JakZyc/src/app`
| Element | Rola |
|---|---|
| `app.module.ts`, `app-routing.module.ts` | jeden moduł; trasy `game`, `player-info`, `report`, `top-100`, `help` |
| `app.component` | układ: pasek, widok, stopka, modal informacyjny; na starcie przechodzi do `player-info` |
| `nav-bar` | nawigacja, data gry, „Następny tydzień”; osadza modal tury |
| `next-turn-modal` | animacja losowania kategorii i rozstrzygnięcie zdarzenia |
| `event-card` | karta zdarzenia; przyciski „OK” i „Odrzuć” |
| `game-board` | plansza: karta gracza i trzy tabele |
| `player-card` | zawód, pensja, konto, odliczanie do wypłaty, bilans |
| `cash-table` | tabela pozycji (wydatki, przychody, majątek) |
| `info-card-modal` | szczegóły pozycji i wcześniejsza spłata kredytu |
| `player-info-page` | dane gracza, zawód, marzenie |
| `report-page` | opcjonalny raport; liczy go czysta funkcja `buildReport()` z `financial-report.ts` |
| `top100-score-board`, `help-page`, `footer` | Top 100 (dane sztuczne), szkic pomocy, stopka |
| `pipes/pln.pipe.ts` | zaokrąglenie i dopisek „PLN” |

### Usługi
- **`GameService`** — cały stan i logika. Strumienie `player$`, `currentEvent$`, `totalIncomes$`, `totalExpenses$`, `totalAssets$`; zdarzenia `showInfoCardE$`, `showNextTurnModalE$`. Konstruktor wczytuje zapis, a gdy go nie ma, tworzy losowego gracza.
- **`GameSettingsService`** — parametry: tura 7 dni, wypłata co 4 tury, oprocentowanie kredytu 10%, czas 12 miesięcy (stała 60 dla dużych okazji jest nieużywana), koszty domowe 50% pensji, rozrzut prezentu urodzinowego 20%.
- **`HelperService`** — sumowanie pozycji.
- **`SaveService`** — odczyt, walidacja i zapis partii.
- **`RandomService`** — jedyne źródło losowości (opakowuje `_.random`); w testach podmieniane.

### Testy
`services/game.service.spec.ts` opisuje obecne zachowanie silnika (nie przesądza, że reguły są ostateczne). `testing/game-test-setup.ts` daje `createGame()` z `FakeRandom` (najpierw zakolejkowane wartości, potem zawsze najniższy rzut) i tworzy nowy `TestBed` dla każdej gry.

### Modele danych
| Model | Pola |
|---|---|
| `IPlayer` | `name`, `job`, `totalCash`, `age {year, month, day}`, `goal`, `incomes[]`, `expenses[]`, `assets[]`, `loansTaken`, `birthYear`, `turnsPlayed`, `history[]` |
| `IIncome` | `name`, `value` (koszt ujemny), `type` (kredyt), `duration` (raty), `loanId`, `isNew`, `relatedEventId` |
| `IHistoryEntry`, `ISaveGame` | wpis historii operacji, schemat zapisu |
| `IEvent` | `id`, `name`, `description`, `value`, `monthlyProfit`, `type`, `isRejectable` |
| `IEventType` | kategoria i jej waga losowania |
| `IJob`, `IGameGoal`, `ITopScore` | zawód, marzenie, wpis rankingu |

Katalogi: `JOBS_LIST`, `GAME_GOALS_LIST`, `ALL_EVENTS_LIST`, `EVENT_TYPES_LIST`, `PLAYER_NAMES_LIST`. Ujemne `id` zdarzeń to pozycje specjalne (pensja, koszty domowe, urodziny).

### Katalogi a stan gracza
- Katalogi zawodów, marzeń, zdarzeń i kategorii są zamrażane (`deepFreeze`) — próba zapisu rzuca wyjątek.
- `createEmptyPlayer()` daje za każdym razem nowego gracza z własnymi obiektami zagnieżdżonymi.
- Zmiana zawodu przed startem idzie przez `GameService.chooseStartingJob()`, które od nowa ustawia gotówkę, pensję i koszty domowe; po rozpoczęciu gry nic nie robi.
- Gracz dostaje **kopie** zawodu i marzenia. `GameService.jobOffers` to kopia katalogu zawodów dla partii, z wylosowaną pensją przy wylosowanym zawodzie.
- Pozycja majątku ma w `value` cenę nabycia, a pozycja przychodu lub wydatku miesięczny przepływ.
- Karta informacyjna korzysta z `GameService.describeItem()`: kopia wpisu z katalogu, a dla pensji i kosztów domowych z kwotami gracza.

### Przepływ tury
1. `startNewTurn()` odmawia, jeśli poprzednia karta czeka na decyzję (`turnPending$`).
2. Przesuwa datę o tydzień; w pierwszym tygodniu miesiąca: wypłata i koszty, zmniejszenie liczników rat, usunięcie spłaconych umów.
3. Wybiera kartę: urodzinową w pierwszym tygodniu roku, inaczej losową. Kategoria jest losowana osobno dla każdej karty katalogu, więc faktyczny rozkład to ok. 22% małych okazji, 9% dużych, 45% zdarzeń i 23% zakupów zamiast wag 46/8/23/23 (do decyzji: [AUDIT-E1.4.md](AUDIT-E1.4.md)). Pusty podzbiór powoduje ponowny rzut.
4. Zapisuje całość jednym zapisem i otwiera modal, którego nie da się zamknąć bez decyzji.
5. `finishTurn(wynik)` działa raz; odrzucić można tylko kartę `isRejectable`. Stosuje skutki, dopisuje historię, przelicza sumy, zapisuje.

### Zapis
- `SaveService` trzyma jedną partię w `localStorage` pod kluczem `jakzyc.save`; dostęp przez token `GAME_STORAGE` (w testach `MemoryStorage`).
- Schemat (`models/save-game.model.ts`): `version`, `revision`, `seats[] {player, jobOffers}`, `currentSeat`, `currentEvent`, `turnPending`. Historia operacji jest częścią gracza (`player.history`).
- Zapis następuje po utworzeniu gry, zmianie zawodu, zapisaniu danych gracza, rozpoczęciu i rozstrzygnięciu tury oraz spłacie kredytu.
- Hot-seat korzysta z tego samego schematu: `GameService` trzyma listę `seats` i indeks `currentSeat`, `player$` publikuje gracza, który ma turę. Solo to lista z jednym miejscem.
- Zapisu uszkodzonego, z nowszej wersji lub zmienionego w innym oknie gra nie nadpisuje; robi to dopiero „Nowa gra”.
- Zmiana kształtu zapisu wymaga podniesienia `SAVE_VERSION` i decyzji, co ze starymi zapisami (dziś są traktowane jako niezgodne).

### Znane ograniczenia
- Brak bankructwa, sprawdzania realizacji celu, limitu długu i końca gry (reguły otwarte).
- Edycja imienia, wieku lub celu trafia do zapisu dopiero po „Zapisz”/„Aktualizuj” albo przy następnej turze.

Uwaga do audytu E1.1: brak możliwości odmowy zakupów jest **zamierzoną** mechaniką, nie błędem.

### Decyzje techniczne
- Angular i TypeScript zostają; bez przejścia na Blazor lub Vanilla JS.
- Migracja z Angular 12 (E1.3a) przeniosła kod do nowej konfiguracji bez zmiany zachowania. `NgModule` i wstrzykiwanie przez konstruktor zostają; standalone i signals to osobna, opcjonalna praca.
- TypeScript przypięty jako `~6.0`: Angular 22 przyjmuje tylko tę linię.
- Zapisy sprzed migracji pilnuje test z prawdziwym zapisem 0.2.6 (`testing/fixtures/`).

## B. Planowane (niezaimplementowane)

### Silnik
Pozostaje: wydzielenie reguł finansowych z `GameService` do czystego TypeScriptu; kredyt z rozbiciem na kapitał i odsetki; szacowana wartość aktywa i sprzedaż; utrata pracy; bankructwo, realizacja marzenia i koniec gry (po decyzjach z E1.4).

### Po modernizacji
Pomysł z notatek: `IDeal` jako osobny typ okazji, domyślnie odrzucalny.

### Handel w hot-seat (E1.6)
Przekazywanie kart i okazji między graczami — po ustaleniu zasad. Bez multiplayera sieciowego.

### Dystrybucja (E1.7–E1.9)
Najpierw desktop, potem redesign i mobile. Android przez Capacitor: [MODERNIZATION.md](MODERNIZATION.md), punkt 3.
