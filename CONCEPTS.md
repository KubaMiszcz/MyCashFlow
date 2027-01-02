# Jak żyć? — założenia i zasady gry

Dokument opisuje reguły gry. Kod opisuje [ARCHITECTURE.md](ARCHITECTURE.md), pochodzenie kwot — [ECONOMY.md](ECONOMY.md). Będzie podstawą krótkiej instrukcji dla graczy.

Punkty 1–9 są wdrożone w 0.2.10. Czego jeszcze nie ma, wymienia punkt 11. **Otwarte** = nierozstrzygnięte. Punkt 10 zbiera **decyzje robocze** przyjęte podczas wdrażania, które czekają na potwierdzenie.

## 1. Cel i odbiorcy
Gra o zarządzaniu budżetem domowym w polskich realiach. Dla młodzieży około 10–15 lat i starszych graczy.

Pokazuje długoterminowe skutki decyzji finansowych, nawyków zakupowych, kosztów stałych, zadłużenia i niespodziewanych zdarzeń.

Zasady przewodnie:
- Liczy się świadome gospodarowanie, nie maksymalizacja bogactwa. Kto dobrze zarządza małym dochodem, powinien móc osiągnąć cel szybciej niż ktoś, kto dużo zarabia i prawie wszystko wydaje.
- Wydatki na przyjemności nie są z definicji złe, ale w grze pojawiają się jako zakupy pod wpływem chwili (punkt 5), żeby było widać ich koszt.
- Brak gwarantowanych, bardzo wysokich zysków (zwłaszcza z nieruchomości). Gra nie polega na gromadzeniu nieruchomości.
- Wszystko jest autorskie: nie kopiujemy kart, plansz ani elementów istniejących gier.

## 2. Czas
- Czas płynie tygodniami; cztery tygodnie to umowny miesiąc (rok gry ma więc 48 tygodni). W grze dla kilku osób tura gracza to miesiąc, kwartał albo rok takich tygodni (punkt 8).
- Co miesiąc rozliczane są dochody, koszty stałe i kredyty.
- Długość partii nie jest narzucona. Gra ma dawać informację zwrotną już po około 10 minutach.
- Partię można przerwać i wznowić.
- Następny tydzień można rozpocząć tylko z planszy gry — nie z ekranu danych gracza, banku, raportu ani pomocy. Przycisk jest pod planszą i zostaje na dole ekranu podczas przewijania.
- **Plansza** to cztery panele: gracz, wydatki, przychody, majątek. Na szerokim ekranie stoją obok siebie; na telefonie (poniżej 768 px) na górze są cztery kafelki 2×2 z najważniejszymi liczbami, a pod nimi całe panele w jednej kolumnie. Dotknięcie kafelka otwiera cały panel w oknie; działa w nim wszystko to samo.

### Klawiatura
- **Spacja** — następny tydzień, gdy przycisk jest widoczny i aktywny i nie ma otwartego okna.
- **Enter** — główny przycisk karty: „OK”, „Kup”, „Sprzedaję”, a także „Przejmij turę” i zwykłe OK. Nie bierze pożyczki: „Kup na kredyt” trzeba kliknąć. Gdy zakupu nie da się zrobić, Enter nic nie robi.
- **Escape** — odrzuca okazję lub ofertę albo zamyka okno, które można zamknąć. Nie omija karty obowiązkowej.
- Przytrzymany klawisz działa raz, w polach do pisania klawisze działają jak zwykle.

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
- **Nadpłata** zmniejsza kapitał i ratę; liczba pozostałych rat się nie zmienia. Gra proponuje 20, 40, 60, 80 i 100% niespłaconego kapitału (poniżej 1000 zł kapitału — tylko całość). Na koncie musi być tylko spłacana kwota, nie cały dług. Spłacony kapitał od razu zwalnia limit; spłata całości nie kosztuje przyszłych odsetek.
  - Karta kredytu (kliknięcie na liście wydatków) spłaca od razu po kliknięciu wariantu, bez potwierdzenia; przy każdym widać nową ratę i to, co zostanie. „Wróć” i Escape niczego nie zmieniają, a Enter niczego nie spłaca.
  - W zakładce „Bank” można też wpisać własną kwotę; tam spłatę zatwierdza osobny przycisk.
- **Pożyczka na karcie:** przy okazji tylko za gotówkę, na którą brakuje pieniędzy, można dobrać pożyczkę gotówkową bez zamykania karty. Domyślnie tyle, ile brakuje (co najmniej 100 zł), na tych samych zasadach i w tym samym limicie co w Banku. Warunki widać przed potwierdzeniem. Karta zostaje otwarta; pożyczka zostaje także po odrzuceniu okazji.
- **Kredyt awaryjny:** jeśli po wypłacie i wszystkich opłatach saldo jest ujemne, bank sam pożycza 1/10 limitu, a gdy brakuje więcej — tyle, ile brakuje; nigdy ponad dostępny limit.

