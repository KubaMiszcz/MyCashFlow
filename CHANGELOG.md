# Changelog

## [Niewydane]

Brak zmian.

## [0.2.10] — 2027-01-02

Pierwszy etap redesignu funkcjonalnego (E1.7/E1.8), [6418]. Bez zmian w ekonomii, kartach i formacie zapisu.

### Zmienione
- Nawigacja jest niższa: jeden wiersz na komputerze, dwa na telefonie; imię gracza prowadzi do jego danych (PT28).
- „Następny tydzień” jest pod planszą i zostaje na dole ekranu podczas przewijania; na telefonie po jego naciśnięciu plansza wraca na górę (PT28).
- Panel gracza: dane obok zdjęcia, bilans i cel pod nim. Kolumna wartości w tabelach jest tak wąska, jak najdłuższa kwota (PT29).
- Telefon: kafelki 2×2 z podsumowaniem, dotknięcie otwiera cały panel w oknie; niżej pełne panele w jednej kolumnie (PT30).
- Przycisk zbiorczej sprzedaży to „Wyprzedaj majątek” (PT31).

## [0.2.9] — 2027-01-02

Poprawki po playtestach, iteracja III [5834], [9276].

### Naprawione
- Okno kredytu otwierane z listy wydatków miało tylko spłatę całości, więc przy gotówce mniejszej niż cały dług mówiło „Za mało kasy”. Teraz pozwala spłacić 20, 40, 60, 80 lub 100% (PT26).

### Zmienione
- Okno kredytu: sześć przycisków w dwóch kolumnach (warianty spłaty i „Wróć”), z nową ratą i pozostałym długiem; kliknięcie spłaca od razu (PT27).
- Jedyny przycisk w stopce okna zajmuje całą szerokość (PT27).
- Sprzedaż z planszy: pola wyboru w panelu Majątek i przycisk z kwotą, bez potwierdzenia, z listą sprzedanych rzeczy po fakcie. Zastępuje ikonę sprzedaży i osobne okno wyboru (PT23).
- Favicona: stos banknotów, tymczasowo do redesignu (PT24).

### Sprawdzone
- Duże zakupy, np. „Używany samochód”, są dobrowolne; sprzedaż 80%, oferty 90–140% i harmonogram bez zmian (PT25).
- Zapisy 0.2.8 wczytują się bez zmiany formatu.

## [0.2.8] — 2027-01-02

Poprawki po playtestach, iteracja II [8164], [6274].

### Nowe
- Tura w hot-seat do wyboru: miesiąc, kwartał albo rok (domyślnie); widać, kto gra i ile tygodni zostało (PT16).
- Ikona sprzedaży na liście majątku i sprzedaż kilku rzeczy naraz („Sprzedaj majątek”) (PT18, PT20).
- Favicona: moneta ze znakiem zapytania, SVG i zapasowe ICO (PT13).
- GitHub Actions: lint, testy i build; dla tagów `v*` artefakt z plikami (PT22).

### Zmienione
- **Oferty odkupu** przychodzą według rocznego harmonogramu (1–3 w roku, średnio 1,875) zamiast 5% zdarzeń (PT19).
- **Enter** wykonuje główny przycisk karty, także zakup i sprzedaż; nadal nie bierze pożyczki (PT15).
- Kwoty na kartach zdarzeń i zakupów: przychód zielony, wydatek czerwony, pogrubione (PT17).
- Pomoc z wyróżnionymi nagłówkami i aktualnymi zasadami (PT21).
- Zapis w wersji 4; zapisy 0.2.7 wczytują się (hot-seat zostaje przy turach tygodniowych), a oryginał zostaje pod `jakzyc.save.v3`.

### Sprawdzone
- Zdarzenia i przymusowe zakupy są w całym katalogu nieodmawialne; odrzucić można tylko okazje i oferty (PT14).
- Odświeżanie po aktualizacji: pliki builda mają hash w nazwie, `index.html` jest sprawdzany na serwerze; aplikacja nie wymagała zmian. Zalecane nagłówki dla serwera — [README.md](README.md) (PT12).

