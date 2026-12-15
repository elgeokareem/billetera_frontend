---
title: "Implementation Plan: Cross-tab session end"
change: session-end-cross-tab-1
type: bugfix
spec: ./SPEC.md
issue: X-96bf9e94d0
created: 2026-12-14
updated: 2026-12-14
sdd_version: 7.3.0
---

# Implementation Plan: Cross-tab session end

**Spec:** [SPEC.md](./SPEC.md). Behaviour B1-B7 and the acceptance criteria are there.

Rules:

- Never commit. Never open, read, `cat`, `grep` or print `.env` or any `.env.*` file.
- Change only the files below plus the spec folder. If something else seems to need a change, stop and say so in the report.
- TDD: every new behaviour has a test that fails before the implementation.
- The backend's auth-fix batch adds 429 to login/register; run `pnpm api:generate` so `src/modules/shared/api-schema.d.ts` stays current, and map the new `too many attempts` / `request body too large` errors in `api-errors.ts` and the locales.

## Steps

1. `src/modules/shared/sessionEnd.test.ts` — write the failing tests first:
   - `markSessionEnded` writes a timestamp under `billetera.sessionEnded` and does not throw when the setter throws.
   - `connectSessionEndSync` calls `onEnded` when another writer sets the key, ignores other keys, and calls it once per marker value.
   - `connectSessionEndSync` calls `onEnded` on a `pageshow` event with `persisted: true` when the marker changed while the target was frozen.
   - `handleSessionEnded` clears a seeded query, resets a started `syncCooldownStore`, and calls `router.navigate({ to: "/login", replace: true })` on `/movements`.
   - `handleSessionEnded` does not navigate on `/login` or `/register`.
2. `src/modules/shared/sessionEnd.ts` — implement `SESSION_ENDED_STORAGE_KEY`, `markSessionEnded`, `connectSessionEndSync`, `handleSessionEnded`, and `isPublicPath` to pass those tests. Use `globalThis.localStorage` by default and the same try/catch pattern as `privacy.ts`.
3. `src/modules/shared/axios-interceptors.test.ts` — add the failing tests with `vi.stubGlobal("localStorage", fakeStorage)`:
   - an ordinary 401 writes the marker;
   - the session-check 401 writes the marker;
   - the `POST /auth/login` 401 does not.
4. `src/modules/shared/axios-interceptors.ts` — import `markSessionEnded` and call it in both 401 branches after the cache cleanup.
5. `src/modules/shared/session.ts` and `src/modules/settings/hooks.ts` — call `markSessionEnded()` in the logout and delete-account success handlers, after `queryClient.clear()`.
6. `src/main.tsx` — import `connectSessionEndSync` and `handleSessionEnded`; connect the sync after `axiosInterceptorsAndConfig(router, queryClient)` with `connectSessionEndSync(window, () => handleSessionEnded(router, queryClient))`.
7. Run `pnpm test` and then `pnpm verify`. Fix failures in the changed files; do not commit.

## Checks

```sh
pnpm test
pnpm verify
git status --short
```

`pnpm verify` covers the API schema check, lint, the tests and the build. `git status --short` must list only the files above plus the spec folder.

## Report back

The outputs of the checks and anything that deviated from this plan.
