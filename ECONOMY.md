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

Skrypt [JakZyc/tools/balance-simulation.spec.ts](JakZyc/tools/balance-simulation.spec.ts) (instrukcja w nagłówku): prawdziwy silnik, 200 partii na wariant, do 10 lat gry (480 tygodni), pensja katalogowa. Te same ziarna dają te same wyniki. Pomiar po zmianie warunku wygranej i katalogu marzeń.

Strategie:
- **ostrożna** — odrzuca wszystko, co może;
- **nadpłacająca** — to samo plus nadpłaty z nadwyżki;
- **drobne okazje** — tylko okazje za gotówkę, po zakupie zostaje rezerwa na 3 miesiące, rzeczy na handel od razu sprzedaje;
- **rozsądna** — każda dochodowa okazja przy tej samej rezerwie;
- **lewarowana** — jak rozsądna, także na kredyt (raty do 30% pensji);
- **impulsywna** — przyjmuje wszystko.

Gdy brakuje gotówki, każda strategia sprzedaje najpierw to, co kosztuje albo przynosi najmniej w stosunku do wartości.

Dwie miary celu: **gotówka** — pierwszy tydzień, w którym `gotówka − niespłacony kapitał` sięga ceny marzenia (tak wygrywa się w grze); **po sprzedaży** — pierwszy tydzień, w którym wystarczyłoby, gdyby gracz sprzedał wszystkie rzeczy (za 80% wartości).

### Bankructwo i pieniądze po 5 latach (tys. zł)

| Strategia | Zawód (pensja) | Bankructwo 5 / 10 lat | Gotówka (10% / mediana / 90%) | Na marzenie (mediana) | Majątek netto (mediana) | Partie z kredytem awaryjnym |
|---|---|---|---|---|---|---|
| ostrożna | Dozorca (4000) | 0% / 0% | 48 / 62 / 76 | 62 | 83 | 12% |
| ostrożna | Magazynier (5000) | 0% / 0% | 74 / 91 / 107 | 91 | 114 | 7% |
| ostrożna | Nauczyciel (7700) | 0% / 0% | 137 / 167 / 187 | 167 | 186 | 4% |
| ostrożna | Dyrektor (13100) | 0% / 0% | 268 / 314 / 354 | 314 | 336 | 3% |
| drobne okazje | Dozorca | 0% / 0% | 54 / 76 / 95 | 75 | 95 | 10% |
| drobne okazje | Magazynier | 0% / 0% | 79 / 104 / 129 | 104 | 128 | 7% |
| drobne okazje | Nauczyciel | 0% / 0% | 146 / 181 / 210 | 180 | 203 | 4% |
| drobne okazje | Dyrektor | 0% / 0% | 283 / 328 / 373 | 328 | 349 | 3% |
| rozsądna | Dozorca | 0% / 0% | 19 / 34 / 51 | 33 | 100 | 10% |
| rozsądna | Magazynier | 0% / 0% | 21 / 42 / 67 | 42 | 135 | 8% |
| rozsądna | Nauczyciel | 0% / 0% | 38 / 76 / 125 | 76 | 221 | 4% |
| rozsądna | Dyrektor | 0% / 0% | 133 / 198 / 262 | 198 | 380 | 3% |
| lewarowana | Dozorca | 0% / 0% | 3 / 9 / 21 | −9 | 97 | 93% |
| lewarowana | Magazynier | 0% / 0% | 5 / 14 / 31 | −6 | 136 | 84% |
| lewarowana | Nauczyciel | 0% / 0% | 11 / 39 / 95 | 28 | 230 | 56% |
| lewarowana | Dyrektor | 0% / 0% | 105 / 178 / 245 | 178 | 387 | 19% |
| impulsywna | Dozorca | 12% / 34% | −6 / 4 / 10 | −139 | −22 | 100% |
| impulsywna | Magazynier | 3% / 27% | −8 / 1 / 11 | −225 | −24 | 100% |
| impulsywna | Nauczyciel | 8% / 26% | −11 / 4 / 18 | −292 | −38 | 100% |
| impulsywna | Dyrektor | 0% / 24% | −4 / 25 / 57 | −535 | 103 | 100% |

