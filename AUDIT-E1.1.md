# E1.1 — Audyt JakZyc-MyCashFlow (2027-01-01)

> **Errata (E1.3.1).** Podany w punktach 5 i 6 rozkład kategorii (48/8/24/20%) jest **błędny**: zmierzono samą funkcję losującą kategorię, a gra wywołuje ją osobno dla każdej karty katalogu. Faktycznie jest ok. **22% małych okazji, 9% dużych, 45% zdarzeń, 23% zakupów**. Zaburza to też szacunki kosztów z punktu 6: zdarzenia obciążają gracza mocniej (ok. −300 zł miesięcznie), zakupy również (ok. 2400 zł).

Oznaczenia: **[U]** potwierdzone uruchomieniem, **[K]** wynika z lektury kodu, **[P]** przypuszczenie lub ocena.
Poza tym raportem nie zmieniono żadnego pliku w repozytorium i nie utworzono commitów. Buildy i testy wykonano na kopii w katalogu tymczasowym.

## 1. Git

### Stan
| Gałąź | Commit | GitHub |
|---|---|---|
| `develop` (aktualna) | `f61be42` add tslint | zgodna (wypchnięto 2 commity: `a36aa11`, `f61be42`) |
| `master` (domyślna na GitHubie) | `ee4e991` | zgodna; 52 commity za `develop` |
| `add_next_turn` | `18c75f9` | wypchnięta jako nowa gałąź (commity były już na GitHubie w historii `develop`) |

Wykonano `fetch`, potem zwykły `push` (bez force). Nie było konfliktów, stashy, tagów ani plików untracked.

### Niezacommitowane zmiany (nienaruszone)
| Plik | Zmiana | Rekomendacja |
|---|---|---|
| `package.json`, `package-lock.json` | TypeScript 4.5.5 → 4.3.5 | **Zachować** — bez tego build nie przechodzi |
| `event-type.model.ts` | porządki pod tslint, zbędny import `ALL_EVENTS_LIST` | zachować bez importu |
| `game.service.ts` | kod diagnostyczny | **nie commitować** (patrz P0-5) |

### `add_next_turn`
Cztery commity (`f6f0dc0`, `23b5f4f`, `67cf806`, `18c75f9`): modal „Nowy tydzień” z animacją losowania kategorii i kartą zdarzenia oraz zmiana nazwy `info-card` na `info-card-modal`. Całość scalono do `develop` 28.01.2022 (`6fe3aa2`, `541b84f`, `879f08d`) i dalej rozwinięto. Gałąź nie ma żadnego commita spoza `develop`, więc nie pozostała w niej funkcjonalność do odzyskania. Gałęzi nie usuwać.

### Rekomendacja gałęzi (do wykonania po akceptacji)
`archive/pre-revival-0.2.5` na **`a36aa11`**, nie na `f61be42`:
- `a36aa11` ma wersję 0.2.5, TypeScript 4.3.5 i **buduje się** po `npm ci` [U];
- `f61be42` (czubek `develop`) też ma 0.2.5, ale **build produkcyjny się wywraca** [U]. Jego dodatki (tslint) zostają w historii `develop`.

```powershell
git branch archive/pre-revival-0.2.5 a36aa11
```
```powershell
git push -u origin archive/pre-revival-0.2.5
```
```powershell
git switch -c release/0.2.6 develop
```

Niezacommitowane zmiany przejdą na `release/0.2.6`. Nie będzie ich w archiwum.

## 2. Wcześniejsze ustalenia (README, `description.xlsx`)

`Readme.md` (główny) zawiera tylko: „events / szkolenie”.

`JakZyc/README.md` — notatki autora nad standardowym tekstem Angular CLI:
- serwis/pipe tłumaczeń (i18n);
- specjalne zdarzenie zmiany pracy;
- API dla Top 100;
- ręczne spłacanie kredytów (częściowo zrobione);
- czy zdarzenie „kupiec”;
- usunąć `rejectable`, deal jako `IDeal` domyślnie odrzucalny;
- cel jako pasek postępu w przycisku „następny tydzień”;
- układ karty informacyjnej jak karty zdarzenia;
- dokończyć przeliczanie tury;
- ukryć „nowy tydzień” podczas tworzenia gracza.

