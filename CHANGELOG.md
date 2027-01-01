# Changelog

## [Niewydane] — 0.2.6 (gałąź `release/0.2.6`)

### Naprawione
- Czytelność na wąskich ekranach: plansza układa się w jedną lub dwie kolumny, nagłówki kart rosną z tekstem, stopka nie zasłania treści, aktywna kategoria ma czytelny kolor.
- E1.3.8: odliczanie do wypłaty nie zaniża o dzień; pasek miesiąca zaczyna się od zera; edycja wieku przed startem nie przesuwa roku; puste pole wieku lub wartości celu nie psuje stanu; polskie znaki i spójne etykiety; nieucięte etykiety formularza; lokalny obrazek zastępczy zamiast niedziałającego serwisu; stopka pokazuje wersję z `package.json`; podświetlenie bieżącej zakładki; pusta kategoria losowania powtarza rzut (wcześniej mogła dać kartę bez treści).
- E1.3.7: „Majątek” pokazuje cenę nabycia (wcześniej przy okazjach pokazywał miesięczny przychód lub koszt, np. kawalerka 1500, auto −500).
- E1.3.6: nie można zacząć tury przed rozstrzygnięciem poprzedniej; karta działa raz; obowiązkowej karty nie da się odrzucić, zamknąć krzyżykiem, klawiszem Escape ani kliknięciem w tło; przypadkowy klawisz nie podejmuje decyzji (wcześniej dowolny klawisz ją podejmował); przyciski są nieaktywne do końca animacji.
- E1.3.5: wcześniejsza spłata dotyczy tylko wskazanej umowy (wcześniej usuwała wszystkie o tej samej nazwie), od razu odświeża gotówkę, wydatki i bilans, a ponowne żądanie nic nie pobiera. Przycisk i silnik korzystają z jednej reguły.
- E1.3.4: każda umowa kredytowa ma własny identyfikator; po ostatniej racie znika z wydatków i przestaje być pobierana (wcześniej obciążała budżet bez końca); nazwa kredytu nie zbiera spacji.
- E1.3.3: zmiana zawodu przed startem przelicza gotówkę, pensję i koszty domowe; pole „Zarobki” pokazuje pensję zamiast ceny marzenia.
- E1.3.2: losowa pensja, koszty domowe i własne marzenie nie nadpisują już katalogów; gracz nie jest współdzielonym obiektem.
- E1.3.2: Top 100 nie pokazuje bieżącego gracza we wszystkich wpisach (wpisy są jawnie przykładowe).
- Build produkcyjny: TypeScript przypięty do `~4.3.5` (z 4.5.5, niezgodnego z Angular 12.2).
- Usunięto przestarzały test szablonowy; testy opisują rzeczywisty układ aplikacji.

### Zmienione
- E1.3a: Angular 12 → 22, TypeScript 6, Node 24, jeden Bootstrap 5.3 i Font Awesome z npm (bez CDN, gra działa offline), Karma → Vitest, TSLint → ESLint; usunięte lodash, codelyzer i stare konfiguracje. Zachowanie gry i format zapisu bez zmian (test z zapisem 0.2.6).
- E1.3.1: losowość przeniesiona do `RandomService`; zachowanie gry bez zmian.
- Porządki w `event-type.model.ts`.
- Dokumentacja: nowe README, AGENTS, ARCHITECTURE, CHANGELOG, CONCEPTS; dodany raport audytu E1.1; usunięte `JakZyc/README.md` (notatki przeniesione do CONCEPTS).

### Usunięte
- E1.3.1: logi diagnostyczne i martwy kod (nieużywane metody, pola, importy, wartości enumów, `deal.model.ts`, zakomentowane fragmenty szablonów). `console.error` przy błędzie startu aplikacji zostaje.

### Dodane
- Testy długiej rozgrywki: po 600 losowych tur (1, 3 i 8 graczy) z przeładowaniami sprawdzają zgodność gotówki z historią, sum i umów kredytowych.
- E1.6 (część): gra na zmianę 1–8 osób przy jednym urządzeniu — osobne postacie i finanse, przekazanie tury po karcie, zapis całej partii. Bez handlu kartami między graczami.
- E1.5a: opcjonalny raport finansowy (zakładka „Raport”): gotówka, miesięczne przepływy, kredyty, udział rat, zmiany z ostatnich 3 miesięcy i saldo miesiąc po miesiącu; bez oceny punktowej.
- E1.5 (część): lokalny zapis gry w przeglądarce z automatycznym zapisem i wznowieniem (także otwartej karty), przycisk „Nowa gra” z potwierdzeniem, komunikaty przy uszkodzonym, nowszym lub niedostępnym zapisie, historia operacji finansowych. Bez reguł bankructwa, realizacji celu i końca gry — te czekają na decyzje z E1.4.
- E1.4: audyt koncepcyjny z symulacją balansu (bez zmian w grze).
- E1.3.1: testy obecnego zachowania silnika ze sterowaną losowością.
- Test pilnujący, że uruchomienie gry nie zmienia nazw w katalogu zdarzeń.

