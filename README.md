# MoneyBadger Monorepo

Monorepo zarządzane przez pnpm z aplikacjami:

- `apps/web` – Next.js 15 (App Router, TypeScript)
- `apps/api` – NestJS (TypeScript)
- `packages/ui` – współdzielone komponenty (opcjonalnie)

## Wymagania

- Node 20 (`.nvmrc`)
- pnpm 9
- Docker (do uruchomienia Postgresa)

## Szybki start

1. Zainstaluj zależności:
   ```sh
   pnpm i
   ```
2. Uruchom bazę danych PostgreSQL 16:
   ```sh
   docker compose up -d db
   ```
3. Uruchom aplikacje (web + api) równolegle:
   ```sh
   pnpm dev
   ```

Web: http://localhost:3000  |  API: http://localhost:4000

## Skrypty w monorepo (root)

- `pnpm dev` – uruchamia `apps/web` i `apps/api` równolegle
- `pnpm build` – buduje wszystkie pakiety/aplikacje
- `pnpm lint` – uruchamia ESLint we wszystkich pakietach
- `pnpm typecheck` – sprawdza typy TypeScriptem

## Prisma + Postgres (API)

1. Skopiuj `apps/api/.env.example` do `apps/api/.env` i w razie potrzeby zaktualizuj `DATABASE_URL`.
2. Wygeneruj klienta i utwórz migrację oraz seed:
   ```sh
   pnpm --filter @moneybadger/api prisma:generate
   pnpm --filter @moneybadger/api prisma:migrate
   pnpm --filter @moneybadger/api seed
   ```
3. Uruchom `pnpm dev` i korzystaj z endpointów pod prefixem `/api` (np. `http://localhost:4000/api/accounts`).

## Docker

Plik `docker-compose.yml` zawiera usługę `db` (Postgres 16) z domyślną konfiguracją:

- DB: `moneybadger`
- USER: `postgres`
- PASSWORD: `postgres`
- Port: `5432`

## VSCode

Repo zawiera ustawienia w `.vscode/settings.json` i rekomendowane rozszerzenia w `.vscode/extensions.json`.

## ESLint + Prettier

Wspólna konfiguracja na poziomie repo (`.eslintrc.cjs`, `.prettierrc.json`).
Next.js ma dodatkowe reguły przez `eslint-config-next` (override dla `apps/web`).
