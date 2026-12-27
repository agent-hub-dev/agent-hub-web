# agent-hub-web

Agent Hub web client — React + Vite + TypeScript.

## Getting started

**Prerequisites:** Node 26 (see `.node-version`), pnpm 12 (pinned in `package.json`), Git.

```powershell
pnpm install
pnpm dev
```

The app runs on http://localhost:5173.

## Checks

```powershell
pnpm check      # lint, format check, tests and type-checked build
pnpm test       # tests only (pnpm test:watch while developing)
pnpm format     # fix formatting
```

Run `pnpm check` before every commit.

## API types

`src/api/schema.ts` is generated from the API's OpenAPI schema. After an API change, start the API (`uv run just dev` in agent-hub-api) and run:

```powershell
pnpm api-types
```

To generate from another API, pass its schema URL: `pnpm api-types:from https://example.com/openapi.json`.

The **Schema drift** workflow does this daily against the deployed API, using `main`, and fails when `schema.ts` no longer matches it. When it fails, the last step's log shows the diff:

- **The API was released with changes:** regenerate from the deployed API (`pnpm api-types:from https://agent-hub-api-1042302037361.europe-west1.run.app/openapi.json`), fix any type errors, open a PR to `develop`, then release the web app. The job stays red until the fix is on `main`.
- **Only `develop` has newer types** (regenerated from an unreleased API): nothing to fix. The job compares `main`, so it stays green until that API version is released.

After changing the generator (`api-types:from` in `package.json`), start the workflow by hand on your branch: **Actions → Schema drift → Run workflow**, then pick the branch.

## Production build

`pnpm build` needs the API's URL:

```powershell
$env:VITE_API_URL = "https://api.example.com"; pnpm build
```

## Updating pnpm

Dependabot doesn't update pnpm itself. About once a month:

```powershell
pnpm self-update
pnpm install
pnpm check
```

Check that `packageManager` in `package.json` changed, then commit it with the lockfile (`chore(deps): update pnpm to x.y.z`).

## Container and deploy

Every push to `main` is built into a container and deployed to Cloud Run by CI. To try the container locally:

```powershell
docker build --build-arg VITE_API_URL=http://localhost:8000 -t agent-hub-web:local .
docker run --rm -p 8080:8080 agent-hub-web:local
```

The infrastructure (Cloud Run service, image repository, CI login) is defined in agent-hub-api's `infra/`.

## License

Copyright © 2026 Hamid Reza Esmaeili. All rights reserved. No license is granted.
