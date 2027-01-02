# Jak żyć? — założenia i zasady gry

Dokument opisuje reguły gry. Kod opisuje [ARCHITECTURE.md](ARCHITECTURE.md), pochodzenie kwot — [ECONOMY.md](ECONOMY.md). Będzie podstawą krótkiej instrukcji dla graczy.

Punkty 1–9 są wdrożone w 0.2.6. Czego jeszcze nie ma, wymienia punkt 11. **Otwarte** = nierozstrzygnięte. Punkt 10 zbiera **decyzje robocze** przyjęte podczas wdrażania, które czekają na potwierdzenie.

## 1. Cel i odbiorcy
Gra o zarządzaniu budżetem domowym w polskich realiach. Dla młodzieży około 10–15 lat i starszych graczy.

Pokazuje długoterminowe skutki decyzji finansowych, nawyków zakupowych, kosztów stałych, zadłużenia i niespodziewanych zdarzeń.

Zasady przewodnie:
- Liczy się świadome gospodarowanie, nie maksymalizacja bogactwa. Kto dobrze zarządza małym dochodem, powinien móc osiągnąć cel szybciej niż ktoś, kto dużo zarabia i prawie wszystko wydaje.
- Wydatki na przyjemności nie są z definicji złe.
- Brak gwarantowanych, bardzo wysokich zysków (zwłaszcza z nieruchomości). Gra nie polega na gromadzeniu nieruchomości.
- Wszystko jest autorskie: nie kopiujemy kart, plansz ani elementów istniejących gier.

## 2. Czas
- Tura to tydzień; cztery tury to umowny miesiąc (rok gry ma więc 48 tygodni).
- Co miesiąc rozliczane są dochody, koszty stałe i kredyty.
- Długość partii nie jest narzucona. Gra ma dawać informację zwrotną już po około 10 minutach.
- Partię można przerwać i wznowić.

## 3. Gracz
Na początku gracz wybiera postać, zawód i marzenie. Może określić własne marzenie i jego koszt. Po pierwszej turze zawodu, wieku i marzenia nie można zmienić. Zawód wyznacza wynagrodzenie.

Marzenia w katalogu: wyprawa do Japonii (25 000 zł), własne studio muzyczne (50 000), podróż dookoła świata (100 000), wymarzony samochód (120 000) i kawiarnia z grami planszowymi (200 000); skąd kwoty — [ECONOMY.md](ECONOMY.md). Partie zapisane wcześniej zachowują swoje marzenie i jego cenę.

Wynagrodzenie na starcie:
- gra losuje zawód, a jego pensja różni się od stawki katalogowej o najwyżej 20%, ale nie spada poniżej płacy minimalnej na rękę (3700 zł);
- gracz może przed rozpoczęciem wybrać inny zawód — dostaje wtedy stawkę katalogową;
- powrót do wylosowanego zawodu przywraca wylosowaną pensję; przełączanie niczego nie losuje od nowa;
- gotówka na start to jedna pensja, a stałe koszty domowe to jej połowa.

### Koniec gry
- **Wygrana:** `gotówka − niespłacony kapitał kredytów ≥ cena marzenia`. Pożyczone pieniądze nie przybliżają celu. Przyszłych odsetek i rat się nie odejmuje, a rzeczy liczą się dopiero po sprzedaży. Wygrana kończy całą partię; można zacząć nową.
- **Bankructwo:** po pełnym rozliczeniu miesiąca saldo zostaje ujemne, bank nie pożyczy więcej (także kredytu awaryjnego), a sprzedaż wszystkich rzeczy nie pokryje braku.
- Jeśli sprzedaż wystarczy, gracz gra dalej, ale przed następnym tygodniem musi coś sprzedać. Sam wybiera co; gra niczego nie sprzedaje za niego. W tygodniu, w którym to się stało, nie ma zwykłej karty (tylko „Najpierw rachunki”), żeby kolejny koszt nie zabrał szansy na ratunek.
- Saldo zero nie jest przegraną. Minus w trakcie miesiąca nie kończy gry.
- Ekran bankructwa pokazuje liczby i to, co obciążało budżet (raty, brak pensji, stałe opłaty, największe wydatki) — bez ocen.

## 4. Pieniądze
- **Gotówka** daje płynność i możliwość skorzystania z okazji.
- **Dochody** i **koszty stałe** powtarzają się co miesiąc.
- **Majątek** to co innego niż przepływ pieniędzy: rzecz ma wartość, a osobno może co miesiąc przynosić dochód lub koszt. Każdą rzecz można sprzedać za 80% jej wartości (bez amortyzacji i zmian rynkowych). Razem z nią znika jej dochód lub koszt; kredyt na nią zostaje.
- **Majątek netto** = gotówka + wartość rzeczy − niespłacony kapitał.