## 5. Tydzień i karty
Na tydzień przypada jedno losowanie kategorii: **małe okazje 15%, duże okazje 10%, zdarzenia 35%, zakupy 15%, spokojny tydzień 25%**. Liczba kart w kategorii nie zmienia jej szansy. W spokojnym tygodniu czas płynie i można zarządzać pieniędzmi, ale nic dodatkowego się nie dzieje. Na początku roku gry zamiast losowania są urodziny, a w zaplanowanym tygodniu — oferta odkupu (niżej).

Na kartach zdarzeń i zakupów pieniądze, które przychodzą, są zielone i pogrubione, a wydatki czerwone; słowo obok kwoty („Dostajesz”, „Wydatek”, „Cena”) mówi to samo bez koloru.

### Nieodmawialne
Koszty z życia (awarie, utrata pracy, nieplanowane wydatki) oraz **zakupy bez korzyści ekonomicznej**: przyjemności, sprzęty, ubrania, subskrypcje i „okazje” z promocji. Także prezenty i dodatkowe pieniądze przychodzą bez pytania.

Przymusowe, nieprzemyślane zakupy to **świadoma mechanika edukacyjna**. Udają decyzje pod wpływem emocji, promocji, presji lub nieuwagi. Gdyby można było zawsze odmówić, gracz omijałby wszystkie nierozsądne wydatki i nie zobaczyłby ich skutków.

Nieodmawialnego zdarzenia nie da się ominąć: ani zamykając okno, ani klawiszem Escape, ani kliknięciem obok, ani przeładowaniem gry.

### Dobrowolne
Poważne zakupy, okazje i inwestycje: małe okazje (także rzeczy na handel i kolekcjonerskie), kursy, duże zakupy i inwestycje oraz oferty odkupu. Okazja nie gwarantuje zysku.

Rozróżniamy więc trzy rodzaje kart:
- **nieuchronne zdarzenia**, dobre i złe;
- **impulsywne wydatki konsumpcyjne** — także bez możliwości odmowy;
- **dobrowolne poważne zakupy, okazje i inwestycje**.

Duży zakup, np. samochód, jest zawsze decyzją gracza: można go odrzucić albo kupić, także na kredyt, licząc na przyszłą ofertę odkupu. Potwierdzone dla 0.2.9 bez zmian: szybka sprzedaż za 80% wartości, oferty odkupu za 90–140% co 5 punktów, 1–3 oferty w roku.

### Jak się płaci
| Karta | Gdy brakuje gotówki |
|---|---|
| koszt z życia (zdarzenie bez możliwości odmowy) | saldo schodzi poniżej zera; rozliczy to wypłata |
| zakup bez możliwości odmowy | kredyt na brakującą część do wysokości limitu, reszta na minus |
| zakup „na raty” | cała cena na kredyt (do limitu), nawet gdy gotówka jest |
| karta dobrowolna | można odrzucić albo wziąć kredyt na brakującą część; ponad limit nie można przyjąć |
| mała okazja i kurs | tylko za gotówkę (brakującą część można dobrać pożyczką na karcie) |

Ten sam zakup nie wraca od razu (przerwa zależy od karty), a żadna karta nie wraca przez 12 tygodni, dopóki kategoria ma inne. Trwającej subskrypcji ani zlecenia nie można dostać drugi raz, a kurs robi się raz. Kwoty części zdarzeń są losowane z przedziału albo liczone od pensji. Gra nie sprawdza, czy gracz „ma pralkę” albo „ma samochód”.

### Wartość rzeczy i sprzedaż
Gra rozróżnia trzy kwoty:
- **cenę nabycia** — tyle gracz zapłacił (0 przy prezencie); bank i karta rzeczy ją pokazują;
- **wartość** — prawdziwa, stała wartość rzeczy. Przy rzeczach o nieznanej wartości jest losowana raz, w chwili zakupu, i pokazana graczowi; potem się nie zmienia;
- **cenę sprzedaży** — szybka sprzedaż w banku to 80% wartości, albo konkretna oferta kupca.

Wszystkie procenty odnoszą się do wartości, nie do ceny nabycia. Obraz kupiony za 1000 zł, wart 2500 zł, można od razu sprzedać za 2000 zł.

**Oferta odkupu** to dobrowolna karta: ktoś chce kupić jedną z rzeczy gracza. Przychodzi według rocznego harmonogramu, osobnego dla każdego gracza:
- na początku roku gry losowana jest liczba ofert: jedna pewna; druga z szansą 50%; trzecia z szansą 25%, jeśli druga wypadła, a 50%, jeśli nie (rozkład: 1 — 25%, 2 — 62,5%, 3 — 12,5%; średnio 1,875);
- tyle losuje się różnych miesięcy i w każdym jeden z czterech tygodni; gracz nie zna terminów;
- w zaplanowanym tygodniu oferta zastępuje zwykłe losowanie i dotyczy jednej losowej rzeczy na sprzedaż, także z prezentu, dochodowej lub kolekcjonerskiej. Cena to 90–140% wartości w krokach co 5 punktów, każda równie prawdopodobna;
- bez rzeczy na sprzedaż oferta przepada; gdy tydzień zajmuje „Najpierw rachunki”, przechodzi na następny wolny tydzień tego samego miesiąca;
- można ją przyjąć albo odrzucić; przeładowanie gry nie losuje od nowa ani terminów, ani karty. Sprzedaż usuwa rzecz i jej dochód lub koszt, kredyt zostaje.

