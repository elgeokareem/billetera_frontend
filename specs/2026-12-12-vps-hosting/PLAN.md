---
title: "Implementation Plan: VPS Hosting"
change: vps-hosting-1
type: refactor
spec: ./SPEC.md
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Implementation Plan: VPS Hosting

**Spec:** [SPEC.md](./SPEC.md). Rules B1-B6 and the acceptance criteria are there. The VPS side (key, webroot, vhost, nginx reload) is already set up and validated. This plan covers the repo side and the migration runbook.

Rules:

- Never commit. Never open, read, `cat`, `grep` or print `.env` or any `.env.*` file.
- Phase 1 changes only the three files below plus the spec folder. `netlify.toml` stays until phase 2.

## Phase 1 (this change)

1. `.github/workflows/ci.yml`: a `deploy` job after `verify` — `push` on `main` or `workflow_dispatch`; checkout, pnpm, install, `pnpm build` with `VITE_BACKEND_ENDPOINT=https://api-billetera.william-vegas.com` and `DEPLOY=true`; then write `secrets.VPS_DEPLOY_KEY` to `~/.ssh/id_ed25519`, `ssh-keyscan` the host, `rsync -a --delete dist/` into `releases/<sha>`, flip the `current` symlink over SSH, and prune releases past the five newest.
2. `vite.config.ts`: the endpoint guard keys on `DEPLOY` instead of `NETLIFY`, with the message naming the deploy build.
3. `CLAUDE.md`: the Deploy section rewritten (B1 layout, B2 pipeline, rollback by symlink, the shortened cert ritual, the Netlify teardown note).

## Runbook (the user's steps, in order)

1. **Watch the first CI deploy** land: `/opt/billetera_frontend/current` on the VPS points at the pushed commit.
2. **Flip DNS** in Namecheap: `billetera` A record → `172.233.186.139` (IPv4), and drop the Netlify CNAME/A. The site now serves from the VPS.
3. **Verify**: the app loads and logs in, a deep link (movements) reloads, DevTools shows `application/manifest+json` and `no-cache` on `sw.js`, the Netlify badge is gone, and Chrome offers install.
4. **Delete the Netlify site** (Netlify UI → the site → settings → delete). The `*.netlify.app` alias goes with it.

## Phase 2 (after the user confirms the DNS flip)

5. Remove `netlify.toml` (its headers and rewrite live in the vhost now), update the PWA spec's Implementation State, commit and push.

## Checks

```sh
pnpm verify
git status --short
```

Phase 1 must leave `netlify.toml` in place. The first real check of the deploy job is the push itself: watch the Action, then confirm on the VPS.

## Implementation State

Implemented on 2026-12-12, uncommitted. Filled in after the checks and the first deploy run.
