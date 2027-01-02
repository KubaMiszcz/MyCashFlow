# Audyt kamienia milowego 0.2.6 (2027-01-02)

> Wersję 0.2.6 wydano po tym audycie. Bieżącą listę otwartych spraw prowadzi backlog w [CHANGELOG.md](CHANGELOG.md).

Gałąź `release/0.2.6`, punkt wyjścia `3f8a8c9`. Audyt całości przed redesignem, razem z wdrożeniem zatwierdzonych zmian (warunek wygranej, katalog marzeń, sprzedaż ratunkowa). Starsze raporty ([E1.1](AUDIT-E1.1.md), [E1.4](AUDIT-E1.4.md)) zostają jako zapis historyczny.

## 1. Ocena ogólna

Podstawowa rozgrywka jest **kompletna i spójna**: da się przejść od nowej gry do wygranej albo bankructwa, solo i w hot-seat, z zapisem i wznowieniem. Reguły finansowe są oddzielone od interfejsu i pokryte testami. Audyt znalazł błędy, które psuły grę w konkretnych sytuacjach (wygrana za pożyczone pieniądze, bankructwo bez szansy na sprzedaż, przycisk startu poza ekranem telefonu) — są naprawione.

Słabsze strony: **informacja zwrotna o decyzjach** (po kilkunastu turach ostrożny i inwestujący gracz widzą to samo), **tempo przy niskich pensjach**, treść kilku kart i interfejs na telefonie (działa, ale wymaga redesignu).

## 2. Sposób i granice audytu

Sprawdzone: przegląd kodu i dokumentów, testy, lint, build, jednorazowe przeliczenie rat dla wszystkich kwot i stóp (190 518 kredytów i 2 405 020 stanów po nadpłacie — bez niezgodności), symulacje strategii, rozgrywka w przeglądarce (szerokość biurkowa i emulowane 375 px). Część stanów w przeglądarce (bankructwo, wygrana, utrata pracy) ustawiono przez edycję lokalnego zapisu.

**Nie sprawdzone:** prawdziwy telefon i dotyk, czytnik ekranu, gra z ludźmi (zwłaszcza z młodzieżą), mediany płac u źródła (serwisy GUS odpowiadały błędem 503).

## 3. Wyniki według obszarów

| Obszar | Ocena | Uwagi |
|---|---|---|
| Kredyty, raty, nadpłaty, historia | dobry | saldo zgodne z historią (testy długiej gry), zaokrąglenia bez błędów |
| Limit kredytowy | dobry, z zastrzeżeniem | nie da się go powiększyć sprzedażą, powtórką zdarzenia ani fazą tury; patrz punkt 7 (kursy i przedmioty na handel) |
| Sprzedaż ratunkowa i bankructwo | dobry po poprawkach | także po częściowej sprzedaży, przeładowaniu i w hot-seat |
| Warunek wygranej i marzenia | dobry po zmianie | |
| Karty | w większości dobry | treść kilku kart do decyzji (punkt 5) |
| Zawody i pensje | wewnętrznie spójne, **dane niepotwierdzone u źródła** | [ECONOMY.md](ECONOMY.md) |
| Zapis i migracja | dobry | karta i przekazanie tury przetrwają przeładowanie bez powtórzeń, niepotwierdzona pożyczka przepada |
| Architektura | wystarczająca na obecny zakres | punkt 6 |
| Telefon | grywalny po poprawkach | główny przycisk schowany w menu |
| Dokumentacja | uaktualniona | |

## 4. Błędy potwierdzone i naprawione

| Błąd | Skutek dla gracza | Commit |
|---|---|---|
| Wygraną liczono z gotówki razem z pożyczoną | marzenie do ok. 11 pensji „wygrane” w pierwszym tygodniu pożyczką (zmiana reguły zatwierdzona) | `17fa7bf` |
| Katalog marzeń 1–10 mln zł | cele nieosiągalne (zmiana zatwierdzona) | `4a8ea24` |
| Po wypłacie z niedoborem losowała się zwykła karta | obowiązkowy koszt mógł ogłosić bankructwo, zanim dało się cokolwiek sprzedać | `f8ff0ca` |
| Subskrypcje i utrata pracy bez znaczka „bez możliwości odmowy”; brak informacji, ile brakuje | niejasne, co jest przymusowe i co zrobić | `4cf37ec` |
| Wybór marzenia z listy ginął po przeładowaniu, dawne marzenie nie było pokazywane, dało się zostać bez imienia, opuszczone ekrany dalej śledziły stan | utrata wyboru, narastające subskrypcje | `d731806` |
| Przed każdym zapisem parsowano cały poprzedni zapis | spowolnienie rosnące z długością partii | `f957d55` |
| Lista sprzedaży bez miesięcznego dochodu i kosztu rzeczy | sprzedaż na ślepo, a to od niej zależy przetrwanie (punkt 10) | `abc0752` |
| Telefon: „Zapisz i zacznij grę” poza ekranem; „Następny tydzień” zasłaniał „Bank” | trudny start gry i niedostępny bank w menu | `78174b2` |
| Bez pracy tabela pokazywała pełną wypłatę przy sumie 0 | sprzeczne liczby na planszy | `607caee` |
| Pola imienia i wieku nazywały się dla czytników „Username” | dostępność | `7f0b136` |