### Kredyty
- **Jeden wspólny limit** na wszystkie rodzaje kredytu: `10 × stałe dochody miesięczne netto + 80% wartości rzeczy na sprzedaż`. Do wzięcia zostaje limit minus niespłacony kapitał (nie mniej niż zero).
- Do dochodów liczą się pensja i stałe przychody (np. z najmu). Nie liczą się jednorazowe wpływy ani gotówka.
- **Nie ma limitu rat.** Gdy raty są większe niż pensja, gra ostrzega, ale nie blokuje.
- Spadek limitu poniżej długu niczego nie przyspiesza — po prostu nie można pożyczać.
- Rodzaje: na zakupy (10% rocznie), gotówkowy na dowolny cel, brany w zakładce „Bank” (12%), awaryjny (14%).
- Stałe oprocentowanie od pozostałego kapitału, równe raty; liczba rat zależy od kwoty (3–48, tabela w [ECONOMY.md](ECONOMY.md)). Przed wzięciem kredytu gra pokazuje kwotę, stopę, liczbę rat, ratę i sumę do oddania.
- Nadpłata zmniejsza kapitał i skraca spłatę przy tej samej racie; spłata całości nie kosztuje przyszłych odsetek.
- **Kredyt awaryjny:** jeśli po wypłacie i wszystkich opłatach saldo jest ujemne, bank sam pożycza 1/10 limitu, a gdy brakuje więcej — tyle, ile brakuje; nigdy ponad dostępny limit.

## 5. Tydzień i karty
Na turę przypada jedno losowanie kategorii: **małe okazje 15%, duże okazje 10%, zdarzenia 35%, zakupy 15%, spokojny tydzień 25%**. Liczba kart w kategorii nie zmienia jej szansy. W spokojnym tygodniu czas płynie i można zarządzać pieniędzmi, ale nic dodatkowego się nie dzieje. Na początku roku gry zamiast losowania są urodziny.

### Nieodmawialne
Np. awaria samochodu, utrata pracy, nieplanowany wydatek, impulsywny zakup ekspresu na raty, wycieczka mimo braku środków.

Przymusowe, nieprzemyślane zakupy to **świadoma mechanika edukacyjna**. Udają decyzje pod wpływem emocji, promocji, presji lub nieuwagi. Gdyby można było zawsze odmówić, gracz omijałby wszystkie nierozsądne wydatki i nie zobaczyłby ich skutków.

Nieodmawialnego zdarzenia nie da się ominąć: ani zamykając okno, ani klawiszem Escape, ani kliknięciem obok, ani przeładowaniem gry.

### Dobrowolne
Przyjemności (wyjazd, koncert), zakupy do przemyślenia, małe okazje, kursy i duże inwestycje. Okazja nie gwarantuje zysku. Kosztownej karty nie można przyjąć przypadkowym klawiszem.

### Jak się płaci
| Karta | Gdy brakuje gotówki |
|---|---|
| koszt z życia (zdarzenie bez możliwości odmowy) | saldo schodzi poniżej zera; rozliczy to wypłata |
| zakup bez możliwości odmowy | kredyt na brakującą część do wysokości limitu, reszta na minus |
| zakup „na raty” | cała cena na kredyt (do limitu), nawet gdy gotówka jest |
| karta dobrowolna | można odrzucić albo wziąć kredyt na brakującą część; ponad limit nie można przyjąć |
| mała okazja i kurs | tylko za gotówkę |

Ten sam zakup nie wraca od razu (przerwa zależy od karty), trwającej subskrypcji nie można dostać drugi raz, a kurs robi się raz. Gra nie sprawdza, czy gracz „ma pralkę” albo „ma samochód”.

## 6. Praca
- Gracz może stracić pracę na 1–3 miesiące (każda długość równie prawdopodobna). Nie dostaje pensji, ale płaci koszty i raty; inne dochody płyną.
- Potem wraca na to samo stanowisko z tą samą pensją.
- Uproszczenie: w tym czasie limit kredytowy nadal liczy zwykłą pensję.
- Zmiany zawodu w trakcie gry jeszcze nie ma.

## 7. Raport strategii finansowej
Opcjonalny ekran dostępny w dowolnej chwili, dla zainteresowanych graczy, starszych dzieci i rodziców. Pokazuje m.in. nadwyżkę lub deficyt, trendy gotówki, obciążenie zobowiązaniami i skutki decyzji — nie tylko procent drogi do marzenia. Nie komplikuje podstawowej rozgrywki: żadnych narzuconych wykresów ani osobnych kont rodziców.

## 8. Wielu graczy (hot-seat)
- Od 1 do 8 graczy na jednym urządzeniu (silnik nie ma twardego limitu); 1 oznacza tryb solo.
- Po turze pojawia się ekran „Teraz gra…” z przyciskiem „Przejmij turę”; do potwierdzenia nic nie da się zrobić.
- Każdy ma własne finanse, zawód, cel, kalendarz i karty.
- Kto zbankrutuje, odpada, a reszta gra dalej. Wygrywa pierwsza osoba, która osiągnie marzenie. Gdy zbankrutują wszyscy, nie ma zwycięzcy.
- **Otwarte:** przekazywanie i sprzedaż okazji między graczami.

