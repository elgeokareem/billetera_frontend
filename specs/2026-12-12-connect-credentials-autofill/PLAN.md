---
title: "Implementation Plan: Connect Credentials Autofill"
change: connect-credentials-autofill-1
type: bugfix
spec: ./SPEC.md
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Implementation Plan: Connect Credentials Autofill

**Spec:** [SPEC.md](./SPEC.md). The root cause, the evidence and the acceptance criteria are there. This plan gives the order and the exact change.

Rules:

- Never commit. Never open, read, `cat`, `grep` or print `.env` or any `.env.*` file.
- Change only the files below. No new dependency, no new translation key, no route change. If something else seems to need a change, stop and say so in the report.

One phase, 1 changed line in code, 1 file.

## Step 1. Fix the secret field's autocomplete token

In `src/modules/binance/CredentialsForm.tsx`, on the `PasswordInput` (the `apiSecret` field), change:

```diff
-        autoComplete="off"
+        autoComplete="new-password"
```

Leave the `TextInput` (`apiKey`) with `autoComplete="off"`, and leave everything else in the file untouched.

## Checks

Run, and paste the last lines of each:

```sh
pnpm lint
pnpm test
pnpm build
git diff --stat
git status --short
```

`git status --short` must list only `src/modules/binance/CredentialsForm.tsx` (modified) and the spec folder, plus the hand edit to `specs/INDEX.md`. If `pnpm-lock.yaml` or `src/routeTree.gen.ts` changed, revert that file with `git checkout -- <file>`.

## Browser check

The reported bug is password-manager heuristics against the user's real saved credentials, so the final proof runs in the user's browser, not in CI:

1. `pnpm fake-api` (fake API on `http://localhost:8099`).
2. In another terminal, `VITE_BACKEND_ENDPOINT=http://localhost:8099 pnpm dev`, open `http://localhost:5173/login`, log in and accept the browser's "save password" offer.
3. Open `http://localhost:5173/connect` and hard-reload. Both fields stay empty; no saved-credential dropdown on focus.
4. The same check on Replace key in settings, and once on the deployed site, where the saved login is for `billetera.william-vegas.com`.

## Implementation State

Implemented on 2026-12-12, uncommitted. Only `CredentialsForm.tsx`'s secret `PasswordInput` changed (`off` → `new-password`); the key `TextInput` keeps `off`, and `specs/INDEX.md` got the new row by hand.

- Checks: `pnpm lint` passes (no errors), `pnpm test` passes (40 files, 570 tests), `pnpm build` passes (`tsc -b` and `vite build`). `git status --short` lists only `CredentialsForm.tsx` (modified), the spec folder (new) and `specs/INDEX.md` (modified).
- The browser autofill check needs the user's real saved credentials and profile; it is left for the user, with the steps above.