Testy regresji ma każda poprawka poza układem na telefonie (`78174b2`; jsdom nie liczy układu — sprawdzone w przeglądarce). W części poprawek ekranów test przed poprawką nie dawał się skompilować, więc nie obserwowano go jako niezdającego.

## 5. Potwierdzone, nienaprawione

Wymagają decyzji (treść kart i zasady należą do właściciela):

| Co | Szczegół | Propozycja |
|---|---|---|
| Karta 216 „Pierwszy miesiąc za darmo” | płaci się 6 razy, od najbliższej wypłaty — nic nie jest za darmo | 5 opłat albo inny tytuł |
| Karta 213 „Wycieczka, na którą Cię nie stać” | zamożny gracz płaci ją z gotówki, tytuł przestaje pasować | np. „Wycieczka pod wpływem chwili” |
| Teksty w rodzaju męskim („Kupiłeś”, „planowałeś”) | nie każdy gracz jest mężczyzną | formy neutralne |
| Karta 146 zakłada posiadanie dziecka | gracze mają 20–50 lat, gra nie zna rodziny | zostawić albo przeformułować |
| Własne marzenie nie droższe niż gotówka na start | wygrana w pierwszym tygodniu | najniższa kwota 20 000 zł (najwyższa pensja na start to ok. 15 700 zł) albo ostrzeżenie |

Drobne, do zrobienia przy redesignie:
- zła kwota własnego marzenia jest po cichu zastępowana ceną z katalogu; błędna nadpłata po cichu nic nie robi;
- po edycji własnego celu lista nadal pokazuje nazwę z katalogu;
- wiek przyjmuje dowolną dodatnią liczbę całkowitą;
- zmiana samego imienia trafia do zapisu dopiero przy następnej operacji;
- część ekranów pisze „zł”, część „PLN”; powtórzone identyfikatory `basic-addon` na ekranie gracza.

## 6. Problemy architektoniczne

Żaden nie uzasadnia teraz dużej przebudowy.

1. **`GameService` (ok. 700 linii)** łączy kolejność tury, skutki kart, podpisywanie kredytów, hot-seat i zapis. Przy następnych nowych zasadach (handel, zmiana pracy) warto przenieść skutki kart i kredyty do `finance/` jako czyste funkcje.
2. **Ekran gracza edytuje obiekt stanu bezpośrednio** (`ngModel`). Spójność ratuje porządkowanie pól przy każdym zapisie. Przy redesignie: formularz z kopią i jawną metodą zapisu.
3. **`player$` publikuje ten sam zmienny obiekt**, więc widoki polegają na zone.js i trybie `Eager`. To blokuje przejście na `OnPush` i signals.
4. **Usługa zleca otwarcie okien** (`showInfoCardE$`, `showNextTurnModalE$`).
5. **Zapis trzyma całą historię** i jest w całości serializowany przy każdej operacji; rośnie liniowo z długością partii i liczbą graczy. Przed wersją mobilną zmierzyć długą partię na 8 osób.
6. **Walidacja zapisu** sprawdza tylko pola, na których opiera się silnik.
7. **Budżet paczki.** Start to 809 kB (ostrzeżenie od 900 kB), z czego CSS ok. 322 kB: cały Bootstrap i cały Font Awesome (90 kB dla 5 ikon). Podniesienie z 800 na 900 kB odpowiada faktycznemu przyrostowi funkcji, ale **nie należy go dalej podnosić**; przycięcie ikon przy redesignie przywróci zapas poniżej 800 kB.

W porządku: reguły finansowe bez Angulara; losowość tylko przez `RandomService`; katalogi zamrożone; gracze niezależni; każda operacja pieniężna to jeden zapis; migracja z wersji 1 z kopią. Zależności: `@popperjs/core` i `@angular/localize` są wymagane przez Bootstrap i ng-bootstrap, `npm audit` — 0 podatności (2027-01-02). Drobne powtórzenie: sumowanie list w trzech miejscach.

## 7. Otwarte decyzje domenowe

