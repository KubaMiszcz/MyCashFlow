# Modernizacja (E1.3a) i wersja na Androida (E1.9) — ocena (2027-01-01)

**Status: punkty 1–2 wykonano (E1.3a, wariant B).** Tabele niżej opisują stan sprzed migracji; Capacitor (punkt 3) pozostaje planem.

## 1. Stan i cel

| Element | Teraz | Najnowsze w npm (2027-01-01) |
|---|---|---|
| Angular | 12.2 | 22.3 |
| `ng-bootstrap` | 10 | 21 (wymaga Angular `^22`) |
| Bootstrap | 4.6 (SCSS) **i** 5.1.3 (CDN) | 5.3 |
| TypeScript | 4.3 | Angular 22 przyjmuje tylko `6.0.x` (npm ma już 7.1) |
| Node | 14 (tymczasowo) | Angular 22: `^22.22.3`, `^24.15.0` lub `>=26`; w systemie jest 24 |

Podatności: audyt E1.1 wykazał 15 w zależnościach produkcyjnych (2 krytyczne). Bez `npm audit fix --force`.

## 2. Warianty Angulara

| | A. `ng update` po jednej wersji | B. Świeży projekt Angular 22 i przeniesienie kodu |
|---|---|---|
| Kroki | 10 skoków z migracjami | 1 |
| Pośrednie stany | każdy musi się budować; kilka wersji Node | brak |
| Pozostałości | stare konfiguracje (Karma, tslint, polyfills) | czysta konfiguracja |
| Ryzyko | długie i żmudne | łatwo coś pominąć przy przenoszeniu |

**Rekomendacja: B.** Aplikacja jest mała (ok. 10 komponentów, jeden moduł), a testy regresji już są. Historia Git zostaje, bo przenosimy pliki w tym samym repozytorium.

Proponowana kolejność, każdy krok z zielonym buildem i testami:
1. Nowy szkielet z `NgModule` (bez jednoczesnego przechodzenia na standalone i signals), przeniesienie `models/`, `services/`, `testing/`.
2. Testy: Angular 22 domyślnie nie używa już Karmy. Przenieść testy na domyślny runner, zachowując liczbę i sens asercji; `fakeAsync` sprawdzić osobno (to główne ryzyko).
3. Komponenty i szablony.
4. Jeden Bootstrap 5.3 z npm, `ng-bootstrap` 21; usunąć CDN Bootstrapa i Font Awesome. Zmiany klas: `ml-/mr-/pl-` → `ms-/me-/ps-`, `custom-select` → `form-select`, `input-group-prepend` i `btn-block` usunięte. Ekran gracza trzeba będzie przejrzeć ręcznie.
5. ESLint zamiast TSLint; usunąć `codelyzer`, `typescript-tslint-plugin`, `@typescript-eslint` 5.
6. `.nvmrc` i `engines` na Node 24; usunąć Node 14 z dokumentacji.
7. Opcjonalnie później: standalone, signals, `strictNullChecks` bez `!`.

Alternatywa dla Bootstrapa: zostać przy 4.6 bez `ng-bootstrap`. Niewarte: 4.x nie ma wsparcia, a modale i tak trzeba by napisać od nowa.

### Kryteria odbioru E1.3a
- `npm ci`, build produkcyjny i wszystkie testy przechodzą na Node 24 z czystego klonu, bez obejść.
- Gra działa bez połączenia z internetem (brak CDN).
- Istniejący zapis (`jakzyc.save`, wersja 1) wczytuje się po migracji — sprawdzić na zapisie z 0.2.6, z otwartą kartą i kilkoma graczami.
- Przejście ręczne: nowa gra, zmiana zawodu, tura, kredyt i spłata, przeładowanie w trakcie karty, raport, 3 graczy; szerokości 375 i 1280 px.
- `npm audit --omit=dev` bez podatności krytycznych i wysokich albo z opisanym uzasadnieniem.

## 3. Android przez Capacitor (E1.9)

**Wykonalne.** Gra jest statyczną aplikacją bez serwera; `ng build` daje katalog, który Capacitor pakuje w APK/AAB. Wcześniej trzeba skończyć E1.3a: Capacitor wymaga nowego Node (bieżąca linia CLI w npm to 9.x i deklaruje `>=24`).

| Temat | Do zrobienia |
|---|---|
| Dane lokalne | `localStorage` w WebView może zostać wyczyszczone przez system ([przewodnik Capacitor](https://capacitorjs.com/docs/guides/storage)). Podmienić magazyn na plugin [Preferences](https://capacitorjs.com/docs/apis/preferences). Jest asynchroniczny, więc `SaveService` i start gry trzeba dostosować (dziś odczyt jest synchroniczny). Dodać jednorazowe przeniesienie zapisu. |
| Offline | działa po usunięciu CDN (E1.3a) i dołączeniu obrazków |
| Przycisk „Wstecz” | nie może zamykać karty ani omijać decyzji |
| Układ | pionowy ekran: menu, karty i formularz wymagają dopracowania (E1.7/E1.8); „Następny tydzień” dziś chowa się w menu |
| `window.confirm` | zastąpić modalem |
| Zawieszenie aplikacji | zapis następuje po każdej akcji, więc zamknięcie nie gubi stanu |

### Publikacja w Google Play
- Nowe aplikacje i aktualizacje muszą celować w aktualny poziom API; od 31.08.2026 to API 36, a na sierpień 2027 zapowiadane jest API 37 ([Android Developers](https://developer.android.com/blog/posts/google-play-adaptive-quality-standards)). Sprawdzić w Play Console przed publikacją.
- Osobiste konto deweloperskie założone po 13.11.2023 wymaga testu zamkniętego: co najmniej 12 testerów przez 14 kolejnych dni ([omówienie](https://doon.studio/en/blog/google-play-closed-testing-requirement/), źródło wtórne).
- Potrzebne: klucz podpisywania (poza repozytorium!), polityka prywatności, formularz bezpieczeństwa danych, ikona i zrzuty ekranu. Gra dla dzieci (Epic II) podlega dodatkowym zasadom dla rodzin.
- Nazwy, ikona i grafiki muszą być własne.

Reklamy i płatności poza zakresem.