Nadpłacająca różni się od ostrożnej tylko odsetkami (ok. 30–60 zł zamiast ok. 400 zł w 10 lat).

### Czas do marzenia

Mediana w miesiącach gry (miesiąc to 4 tygodnie). „(53%)” — tyle partii w ogóle osiągnęło cel w 10 lat; bez nawiasu — wszystkie.

| Strategia, miara | Zawód | 25 tys. | 50 tys. | 100 tys. | 120 tys. | 200 tys. |
|---|---|---|---|---|---|---|
| ostrożna, gotówka | Dozorca | 23 | 48 | 97 (91%) | 109 (53%) | — |
| | Magazynier | 14 | 32 | 67 | 81 | 117 (14%) |
| | Nauczyciel | 7 | 16 | 36 | 43 | 73 |
| | Dyrektor | 3 | 7 | 17 | 21 | 37 |
| drobne okazje, gotówka | Dozorca | 23 | 43 | 77 (99%) | 89 (90%) | 117 (12%) |
| | Magazynier | 15 | 30 | 58 | 69 | 103 (73%) |
| | Nauczyciel | 7 | 17 | 35 | 41 | 67 |
| | Dyrektor | 3 | 8 | 17 | 22 | 37 |
| rozsądna, gotówka | Dozorca | 25 | 67 (92%) | 106 (7%) | 118 (2%) | — |
| | Magazynier | 16 | 46 | 100 (31%) | 100 (17%) | 117 (1%) |
| | Nauczyciel | 7 | 23 | 67 (96%) | 80 (92%) | 105 (41%) |
| | Dyrektor | 3 | 8 | 26 | 34 | 57 |
| ostrożna, po sprzedaży | Dozorca | 17 | 37 | 76 | 92 (99%) | — |
| | Magazynier | 12 | 26 | 55 | 67 | 110 (78%) |
| | Nauczyciel | 6 | 14 | 33 | 39 | 67 |
| | Dyrektor | 2 | 7 | 16 | 20 | 35 |
| rozsądna, po sprzedaży | Dozorca | 18 | 36 | 68 | 78 | 108 (58%) |
| | Magazynier | 12 | 26 | 53 | 62 | 94 (97%) |
| | Nauczyciel | 6 | 15 | 34 | 39 | 63 |
| | Dyrektor | 2 | 7 | 17 | 22 | 36 |
| lewarowana, po sprzedaży | Dozorca | 24 | 43 | 74 (95%) | 84 (91%) | 109 (45%) |
| | Magazynier | 17 | 32 | 58 | 66 | 95 (90%) |
| | Nauczyciel | 9 | 19 | 36 | 41 | 63 |
| | Dyrektor | 3 | 9 | 18 | 23 | 37 |

Impulsywna praktycznie nie dochodzi do żadnego celu (wyjątek: Dyrektor, 25 tys. w 37% partii).

### Dlaczego w poprzednim pomiarze ostrożność „wygrywała”, a impulsywni bankrutowali w 90%

- **Inwestowanie.** Poprzedni skrypt nigdy nie sprzedawał rzeczy i mierzył tylko gotówkę. Jeśli przed celem sprzedać majątek, rozsądne inwestowanie dorównuje ostrożności, a przy niskich pensjach i dużych celach ją wyprzedza (Dozorca 200 tys.: 58% partii wobec 0%; Magazynier: 97% wobec 78%). W samej gotówce nadal zostaje w tyle.
- **Bankructwa.** Obecny skrypt po przywróceniu dwóch dawnych zachowań odtwarza poprzednie liczby (Dozorca 90%, Nauczyciel 92%, Dyrektor 74%). Prawie cała różnica to **kolejność sprzedaży**: dawniej sprzedawano pierwszą posiadaną rzecz. Poprawka „bez karty w tygodniu, w którym trzeba coś sprzedać” to dodatkowe 5–6 punktów (39 → 34%, 32 → 26%, 29 → 24%).