Partia zapisana w środku roku przed 0.2.8 dostaje tylko te terminy, które wypadają w pozostałej części roku. Liczby są w `game-settings.service.ts`.

Rzeczy na sprzedaż mają na liście majątku pole wyboru. Przycisk „Wyprzedaj majątek” pod listą sprzedaje zaznaczone (po 80% wartości, wszystkie albo żadną) od razu, bez potwierdzenia, i pokazuje, co i za ile poszło; napis na nim mówi, ile to będzie. Zaznaczenie należy do jednego gracza. Pojedynczą rzecz można też sprzedać z jej karty albo w Banku (tam po potwierdzeniu).

## 6. Praca
- Gracz może stracić pracę na 1–3 miesiące (każda długość równie prawdopodobna). Nie dostaje pensji, ale płaci koszty i raty; inne dochody płyną.
- Potem wraca na to samo stanowisko z tą samą pensją.
- Uproszczenie: w tym czasie limit kredytowy nadal liczy zwykłą pensję.
- Zmiany zawodu w trakcie gry jeszcze nie ma.

## 7. Raport strategii finansowej
Opcjonalny ekran dostępny w dowolnej chwili, dla zainteresowanych graczy, starszych dzieci i rodziców. Pokazuje m.in. nadwyżkę lub deficyt, trendy gotówki, obciążenie zobowiązaniami i skutki decyzji — nie tylko procent drogi do marzenia. Nie komplikuje podstawowej rozgrywki: żadnych narzuconych wykresów ani osobnych kont rodziców.

## 8. Wielu graczy (hot-seat)
- Od 1 do 8 graczy na jednym urządzeniu (silnik nie ma twardego limitu); 1 oznacza tryb solo.
- Przy tworzeniu partii wybiera się długość tury: miesiąc (4 tygodnie), kwartał (12) albo rok (48, domyślnie). Tygodnie w turze działają jak w grze dla jednej osoby, każdy gracz ma własny czas, a nieaktywni niczego nie płacą.
- Ekran pokazuje, kto gra i ile tygodni zostało do przekazania. Urządzenie przechodzi dalej po rozstrzygnięciu ostatniego tygodnia; kto jest wtedy niewypłacalny, najpierw coś sprzedaje. Bankructwo i wygrana kończą turę od razu.
- Przy przekazaniu pojawia się ekran „Teraz gra…” z przyciskiem „Przejmij turę”; do potwierdzenia nic nie da się zrobić.
- Partie zapisane przed 0.2.8 zmieniają gracza co tydzień, jak dotąd.
- Każdy ma własne finanse, zawód, cel, kalendarz i karty.
- Kto zbankrutuje, odpada, a reszta gra dalej. Wygrywa pierwsza osoba, która osiągnie marzenie. Gdy zbankrutują wszyscy, nie ma zwycięzcy.
- **Odłożone:** handel między graczami i gra sieciowa.

## 9. Pozostałe wartości w 0.2.10
| Element | Wartość |
|---|---|
| Wiek na starcie | 20–50 lat |
| Urodziny | prezent 500 lub 2000 zł ±20%, w pierwszym tygodniu roku gry |
| Marzenia w katalogu | 5 celów od 25 000 do 200 000 zł (punkt 3) |
| Oferty odkupu | 1–3 w roku gry, za 90–140% wartości (punkt 5) |
| Tura w grze wieloosobowej | 4, 12 lub 48 tygodni |
| Zapis | automatyczny, lokalny, jedna partia; przeładowanie nie pomija karty, nie powtarza wypłaty ani kredytu awaryjnego, nie losuje od nowa wartości, oferty ani terminów ofert |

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
7. **Zlecenia i koszty na kilka miesięcy** nie liczą się do limitu kredytowego.
8. **Przyjemności są obowiązkowe** (punkt 5) — do sprawdzenia w testach, czy nie odbiera to poczucia wyboru.
9. **Enter nie bierze pożyczki** — także wtedy, gdy główny przycisk karty to „Kup na kredyt” (punkt 2).
10. **Koniec długiej tury przy niewypłacalności:** gracz zatrzymuje urządzenie, dopóki nie sprzeda tyle, żeby pokryć brak (punkt 8).
11. **Oferta odkupu a „Najpierw rachunki”:** przechodzi na następny tydzień tylko w obrębie tego samego miesiąca (punkt 5).

## 11. Nie wdrożone
- Zmiana zawodu; rezygnacja z subskrypcji.
- Handel między graczami i multiplayer sieciowy — odłożone. Hot-seat na jednym urządzeniu jest częścią gry i jest rozwijany.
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