## 9. Pozostałe wartości w 0.2.6
| Element | Wartość |
|---|---|
| Wiek na starcie | 20–50 lat |
| Urodziny | prezent 500 lub 2000 zł ±20%, w pierwszym tygodniu roku gry |
| Marzenia w katalogu | 5 celów od 25 000 do 200 000 zł (punkt 3) |
| Zapis | automatyczny, lokalny, jedna partia; przeładowanie nie pomija karty, nie powtarza wypłaty ani kredytu awaryjnego |

Zapisy sprzed nowej ekonomii wczytują się: dawne kredyty zachowują ratę i liczbę rat (bez dalszych odsetek), a przed pierwszym nadpisaniem powstaje kopia.

## 10. Decyzje robocze do potwierdzenia
Właściciel potwierdził (2027-01-02): warunek wygranej z punktu 3, sprzedaż ratunkową przed bankructwem (gracz sam wybiera, co sprzedaje) oraz — roboczo — parametry kredytów i sprzedaży za 80%.

Do potwierdzenia pozostaje:
1. **Bank jest dostępny między tygodniami,** nie przy otwartej karcie (kartę finansuje osobna zasada z punktu 5).
2. **Subskrypcje** kończą się same po określonym czasie; rezygnacji nie ma.
3. **Pensja nie spada poniżej minimalnej** na rękę przy losowaniu ±20%.
4. **Odpadnięcie i wygrana w grze wieloosobowej** — jak w punkcie 8.
5. **Własne marzenie** może być dowolnie tanie: kto wpisze kwotę nie większą niż gotówka na start, wygra w pierwszym tygodniu. Silnik tego nie blokuje.
6. **Tydzień niewypłacalności bez karty** (punkt 3) — wprowadzony, żeby sprzedaż ratunkowa zawsze była możliwa; skutek uboczny: przypadające wtedy urodziny przepadają.

## 11. Nie wdrożone
- Handel między graczami; zmiana zawodu; rezygnacja z subskrypcji.
- Karty wymagające nowych zasad: pożyczanie pieniędzy znajomym, lokaty, mieszkania i domy z kredytem hipotecznym (usunięte z katalogu do czasu osobnych zasad), ubezpieczenia i przeglądy zależne od posiadanych rzeczy.
- Inflacja, waloryzacja, zmienne stopy, podatki, zdolność kredytowa z historią, symulacja rynku — poza zakresem.

## 12. Przyszłe pomysły
Niezatwierdzone pomysły; kolejność prac wyznacza wyłącznie backlog w [CHANGELOG.md](CHANGELOG.md).

Z historycznego arkusza `description.xlsx`:
- szkolenia dające podwyżkę 10/20/30%;
- zmiana pracy na lepszą lub gorszą (±10/20/30%);
- pożyczanie pieniędzy innym (100–1000 zł oraz 10–50 tys. zł);
- wyprzedaż rzeczy z domu, fuchy;
- czynsz, auto i kredyty jako osobne koszty; wynajem jako przychód;
- utrata pracy na jedną turę (zastąpiona zasadą z punktu 6).

Z dawnych notatek autora:
- tłumaczenia (i18n);
- ranking Top 100 z API;
- zdarzenie „kupiec”;
- postęp marzenia jako pasek na przycisku następnego tygodnia;
- spójny układ karty informacyjnej i karty zdarzenia;
- ukrycie przycisku następnego tygodnia podczas tworzenia gracza.

Oryginalny zapis tych notatek (dawne `JakZyc/README.md`; część dotyczy implementacji, część jest już zrobiona):

```text
translations service? pipe? i18n?
jobchange-specialevent

top100 api and handle

splacanie kredytow reczne
kupoec=? event?
wywal rejctable? a deal jako IDeal i default rejectable
cel jako progerss bar w butonie navbarze nextweek

infocard - odsun description i wartosc na prawo tak jka w eventcard
dokoncz przeliczanie tury
ukryj przycisk pry nowy tydzien tworzeniu gracza
```

Dawny główny `Readme.md` zawierał tylko hasła: `events`, `szkolenie`.

Inne:
- **Epic II:** dodatkowy tryb rozgrywki i zestaw zdarzeń dla młodszych dzieci (odłożone).
- Wersja na Androida, bezpłatna, początkowo bez reklam. Ewentualne małe, nieinwazyjne reklamy dopiero po sprawdzeniu zainteresowania i zasad dotyczących niepełnoletnich.
- Szybki tor dla zamożnych graczy: obecnie **nie** wdrażamy.
