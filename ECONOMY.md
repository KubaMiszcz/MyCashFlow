# Dane ekonomiczne gry (stan na początek 2027 r.)

Skąd wzięły się liczby w grze i jak je przeliczyć ponownie. Same reguły opisuje [CONCEPTS.md](CONCEPTS.md).

**To są szacunki na potrzeby gry, nie statystyki GUS za 2027 r.** Gra nie modeluje inflacji, waloryzacji pensji, zmiennych stóp ani podatków — kwoty są stałe przez całą partię.

## Pensje

### Źródło i przeliczenie

1. Mediany wynagrodzeń brutto z badania GUS [„Struktura wynagrodzeń według zawodów za październik 2024”](https://stat.gov.pl/obszary-tematyczne/rynek-pracy/pracujacy-zatrudnieni-wynagrodzenia-koszty-pracy/struktura-wynagrodzen-wedlug-zawodow-za-pazdziernik-2024-r-). Strona GUS nie odpowiadała podczas prac (błąd 503), więc wartości pochodzą z opracowań, które na nie się powołują: [zarobkistatystyki.pl](https://zarobkistatystyki.pl/analizy/top-100-zawodow-2024) i [finwire.pl](https://finwire.pl/zarobki/zawody). **Nie zostały sprawdzone u źródła.**
2. Przeliczenie na 2027 r.: `brutto 2027 = brutto 2024 × 4950 / 4300` (płaca minimalna [na 2027 r.](https://www.pit.pl/aktualnosci/placa-minimalna-2027-ostatecznie-ustalona-tyle-wyniesie-najnizsza-krajowa) do płacy minimalnej z października 2024 r.).
3. Na rękę, dla typowej umowy o pracę: wiek powyżej 26 lat, bez PPK, składki pracownika 13,71%, zdrowotna 9% od (brutto − składki), PIT 12% (32% powyżej 120 000 zł rocznie), koszty uzyskania 250 zł i kwota zmniejszająca 300 zł miesięcznie, średnia z roku. Zapowiadana zmiana progów PIT na 2027 r. [została zawetowana](https://inwestowanie.edu.pl/artykuly/pit-2027-nowe-progi/), więc przyjęto 12% / 32% i próg 120 000 zł.
4. Zaokrąglenie do 100 zł. Składki pracodawcy nie są odejmowane — pensja w grze to przelew na konto.

| Zawód w grze | Grupa GUS (KZiS) | Mediana brutto X 2024 | Brutto 2027 | Na rękę w grze |
|---|---|---:|---:|---:|
| Dozorca w sklepie | 541 pracownicy ochrony | 4674 | 5381 | 4000 |
| Kasjer w supermarkecie | 523 kasjerzy | 5064 | 5829 | 4300 |
| Sprzedawca w sklepie | 522 sprzedawcy sklepowi | 5073 | 5840 | 4300 |
| Listonosz | brak osobnej grupy — **szacunek** | — | 5600 | 4100 |
| Magazynier | 933 magazyn | 6000 | 6907 | 5000 |
| Kierowca ciężarówki | 833 kierowcy ciężarówek i autobusów | 7316 | 8422 | 6100 |
| Architekt | 216 architekci | 7802 | 8981 | 6500 |
| Nauczyciel matematyki | 233 nauczyciele szkół ponadpodstawowych | 9447 | 10875 | 7700 |
| Inżynier budownictwa | 214 inżynierowie | 9728 | 11199 | 8000 |
| Pielęgniarka | 222 pielęgniarki | 10651 | 12261 | 8600 |
| Inżynier automatyk | 215 inżynierowie elektrotechnologii | 11478 | 13213 | 9100 |
| Lekarz | 221 lekarze | 15451 | 17787 | 11400 |
| Dyrektor firmy | 112 dyrektorzy generalni | 18230 | 20986 | 13100 |

Postaci mogą mieć wieloletnie doświadczenie; systemu kariery nie ma.

### Rozrzut

Na starcie pensja jest losowana w granicach ±20% kwoty z tabeli (reguła sprzed 0.2.6), ale nie spada poniżej **3700 zł** — płacy minimalnej 4950 zł brutto na rękę. Wybór zawodu na ekranie daje kwotę z tabeli (a dla wylosowanego zawodu — wylosowaną).

## Koszty życia i ceny

- Stałe wydatki domowe: 50% pensji startowej (reguła sprzed 0.2.6, bez zmian).
- Ceny na kartach to **szacunki typowych cen brutto**, bez osobnego źródła dla każdej pozycji. Zakres: od ok. 100 zł (drobna naprawa) do kilkudziesięciu tysięcy (duże okazje).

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

## Gdzie to zmienić

- Pensje: `JakZyc/src/app/models/job.model.ts`.
- Karty i ceny: `JakZyc/src/app/models/event.model.ts`.
- Limit, stawki, terminy, próg pensji, cena odsprzedaży: `JakZyc/src/app/services/game-settings.service.ts`.
