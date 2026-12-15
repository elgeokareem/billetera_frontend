---
title: Cross-tab session end
spec_type: tech
type: bugfix
status: draft
domain: Security
issue: X-96bf9e94d0
created: 2026-12-14
updated: 2026-12-14
sdd_version: 7.3.0
---

# Cross-tab session end

## Problem

When a session ends in one document — logout, account deletion, or a 401 — the other open tabs and installed PWA windows keep rendering the previous user's balances, movements, tags, categories and budget until that document is focused and its own refetch answers 401. The audit's medium finding X-96bf9e94d0 records the exposure: the code comment says the next user cannot see the previous user's data, but only the document that ends the session clears its own cache.

This is a bugfix in the frontend only. The backend session model does not change.

## Behaviour

| # | Rule |
|---|------|
| B1 | When the session ends in a document on a protected page (logout, delete account, or a 401 that clears the cache), that document writes a session-ended marker to `localStorage` under `billetera.sessionEnded`. A session check that answers 401 on a public page (`/`, `/login`, `/register`) is an ordinary logged-out visit and writes no marker. The value is an opaque timestamp; it carries no user data. |
| B2 | Every other open document listens for the `storage` event. When the marker key changes to a value that document has not seen, it clears its React Query cache, resets the per-tab sync cooldown, and replaces the current page with `/login` unless the current page is `/`, `/login` or `/register`. |
| B3 | A document restored from the back/forward cache checks the marker on `pageshow` with `persisted === true`, because it missed the storage event while frozen. |
| B4 | The marker reader and writer ignore storage failures (blocked storage, missing storage), so the app still works when storage is unavailable; the cross-tab signal is then simply absent. |
| B5 | The acting document clears its own cache and resets its sync cooldown on the 401 path, and clears its cache, resets its cooldown and navigates to `/login` on explicit logout or deletion. The marker is written after that cleanup. |
| B6 | The explicit logout and delete-account flows remain the only flows that call the backend; the cross-tab listener performs no network call. |
| B7 | The signal never writes balances, movements, tokens, credentials or any other financial data to localStorage. |

## Design

- `src/modules/shared/sessionEnd.ts`:
  - `SESSION_ENDED_STORAGE_KEY = "billetera.sessionEnded"`.
  - `markSessionEnded(getStorage?)` writes `String(Date.now())` and swallows storage errors.
  - `connectSessionEndSync(target, onEnded, getStorage?)` reads the current marker at connection time, listens for `storage` on the key, listens for `pageshow`, and calls `onEnded` once per new marker value. It returns a cleanup function.
  - `handleSessionEnded(router, queryClient)` clears the query cache, resets `syncCooldownStore`, and navigates to `/login` with `replace: true` when the current path is not public.
  - `isPublicPath(pathname)` covers `/login` and `/register`.
- `src/main.tsx` connects the sync once, after the router and query client exist.
- `src/modules/shared/session.ts` (`useLogout`) and `src/modules/settings/hooks.ts` (`useDeleteAccount`) call `markSessionEnded()` in their success handlers.
- `src/modules/shared/axios-interceptors.ts` resets `syncCooldownStore` in both 401 branches and calls `markSessionEnded()` only when the current page is not public (`/`, `/login`, `/register`). The login 401 is still excluded.
- Tests: a new `sessionEnd.test.ts` covers the marker, the storage event, the bfcache check, deduplication, storage failures, and the cache/cooldown/navigation cleanup. `axios-interceptors.test.ts` adds assertions that a 401 writes the marker.

## Acceptance criteria

- Log out in tab A: tab B immediately clears its cached queries, shows `/login`, and its sync cooldown is reset. No previous user's data is rendered in tab B.
- Delete the account in tab A: the same immediate cleanup happens in tab B.
- Let tab B receive a 401 (or open it after the server revokes the session): tab B clears its cache and writes the marker; tab A does the same cleanup.
- A tab frozen in the back/forward cache while another tab logs out detects the marker on `pageshow` and cleans up.
- The marker contains only a timestamp; blocking localStorage leaves the app usable.
- The existing suite passes, including the login-401 exclusion and the interceptors' clear/navigate behavior.

## Tests

- `sessionEnd.test.ts`: marker write and read; write failure; storage event for the key; unrelated key ignored; pageshow persisted detects a marker written while frozen; same marker does not fire twice and a new marker fires again; an already-present marker does not fire at connect; `handleSessionEnded` clears queries and cooldown and navigates on a protected path; it leaves `/`, `/login` and `/register` alone.
- `axios-interceptors.test.ts`: an ordinary 401 writes the session-ended marker and resets the cooldown; the session-check 401 on a protected page also does; the session-check 401 on `/login` writes no marker; the login 401 does nothing.
