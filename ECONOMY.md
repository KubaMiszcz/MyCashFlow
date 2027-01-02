# Dane ekonomiczne gry (stan na początek 2027 r.)

Skąd wzięły się liczby w grze i jak je przeliczyć ponownie. Same reguły opisuje [CONCEPTS.md](CONCEPTS.md).

**To są szacunki na potrzeby gry, nie statystyki GUS za 2027 r.** Gra nie modeluje inflacji, waloryzacji pensji, zmiennych stóp ani podatków — kwoty są stałe przez całą partię.

## Pensje

### Co jest sprawdzone, a co nie (stan 2027-01-02)

| Element | Stan |
|---|---|
| Mediany brutto z października 2024 r. | **niesprawdzone u źródła** — z opracowań wtórnych |
| Przypisanie zawodów do grup klasyfikacji | sprawdzone w urzędowym tekście [KZiS, Dz.U. 2018 poz. 227](https://api.sejm.gov.pl/eli/acts/DU/2018/227/text.html); dwie rozbieżności opisane niżej |
| Płaca minimalna 2027 (4950 zł brutto) | [rozporządzenie, Dz.U. 2026 poz. 1213](https://eli.gov.pl/eli/DU/2026/1213/ogl/pol) |
| Przeliczenie na 2027 r. i na rękę | przeliczone ponownie, wszystkie 13 kwot się zgadza |

### Źródło i przeliczenie

1. Mediany wynagrodzeń brutto z badania GUS [„Struktura wynagrodzeń według zawodów za październik 2024”](https://stat.gov.pl/obszary-tematyczne/rynek-pracy/pracujacy-zatrudnieni-wynagrodzenia-koszty-pracy/struktura-wynagrodzen-wedlug-zawodow-za-pazdziernik-2024-r-,4,12.html) (publikacja z 10.02.2026). Serwisy GUS (`stat.gov.pl`, `bdl.stat.gov.pl`) odpowiadały błędem 503 zarówno przy wdrażaniu, jak i przy audycie, więc wartości pochodzą z [zarobkistatystyki.pl](https://zarobkistatystyki.pl/analizy/top-100-zawodow-2024), który powołuje się na tablicę 13 tej publikacji. To jedno źródło wtórne — **nie traktować tych liczb jako potwierdzonych statystyk**.
2. Przeliczenie na 2027 r.: `brutto 2027 = brutto 2024 × 4950 / 4300` (płaca minimalna na 2027 r. do płacy minimalnej z października 2024 r.).
3. Na rękę, dla typowej umowy o pracę: wiek powyżej 26 lat, bez PPK, składki pracownika 13,71%, zdrowotna 9% od (brutto − składki), PIT 12% (32% powyżej 120 000 zł rocznie), koszty uzyskania 250 zł i kwota zmniejszająca 300 zł miesięcznie, średnia z roku. Zapowiadana zmiana progów PIT na 2027 r. [została zawetowana](https://inwestowanie.edu.pl/artykuly/pit-2027-nowe-progi/) (źródło wtórne), więc przyjęto 12% / 32% i próg 120 000 zł.
4. Zaokrąglenie do 100 zł. Składki pracodawcy nie są odejmowane — pensja w grze to przelew na konto.

| Zawód w grze | Grupa użyta w grze | Mediana brutto X 2024 | Brutto 2027 | Na rękę w grze |
|---|---|---:|---:|---:|
| Dozorca w sklepie | 541 pracownicy usług ochrony ⚠ | 4674 | 5381 | 4000 |
| Kasjer w supermarkecie | 523 kasjerzy i sprzedawcy biletów | 5064 | 5829 | 4300 |
| Sprzedawca w sklepie | 522 pracownicy sprzedaży w sklepach | 5073 | 5840 | 4300 |
| Listonosz | **szacunek** (zob. niżej) | — | 5600 | 4100 |
| Magazynier | 933 proste prace magazynowe ⚠ | 6000 | 6907 | 5000 |
| Kierowca ciężarówki | 833 kierowcy ciężarówek i autobusów | 7316 | 8422 | 6100 |
| Architekt | 216 architekci, geodeci i projektanci | 7802 | 8981 | 6500 |
| Nauczyciel matematyki | 233 nauczyciele szkół ponadpodstawowych | 9447 | 10875 | 7700 |
| Inżynier budownictwa | 214 inżynierowie | 9728 | 11199 | 8000 |
| Pielęgniarka | 222 pielęgniarki | 10651 | 12261 | 8600 |
| Inżynier automatyk | 215 inżynierowie elektrotechnologii | 11478 | 13213 | 9100 |
| Lekarz | 221 lekarze | 15451 | 17787 | 11400 |
| Dyrektor firmy | 112 dyrektorzy generalni i zarządzający | 18230 | 20986 | 13100 |

### Rozbieżności z klasyfikacją — do decyzji właściciela

- **Magazynier** ma w KZiS kod 432103, czyli grupę 432 (mediana 6240 zł → ok. 5200 zł na rękę), a gra bierze grupę 933 (prace proste). Albo zmienić pensję na 5200, albo nazwę na „Pracownik magazynu”.
- **Dozorca** (962902) należy do grupy 962 (prace proste), a gra bierze ochronę (541; tam „pracownik ochrony fizycznej”, 541307). Albo zmienić nazwę na „Ochroniarz w sklepie”, albo sprawdzić medianę grupy 962.
- **Listonosz** (441203) należy do grupy 441 „pozostali pracownicy obsługi biura” (6531 zł → ok. 5500 zł na rękę), ale to grupa bardzo mieszana, więc zostaje ostrożniejszy szacunek 4100 zł.
- **Inżynier automatyk** może być w grupie 215 („elektryk automatyk”, 215104 — tak jest w grze) albo 214 („automatyki i robotyki”, 214903).

Postaci mogą mieć wieloletnie doświadczenie; systemu kariery nie ma.

### Rozrzut

Na starcie pensja jest losowana w granicach ±20% kwoty z tabeli (reguła sprzed 0.2.6), ale nie spada poniżej **3700 zł** — płacy minimalnej 4950 zł brutto na rękę. Wybór zawodu na ekranie daje kwotę z tabeli (a dla wylosowanego zawodu — wylosowaną).

## Koszty życia i ceny

- Stałe wydatki domowe: 50% pensji startowej (reguła sprzed 0.2.6, bez zmian).
- Ceny na kartach to **szacunki typowych cen brutto**, bez osobnego źródła dla każdej pozycji. Zakres: od ok. 100 zł (drobna naprawa) do kilkudziesięciu tysięcy (duże okazje).

## Marzenia

Kwoty są **szacunkami do gry**, bez osobnego źródła. Dobrane tak, żeby były rozpoznawalne dla młodych graczy i osiągalne w jednej partii.

| Marzenie | Kwota | Z czego się składa (szacunek) |
|---|---:|---|
| Wyprawa do Japonii, 2 osoby, 2 tygodnie | 25 000 | loty 9000, noclegi 7000, pociągi 3600, jedzenie 4200, reszta 1200 |
| Własne studio muzyczne | 50 000 | przygotowanie pokoju 12 000, komputer i interfejs 12 000, mikrofony i monitory 11 000, instrumenty 10 000, reszta 5000 |
| Podróż dookoła świata, pół roku, 1 osoba | 100 000 | loty 20 000, noclegi 45 000, jedzenie 21 600, przejazdy, wizy i ubezpieczenie 13 400 |
| Wymarzony samochód | 120 000 | nowe auto klasy średniej |
| Kawiarnia z grami planszowymi | 200 000 | remont lokalu 90 000, wyposażenie 55 000, gry 15 000, zapas na start 40 000 |

## Kredyty

| Rodzaj | Oprocentowanie roczne |
|---|---:|
| Zakupowy (karty) | 10% |
| Gotówkowy (z Banku) | 12% |
| Awaryjny (automatyczny) | 14% |

Punkt odniesienia: średnie oprocentowanie nowych kredytów konsumpcyjnych w listopadzie 2026 r. wyniosło 9,53% (RRSO 10,21%) według [opracowania danych NBP](https://finwire.pl/artykuly/sprzedaz-hipotek-listopad-2026-rosnie-szybciej-niz-portfel). Stawki gry są uproszczone i stałe, bez prowizji.

| Kwota | Liczba rat |
|---|---:|
| do 1000 zł | 3 |
| do 3000 zł | 6 |
| do 8000 zł | 12 |
| do 20 000 zł | 24 |
| do 50 000 zł | 36 |
| powyżej | 48 |

Odsetki za miesiąc = kapitał × oprocentowanie / 12, zaokrąglone do złotego. Rata jest równa i zaokrąglona w górę; żadna płatność, także ostatnia, jej nie przekracza.

## Symulacja balansu (0.2.6)

Skrypt [JakZyc/tools/balance-simulation.spec.ts](JakZyc/tools/balance-simulation.spec.ts) (instrukcja w nagłówku): prawdziwy silnik, 200 partii na wariant, do 10 lat gry (480 tygodni), pensja katalogowa. Te same ziarna dają te same wyniki.

Strategie: **ostrożna** — odrzuca wszystko, co może; **rozsądna** — bierze dochodowe okazje, gdy po zakupie zostaje rezerwa na 3 miesiące, i sprzedaje rzeczy kupione na handel; **nadpłacająca** — to samo plus nadpłaty; **lewarowana** — rozsądne okazje także na kredyt; **impulsywna** — przyjmuje wszystko.

### Bankructwo i gotówka

| Strategia | Zawód (pensja) | Bankructwo 5 / 10 lat | Gotówka po 5 latach (10% / mediana / 90%) | Majątek netto po 5 latach | Partie z kredytem awaryjnym |
|---|---|---|---|---|---|
| ostrożna | Dozorca (4000) | 0% / 0% | 48 / **62** / 76 tys. | 83 tys. | 12% |
| ostrożna | Nauczyciel (7700) | 0% / 0% | 137 / **167** / 187 tys. | 186 tys. | 4% |
| ostrożna | Dyrektor (13100) | 0% / 0% | 268 / **314** / 354 tys. | 336 tys. | 3% |
| rozsądna | Dozorca | 0% / 0% | 19 / **34** / 51 tys. | 100 tys. | 10% |
| rozsądna | Nauczyciel | 0% / 0% | 38 / **76** / 125 tys. | 221 tys. | 4% |
| rozsądna | Dyrektor | 0% / 0% | 133 / **198** / 262 tys. | 380 tys. | 3% |
| lewarowana | Dozorca | 0% / 0% | 3 / **9** / 21 tys. | 97 tys. | 93% |
| lewarowana | Nauczyciel | 0% / 0% | 11 / **39** / 95 tys. | 230 tys. | 56% |
| lewarowana | Dyrektor | 0% / 0% | 105 / **178** / 245 tys. | 387 tys. | 19% |
| impulsywna | Dozorca | 41% / 90% | −11 / **−1** / 8 tys. | −34 tys. | 100% |
| impulsywna | Nauczyciel | 34% / 92% | −18 / **−6** / 13 tys. | −67 tys. | 100% |
| impulsywna | Dyrektor | 1% / 74% | −10 / **25** / 57 tys. | 103 tys. | 100% |

Nadpłacanie dało wyniki prawie identyczne z „rozsądną” (przy tych kwotach odsetki są małe), więc nie ma osobnych wierszy.

### Czas do zebrania gotówki (strategia ostrożna, mediana w miesiącach gry)

| Zawód | 50 tys. | 100 tys. | 200 tys. | 500 tys. | 1 mln |
|---|---|---|---|---|---|
| Dozorca | 48 | 98 (osiągnęło 92% partii) | — | — | — |
| Nauczyciel | 16 | 36 | 73 | — | — |
| Dyrektor | 7 | 17 | 37 | 96 | — |

### Losowanie i koszty
- Faktyczne kategorie: spokojny tydzień 24,5%, małe okazje 14,8%, duże 9,8%, zdarzenia 36,4% (w tym urodziny), zakupy 14,6%.
- Obowiązkowe jednorazowe wydatki: ok. 920–960 zł miesięcznie, niezależnie od pensji — dlatego najniższą pensję boli to najbardziej.
- Utrata pracy: średnio ok. 3,8 razy na 10 lat; przy ostrożnej grze nie doprowadziła do żadnego bankructwa.

### Porównanie z [audytem E1.4](AUDIT-E1.4.md) (stary silnik)
- Dozorca przy ostrożnej grze: wtedy 100% partii na minusie po 5 latach, teraz 0% bankructw i ok. 62 tys. zł.
- „Przyjmuje wszystko”: wtedy ruina zawsze i od razu (po roku ok. −160 do −330 tys. zł), teraz po roku nikt nie bankrutuje, a w 10 lat bankrutuje 74–92%.

### Wnioski i rekomendacje (nic z tego nie zostało wdrożone)
1. **Marzenia z katalogu są nieosiągalne:** 1 mln zł nie zebrał nikt w 10 lat. Propozycja: 50 000, 100 000 i 200 000 zł (kilka lat gry przy średniej pensji).
2. **Marzenie do ok. 11 pensji da się „wygrać” w pierwszym tygodniu samą pożyczką** (dozorca 44 tys., nauczyciel 85 tys., dyrektor 144 tys. zł). Przy osiągalnych marzeniach to psuje grę. Rekomendacja: warunek `gotówka − niespłacony kapitał ≥ cena marzenia`.
3. **Inwestowanie oddala wygraną:** rozsądna gra ma większy majątek netto, ale mniej gotówki niż ostrożna, bo zwroty są powolne. Do rozważenia: liczyć do celu także część majątku albo podnieść dochody z inwestycji.
4. **Krótkie terminy małych kredytów** przy impulsywnej grze dają raty rzędu 3–4 pensji. To zgodne z regułami (brak limitu rat), ale warto sprawdzić z graczami, czy jest czytelne.
5. **Długość gry:** 50 tys. zł przy najniższej pensji to ok. 4 lata gry, czyli ok. 190 tygodni klikania. Warto to zmierzyć z prawdziwymi graczami.

Symulacja nie zastępuje testów z ludźmi: strategie są proste i nie uczą się na błędach.

## Gdzie to zmienić

- Pensje: `JakZyc/src/app/models/job.model.ts`.
- Karty i ceny: `JakZyc/src/app/models/event.model.ts`.
- Limit, stawki, terminy, próg pensji, cena odsprzedaży: `JakZyc/src/app/services/game-settings.service.ts`.
