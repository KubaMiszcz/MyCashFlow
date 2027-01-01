# Jak żyć? — założenia i zasady gry

Dokument opisuje **docelowe** reguły, niezależnie od kodu. Co dziś działa inaczej, opisuje [ARCHITECTURE.md](ARCHITECTURE.md). Będzie podstawą krótkiej instrukcji dla graczy.

**Otwarte** = jeszcze nierozstrzygnięte.

**Jeszcze niewdrożone z tego dokumentu** (stan 0.2.6): realizacja marzenia, bankructwo i koniec gry (punkt 3), utrata i zmiana pracy (punkt 6), handel między graczami (punkt 8), karty opisane jako przykłady w punkcie 5.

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
Na początku gracz wybiera postać, zawód i marzenie. Może określić własne marzenie i jego koszt. Zawód wyznacza wynagrodzenie.

Wynagrodzenie na starcie:
- gra losuje zawód, a jego pensja różni się od stawki katalogowej o najwyżej 20%;
- gracz może przed rozpoczęciem wybrać inny zawód — dostaje wtedy stawkę katalogową;
- powrót do wylosowanego zawodu przywraca wylosowaną pensję; przełączanie niczego nie losuje od nowa;
- od wybranej pensji liczą się gotówka na start i koszty domowe.

**Otwarte:** warunki realizacji marzenia, niewypłacalność i koniec gry (E1.4).

## 4. Pieniądze
- **Gotówka** daje płynność i możliwość skorzystania z okazji.
- **Dochody** i **koszty stałe** powtarzają się co miesiąc.
- **Zobowiązania** (kredyty) spłaca się w ratach; po ostatniej racie wygasają. Każda umowa jest osobna i można ją spłacić wcześniej.
- **Majątek** to co innego niż przepływ pieniędzy: rzecz ma wartość, a osobno może co miesiąc przynosić dochód lub koszt.

**Otwarte:** limity kredytowe, ujemne saldo, kiedy zakup finansuje się kredytem, oprocentowanie i czas spłaty.

## 5. Zdarzenia
Każde zdarzenie ma jednoznaczne reguły i skutki. Dzielą się na dwa rodzaje.

### Nieodmawialne
Np. awaria samochodu, utrata pracy, nieplanowany wydatek, impulsywny zakup ekspresu do kawy, wycieczka za 5000 zł mimo braku środków.

Przymusowe, nieprzemyślane zakupy to **świadoma mechanika edukacyjna**. Udają decyzje pod wpływem emocji, promocji, presji lub nieuwagi. Gdyby można było zawsze odmówić, gracz omijałby wszystkie nierozsądne wydatki i nie zobaczyłby ich skutków.

Nieodmawialnego zdarzenia nie da się ominąć: ani zamykając okno, ani klawiszem Escape, ani kliknięciem obok, ani przeładowaniem gry.

### Dobrowolne
Np. znajomy pilnie sprzedaje złotą monetę za 5000 zł (orientacyjnie warta 7000 zł), rzecz do późniejszej odsprzedaży, szkolenie z szansą na podwyżkę.

Gracz sam decyduje, czy ryzykuje pieniądze. Okazja nie gwarantuje zysku ani znalezienia kupca. Bez gotówki okazja może przepaść. Kosztownej okazji nie można przyjąć przypadkowym naciśnięciem klawisza.

**Otwarte (E1.4):** podział kart, warunki i częstotliwość występowania, kwoty, balans.

## 6. Praca
- Gracz może stracić pracę na 1–3 miesiące (np. redukcja etatów). Nie dostaje wtedy pensji, ale płaci koszty i raty.
- Potem może znaleźć pracę w tym samym zawodzie.
- Zmiana zawodu zmienia wynagrodzenie, ale nie zeruje finansów.

## 7. Raport strategii finansowej
Opcjonalny ekran dostępny w dowolnej chwili, dla zainteresowanych graczy, starszych dzieci i rodziców. Pokazuje m.in. nadwyżkę lub deficyt, trendy gotówki, obciążenie zobowiązaniami i skutki decyzji — nie tylko procent drogi do marzenia. Nie komplikuje podstawowej rozgrywki: żadnych narzuconych wykresów ani osobnych kont rodziców.

## 8. Wielu graczy (hot-seat)
- Od 1 do 8 graczy na jednym urządzeniu; 1 oznacza tryb solo.
- Po turze pojawia się ekran następnego gracza.
- Każdy ma własne finanse, zawód, cel i zdarzenia.
- **Otwarte:** przekazywanie i sprzedaż okazji między graczami.

## 9. Wdrożone zachowanie i wartości (do weryfikacji po E1.4)
Tak działa wersja 0.2.6. Kwoty, wagi i zasady kredytu nie są zatwierdzonymi regułami; propozycje zmian są w [AUDIT-E1.4.md](AUDIT-E1.4.md).

| Element | Wartość |
|---|---|
| Wiek na starcie | 20–50 lat |
| Decyzja o karcie | tylko przyciskiem; karty obowiązkowej nie można pominąć |
| Wartość majątku | cena nabycia; bez amortyzacji, zmian rynkowych i sprzedaży; miesięczny przychód lub koszt liczony osobno |
| Zapis | automatyczny, lokalny, jedna partia; przeładowanie nie pomija karty ani nie powtarza wypłaty; nowa gra tylko po potwierdzeniu |
| Gra na zmianę | 1–8 osób na ekranie (silnik bez limitu); każdy ma osobne finanse i kalendarz; po karcie tura przechodzi dalej; postacie można przygotować tylko przed pierwszą turą partii |
| Koniec kredytu | po ostatniej racie umowa znika; inne umowy na taki sam zakup zostają |
| Pensja wylosowanego zawodu | ±20%, zaokrąglona w dół do setek |
| Gotówka na start | jedna pensja |
| Koszty domowe | 50% pensji miesięcznie |
| Urodziny | prezent 500 lub 2000 zł ±20%, w pierwszym tygodniu roku gry |
| Kategorie tur | małe okazje, duże okazje, zdarzenia, zakupy (wagi 12 / 2 / 6 / 6; z powodu błędu faktycznie ok. 22 / 9 / 45 / 23%) |
| Zakup za gotówkę | tylko gdy cena jest mniejsza niż połowa salda; inaczej całość na kredyt |
| Kredyt | cena + 10%, 12 rat |
| Marzenia | 1 000 000, 1 000 000 i 10 000 000 zł |

## 10. Przyszłe pomysły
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