Wniosek dla gry: to, **co** gracz sprzeda, w dużej mierze decyduje, czy przetrwa.

### Dźwignia, utrata pracy, informacja zwrotna

- **Kredyt na inwestycje nie przyspiesza celu.** Po sprzedaży lewarowana wychodzi podobnie jak rozsądna (u Dozorcy wolniej), za to częściej potrzebuje kredytu awaryjnego (19–93% partii wobec 3–10%) i płaci średnio 4–22 tys. zł odsetek w 10 lat (rozsądna: ok. 400 zł).
- **Utrata pracy:** średnio 3,5–3,9 razy na 10 lat; poza strategią impulsywną nie doprowadziła do żadnego bankructwa. Partie z 5 i więcej utratami dochodzą do 50 tys. później niż te z 0–2: ostrożna o 1–5 miesięcy, rozsądna o 2–24. U impulsywnych tych grup nie da się porównać (partie kończące się bankructwem są krótsze, więc mają mniej utrat).
- **Po 16 tygodniach** (Dozorca, mediany):

| Strategia | Na marzenie | Majątek netto | Dług | Raty w pensji |
|---|---|---|---|---|
| ostrożna | 7,8 tys. | 10,2 tys. | 0 | 0% |
| rozsądna | 7,9 tys. | 10,0 tys. | 0 | 0% |
| lewarowana | −6,1 tys. | 9,2 tys. | 8,7 tys. | 14% |
| impulsywna | −20,5 tys. | 8,6 tys. | 22,8 tys. | 32% |

Kłopoty z długiem widać szybko („Na marzenie” na minusie, raty w raporcie). Majątek netto prawie się nie różni, więc sam nie ostrzega. Różnicy między ostrożnością a inwestowaniem po kilkunastu turach jeszcze nie widać, a gra nie pokazuje, ile dała konkretna decyzja.

### Losowanie i koszty (z poprzedniego pomiaru; rozkładu kart nie zmieniano)
- Faktyczne kategorie: spokojny tydzień 24,5%, małe okazje 14,8%, duże 9,8%, zdarzenia 36,4% (w tym urodziny), zakupy 14,6%.
- Obowiązkowe jednorazowe wydatki: ok. 920–960 zł miesięcznie, niezależnie od pensji — dlatego najniższą pensję boli to najbardziej.

### Porównanie z [audytem E1.4](AUDIT-E1.4.md) (stary silnik)
- Dozorca przy ostrożnej grze: wtedy 100% partii na minusie po 5 latach, teraz 0% bankructw i ok. 62 tys. zł.
- „Przyjmuje wszystko”: wtedy ruina zawsze i od razu (po roku ok. −160 do −330 tys. zł), teraz w 10 lat bankrutuje 24–34%, a reszta tonie w długach bez szans na cel.

### Rekomendacje (niewdrożone — wymagają decyzji właściciela)
1. **Długość gry:** przy najniższej pensji 25 tys. zł to ok. 2 lata gry (ok. 90 tygodni), a 200 tys. zł jest poza zasięgiem bez inwestowania. Sprawdzić z graczami, czy to tempo jest do przyjęcia, albo pokazać przy wyborze marzenia orientacyjny czas dla wybranego zawodu.
2. **Podpowiedzieć sprzedaż przed celem:** np. w raporcie i przy pasku marzenia „po sprzedaży rzeczy miałbyś…”. Bez tego inwestujący gracz nie wie, że jest bliżej celu niż ostrożny.
3. **Informacja zwrotna o decyzjach:** dochód pasywny i jego zmiana, wynik kursu i wartość kupionej rzeczy na handel zaraz po zakupie.
4. **Dochody z dużych inwestycji** (0,47–0,94% ceny miesięcznie przy kredycie 0,83%) — jeśli dźwignia ma się opłacać, trzeba je podnieść; jeśli ma być ryzykiem, zostawić.
5. **Krótkie terminy małych kredytów** przy impulsywnej grze dają raty rzędu kilku pensji — zgodne z regułami (brak limitu rat), ale warto sprawdzić czytelność z graczami.

