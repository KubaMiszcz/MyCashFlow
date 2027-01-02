# E1.4 — Audyt koncepcyjny: zawody, zdarzenia, marzenia i balans (2027-01-01)

**Status: dokument historyczny.** Opisuje grę sprzed nowej ekonomii z 0.2.6. Właściciel zlecił potem własne reguły (limit, kredyty, losowanie, koniec gry) — obowiązuje [CONCEPTS.md](CONCEPTS.md). Katalog marzeń (punkt 7) zastąpiono w 0.2.6. Symulacja z punktu 2 dotyczy starego silnika. Aktualny stan: [AUDIT-MILESTONE-0.2.6.md](AUDIT-MILESTONE-0.2.6.md).

## 1. Najważniejsze wnioski

1. **Przyjmowanie okazji bez ograniczeń kończy się ruiną zawsze.** Nieruchomość za 1 000 000 trafia na kredyt na 12 miesięcy, czyli rata ok. 91 700 zł miesięcznie. Przy pensji 10 000 zł to nie jest decyzja, tylko koniec gry.
2. **Ostrożny gracz prawie nie może inwestować.** Zakup za gotówkę wymaga salda dwa razy większego od ceny, więc strategie „odrzucaj wszystko” i „kupuj tylko to, na co stać” dają dla niższych pensji identyczne wyniki.
3. **Dozorca nie ma szans.** Przymusowe wydatki to ok. 2700 zł miesięcznie, a po kosztach domowych zostaje mu 1000 zł. Po roku 63% partii jest na minusie, po pięciu latach 100%.
4. **Nie ma przerwy.** Każdy tydzień przynosi kartę, a ok. 68% kart to przymusowe wydatki lub zdarzenia.
5. **Faktyczny rozkład kategorii różni się od zapisanego w danych** (punkt 3).

## 2. Symulacja

Skrypt: [JakZyc/tools/balance-simulation.spec.ts](JakZyc/tools/balance-simulation.spec.ts) (instrukcja w nagłówku). Działa na prawdziwym silniku, po 100 partii na wariant, te same ziarna dają te same wyniki. Pensja katalogowa (bez losowego ±20%), bez wcześniejszych spłat.

Strategie: **odrzuca** wszystkie okazje; **ostrożna** kupuje okazję z dochodem, gdy stać ją na zakup bez kredytu; **przyjmuje** wszystko.

Warianty losowania: **A** jak dziś; **B** jedno losowanie na turę z wagami z danych (46/8/23/23); **C** propozycja: małe okazje 15, duże 10, zdarzenia 35, zakupy 15, spokojny tydzień 25.

### Odsetek partii z ujemnym saldem i mediana salda (strategia ostrożna)

| Zawód (pensja) | A: 1 rok | A: 5 lat | B: 1 rok | B: 5 lat | C: 1 rok | C: 5 lat |
|---|---|---|---|---|---|---|
| Dozorca (2000) | 63% / −2 930 | 100% / −79 262 | 61% / −1 435 | 100% / −84 431 | 28% / 3 860 | 92% / −33 602 |
| Nauczyciel (4000) | 16% / 7 787 | 70% / −22 329 | 14% / 9 370 | 70% / −14 977 | 6% / 13 204 | 12% / 24 604 |
| Inżynier (7000) | 1% / 22 090 | 1% / 64 980 | 3% / 22 680 | 2% / 77 140 | 0% / 30 576 | 0% / 120 974 |
| Dyrektor (10 000) | 0% / 42 950 | 0% / 155 470 | 0% / 45 250 | 0% / 179 130 | 0% / 51 020 | 0% / 211 380 |

Strategia **przyjmuje wszystko** w każdym wariancie i zawodzie: 84–100% partii na minusie po roku (mediana od −160 tys. do −330 tys.), 100% po pięciu latach (mediana ok. −2,3 do −3,1 mln).

**Co z tego wynika:** samo przywrócenie nominalnych wag (B) prawie nie zmienia wyniku ekonomicznego, choć mocno zmienia odczucie gry. Spokojne tygodnie (C) pomagają średnim pensjom, ale nie ratują najniższej. O wyniku decydują kwoty i zasady kredytu, nie same wagi.

## 3. Prawdopodobieństwa kategorii

