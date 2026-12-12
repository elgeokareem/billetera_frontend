---
title: VPS Hosting
spec_type: tech
type: refactor
status: draft
domain: Platform
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# VPS Hosting

## Problem

The frontend lives on Netlify's free tier: it brands the page with the Netlify HUD, its custom certificate is renewed by hand and pasted into their UI, and deploys run on Netlify's machines outside the GitHub Action. The backend, the database and the `billetera.william-vegas.com` certificate already live on the user's VPS — serving the 6 MB of static build output from the same box costs nothing (6 GB free, `dist` is 6 MB) and makes the deploy pipeline one story: **push → CI verifies → CI publishes**.

## Behaviour

| # | Rule |
|---|------|
| B1 | The VPS's nginx serves `billetera.william-vegas.com` from `/opt/billetera_frontend/current` — a symlink to `releases/<commit>`, so a deploy is atomic and rollback is repointing the symlink. The vhost keeps the Netlify features: SPA `try_files`, `sw.js`/`manifest.webmanifest` as `no-cache`, `application/manifest+json` for the manifest (nginx's `mime.types` lacks the extension), immutable caching for the hashed `/assets/`, and gzip (nginx has none configured; Netlify compressed the ~1 MB bundle). |
| B2 | Frontend CI gains a `deploy` job: after `verify` passes, on a push to `main` (or a manual dispatch), it builds with `VITE_BACKEND_ENDPOINT` and `DEPLOY=true`, then `rsync`s `dist/` to a new release over SSH and flips `current`, keeping the five newest releases. Everything deploy-related is now one Action log — the wish that started the hosting conversation. |
| B3 | CI logs in as `root` with the `VPS_DEPLOY_KEY` secret (an ed25519 key whose public half is in the VPS's `authorized_keys`). `172.233.186.139` and the paths sit in the workflow as plain env — they're public the moment DNS points there. The endpoint URL is also plain text: it ships inside the public JS bundle, so a secret would protect nothing. |
| B4 | `vite.config.ts` fails a deploy build without `VITE_BACKEND_ENDPOINT` — the check that guarded Netlify builds (`NETLIFY`) now keys on `DEPLOY`, which only the deploy job sets, so local builds stay unpreflighted. |
| B5 | The certificate ritual shortens: renewal still uses the manual certbot DNS-01 flow, but it ends at `nginx -t && systemctl reload nginx` — the "paste into Netlify" steps are gone. The cert (expires 2027-02-05) already sits on the VPS. |
| B6 | The migration is two-phase so the live site never breaks: **phase 1** ships the CI deploy and docs while DNS still points at Netlify (the new pipeline lands releases harmlessly); **phase 2**, after the user flips DNS and confirms, removes `netlify.toml` and the Netlify site. No API, cookie, CORS or backend change — same origin, same rules. |

## Design

- VPS (already done while setting this up, user-granted SSH): `/opt/billetera_frontend/releases/` created; deploy key generated and its public half installed; `/etc/nginx/sites-available/billetera-frontend.conf` written (certbot style, matching the API vhost), symlinked, `nginx -t` passed, nginx reloaded.
- `.github/workflows/ci.yml`: the `deploy` job above, plain `ssh`/`rsync` (no third-party actions), `ssh-keyscan` for the known host.
- `vite.config.ts`: the guard of B4.
- `CLAUDE.md`: the Deploy section rewritten for the VPS (layout, CI deploy, rollback, the shortened cert steps, Netlify teardown note).
- `netlify.toml`: kept through phase 1 (Netlify still serves DNS-pointed traffic), deleted in phase 2.

## Acceptance criteria

- A push to `main` makes the Action verify, build, and publish; the run's log shows the rsync and the symlink flip, and `/opt/billetera_frontend/current` on the VPS holds the new `dist` with the old release kept.
- Before DNS flips: the live Netlify site is untouched.
- After the user flips DNS (Namecheap A record `billetera` → `172.233.186.139`): `https://billetera.william-vegas.com` serves from nginx — the app loads, deep links work (SPA `try_files`), the manifest is `application/manifest+json`, `sw.js` is `no-cache`, the Netlify badge is gone, and the PWA install works with the same certificate.
- A second deploy after the DNS flip shows the update banner in the installed app.
- Phase 2 removes `netlify.toml`, and the user deletes the Netlify site.

## Open questions

None. The proxy (nginx), the layout (`/opt/billetera_frontend`) and the SSH user (root) follow the box's own conventions, confirmed by looking.