`description.xlsx`, arkusz 1:
- **Małe okazje:** szkolenia 100/500/1000, kolekcja monet 5000, obrazy 1000–5000, pożyczki komuś 100/500/1000.
- **Duże okazje:** działki, mieszkania, domy, auta, garaże (5 tys. – 1 mln), pożyczki komuś 10/20/50 tys.
- **Na plus:** urodziny 500, podwyżki po szkoleniach 10/20/30%, lepsza praca +10/20/30%, wyprzedaż 100–500, fuchy 100–1000.
- **Na minus:** rozrywka 50–200, wesele/komunia/urodziny/pogrzeb 500, gorsza praca −10/20/30%, mandaty, naprawy, choroby, **strata pracy na 1 turę**.
- **Zakupy:** od gry za 50 do superauta za 15 000. Kolumna „%” jest pusta.

Arkusz 2 (karta gracza): imię, zawód, wypłata; wydatki miesięczne (czynsz, auto, kredyty); przychody (wynajem, fuchy?, pożyczki?).

**Niezaimplementowane z arkusza:** podwyżki po szkoleniach, zmiana i strata pracy, pożyczanie innym, czynsz jako osobny koszt.

## 3. Stan projektu

### Architektura
Angular 12.2, jeden `AppModule`, routing (gra, dane gracza, Top 100, pomoc). Cała logika w `GameService` (stan w `BehaviorSubject`, obiekty mutowane w miejscu), parametry w `GameSettingsService`, katalogi danych jako stałe w `models/`. Bez backendu i bez zapisu stanu. Aplikacja jest mała i da się ją bezpiecznie przebudowywać, ale logika miesza się ze stanem UI i nie ma testów.

### Działa
- Losowy gracz: imię, zawód, wynagrodzenie ±20%, wiek 20–50, marzenie [U].
- Tura = tydzień, 4 tury = miesiąc, 48 tygodni = rok; wypłata i koszty co 4 tury [U].
- Losowanie kategorii i karty z animacją [U].
- Przyjęcie/odrzucenie okazji, zakupy, kredyt przy braku gotówki [U].
- Przychody i koszty cykliczne z aktywów; listy i bilans miesięczny [U].
- Karta informacyjna pozycji i wcześniejsza spłata kredytu (z błędami) [U].
- Prezent urodzinowy raz w roku gry [U].

### Częściowo
- **Tworzenie gracza:** formularz istnieje, ale wybory nie przeliczają finansów.
- **Marzenie:** wybór i własny cel, bez sprawdzania realizacji.
- **Top 100:** pięć sztucznych wpisów.
- **Pomoc:** szkic kilku haseł.
- **Majątek:** lista jest, wartości są błędne; nie można niczego sprzedać.
- **Szkolenia:** kosztują, nic nie dają.

### Brakuje
Zakończenia gry (sukces, bankructwo), nowej gry bez przeładowania, zapisu i wznowienia, historii operacji, utraty i zmiany pracy, limitu zadłużenia, reguł ujemnego salda, raportu, hot-seat i handlu.

## 4. Uruchomienie, build, testy [U]

| Próba | Wynik |
|---|---|
| `npm ci` (Node 16.20.2) na HEAD | przechodzi (1343 pakiety) |
| `ng build` na HEAD | **BŁĄD:** Angular wymaga TypeScript `<4.4.0`, jest 4.5.5 |
| `ng build` z niezacommitowanymi zmianami | przechodzi; 578 kB, ostrzeżenie o budżecie 500 kB |
| `ng build` na `a36aa11` | przechodzi |
| Node 24.21.0 (domyślny w systemie) | **BŁĄD** `ERR_OSSL_EVP_UNSUPPORTED`; z `NODE_OPTIONS=--openssl-legacy-provider` przechodzi |
| Node 14.21.3 | build deweloperski przechodzi |
| `ng serve` (Node 16) | działa |
| `ng test` (ChromeHeadless) | 4 testy: 3 przechodzą, **1 nie** (szablonowy test Angular CLI szuka „JakZyc app is running!”); błędy `NG0304` o niezadeklarowanych komponentach |
| `tslint` | liczne naruszenia (331 linii wyjścia) |
| `npm audit --omit=dev` | 15 podatności: 2 krytyczne, 9 wysokich, 2 średnie, 2 niskie |

Testów logiki gry nie ma.

## 5. Błędy

