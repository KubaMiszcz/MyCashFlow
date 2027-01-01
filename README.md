# Jak żyć? — MyCashFlow

Autorska edukacyjna gra ekonomiczna o zarządzaniu budżetem domowym w polskich realiach, przeznaczona przede wszystkim dla młodzieży w wieku około 10–15 lat, ale także dla starszych graczy.

Gracz ma zawód i marzenie, co miesiąc dostaje pensję i ponosi koszty, a co tydzień coś się dzieje: okazja, zakup albo niespodziewane zdarzenie. Celem nie jest maksymalizacja bogactwa, lecz świadome gospodarowanie pieniędzmi.

**Stan:** wczesna wersja desktopowa (0.2.5), w przygotowaniu 0.2.6. Silnik ma znane błędy finansowe — zob. [audyt](AUDIT-E1.1.md).

## Wymagania

- Node.js **14.21.3** (zapisany w [`JakZyc/.nvmrc`](JakZyc/.nvmrc)); npm 6 jest dostarczany razem z nim.
- Chrome (do testów).
- Połączenie z internetem: Bootstrap i Font Awesome są pobierane z CDN.

Node 14 nie jest już wspierany. To stan przejściowy do czasu modernizacji (E1.3a). Nowsze wersje Node nie są obsługiwane przez Angular 12 (np. na Node 24 build się wywraca).

## Uruchomienie

Polecenia dla PowerShell z [nvm-windows](https://github.com/coreybutler/nvm-windows). Ustawienie `PATH` działa tylko w bieżącym oknie i nie zmienia globalnej wersji Node.

```powershell
nvm install 14.21.3
```

```powershell
$env:PATH = "$env:APPDATA\nvm\v14.21.3;$env:PATH"
```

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

## Build i testy

W katalogu `JakZyc/`:

```powershell
npm run build
```

```powershell
npm test -- --watch=false --browsers=ChromeHeadless
```

Wynik builda trafia do `JakZyc/dist/`. Build zgłasza ostrzeżenie o przekroczeniu budżetu 500 kB (znane, nie blokuje).

Lint (TSLint, obecnie zgłasza wiele naruszeń):

```powershell
npx tslint -c tslint.json "src/**/*.ts"
```

## Dokumentacja

| Plik | Zawartość |
|---|---|
| [CONCEPTS.md](CONCEPTS.md) | założenia produktu, zasady gry, pomysły |
| [ARCHITECTURE.md](ARCHITECTURE.md) | budowa aplikacji, stan obecny i planowany |
| [CHANGELOG.md](CHANGELOG.md) | historia zmian i backlog |
| [AGENTS.md](AGENTS.md) | zasady pracy w repozytorium |

Źródła historyczne: [AUDIT-E1.1.md](AUDIT-E1.1.md), [description.xlsx](description.xlsx).