## [0.2.5] — stan przed wznowieniem prac
Gałąź `archive/pre-revival-0.2.5`, commit `a36aa11` (2022-02-05). Po nim na `develop` jest jeszcze `f61be42` (2022-02-13, dodanie TSLint). Wcześniejsza historia nie była opisywana wersjami — zob. `git log`.

---

# Backlog

Ta numeracja obowiązuje i zastępuje numerację z punktu 10 raportu audytu.

| Etap | Zakres | Status |
|---|---|---|
| E1.0 | Wstępny przegląd | zakończony |
| E1.1 | Audyt techniczny i funkcjonalny | zakończony |
| E1.1a | Zabezpieczenie Git i stabilna baza | zakończony |
| E1.2 | Dokumentacja | zakończony |
| E1.3 | Naprawa silnika ekonomicznego i testy regresji | zakończony (8 z 8); rozkład losowania przeniesiony do E1.4 |
| E1.3a | Modernizacja Angulara, Bootstrapa i zależności | zakończony |
| E1.4 | Audyt koncepcyjny zawodów, zdarzeń, marzeń i balansu | rekomendacje gotowe ([AUDIT-E1.4.md](AUDIT-E1.4.md)), czekają na zatwierdzenie; zawiera decyzję o losowaniu kategorii |
| E1.5 | Rozgrywka solo do końca, zapis i historia operacji | zapis i historia gotowe; **pozostają:** bankructwo, realizacja celu, koniec gry |
| E1.5a | Raport strategii finansowej | wersja podstawowa gotowa |
| E1.6 | Hot-seat i handel | podstawowy hot-seat gotowy; **pozostaje** handel (wymaga zasad) |
| E1.7 | Redesign | |
| E1.8 | Responsywność mobilna | poprawione drobne usterki; pełne dopracowanie pozostaje |
| E1.9 | Dystrybucja Android / Google Play | wykonalność oceniona ([MODERNIZATION.md](MODERNIZATION.md)) |
| Epic II | Dodatkowy tryb i zdarzenia dla młodszych dzieci | odłożony |

## Przyrosty E1.3 (kolejność zaakceptowana)
Każdy kończy się zielonym buildem i testami. Żaden nie rozstrzyga reguł otwartych w CONCEPTS.md.

| Przyrost | Zakres | Kryteria odbioru |
|---|---|---|
| E1.3.1 ✅ | Fundament testów: sterowana losowość, tworzenie stanu testowego; usunięcie `console.*` i martwego kodu | testy są powtarzalne; zachowanie gry bez zmian |
| E1.3.2 ✅ | Współdzielone mutacje katalogów i `INITIAL_PLAYER` | po rozegraniu tur i zmianie celu katalogi są identyczne jak na starcie |
| E1.3.3 ✅ | Tworzenie gracza i finanse początkowe | zmiana zawodu przed startem przelicza pensję, koszty i gotówkę; pole „Zarobki” pokazuje pensję |
| E1.3.4 ✅ | Tożsamość umowy kredytowej i wygaszanie | każda umowa ma identyfikator; po ostatniej racie znika i nie jest pobierana |
| E1.3.5 ✅ | Wcześniejsza spłata, saldo i bilans | spłaca dokładnie wskazaną umowę; koszty utrzymania zostają; sumy odświeżają się od razu |
| E1.3.6 ✅ | Integralność tury | zdarzenia nieodmawialnego nie da się pominąć; każde rozstrzyga się dokładnie raz; klawisz nie kupuje przypadkowo |
| E1.3.7 ✅ | Wartość aktywów osobno od przepływów | majątek pokazuje wartość, przychody i koszty pokazują przepływy |
| E1.3.8 ✅ | Daty i pozostałe błędy techniczne | poprawne odliczanie do wypłaty i rok; spójne, nieucięte etykiety; losowanie kategorii i wagi bez zmian (decyzja w E1.4) |

Zabezpieczenie przed pominięciem zdarzenia przez przeładowanie strony zrobiono w E1.5, razem z zapisem.