Scenariusze sprawdzano w przeglądarce; część stanów wymuszono przez serwis gry (wybrane zdarzenie, ustawione saldo).

### P0 — psują rozgrywkę lub build

| # | Błąd | Gdzie |
|---|---|---|
| 1 | **Spłacony kredyt nigdy nie znika.** Po 12 ratach licznik stoi na `0mc`, rata nadal jest pobierana [U] | `game.service.ts` `updateLoans`, `applyPayday` |
| 2 | **Wcześniejsza spłata działa błędnie.** Przy dwóch kredytach na tę samą rzecz płaci się jeden, znikają oba. Gdy pozycja „utrzymanie” stoi na liście przed kredytem, znika ona za 0 zł, a kredyt zostaje [U] | `payLoanForEvent` (szuka po `relatedEventId`, usuwa po nazwie) |
| 3 | **Zamknięcie modalu omija skutki.** „×” i kliknięcie w tło zamykają turę bez pobrania wydatku, także obowiązkowego (choroba, zakup). Przepada też prezent urodzinowy. Data i wypłata są już naliczone [U] | `next-turn-modal.component.*` |
| 4 | **HEAD nie buduje się** [U] | `package.json`, `package-lock.json` |
| 5 | **Tylko w niezacommitowanym kodzie:** dopisuje `xxxxxxxxxxx` do nazwy losowego zdarzenia [U]; losuje indeks z listy 76 elementów, a odczytuje z listy 72, więc w ok. 5% startów konstruktor rzuci wyjątek [K] | `game.service.ts` (konstruktor) |

### P1 — błędne finanse lub decyzje

| # | Błąd | Gdzie |
|---|---|---|
| 6 | Klawiatura: Spacja/Enter **kupuje** (np. kawalerkę za 150 tys. na kredyt), Tab **odrzuca** okazję, Escape akceptuje zdarzenie obowiązkowe [U: Spacja, Tab, Escape] | `onKeyPressed` |
| 7 | Zmiana zawodu nie zmienia wypłaty, kosztów ani salda (Dyrektor z pensją nauczyciela) [U] | `player-info-page.component.ts` |
| 8 | Własny cel nadpisuje pozycję w katalogu marzeń [U]; `INITIAL_PLAYER` i katalogi (zawody, zdarzenia) są mutowane [K] | `player-info-page`, `createNewPlayer` |
| 9 | „Majątek” dla okazji pokazuje miesięczny przepływ zamiast wartości (kawalerka = 1500, auto = −500); zakupy konsumpcyjne liczą się w pełnej cenie [U] | `convertEventToNewlyAddedIncome` |
| 10 | Kredyt bez limitu i oceny zdolności: 165 000 na 12 rat po 13 750 przy pensji 4900 [U]. `loanDefaultDurationForBigDeal` nieużywane [K] | `createNewLoan` |
| 11 | Po spłacie kredytu sumy i bilans nie są odświeżane [K] | `payLoanForEvent` |
| 12 | Brak końca gry; ujemne saldo bez konsekwencji [U] | `game.service.ts` |
| 13 | Odświeżenie strony kasuje grę [K] | — |
| 14 | Build wymaga starego Node lub obejścia; brak `.nvmrc`/`engines` [U] | konfiguracja |

### P2 — mniejsze

- Rozkład kategorii to ok. 48/8/24/20% zamiast wag 46/8/23/23 (`random(0.001, suma − 1)`) [U].
- Pole „Zarobki” w danych gracza pokazuje cenę marzenia [U].
- „Wypłata za N dni” zaniża o 1 dzień [K].
- Nazwa kredytu zbiera kolejne spacje co miesiąc [U].
- Top 100 pokazuje we wszystkich wpisach bieżącego gracza (wspólna referencja) [K].
- Zmiana wieku na starcie przesuwa wyświetlany rok [K].
- „Zapisz i zacznij nową grę” nie zaczyna nowej gry [K].
- Obrazki z `placekitten.com` się nie ładują; ucięte etykiety formularza i zawijane nagłówki [U].
- Stopka pokazuje v.1.0.0, pakiet 0.2.5 [U].
- Ładowane są **dwa Bootstrapy**: 4.6.1 z SCSS i 5.1.3 z CDN; Font Awesome z CDN dwukrotnie [K].