## [0.2.7] — 2027-01-02

Poprawki po playtestach, iteracja I [6832], [7391].

### Nowe
- Pożyczka gotówkowa na otwartej karcie: gdy na okazję za gotówkę brakuje pieniędzy, można dobrać brakującą kwotę bez zamykania karty (PT01).
- Skróty klawiaturowe: spacja — następny tydzień, Enter — potwierdzenie tego, co nie jest wyborem, Escape — odrzucenie lub zamknięcie (PT02).
- Oferty odkupu rzeczy za 90–140% wartości jako karta zdarzenia (PT04).
- Rzeczy o nieznanej wartości: wartość losowana po zakupie i pokazana graczowi (PT10).
- Okazje w każdym przedziale od 100 do 100 000 zł: o nieznanej wartości, kolekcjonerskie i dochodowe (PT10).
- Nadpłata o 20, 40, 60, 80 lub 100% niespłaconego kapitału, z nową ratą przed potwierdzeniem (PT06).
- Raport: wykresy gotówki, zmiany miesięcznej, majątku netto i zadłużenia; tabele zwijane i przewijane (PT09).

### Zmienione
- Katalog: 85 → 155 kart; kwoty części zdarzeń losowane z przedziału albo liczone od pensji; koszty i dochody na kilka miesięcy; karta nie wraca przez 12 tygodni, dopóki są inne (PT07).
- Przyjemności i zakupy bez korzyści ekonomicznej są obowiązkowe; odrzucić można tylko okazje, kursy, inwestycje i oferty (PT05).
- **Nadpłata zmniejsza ratę, a liczba rat zostaje** (wcześniej skracała spłatę przy tej samej racie) (PT06).
- Następny tydzień można rozpocząć tylko z planszy gry (PT11).
- Rozstrzygnięte D11–D14: liczba opłat zgodna z opisem karty 216, neutralny tytuł karty 213, formy neutralne w tekstach, karta 146 nie zakłada dziecka.
- Zapis w wersji 3; zapisy 0.2.6 wczytują się, a oryginał zostaje pod `jakzyc.save.v2`.

### Naprawione
- Napis o wypłacie jest wyśrodkowany w pionie na pasku miesiąca (PT03).
- „Następny tydzień” nie jest już aktywny na ekranie danych gracza i innych ekranach poza planszą (PT11).
- Oprocentowanie bez błędu zaokrągleń („14%” zamiast „14,000000000000002%”).

## [0.2.6] — 2027-01-02

### Nowa ekonomia (E1.4–E1.6)
- Jeden limit kredytowy: 10 × stałe dochody + 80% wartości rzeczy na sprzedaż; bez limitu rat.
- Kredyty z ratami od pozostałego kapitału (10 / 12 / 14%), pożyczka gotówkowa w nowej zakładce „Bank”, nadpłaty i spłata całości.
- Automatyczny kredyt awaryjny, wymuszona sprzedaż przy niedoborze, bankructwo.
- Sprzedaż rzeczy za 80% wartości; utrata pracy na 1–3 wypłaty.
- Jedno losowanie kategorii na turę (15 / 10 / 35 / 15 / 25% spokojny tydzień) i nowy katalog kart z cenami na początek 2027 r.
- Konkretne zawody z pensjami na rękę (źródła w [ECONOMY.md](ECONOMY.md)).
- Wygrana za uzbieranie na marzenie (ostateczny warunek niżej), ekrany końca gry i przekazania tury, odpadanie w hot-seat.
- Raport: majątek netto, limit, odsetki, zobowiązania, zmiany i miesiące.
- Zapis w wersji 2 z migracją starych zapisów (dawne kredyty na starych warunkach, kopia oryginału).
- Po starcie gry nie można zmienić marzenia.
- Usunięta strona „Top 100” ze zmyślonymi wynikami.