Symulacja nie zastępuje testów z ludźmi: strategie są proste i nie uczą się na błędach.

## Karty i okazje (0.2.7)

| Kategoria | 0.2.6 | 0.2.7 | w tym dobrowolne |
|---|---:|---:|---:|
| Zdarzenia | 44 | 68 | 0 |
| Zakupki | 22 | 35 | 0 |
| Mały Hajs | 9 | 24 | 24 |
| Duży Hajs | 10 | 28 | 28 |
| Razem | 85 | 155 | 52 |

Udziały kategorii w losowaniu bez zmian. Utrata pracy ma wagę 3, żeby przy większej liczbie kart zdarzała się jak wcześniej.

### Trzy rodzaje okazji
| Rodzaj | Zasada | Oczekiwany wynik |
|---|---|---|
| O nieznanej wartości | cena i przedział znane, wartość losowana po zakupie | średnia wartość 114–120% ceny; strata w 2–3 z 6 wyników; natychmiastowa sprzedaż (80%) średnio **traci** 4–9% |
| Kolekcjonerskie | wartość = cena, brak dochodu | sprzedaż w banku −20%; oferta odkupu 90–140%, średnio 115% |
| Dochodowe | dochód, czasem koszt utrzymania | poniżej 2% ceny miesięcznie |

Starsze okazje spekulacyjne (karty 301–306) bez zmian: średnia wartość 119–144% ceny, więc natychmiastowa sprzedaż daje średnio od −5% do **+15%** (pięć z sześciu kart na plusie). Z pożyczką na karcie i zwrotem przed wypłatą (D8) to niewielki zysk bez kosztu odsetek — ograniczony przez rzadkość kart (kwoty 300–5000 zł, przerwy między powtórkami).

### Oferty odkupu
W 0.2.7 średnio ok. 8 ofert na 10 lat gry (5% zdarzeń); od 0.2.8 obowiązuje harmonogram opisany niżej. Przyjmowanie ofert od wartości wzwyż dawało przez 10 lat 3–20 tys. zł ponad to, co dałaby sprzedaż w banku; im więcej drogich rzeczy, tym więcej.

## Symulacja balansu (0.2.7)

Te same zasady pomiaru co wyżej (200 partii, do 10 lat). Nowe w strategiach: każda poza impulsywną przyjmuje ofertę odkupu od wartości wzwyż (rzecz dochodową od 125%). Dodane strategie:
- **kolekcjoner** — kupuje tylko rzeczy kolekcjonerskie i czeka na oferty;
- **handlarz na kredyt** — kupuje wszystko o nieznanej wartości (pożyczając na karcie), od razu sprzedaje, nadwyżką spłaca dług.