### Obliczenia — co jest poprawne
Bilans wypłaty (przychody + ujemne koszty) i rata (`cena × 1,1 / 12`) liczą się zgodnie z kodem [U]. Wielokrotny zakup tej samej rzeczy jest dozwolony i dubluje przychód [U]. Reguła gotówki: zakup za gotówkę tylko, gdy cena jest **mniejsza niż połowa salda**; inaczej **cała** kwota idzie na kredyt, nawet gdy gracza stać [U]. Czy to zamierzone — do decyzji.

## 6. Dane zdarzeń i balans (przegląd techniczny)

Pełny audyt koncepcyjny zawodów, zdarzeń, marzeń i kwot to osobne zadanie (E3).

| Kategoria | Pozycji | Udział tur [U] | Uwagi |
|---|---|---|---|
| Małe okazje | 7 | ~48% | same koszty bez efektu |
| Duże okazje | 18 | ~8% | jedyne źródło przychodu pasywnego |
| Zdarzenia | 29 (+2 urodzinowe) | ~24% | 6 na plus, 23 na minus |
| Zakupy | 18 | ~20% | **nie można odmówić** |

- Wartości oczekiwane z katalogu [K]: przymusowe zakupy średnio ok. 2600 zł, czyli ok. **2000 zł miesięcznie**; zdarzenia netto ok. −170 zł. Dozorcy po kosztach stałych (50% pensji) zostaje ok. 1000 zł, więc spirala długu jest niemal pewna [P].
- Nieruchomości dają gwarantowane 0,5–10% miesięcznie, bez pustostanów i kosztów; działka RODOS zwraca się w 10 miesięcy. To sprzeczne z założeniem, że gra nie polega na takich zyskach.
- Nazwy i opisy są robocze („Auto1”), są duplikaty, brak pustych tygodni.

## 7. Gotowość na przyszłe funkcje

| Funkcja | Obecny model | Potrzebne |
|---|---|---|
| **Raport strategii** (opcjonalny) | **nie wystarcza**: tylko bieżący stan, bez historii i decyzji | dziennik operacji (tydzień, typ, kwota, decyzja, saldo po), migawki miesięczne, kredyt z kapitałem i odsetkami, aktywo z ceną, wartością i przepływem, kategorie kosztów |
| **Zapis i wznowienie** (`localStorage`) | brak; dane dają się serializować [P] | jeden obiekt stanu z wersją schematu, w tym **oczekujące zdarzenie** (by przeładowanie go nie omijało); katalogi niemutowalne |
| **Utrata pracy na 1–3 miesiące** | brak stanu zatrudnienia | `{zatrudniony, pozostałeMiesiące}`; wypłata pomijana, koszty naliczane, potem powrót w zawodzie |
| **Hot-seat i handel** | jeden gracz w serwisie | `GameState` z listą graczy, kolejnością i ofertami jako obiektami |

Raport nie powinien zmieniać podstawowego przebiegu gry: osobny ekran na żądanie. Warto jednak **zapisywać historię od początku**, bo nie da się jej odtworzyć wstecz.

## 8. Jakość kodu, zależności, modernizacja

**Zbędny i diagnostyczny kod:** `console.log`/`console.trace` w `game.service.ts`, `helper.service.ts`, `game-board`, `info-card-modal`; `sumValuesWithLodash_CHECKIFWORKS`, `getRandomWithPrecision`, `deal.model.ts` (`dummyAdded`), nieużywane pola i enumy, zakomentowane bloki, dwa pliki `tslint.json`, `codelyzer` w zależnościach produkcyjnych, `@typescript-eslint` bez ESLint, nieużywany pakiet Font Awesome.

**Wiek zależności:** Angular 12 od dawna bez wsparcia (aktualnie 22.3), TSLint porzucony, Bootstrap 4 bez wsparcia. Ryzyko to głównie coraz trudniejsze uruchomienie; ekspozycja na podatności w lokalnej, statycznej grze jest niewielka [P].

### Angular — **zostać** [P]
Zespół zna kod, gra pasuje do SPA, a zmiana frameworka nic nie daje edukacyjnie.

Kolejność:
1. Ustabilizować na 12 i dodać testy logiki.
2. Przenieść aplikację do **świeżego szkieletu Angular 22** (mała liczba komponentów). Logikę najpierw wydzielić do czystego TypeScriptu.

