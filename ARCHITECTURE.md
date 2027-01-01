# Architektura

Reguły gry opisuje [CONCEPTS.md](CONCEPTS.md). Tu jest implementacja.

## A. Stan obecny (0.2.6 w przygotowaniu)

### Technologia
Angular 12.2, TypeScript 4.3, RxJS 6.6, `ng-bootstrap` 10, lodash. Testy: Karma + Jasmine. Aplikacja czysto przeglądarkowa: bez backendu, kont i zapisu stanu.

Bootstrap jest ładowany dwukrotnie: 4.6.1 z SCSS (`styles.scss`) i 5.1.3 (CSS i JS) z CDN w `index.html`. Font Awesome 5 z CDN.

### Struktura `JakZyc/src/app`
| Element | Rola |
|---|---|
| `app.module.ts`, `app-routing.module.ts` | jeden moduł; trasy `game`, `player-info`, `top-100`, `help` |
| `app.component` | układ: pasek, widok, stopka, modal informacyjny; na starcie przechodzi do `player-info` |
| `nav-bar` | nawigacja, data gry, „Następny tydzień”; osadza modal tury |
| `next-turn-modal` | animacja losowania kategorii i rozstrzygnięcie zdarzenia |
| `event-card` | karta zdarzenia; przyciski „OK” i „Odrzuć” |
| `game-board` | plansza: karta gracza i trzy tabele |
| `player-card` | zawód, pensja, konto, odliczanie do wypłaty, bilans |
| `cash-table` | tabela pozycji (wydatki, przychody, majątek) |
| `info-card-modal` | szczegóły pozycji i wcześniejsza spłata kredytu |
| `player-info-page` | dane gracza, zawód, marzenie |
| `top100-score-board`, `help-page`, `footer` | Top 100 (dane sztuczne), szkic pomocy, stopka |
| `pipes/pln.pipe.ts` | zaokrąglenie i dopisek „PLN” |

### Usługi
- **`GameService`** — cały stan i logika. Strumienie `player$`, `currentEvent$`, `totalIncomes$`, `totalExpenses$`, `totalAssets$`; zdarzenia `showInfoCardE$`, `showNextTurnModalE$`. Konstruktor tworzy losowego gracza i losuje pierwsze zdarzenie.
- **`GameSettingsService`** — parametry: tura 7 dni, wypłata co 4 tury, oprocentowanie kredytu 10%, czas 12 miesięcy (stała 60 dla dużych okazji jest nieużywana), koszty domowe 50% pensji, rozrzut prezentu urodzinowego 20%.
- **`HelperService`** — sumowanie i usuwanie pozycji.
- **`RandomService`** — jedyne źródło losowości (opakowuje `_.random`); w testach podmieniane.

### Testy
`services/game.service.spec.ts` opisuje obecne zachowanie silnika (nie przesądza, że reguły są ostateczne). `testing/game-test-setup.ts` daje `createGame()` z `FakeRandom` (najpierw zakolejkowane wartości, potem zawsze najniższy rzut) i tworzy nowy `TestBed` dla każdej gry.

### Modele danych
| Model | Pola |
|---|---|
| `IPlayer` | `name`, `job`, `totalCash`, `age {year, month, day}`, `goal`, `incomes[]`, `expenses[]`, `assets[]` |
| `IIncome` | `name`, `value` (koszt ujemny), `type` (kredyt), `duration` (raty), `isNew`, `relatedEventId` |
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
1. `startNewTurn()` przesuwa datę o tydzień.
2. Jeśli to pierwszy tydzień miesiąca: wypłata (`przychody + koszty`), potem zmniejszenie liczników rat.
3. Wybór zdarzenia: urodzinowe w pierwszym tygodniu roku, inaczej losowa karta. **Błąd:** kategoria jest losowana osobno dla każdej karty katalogu, więc powstaje losowy podzbiór, z którego wybierana jest karta. Faktyczny rozkład to ok. 22% małych okazji, 9% dużych, 45% zdarzeń i 23% zakupów zamiast wag 46/8/23/23 (pomiar 100 000 losowań).
4. Modal pokazuje animację kategorii i kartę.
5. `finishTurn(wynik)`: przy akceptacji stosuje skutki (gotówka albo nowy kredyt, przychód/koszt cykliczny, majątek), przelicza sumy i publikuje gracza.

Punkty 1–2 są wykonywane przed decyzją gracza; zamknięcie modalu pomija punkt 5.

### Znane ograniczenia
Lista błędów z plikami: [AUDIT-E1.1.md](AUDIT-E1.1.md), punkt 5. Najważniejsze: brak wygaszania kredytów, błędna wcześniejsza spłata, pomijalne zdarzenia, mylące wartości majątku.

Uwaga do audytu: brak możliwości odmowy zakupów jest **zamierzoną** mechaniką, nie błędem.

### Decyzje techniczne
- Angular i TypeScript zostają; bez przejścia na Blazor lub Vanilla JS.
- Node 14.21.3 to **tymczasowe** środowisko zgodności ze starym Angularem, do usunięcia w E1.3a. Wybrany, bo to najnowsza linia oficjalnie zgodna z Angular 12.2, a jej npm 6 nie przepisuje lockfile (`lockfileVersion: 1`).
- TypeScript przypięty jako `~4.3.5`: Angular 12.2 wymaga `<4.4`.

## B. Planowane (niezaimplementowane)

### Silnik (E1.3)
- Reguły finansowe w czystym TypeScripcie, testowalne bez UI.
- Stan gry jako jeden serializowalny obiekt.
- Kredyt jako osobny byt z własnym identyfikatorem (kapitał, odsetki, rata, pozostałe raty).
- Aktywo oddziela cenę zakupu, szacowaną wartość i miesięczny przepływ.
- Tura ma jawny stan (np. oczekuje na decyzję → rozstrzygnięta), co wyklucza pominięcie i podwójne wykonanie.

### Modernizacja (E1.3a)
Po testach regresji: sprawdzić aktualne wspierane wersje, porównać `ng update` krok po kroku ze świeżym szkieletem, jedno źródło Bootstrap 5, ograniczyć CDN, usunąć przestarzałe zależności i podatności przed publiczną dystrybucją. Bez automatycznego `npm audit fix --force`. Pomysł z notatek: `IDeal` jako osobny typ okazji, domyślnie odrzucalny.

### Zapis i historia (E1.5)
Zapis lokalny (np. `localStorage`) z wersją schematu, obejmujący oczekujące zdarzenie. Historia operacji finansowych zapisywana od początku partii (tydzień, typ, kwota, decyzja, saldo po) — nie da się jej odtworzyć wstecz. Bez serwera i bazy danych.

### Hot-seat (E1.6)
Stan gry z dynamiczną kolekcją graczy i kolejnością tur; silnik nie zakłada limitu, limit 1–8 należy do interfejsu. Bez multiplayera sieciowego.

### Dystrybucja (E1.7–E1.9)
Najpierw desktop, potem redesign i mobile. Do zbadania: Angular + Capacitor dla Androida i Google Play.