| Kategoria | Waga w danych | Faktycznie dziś | Wariant C |
|---|---|---|---|
| Małe okazje | 46% | ok. 22% | 15% |
| Duże okazje | 8% | ok. 9% | 10% |
| Zdarzenia | 23% | ok. 45% | 35% |
| Zakupy | 23% | ok. 23% | 15% |
| Spokojny tydzień | — | — | 25% |

Różnica bierze się stąd, że kategoria jest losowana osobno dla każdej karty katalogu, więc kategorie z większą liczbą kart mają większy udział.

**Rekomendacja:** jedno losowanie na turę, z wagami w stylu wariantu C. Małych okazji nie ustawiać na nominalne 46%, dopóki nic nie dają (szkolenia, obrazy i monety to dziś sam koszt).

## 4. Zawody

Gra nie mówi, czy pensja jest brutto, czy netto. **Rekomendacja: netto („na rękę”).** Płaca minimalna od 1.01.2027 to 4950 zł brutto, ok. 3704 zł netto ([ING](https://www.ing.pl/wiem/dla-firmy/minimalna-krajowa-2027), [finwire](https://finwire.pl/placa-minimalna)). Dozorca z pensją 2000 jest więc dużo poniżej ustawowego minimum na pełnym etacie.

Propozycje to **szacunki orientacyjne do gry**, nie statystyka dla zawodu. Punkty odniesienia: mediana krajowa 7575 zł brutto (GUS, czerwiec 2026), specjaliści ok. 9466 zł, usługi i sprzedaż ok. 5281 zł brutto (GUS, październik 2024, [omówienie](https://www.prawo.pl/kadry/przecietne-miesieczne-wynagrodzenia-brutto-w-podziale-na-zawody-w-pazdzierniku-2024-r-gus,535386.html)). Przed wdrożeniem warto je sprawdzić bezpośrednio w publikacjach GUS.

| Zawód | Dziś | Propozycja (netto) | Uwagi |
|---|---|---|---|
| Dozorca | 2000 | 3700 | poziom płacy minimalnej |
| Kasjer | 2500 | 4000 | |
| Nauczyciel | 4000 | 5500 | |
| Magazynier | 5000 | 4500 | dziś zawyżony względem kasjera |
| Sprzedawca | 6000 | 4200 | dziś wyżej niż kierowca i nauczyciel |
| Kierowca | 5000 | 5500 | zawodowy, ciężarówka lub autobus |
| Architekt | 6000 | 7000 | |
| Inżynier | 7000 | 7500 | |
| Lekarz | 7000 | 11 000 | dziś tyle co inżynier |
| Dyrektor | 10 000 | 12 000 | |

Różnice: dziś 5× między skrajnymi, w propozycji ok. 3×. Koszty domowe jako 50% pensji sprawiają, że wyższa pensja oznacza proporcjonalnie droższe życie. Warto rozważyć stałe minimum plus procent (np. 2000 zł + 20% pensji).

Możliwe nowe zawody: opiekun w żłobku 4200, fryzjer 4200, kurier 5000, mechanik 5800, pielęgniarka 6500, programista 10 000, student na część etatu 2500 (ciekawy wariant startowy z niską pensją).

**Uwaga:** pensje, ceny i marzenia trzeba zmieniać razem. Podniesienie samych pensji usunie presję, na której opiera się gra.

## 5. Karty — przegląd wszystkich

Legenda: **przym.** — nie można odmówić; **dobrow.** — można odrzucić. Kwoty w zł. „Dochód/koszt” to przepływ miesięczny.

### 5.1. Pozycje specjalne

| Id | Karta | Skutek | Sens edukacyjny | Odmowa / warunek | Rekomendacja |
|---|---|---|---|---|---|
| −1 | Wypłata | pensja co miesiąc | regularny dochód | stała pozycja | zostawić; poprawić typ („Mały Hajs” w danych) |
| −2 | Wydatki domowe | 50% pensji | koszty życia | stała pozycja | rozbić na czynsz, jedzenie, media; nie tylko procent pensji |
| −3 | Urodziny (znajomi) | +500 ±20% | drobny dodatek | przym.; raz w roku | zostawić |
| −4 | Urodziny (wujek) | +2000 ±20% | rzadki zastrzyk | przym.; raz w roku | zostawić, losować rzadziej niż −3 |

### 5.2. Duże okazje (wszystkie dobrow.)

| Id | Karta | Cena | Przepływ | Sens edukacyjny | Warunek | Rekomendacja |
|---|---|---|---|---|---|---|
| 1 | Działka RODOS na wynajem | 10 000 | +1000 | aktywo dochodowe | — | zmienić: 10% miesięcznie to nierealny zysk; ok. +150 |
| 2 | Działka RODOS dla siebie | 10 000 | −1000 | hobby kosztuje | — | zmienić: koszt ok. −150 |
| 3 | Kawalerka na wynajem | 150 000 | +1500 | inwestycja długoterminowa | kredyt hipoteczny, wkład własny | zmienić cenę (ok. 350 000) i dodać ryzyko pustostanu |
| 4 | Mieszkanie 2 pokoje | 225 000 | +2250 | jw. | jw. | zmienić jw. (ok. 550 000 / +2800) |
| 5 | Mieszkanie 4 pokoje | 300 000 | +3000 | jw. | jw. | zmienić jw. (ok. 800 000 / +3800) |
| 6 | Działka (grunt) | 100 000 | −100 | aktywo bez dochodu | sprzedaż z zyskiem (brak) | zostawić po dodaniu sprzedaży; dziś czysta strata |
| 7 | Domek letni | 50 000 | −300 | zachcianka z kosztami | — | zostawić |
| 8 | Domek letni na wynajem | 50 000 | +300 | sezonowy dochód | — | zmienić nazwę; dodać sezonowość |
| 9 | Mały dom na wynajem | 300 000 | +1500 | niższa rentowność | kredyt hipoteczny | zmienić cenę; nazwa i opis |
| 10 | Średni dom na wynajem | 500 000 | +2500 | jw. | jw. | jw. |
| 11 | Duży dom na wynajem | 1 000 000 | +10 000 | — | duży kapitał | usunąć lub obniżyć do +4000: dwa razy lepszy od reszty |
| 12 | Auto (tanie) | 5000 | −500 | pojazd to pasywo | — | zostawić, lepsza nazwa i opis |
| 13 | Auto (średnie) | 15 000 | −1500 | jw. | — | zmienić: koszt ok. −700 |
| 14 | Auto (drogie) | 30 000 | −3000 | jw. | — | zmienić: koszt ok. −1200 |
| 15 | Garaż duży | 10 000 | −500 | koszt utrzymania | posiadanie auta | zmienić: tańszy niż „mały” (id 16), zamienić ceny i koszty |
| 16 | Garaż mały | 25 000 | −1250 | jw. | jw. | zmienić: koszt ok. −100 |
| 17 | Garaż duży na wynajem | 10 000 | +500 | małe aktywo | — | zamienić z 18; ok. +300 przy cenie 40 000 |
| 18 | Garaż mały na wynajem | 25 000 | +1250 | jw. | — | jw. |

### 5.3. Małe okazje (wszystkie dobrow.)

| Id | Karta | Cena | Sens edukacyjny | Warunek | Rekomendacja |
|---|---|---|---|---|---|
| 67 | Szkolenie 1 | 100 | inwestycja w siebie | — | zostawić i dodać skutek (szansa na podwyżkę) |
| 68 | Szkolenie 2 | 500 | jw. | — | jw. |
| 69 | Szkolenie 3 | 1000 | jw. | — | jw. |
| 70 | Kolekcja monet | 5000 | kolekcje a inwestycje | — | rozszerzyć: sprzedaż z zyskiem lub stratą |
| 71 | Obraz 1 | 1000 | jw. | — | scalić 71–73 w jedną kartę z losową ceną; bez sprzedaży usunąć |
| 72 | Obraz 2 | 2000 | jw. | — | jw. |
| 73 | Obraz 3 | 5000 | jw. | — | jw. |

Dziś żadna mała okazja niczego nie daje: rozsądna decyzja to zawsze „Odrzuć”.

### 5.4. Zdarzenia (wszystkie przym.)

| Id | Karta | Kwota | Sens edukacyjny | Warunek | Rekomendacja |
|---|---|---|---|---|---|
| 20 | Wyprzedaż z domu 1 | +100 | zbędne rzeczy to pieniądze | posiadanie rzeczy | dobrow.; scalić 20–22 |
| 21 | Wyprzedaż z domu 2 | +200 | jw. | jw. | jw. |
| 22 | Wyprzedaż z domu 3 | +500 | jw. | jw. | jw. |
| 23 | Fucha 1 | +100 | dodatkowa praca | — | dobrow. (kosztem czasu) |
| 24 | Fucha 2 | +500 | jw. | — | jw. |
| 25 | Fucha 3 | +1000 | jw. | po szkoleniu | jw. |
| 26 | Basen | −50 | drobne przyjemności | — | dobrow. |
| 27 | Kino | −50 | jw. | — | dobrow.; kwota ok. −80 |
| 28 | Pizza | −50 | jw. | — | dobrow.; ok. −60 |
| 29 | Chińskie | −50 | jw. | — | dobrow.; scalić z 28 |
| 30 | Narty | −200 | rozrywka sezonowa | zima | dobrow.; ok. −800 |
| 31 | Disco | −100 | rozrywka | — | dobrow. |
| 32 | Bezdomny kotek | −200 | odpowiedzialność | — | dobrow.; dodać mały koszt miesięczny |
| 33 | Wesele | −500 | zobowiązania towarzyskie | — | przym.; ok. −800 |
| 34 | Komunia | −500 | jw. | maj | przym. |
| 35 | Urodziny bliskiej osoby | −500 | jw. | — | przym.; ok. −200; zmienić nazwę |
| 36 | Pogrzeb | −500 | wydatek losowy | rzadko | przym. |
| 37 | Naprawa kranu | −150 | awarie | — | przym. |
| 38 | Naprawa drzwi | −300 | jw. | — | przym. |
| 39 | Naprawa kranu (duplikat 37) | −150 | jw. | — | usunąć lub zamienić na pralkę (−900) |
| 40 | Mandat 1 | −100 | koszt nieuwagi | posiadanie auta | przym. |
| 41 | Mandat 2 | −200 | jw. | jw. | jw. |
| 42 | Mandat 3 | −500 | jw. | jw. | jw.; rzadziej |
| 43 | Choroba 1 | −200 | fundusz awaryjny | — | przym. |
| 44 | Choroba 2 | −500 | jw. | — | przym. |
| 45 | Choroba 3 | −1000 | jw. | rzadko | przym.; z ubezpieczeniem mniej |
| 46 | Naprawa auta 1 | −200 | ukryte koszty auta | posiadanie auta | przym. |
| 47 | Naprawa auta (500) | −500 | jw. | jw. | przym.; poprawić nazwę „Naprawa auta3” |
| 48 | Naprawa auta (1000) | −1000 | jw. | jw. | przym.; rzadko |

Mandaty i naprawy auta trafiają dziś także do graczy bez samochodu.

### 5.5. Zakupy (wszystkie przym.)

Przymus zakupu jest **zamierzoną** mechaniką (zachcianki i sytuacje bez wyjścia) i rekomendacja tego nie zmienia. Proponowany podział: część zakupów to potrzeba (przym.), a drogie zachcianki powinny wynikać z wcześniejszej decyzji lub zdarzać się rzadko.

| Id | Karta | Cena | Sens edukacyjny | Rekomendacja |
|---|---|---|---|---|
| 49 | Toster | 100 | drobny wydatek domowy | zostawić przym. |
| 50 | Rolki | 200 | zachcianka | zostawić |
| 51 | TV | 1000 | impuls | zostawić; cena ok. 2000 |
| 52 | Duży TV | 3000 | impuls i status | zostawić, rzadziej; ok. 5000 |
| 53 | Laptop | 2000 | narzędzie lub zachcianka | zostawić; ok. 3500 |
| 54 | Super laptop | 6000 | drogi impuls | rzadko |
| 55 | Smartfon | 500 | potrzeba | zostawić; ok. 1200 |
| 56 | Super smartfon | 1500 | status | ok. 5000, rzadko |
| 57 | Auto | 5000 | — | zmienić: to nie jest impuls, a nie dodaje kosztów; połączyć z dużymi okazjami |
| 58 | Super auto | 15 000 | — | usunąć z przymusowych lub uczynić dobrow. |
| 59 | Meble | 5000 | wyposażenie | rzadko |
| 60 | Sofa | 1500 | wyposażenie | zostawić |
| 61 | Fotel | 500 | wyposażenie | zostawić |
| 62 | Nowe okna (dopłata) | 5000 | wydatek nie do uniknięcia | zostawić, rzadko (nie częściej niż raz na kilka lat) |
| 63 | Dywan | 200 | drobiazg | zostawić |
| 64 | Gra 1 | 50 | drobne przyjemności | scalić 64–66 |
| 65 | Gra 2 | 100 | jw. | jw. |
| 66 | Gra 3 | 150 | jw. | jw. |

Ta sama rzecz może wypaść wiele razy (np. trzecie okna). Warto dodać czas karencji dla dużych zakupów.

## 6. Propozycje nowych zdarzeń

| Obszar | Karta | Skutek | Typ |
|---|---|---|---|
| Koszty | podwyżka czynszu | +150 zł miesięcznie | przym. |
| Koszty | rachunek za ogrzewanie (dopłata) | −700 | przym. |
| Koszty | dentysta | −400 | przym. |
| Koszty | zepsuta pralka | −1800 | przym. |
| Subskrypcje | serwis filmowy | −40 miesięcznie | dobrow. |
| Subskrypcje | karnet na siłownię na 12 miesięcy | −150 miesięcznie | dobrow. |
| Subskrypcje | „pierwszy miesiąc za darmo” | po miesiącu −60 | dobrow.; uczy czytać warunki |
| Impulsy | jedzenie na dowóz przez cały tydzień | −300 | przym. |
| Impulsy | promocja „raty 0%” | zakup 3000 na raty | dobrow. |
| Niespodziewane | zgubiony telefon | −1200 | przym. |
| Niespodziewane | zalanie sąsiada | −2000; z ubezpieczeniem 0 | przym. |
| Ochrona | ubezpieczenie mieszkania | −40 miesięcznie | dobrow. |
| Okazje | lokata | zamraża kwotę, mały zysk | dobrow. |
| Okazje | używany rower zamiast biletu | −600, potem +100 miesięcznie | dobrow. |
| Okazje | ktoś prosi o pożyczkę | −1000, zwrot po pół roku albo wcale | dobrow. |
| Praca | premia roczna | +połowa pensji | przym. |
| Praca | podwyżka po szkoleniu | +10% pensji | przym.; warunek: szkolenie |
| Praca | lepsza oferta | +20%, ale okres próbny | dobrow. |
| Praca | utrata pracy | brak pensji 1–3 miesiące | przym.; ustalona już reguła, niezaimplementowana |

## 7. Marzenia

Dziś: „kanapka z hajsem” 1 000 000, „dom z basenem” 1 000 000, „lot w kosmos” 10 000 000. Przy nadwyżce rzędu 5000 zł miesięcznie milion to ok. 17 lat gry bez żadnych wydatków, a 10 minut gry to zwykle kilka miesięcy do paru lat czasu gry. Dla większości graczy cel jest nieosiągalny i nie daje poczucia postępu.

Propozycja (trzy poziomy):

| Poziom | Marzenie | Kwota |
|---|---|---|
| bliski | rower elektryczny | 8000 |
| bliski | wakacje marzeń | 12 000 |
| średni | fundusz awaryjny na 6 miesięcy | 6 × koszty miesięczne |
| średni | używany samochód bez kredytu | 35 000 |
| średni | remont mieszkania | 60 000 |
| daleki | wkład własny na mieszkanie | 120 000 |
| daleki | rok przerwy od pracy | 12 × koszty miesięczne |
| ambitny | życie z aktywów | dochód pasywny ≥ koszty miesięczne |
| ambitny | dom z basenem | 1 500 000 |

Własne marzenie (nazwa, kwota, opis) zostaje. Czas gry bez limitu; po osiągnięciu celu gracz może wybrać następny. „Życie z aktywów” i cele liczone od kosztów wymagają nowej reguły sprawdzania, a nie tylko kwoty.

## 8. Reguły do rozstrzygnięcia przed zmianą balansu

1. Czas spłaty zależny od kwoty (w kodzie jest nieużywane 60 miesięcy dla dużych okazji).
2. Limit zadłużenia, np. suma rat nie więcej niż 40–50% dochodów.
3. Gotówka a kredyt: dziś kredyt, gdy cena to co najmniej połowa salda.
4. Skutki ujemnego salda i warunek bankructwa.
5. Warunek i moment realizacji marzenia.
6. Sprzedaż aktywów.

Rekomendowana kolejność: punkty 1–2 (bez nich duże okazje są pułapką), potem 4–5, potem kwoty i karty, na końcu wagi — każdy krok z powtórzoną symulacją.