1. Punkty z [CONCEPTS.md](CONCEPTS.md), punkt 10: bank między tygodniami, subskrypcje bez rezygnacji, próg pensji, odpadanie i wygrana wielu graczy, tanie własne marzenie, tydzień niewypłacalności bez karty (przepadają wtedy urodziny).
2. **Kursy i przedmioty na handel powiększają limit kredytowy** także po zakupie za pożyczone pieniądze: kurs daje dochód (×10 w limicie), moneta bywa warta 7500 zł za 5000. Ogranicza to jednorazowość i przerwy między kartami. Czy zostawić?
3. Pożyczka wzięta po wypłacie i spłacona przed następną nic nie kosztuje (odsetki naliczane miesięcznie). Uproszczenie do zaakceptowania?
4. **Opłacalność inwestowania:** duże inwestycje dają 0,47–0,94% ceny miesięcznie i tracą 20% przy sprzedaży, a kredyt kosztuje 0,83%. Dźwignia nie przyspiesza celu.
5. Płace: Magazynier i Dozorca są przypisani do niewłaściwej grupy klasyfikacji, Listonosz to szacunek ([ECONOMY.md](ECONOMY.md)).
6. Karty z punktu 5.

## 8. Przyszłe funkcje (poza 0.2.6)

Handel między graczami (E1.6), zmiana zawodu, rezygnacja z subskrypcji, karty wymagające nowych zasad (lokaty, pożyczki znajomym, hipoteka, ubezpieczenia), Android i publikacja (E1.9). Bez ewidencji samochodu i sprzętów tylko na potrzeby losowania awarii.

## 9. Zalecenia do redesignu i UX

1. **Telefon:** „Następny tydzień” stale widoczny (dziś w menu), menu zamykane i zwarte, kwoty bez łamania „PLN”, lista zawodów nieucięta.
2. **Po decyzji pokazać skutek:** ile co miesiąc przybyło lub ubyło, co dał kurs, ile jest warta rzecz na handel.
3. **Przy pasku marzenia:** „po sprzedaży rzeczy miałbyś…” i trend z ostatnich miesięcy. Sam majątek netto nie ostrzega o kłopotach.
4. **Przy wyborze marzenia** orientacyjny czas dla wybranego zawodu.
5. Ważne operacje (spłata, sprzedaż) z komunikatem o wyniku; błędne kwoty z powodem odmowy.
6. Po przeładowaniu zostawać na tym samym ekranie (dziś zawsze plansza).
7. Okno potwierdzenia „Nowa gra” we własnym stylu zamiast `confirm()` przeglądarki.

## 10. Symulacje

Szczegóły i tabele: [ECONOMY.md](ECONOMY.md), „Symulacja balansu”.

- Ostrożność „wygrywała” głównie dlatego, że stary pomiar nie sprzedawał rzeczy. Po sprzedaży rozsądne inwestowanie dorównuje jej, a przy niskiej pensji i dużym celu ją wyprzedza. W samej gotówce zostaje w tyle.
- Kredyt na inwestycje nie przyspiesza celu, dodaje kredyty awaryjne i odsetki.
- Impulsywni bankrutują w 24–34% partii w 10 lat (wcześniej 74–92%): prawie cała różnica to kolejność sprzedaży rzeczy.
- Utrata pracy (ok. 3,7 razy na 10 lat) opóźnia cel, przy rozsądnej grze nie prowadzi do bankructwa.
- 25 000 zł przy najniższej pensji to ok. 2 lata gry.

## 11. Testy, lint, build

| | Przed audytem | Po |
|---|---|---|
| Testy | 189 (25 plików) | 217 (28 plików) |
| Lint | czysty | czysty |
| Build (paczka startowa) | 804,67 kB | 809,17 kB |

Kontrola na czystym klonie z GitHuba (`14399aa`; `npm ci`, build, testy, lint): wszystko przechodzi, `npm ci` nie zgłasza podatności.

## 12. Dalsza kolejność prac

Numeracja etapów bez zmian (backlog w [CHANGELOG.md](CHANGELOG.md)).

1. Decyzje właściciela z punktów 5 i 7 (domknięcie E1.4).
2. Wydanie 0.2.6: numer wersji i scalenie do `develop` — po zgodzie.
3. Próbna gra z kilkorgiem młodzieży (tempo, zrozumiałość).
4. E1.7 redesign razem z E1.8 (telefon) i zaleceniami z punktu 9.
5. E1.6 handel (po ustaleniu zasad), E1.9 dystrybucja.

## 13. Gotowość

**0.2.6 można zamknąć** od strony technicznej. Przed wydaniem potrzebna jest tylko zgoda na numer wersji i scalenie; decyzje o treści kart i balansie mogą poczekać. **Redesign można zaczynać** — warto wcześniej rozstrzygnąć punkt 7.4 (opłacalność inwestowania), bo wpływa na to, co ekran ma pokazywać jako postęp.