### Po audycie kamienia milowego [6517]
- Wygrana wymaga `gotówka − niespłacony kapitał ≥ cena marzenia`; pasek postępu, plansza, raport, ekran końca gry i pomoc pokazują tę kwotę.
- Nowy katalog marzeń: 25 000–200 000 zł. Rozpoczęte i zapisane partie zachowują swoje cele.
- Zapis nie parsuje przed każdym zapisem własnego, niezmienionego tekstu (czas rósł z długością partii).
- Po wypłacie, po której trzeba coś sprzedać, nie ma zwykłej karty: obowiązkowy koszt mógł ogłosić bankructwo, zanim gracz mógł cokolwiek sprzedać. Bank i plansza mówią, ile brakuje.
- Karta obowiązkowa ma znaczek „bez możliwości odmowy” także wtedy, gdy kosztuje dopiero później (subskrypcje, utrata pracy).
- Marzenie wybrane z listy przetrwa przeładowanie, postać nie zostaje bez imienia, a opuszczone ekrany przestają śledzić stan gry.
- Bank pokazuje przy każdej rzeczy, ile co miesiąc przynosi albo kosztuje, zanim się ją sprzeda.
- Telefon: przycisk „Zapisz i zacznij grę” mieści się na ekranie, a „Następny tydzień” w menu nie zasłania „Banku”.
- W czasie bez pracy tabela przychodów pokazuje wypłatę jako wstrzymaną (0 zł), zgodnie z sumą.
- Pola imienia i wieku mają poprawne etykiety dla czytników ekranu; usunięta nieużywana metoda pomocnicza.
- Nowa symulacja sześciu strategii (ECONOMY.md) i raport AUDIT-MILESTONE-0.2.6.md.

### Naprawione
- Napis o wypłacie mieści się na pasku, nagłówki okien zawijają długie tytuły, pola własnego celu nie są ucięte na telefonie.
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
- E1.5 (część): lokalny zapis gry w przeglądarce z automatycznym zapisem i wznowieniem (także otwartej karty), przycisk „Nowa gra” z potwierdzeniem, komunikaty przy uszkodzonym, nowszym lub niedostępnym zapisie, historia operacji finansowych.
- E1.4: audyt koncepcyjny z symulacją balansu (bez zmian w grze).
- E1.3.1: testy obecnego zachowania silnika ze sterowaną losowością.
- Test pilnujący, że uruchomienie gry nie zmienia nazw w katalogu zdarzeń.

## [0.2.5] — stan przed wznowieniem prac
Gałąź `archive/pre-revival-0.2.5`, commit `a36aa11` (2022-02-05). Po nim na `develop` jest jeszcze `f61be42` (2022-02-13, dodanie TSLint). Wcześniejsza historia nie była opisywana wersjami — zob. `git log`.

---

# Backlog

Ta numeracja obowiązuje i zastępuje numerację z punktu 10 raportu audytu E1.1.

**Priorytety (2027-01-02, po 0.2.10):** gra dla jednej osoby i hot-seat na jednym urządzeniu — oba są częścią gry. Handel między graczami i multiplayer sieciowy odłożone. Pełny redesign, Capacitor i Google Play to osobne etapy.