| Strategia | Zawód | Bankructwo 5 / 10 lat | Na marzenie po 5 latach | Majątek netto | 25 tys. | 50 tys. | 100 tys. | Partie z kredytem awaryjnym |
|---|---|---|---|---|---|---|---|---|
| ostrożna | Dozorca | 0% / 0% | 66 | 87 | 20 | 45 | 92 (90%) | 11% |
| ostrożna | Magazynier | 0% / 0% | 90 | 108 | 14 | 32 | 68 | 11% |
| ostrożna | Nauczyciel | 0% / 0% | 166 | 186 | 6 | 16 | 36 | 6% |
| ostrożna | Dyrektor | 0% / 0% | 317 | 337 | 2 | 7 | 16 | 3% |
| drobne okazje | Dozorca | 0% / 0% | 69 | 94 | 22 | 45 | 84 (95%) | 11% |
| drobne okazje | Dyrektor | 0% / 0% | 314 | 338 | 2 | 7 | 17 | 4% |
| rozsądna | Dozorca | 0% / 0% | 32 | 99 | 25 | 71 (92%) | 104 (13%) | 12% |
| rozsądna | Dyrektor | 0% / 0% | 170 | 380 | 2 | 8 | 24 | 4% |
| kolekcjoner | Dozorca | 0% / 0% | 34 | 86 | 25 | 64 (78%) | 111 (3%) | 12% |
| kolekcjoner | Dyrektor | 0% / 0% | 214 | 335 | 2 | 8 | 21 | 3% |
| handlarz na kredyt | Dozorca | 0% / 0% | 59 | 76 | 22 | 49 | 92 (71%) | 18% |
| handlarz na kredyt | Dyrektor | 0% / 0% | 304 | 321 | 2 | 7 | 18 | 5% |
| lewarowana | Dozorca | 0% / 0% | −10 | 102 | 74 (76%) | 94 (36%) | 101 (4%) | 90% |
| impulsywna | Dozorca | 4% / 50% | −240 | 3 | 5 (1%) | 5 (1%) | — | 100% |
| impulsywna | Magazynier | 2% / 38% | −309 | 5 | — | — | — | 100% |
| impulsywna | Nauczyciel | 1% / 32% | −482 | 43 | 6 (10%) | 14 (1%) | — | 100% |
| impulsywna | Dyrektor | 0% / 5% | −450 | 236 | 3 (49%) | 9 (13%) | 27 (1%) | 100% |

Kwoty w tys. zł (mediany), czas w miesiącach gry (mediana; w nawiasie część partii, które doszły do celu).

Wnioski:
- **Tempo gry** przy ostrożnej strategii jest zbliżone do 0.2.6, przy najniższej pensji ok. 5–15% szybsze (25 tys. w 20 zamiast 23 miesięcy): jest więcej zdarzeń przynoszących pieniądze, a oferty odkupu dotyczą też prezentów.
- **Brak łatwego arbitrażu:** handlarz na kredyt wychodzi gorzej niż ostrożny u każdego zawodu.
- **Kolekcjonowanie** wychodzi mniej więcej na zero względem ostrożności (majątek netto ±1%): ma sens jako lokata z szansą, nie jako pewny zysk.
- **Bankructwa impulsywnych** częstsze przy niskich pensjach (Dozorca 34 → 50% w 10 lat), rzadsze u Dyrektora (24 → 5%). Przyjmują każdą ofertę odkupu, a zakupy, których nie da się odmówić, są częstsze i droższe.
- **Utrata pracy:** średnio 4,0 razy na 10 lat (0.2.6: 3,5–3,9).
- **Obowiązkowe zakupy** (kategoria Zakupki, płatności jednorazowe) to ok. 460 zł miesięcznie.

## Oferty odkupu (0.2.8)

Losowanie harmonogramu, milion lat gry (`schedule of offers` w skrypcie symulacji):

| Ofert w roku | Oczekiwane | Zmierzone |
|---|---:|---:|
| 1 | 25% | 25,06% |
| 2 | 62,5% | 62,42% |
| 3 | 12,5% | 12,52% |
| średnio | 1,875 | 1,875 |

Miesiące: każdy 8,30–8,37% (równo: 8,33%). Tygodnie w miesiącu: 24,95–25,03%.

## Symulacja balansu (0.2.8)

Te same zasady i strategie co w 0.2.7. Liczba kart i kwoty bez zmian; różnica wynika z harmonogramu ofert: ok. **18 ofert na 10 lat** zamiast ok. 8. Oferty nie są już częścią kategorii zdarzeń, więc w tygodniach bez oferty udziały kategorii są jak dotąd.

