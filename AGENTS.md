# Zasady pracy agentów

Przed pracą przeczytaj [CONCEPTS.md](CONCEPTS.md) (reguły gry), [ARCHITECTURE.md](ARCHITECTURE.md) (kod) i backlog w [CHANGELOG.md](CHANGELOG.md). Uruchamianie i wersje: [README.md](README.md).

Dokumentacja, opisy commitów i komunikacja z właścicielem po polsku; identyfikatory w kodzie i nazwy testów po angielsku.

## Zakres samodzielnych decyzji

**Bez pytania:** czytanie kodu, uruchamianie builda i testów, zmiany mieszczące się w zleconym zadaniu, testy do tych zmian, aktualizacja dokumentacji, której zmiana dotyczy. W ramach zatwierdzonego i zweryfikowanego przyrostu także **commity i push na gałąź roboczą** — bez każdorazowej zgody.

**Wymaga zgody właściciela:**
- zmiana zakresu zatwierdzonego przyrostu, nowe funkcje i refaktoryzacja poza zadaniem;
- dodanie, usunięcie lub aktualizacja zależności (w tym `npm audit fix`);
- reguły gry, kwoty, balans i treść zdarzeń;
- zmiana numeru wersji;
- merge do `develop` lub `master`;
- utworzenie lub usunięcie gałęzi oraz plików spoza zadania.

Nierozstrzygniętych reguł (oznaczonych w CONCEPTS.md jako **otwarte**) nie wolno rozstrzygać przy okazji poprawki technicznej. Zachowaj obecne zachowanie i zgłoś pytanie.

## Git

- `master` — domyślna gałąź na GitHubie, mocno nieaktualna; nie zmieniać bez decyzji.
- `develop` — gałąź integracyjna.
- `release/X.Y.Z` — praca nad wydaniem; po akceptacji scalana do `develop`.
- `archive/...` — migawki pamiątkowe; tylko do odczytu.
- `add_next_turn` — historyczna, w całości w `develop`; nie scalać ponownie, nie usuwać.

Zakazane: force push, przepisywanie opublikowanej historii, usuwanie i przemianowywanie istniejących gałęzi. Nie nadpisuj niezacommitowanych zmian użytkownika; przed ich porządkowaniem zrób kopię poza repozytorium.

Commity małe, jeden temat, z prefiksem `fix:`, `feat:`, `test:`, `docs:`, `chore:` lub `style:`. **Opis po prefiksie (tytuł i treść, także commitów scalających) piszemy po polsku**; prefiksy techniczne zostają po angielsku. Wcześniejszych commitów po angielsku nie przepisuj. Opis rzeczowo mówi o zmianie; identyfikator zadania (np. `(E1.4)`) na końcu tytułu jest opcjonalny.

Bez stopki `Co-Authored-By` wskazującej Claude i bez innych informacji o użytym modelu AI w commitach, także gdy narzędzie dodaje je domyślnie. Istniejących commitów z taką stopką nie przepisuj.

## Publikowanie

Po każdym zakończonym i zweryfikowanym przyroście (zielony build i testy) wypchnij gałąź roboczą (`git push -u origin release/X.Y.Z`). To stała zgoda tylko na gałąź roboczą.

Repozytorium jest **publiczne**. Przed każdym pushem sprawdź publikowane commity i pliki, czy nie zawierają sekretów (hasła, tokeny, klucze) ani prywatnych danych (adresy e-mail, ścieżki z nazwą użytkownika, dane osobowe). W razie wątpliwości nie pushuj i zapytaj.

Bez force push. Bez scalania do `develop` i `master` bez wyraźnego polecenia.

## Wersjonowanie

Wersja aplikacji jest w `JakZyc/package.json`. Zmienia się przy wydaniu, za zgodą właściciela. Każdą istotną zmianę dopisz do sekcji niewydanej w CHANGELOG.md.

## Testowanie

- Przed zgłoszeniem zmiany jako gotowej: `npm run build` i testy na Node z `.nvmrc`.
- Poprawka błędu ma test regresji, który przed poprawką nie przechodzi.
- Nie wyłączaj, nie pomijaj i nie osłabiaj testów, żeby przeszły.
- Losowość tylko przez `RandomService`; w testach `createGame()` i `FakeRandom` z `src/app/testing/`.
- Raportuj faktyczne wyniki, także niepowodzenia.

## Organizacja kodu

- Aplikacja w `JakZyc/`; komponenty w osobnych katalogach, modele i dane w `src/app/models/`, logika w `src/app/services/`.
- Reguły finansowe należą do czystego TypeScriptu w `src/app/finance/` i do serwisów, nie do komponentów ani szablonów.
- Katalogi danych (zawody, zdarzenia, marzenia) traktuj jako niemutowalne.
- Styl (w `JakZyc/`): `.prettierrc`, `.editorconfig`, `eslint.config.js` (`npm run lint`).
- Bez kodu diagnostycznego (`console.*`, tymczasowe modyfikacje danych) w commitach.