| Etap | Zakres | Status |
|---|---|---|
| E1.0 | Wstępny przegląd | zakończony |
| E1.1 | Audyt techniczny i funkcjonalny | zakończony |
| E1.1a | Zabezpieczenie Git i stabilna baza | zakończony |
| E1.2 | Dokumentacja | zakończony |
| E1.3 | Naprawa silnika ekonomicznego i testy regresji | zakończony (8 z 8) |
| E1.3a | Modernizacja Angulara, Bootstrapa i zależności | zakończony |
| E1.4 | Zawody, zdarzenia, kredyty, marzenia i balans | wdrożone w 0.2.6–0.2.8; otwarte decyzje D1–D10, D15–D17 |
| E1.5 | Rozgrywka solo do końca, zapis i historia operacji | zakończony |
| E1.5a | Raport strategii finansowej | gotowy z wykresami; porównania — ewentualnie później |
| E1.6 | Hot-seat i handel | hot-seat z wyborem długości tury (0.2.8); handel i gra sieciowa odłożone |
| E1.7 | Redesign | etap funkcjonalny układu planszy w 0.2.10; kolorystyka, ilustracje i identyfikacja — do zrobienia |
| E1.8 | Responsywność mobilna | plansza gotowa na telefon (0.2.10); karty tygodnia, Bank i Raport do dopracowania |
| E1.9 | Dystrybucja Android / Google Play | wykonalność oceniona ([MODERNIZATION.md](MODERNIZATION.md)) |
| Epic II | Dodatkowy tryb i zdarzenia dla młodszych dzieci | odłożony |

## Następne kroki
1. Kolejne playtesty właściciela (nowy układ 0.2.10, zwłaszcza na telefonie), potem próbna gra z młodzieżą.
2. Ręczne wgranie builda na hosting i ustawienie nagłówków cache na serwerze ([README.md](README.md)) — robi właściciel.
3. Decyzje D1–D10 i D15–D17.
4. E1.7 redesign razem z E1.8; warto wcześniej rozstrzygnąć D10.
5. E1.9 dystrybucja.
6. Automatyczne wdrażanie: wymaga runnera albo innego bezpiecznego dostępu do serwera w sieci prywatnej; dziś w repozytorium nic takiego nie ma.

## Otwarte decyzje właściciela
Szczegóły D1–D10 w [audytu 0.2.6](AUDIT-MILESTONE-0.2.6.md), punkty 5 i 7, oraz w [CONCEPTS.md](CONCEPTS.md), punkt 10; D15–D17 w [ECONOMY.md](ECONOMY.md). Do czasu decyzji obowiązuje obecne zachowanie.

| Nr | Sprawa | Propozycja |
|---|---|---|
| D1 | Bank dostępny tylko między tygodniami (przy karcie tylko pożyczka na brakującą część okazji) | potwierdzić |
| D2 | Subskrypcje kończą się same, bez rezygnacji | potwierdzić |
| D3 | Pensja startowa nie spada poniżej minimalnej | potwierdzić |
| D4 | Odpadanie i wygrana w grze wieloosobowej | potwierdzić |
| D5 | Własne marzenie dowolnie tanie (wygrana w pierwszym tygodniu) | minimum 20 000 zł albo ostrzeżenie |
| D6 | Tydzień niewypłacalności bez karty (przepadają wtedy urodziny) | potwierdzić |
| D7 | Rzeczy kupione za pożyczone powiększają limit; z pożyczką na karcie łatwiej to wykorzystać | do oceny |
| D8 | Pożyczka spłacona przed wypłatą nic nie kosztuje | przyjąć jako uproszczenie albo zmienić |
| D9 | Płace: grupy Magazyniera i Dozorcy, szacunek Listonosza, mediany niepotwierdzone w GUS | sprawdzić u źródła i poprawić ([ECONOMY.md](ECONOMY.md)) |
| D10 | Opłacalność inwestowania: dochody poniżej 2% ceny przy kredycie 0,83% miesięcznie | zdecydować: dźwignia ma się opłacać czy być ryzykiem |
| D15 | Starsze okazje spekulacyjne (karty 301–306) dają dodatni średni zysk nawet przy natychmiastowej sprzedaży | obniżyć wyniki do poziomu nowych kart (114–120% ceny) |
| D16 | Ostrożna gra przy niskich pensjach przyspieszyła: o 5–15% w 0.2.7 i o kolejne 5–10% w 0.2.8 (częstsze oferty odkupu) | ocenić w playtestach |
| D17 | Gra impulsywna: w 10 lat bankrutuje Dozorca 37%, Dyrektor 3% (w 0.2.7: 50% i 5%) | ocenić w playtestach |

