# Jak żyć? — MyCashFlow

Autorska edukacyjna gra ekonomiczna o zarządzaniu budżetem domowym w polskich realiach, przeznaczona przede wszystkim dla młodzieży w wieku około 10–15 lat, ale także dla starszych graczy.

Gracz ma zawód i marzenie, co miesiąc dostaje pensję i ponosi koszty, a co tydzień coś się dzieje: okazja, zakup albo niespodziewane zdarzenie. Celem nie jest maksymalizacja bogactwa, lecz świadome gospodarowanie pieniędzmi.

**Stan:** wczesna wersja desktopowa **0.2.10**, w testach rozgrywki. Działa pełna partia: tydzień z kartą, kredyty z jednym limitem, bank, sprzedaż rzeczy i oferty odkupu, wykresy, bankructwo i realizacja marzenia, zapis i wznowienie, raport, gra na zmianę do 8 osób z turą na miesiąc, kwartał albo rok. Balans czeka na decyzje — zob. [audyt 0.2.6](AUDIT-MILESTONE-0.2.6.md) i [CHANGELOG.md](CHANGELOG.md).

## Wymagania

- Node.js **24** (wersja w [`JakZyc/.nvmrc`](JakZyc/.nvmrc)); obsługiwany zakres to `^22.22.3 || ^24.15.0 || >=26`.

Po zainstalowaniu zależności gra, build i testy działają bez internetu.

## Uruchomienie

```powershell
cd JakZyc
```

```powershell
npm ci
```

```powershell
npm start
```

Gra działa pod adresem <http://localhost:4200/>.

## Build, testy i lint

W katalogu `JakZyc/`:

```powershell
npm run build
```

```powershell
npm test -- --watch=false
```

```powershell
npm run lint
```

Testy działają w Vitest i jsdom (przeglądarka nie jest potrzebna). Wynik builda trafia do `JakZyc/dist/JakZyc/browser/`.

GitHub Actions wykonuje te same kroki dla pull requestów i gałęzi `develop` oraz `release/**`, a dla tagów `v*` zostawia gotowe pliki jako artefakt `jakzyc-<tag>`.

## Publikacja

Strona to same pliki statyczne: zawartość `JakZyc/dist/JakZyc/browser/` (albo artefaktu z tagu) kopiuje się ręcznie do katalogu strony na serwerze.

Żeby po aktualizacji przeglądarka nie trzymała starej wersji, `index.html` musi być za każdym razem sprawdzany na serwerze, a pliki z hashem w nazwie mogą być trzymane długo. Brakujący plik ma dawać 404, a nie stronę gry. Przykład dla Nginx (nagłówki `add_header` z poziomu `server` trzeba powtórzyć w każdym z tych bloków):

```nginx
location ~ "-[A-Z0-9]{8}\.(js|css|woff2|ttf)$" {
    try_files $uri =404;
    add_header Cache-Control "public, max-age=31536000, immutable";
}
location ~ "\.(ico|svg|js|css)$" {
    try_files $uri =404;
    add_header Cache-Control "no-cache";
}
location / {
    try_files $uri $uri/ /index.html;
    add_header Cache-Control "no-cache";
}
```

Jeżeli przed serwerem stoi Cloudflare, „Browser Cache TTL” powinno mieć wartość „Respect Existing Headers”.

## Dokumentacja

| Plik | Zawartość |
|---|---|
| [CONCEPTS.md](CONCEPTS.md) | założenia produktu, zasady gry, pomysły |
| [ECONOMY.md](ECONOMY.md) | pensje, stawki i źródła danych |
| [ARCHITECTURE.md](ARCHITECTURE.md) | budowa aplikacji, stan obecny i planowany |
| [CHANGELOG.md](CHANGELOG.md) | historia zmian i backlog |
| [AGENTS.md](AGENTS.md) | zasady pracy w repozytorium |

Oceny i raporty: [AUDIT-MILESTONE-0.2.6.md](AUDIT-MILESTONE-0.2.6.md) (aktualny stan całości), [AUDIT-E1.4.md](AUDIT-E1.4.md) (balans, karty i marzenia przed nową ekonomią), [MODERNIZATION.md](MODERNIZATION.md) (Angular, Bootstrap, Android).

Źródła historyczne: [AUDIT-E1.1.md](AUDIT-E1.1.md) (stan przed naprawami), [description.xlsx](description.xlsx).