| Strategia | Zawód | Bankructwo 5 / 10 lat | Na marzenie po 5 latach | Majątek netto | 25 tys. | 50 tys. | 100 tys. | Partie z kredytem awaryjnym |
|---|---|---|---|---|---|---|---|---|
| ostrożna | Dozorca | 0% / 0% | 73 | 86 | 19 | 41 | 83 (98%) | 8% |
| ostrożna | Magazynier | 0% / 0% | 99 | 111 | 13 | 29 | 61 | 7% |
| ostrożna | Nauczyciel | 0% / 0% | 174 | 186 | 6 | 15 | 34 | 5% |
| ostrożna | Dyrektor | 0% / 0% | 318 | 335 | 3 | 7 | 17 | 5% |
| drobne okazje | Dozorca | 0% / 0% | 74 | 91 | 21 | 42 | 79 (99%) | 9% |
| drobne okazje | Dyrektor | 0% / 0% | 331 | 347 | 3 | 7 | 17 | 5% |
| rozsądna | Dozorca | 0% / 0% | 40 | 98 | 22 | 61 (98%) | 99 (30%) | 9% |
| rozsądna | Dyrektor | 0% / 0% | 202 | 384 | 3 | 8 | 23 | 5% |
| kolekcjoner | Dozorca | 0% / 0% | 42 | 87 | 24 | 60 (94%) | 101 (11%) | 11% |
| kolekcjoner | Dyrektor | 0% / 0% | 236 | 338 | 3 | 8 | 20 | 5% |
| handlarz na kredyt | Dozorca | 0% / 0% | 67 | 80 | 20 | 42 | 85 (84%) | 13% |
| handlarz na kredyt | Dyrektor | 0% / 0% | 319 | 331 | 3 | 7 | 17 | 5% |
| lewarowana | Dozorca | 0% / 0% | −3 | 104 | 44 (89%) | 80 (64%) | 106 (17%) | 85% |
| impulsywna | Dozorca | 1% / 37% | −236 | 15 | 25 (2%) | 25 (1%) | — | 100% |
| impulsywna | Magazynier | 1% / 31% | −329 | 29 | 13 (3%) | — | — | 100% |
| impulsywna | Nauczyciel | 2% / 18% | −433 | 62 | 7 (15%) | 6 (3%) | — | 100% |
| impulsywna | Dyrektor | 0% / 3% | −350 | 284 | 3 (67%) | 9 (26%) | 25 (3%) | 100% |

Kwoty w tys. zł (mediany), czas w miesiącach gry (mediana; w nawiasie część partii, które doszły do celu).

Wnioski:
- **Więcej ofert to więcej pieniędzy:** ponad to, co dałaby sprzedaż w banku, ostrożny gracz dostaje przez 10 lat ok. 8 tys. zł (0.2.7: 3,5 tys.), lewarowany 31–44 tys. Przy najniższej pensji ostrożna gra dochodzi do celów o 5–10% szybciej (D16).
- **Nadal brak łatwego arbitrażu:** handlarz na kredyt nie wyprzedza ostrożnego, a kolekcjonowanie daje majątek netto o 1–2% wyższy, przy mniejszej gotówce.
- **Bankructwa impulsywnych** rzadsze niż w 0.2.7 (Dozorca 50 → 37% w 10 lat), bo przyjmują każdą ofertę (D17).
- **Utrata pracy:** średnio 4,0 razy na 10 lat, bez zmian.

## Gdzie to zmienić

- Pensje: `JakZyc/src/app/models/job.model.ts`.
- Karty i ceny: `JakZyc/src/app/models/event.model.ts`.
- Limit, stawki, terminy, próg pensji, cena odsprzedaży, oferty odkupu (szanse i ceny), długości tury, przerwa między powtórkami: `JakZyc/src/app/services/game-settings.service.ts`.