## Redesign (E1.7) — ergonomia ekranu głównego (PT08)
Odłożone z 0.2.7; na razie rozwiązaniem są skróty klawiaturowe.
- Nowy nagłówek.
- Rozmieszczenie głównych przycisków.
- Rozważyć duży przycisk „Następny tydzień” przy dolnej krawędzi.
- Ergonomia dla myszy, klawiatury i dotyku.
- Przyciski i stopka nie mogą zasłaniać tabel.

## Zalecenia UX i redesignu (E1.7, E1.8)
- Telefon: „Następny tydzień” stale widoczny, zwarte i zamykane menu, kwoty bez łamania „PLN”, lista zawodów nieucięta.
- Po decyzji pokazać skutek: miesięczny przyrost lub ubytek, wynik kursu, wartość rzeczy na handel.
- Przy pasku marzenia: „po sprzedaży rzeczy miałbyś…” i trend z ostatnich miesięcy.
- Przy wyborze marzenia: orientacyjny czas dla wybranego zawodu.
- Komunikat o wyniku spłaty i sprzedaży; powód odmowy przy błędnej kwocie (dziś nadpłata po cichu nic nie robi, a zła cena marzenia jest zastępowana ceną z katalogu).
- Po przeładowaniu zostawać na tym samym ekranie.
- Własne okno potwierdzenia „Nowa gra” zamiast `confirm()` przeglądarki.
- Po edycji własnego celu lista nie powinna pokazywać nazwy z katalogu.
- Rozsądny zakres wieku (dziś dowolna dodatnia liczba całkowita).
- Zapisywać zmianę imienia od razu.
- Jeden zapis waluty („zł” albo „PLN”); usunąć powtórzone identyfikatory `basic-addon` na ekranie gracza.

## Dług techniczny ([audytu 0.2.6](AUDIT-MILESTONE-0.2.6.md), punkt 6)
- Przy następnych zasadach wydzielić z `GameService` skutki kart i kredyty do `finance/`.
- Ekran gracza: formularz na kopii i jawna metoda zapisu zamiast edycji stanu przez `ngModel`.
- `player$` publikuje ten sam zmienny obiekt — uporządkować przed `OnPush` lub signals.
- Usługa nie powinna zlecać otwierania okien (`showInfoCardE$`, `showNextTurnModalE$`).
- Przed wersją mobilną zmierzyć rozmiar i czas zapisu długiej partii na 8 osób (zapis trzyma całą historię).
- Walidacja zapisu sprawdza tylko pola potrzebne silnikowi.
- Budżet paczki: nie podnosić ponad 900 kB; przyciąć Font Awesome i Bootstrapa, cel poniżej 800 kB.
- Sumowanie list powtórzone w trzech miejscach.

## Do sprawdzenia
- Karta tygodnia na małym telefonie: pięć kategorii zajmuje tyle miejsca, że przyciski karty są pod krawędzią ekranu.
- Czy spłata i sprzedaż bez potwierdzenia nie prowadzą do przypadkowych kliknięć, zwłaszcza na telefonie.
- Czy 1–3 oferty odkupu w roku to dobre tempo (ponad dwa razy więcej niż w 0.2.7).
- Czy rok jako domyślna tura w hot-seat nie każe pozostałym czekać za długo.
- Czy obowiązkowe przyjemności nie odbierają poczucia wyboru.
- Prawdziwy telefon i obsługa dotykiem, czytnik ekranu.
- Kalibracja częstotliwości kart i kwot po grze z prawdziwymi graczami.

## Przyszłe funkcje (po decyzji o zasadach)
Zmiana zawodu, rezygnacja z subskrypcji, lokaty, pożyczki znajomym, hipoteka, ubezpieczenia (CONCEPTS.md, punkt 11), zdarzenie losowe z odszkodowaniem (np. kradzież rzeczy — wycena i usunięcie rzeczy jak przy ofercie odkupu, ale bez wyboru). Bez ewidencji samochodu i sprzętów tylko na potrzeby losowania awarii.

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
