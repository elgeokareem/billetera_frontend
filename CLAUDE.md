# Project: frontend

Frontend of the billetera project.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Routing:** TanStack Router (file-based, `src/routes/`; `src/routeTree.gen.ts` is generated)
- **Data fetching:** TanStack Query, axios
- **State:** Zustand
- **UI:** Mantine
- **Package manager:** pnpm

## Key Paths

| Path | Purpose |
|------|---------|
| `src/routes/` | Route definitions |
| `src/modules/` | Feature modules (dashboard, login, register, shared) |
| `specs/INDEX.md` | Spec registry |
| `sdd/sdd-settings.yaml` | SDD project settings |

## Commands

- `pnpm dev` - Start the dev server
- `pnpm build` - Type-check and build
- `pnpm lint` - Run ESLint
- `pnpm api:generate` - Regenerate `src/modules/shared/api-schema.d.ts` from `../backend/docs/openapi/openapi.json`
- `pnpm api:check` - Fail when the committed API types are stale
- `pnpm verify` - API check, lint, tests and build, for CI
- Backend checks: `cd ../backend && make test` - formatting, vet, OpenAPI check, tests and seed verify

`api:generate` and `api:check` read `OPENAPI_PATH` when it's set, so a pipeline can point them at another checkout, an artifact, or an http(s) URL instead of the sibling `backend` directory. They run the pinned generator through `pnpm dlx`, so they need network access the first time; `pnpm build` doesn't, because the generated file is committed.

## Deploy

The frontend is hosted on the VPS (`172.233.186.139`) at `https://billetera.william-vegas.com`, served by nginx from `/opt/billetera_frontend/current` — a symlink to `releases/<commit>` under `/opt/billetera_frontend/` (specs/2026-12-12-vps-hosting).

- `.github/workflows/ci.yml` runs the API type check, lint, tests and build on pushes and PRs to `main`, and on a push to `main` the `deploy` job publishes: it builds with `VITE_BACKEND_ENDPOINT=https://api-billetera.william-vegas.com` and `DEPLOY=true` (the guard in `vite.config.ts` fails a deploy build without the endpoint), then `rsync`s `dist/` to a new release over SSH as root with the `VPS_DEPLOY_KEY` secret (public half in the VPS's `authorized_keys`), flips the `current` symlink and keeps the five newest releases. One Action log holds everything about a release. Rollback: point `current` at the previous release, nothing else.
- The nginx vhost is `/etc/nginx/sites-available/billetera-frontend.conf`: SPA `try_files`, `sw.js`/`manifest.webmanifest` as `no-cache` (the PWA update flow), `application/manifest+json` for the manifest (nginx's `mime.types` doesn't know the extension), immutable caching for the hashed `/assets/`, and gzip (the box's nginx has none configured).
- The site and the API are on the same VPS (both under `william-vegas.com`), because of the session cookie and the backend's origin check. The backend's `CORS_ALLOWED_ORIGINS` must include `https://billetera.william-vegas.com`.
- The site is an installable PWA (specs/2026-12-12-pwa-shell): `vite-plugin-pwa` in `vite.config.ts` emits `sw.js` + `manifest.webmanifest` in the build; the worker precaches the app shell and the Google fonts, never the API. Updates are prompt-style: the `PwaUpdatePrompt` banner offers a reload. The vhost's no-cache rules keep installed apps off a stale worker.

HTTPS uses the custom Let's Encrypt certificate for `billetera.william-vegas.com`, served directly by nginx. It expires on 2027-02-05, so renew it by hand before then:

1. On the VPS, `touch /root/billetera-cert/ARMED`, then run `certbot certonly --manual --preferred-challenges dns --manual-auth-hook /root/billetera-cert/dns-hook.sh --cert-name billetera.william-vegas.com -d billetera.william-vegas.com --key-type rsa --non-interactive`. It waits up to 40 minutes for the TXT record and prints nothing while it waits.
2. In a second SSH session, `cat /root/billetera-cert/challenge.txt` and add that value as a TXT record with host `_acme-challenge.billetera` in Namecheap. certbot continues on its own once the record is visible.
3. When certbot says the certificate was received, `rm /root/billetera-cert/ARMED`, so the automatic certbot timer skips this certificate instead of waiting for a record.
4. `nginx -t && systemctl reload nginx` — both vhosts serve the new files. (The old flow also uploaded the cert to Netlify; that step is gone with Netlify.)
5. Delete the TXT record.

## Spec-Driven Development

1. **Specs are truth:** Every change needs a SPEC.md
2. **Change types:** Changes can be `feature`, `bugfix`, or `refactor`

- `/sdd` - Show workflow status
- `/sdd I want to create a new feature` - Start a new change
- `/sdd I want to import an external spec` - Import changes from an external spec
- `/sdd I want to continue` - Resume the current workflow

## Conventions

- Each change's `SPEC.md` and `PLAN.md` go in a flat `specs/YYYY-MM-DD-<name>/` folder. Never create the plugin's `changes/` tree, and don't run its `spec index` command. `specs/INDEX.md` and `specs/ROADMAP.md` are edited by hand.
- Never commit, including SDD checkpoint commits. Leave changes uncommitted for review; commit only when asked.
- Planning (specs, plans) goes to the `planner` agent in `.claude/agents/` (Opus, medium effort). Everything else (implementation, fixes, searches, reviews) goes to DeepSeek V4.1 Flash (`opencode-go/deepseek-v4.1-flash`, variant `max`) through T3 Code's `delegate_task`. Those agents can write files and report back to the orchestrating Opus session, which checks their work.
- The backend API contract is `../backend/README.md`.
- Times are UTC in the database and the API. The client shows and computes everything in the user's timezone (the browser's, sent as `tz`). Tests run in a pinned zone with DST, `America/Santiago`, set in the `test` block of `vite.config.ts`.