Alternatywa: `ng update` po jednej wersji głównej. Bardziej przyrostowa, ale to 10 kroków z migracjami [P]. Angular 22 wymaga Node `^22.22.3 || ^24.15.0 || >=26`; zainstalowany 24.21.0 spełnia warunek.

### Bootstrap — **przejść na 5.3, jedno źródło** [P]
Już teraz działa mieszanka 4 i 5. Docelowo Bootstrap 5.3 i zgodny `ng-bootstrap` z npm, bez CDN (gra zadziała offline). Do zmiany m.in. `ml-/mr-` → `ms-/me-`, `.close` → `.btn-close`, `custom-select` → `form-select`, usunięcie `input-group-prepend`. Zrobić razem z aktualizacją Angulara, bo `ng-bootstrap` wiąże obie wersje. Angular Material nie daje tu przewagi przed redesignem.

## 9. Dokumentacja — propozycja

| Plik | Zawartość |
|---|---|
| `README.md` (jeden, w korzeniu) | czym jest gra, wymagania, uruchomienie, build, testy, linki |
| `AGENTS.md` | zasady pracy: gałęzie, komendy weryfikacji, czego nie zmieniać bez zgody |
| `ARCHITECTURE.md` | moduły, model stanu, przepływ tury, zapis, decyzje techniczne |
| `CHANGELOG.md` | zmiany od 0.2.5 |
| `CONCEPTS.md` | cel edukacyjny i odbiorcy; czas (tydzień/miesiąc/rok); gracz, zawody, marzenia; dochody i koszty; okazje, zakupy, zdarzenia; gotówka, płynność, kredyt; praca i jej utrata; koniec gry i sesje bez limitu czasu; niuanse; **na końcu** pomysły (raport, hot-seat, handel, i18n, Top 100, „kupiec”) |

Notatki z obu README przenieść do `CONCEPTS.md`; `description.xlsx` zachować jako źródło historyczne.

## 10. Dalsze prace

| Zadanie | Kryteria odbioru |
|---|---|
| **E1.2** Zabezpieczenie bazy | obie gałęzie istnieją; archiwum na GitHubie wskazuje `a36aa11`; zmiany użytkownika zachowane |
| **E1.3** Powtarzalny build | `npm ci`, build i testy przechodzą z czystego klonu; wersja Node zapisana w repo |
| **E1.4** Usunięcie diagnostyki i martwego kodu | brak `console.*` i kodu `xxx`; build i testy zielone; zachowanie bez zmian |
| **E1.5** Kredyty (P0-1, 2; P1-11) | testy: rata znika po 12 płatnościach; spłata usuwa dokładnie wskazany kredyt; sumy aktualne |
| **E1.6** Integralność decyzji (P0-3; P1-6) | modalu nie da się zamknąć bez decyzji; klawiatura nie kupuje przypadkowo |
| **E1.7** Start gry i majątek (P1-7, 8, 9) | zawód przelicza finanse; katalogi niezmienne; majątek pokazuje wartość |
| **E1.8** Dokumentacja | pięć plików wg pkt 9 |
| **E2** Angular i Bootstrap 5 | funkcje jak przed migracją; bez CDN; Node bez obejść |
| **E3** Audyt koncepcyjny i balans | zatwierdzone zasady w `CONCEPTS.md` (odmowa zakupu, reguła gotówki, limit długu, koniec gry, zyski z aktywów); symulacja pokazuje, że rozsądna gra nie kończy się długiem dla żadnego zawodu |
| **E4** Zapis i historia operacji | wznowienie po zamknięciu przeglądarki, także z oczekującym zdarzeniem |
| **E5** Praca: utrata i zmiana | 1–3 miesiące bez pensji przy kosztach stałych; testy |
| **E6** Raport strategii | opcjonalny ekran dostępny w każdej chwili: kondycja, trendy, zobowiązania, skutki decyzji; wartościowy po ok. 10 minutach gry |
| **E7** Hot-seat i handel | min. 2 graczy, przekazanie okazji, zapis całej partii |
| **E8** Redesign, potem mobile | osobny zakres |

Kolejność: E1.2 → E1.3 → E1.4 → E1.5 → E1.6 → E1.7 → E1.8 → E2 → E3 → E4 → E5 → E6 → E7 → E8. E3 można prowadzić równolegle z E2.
