---
title: Delete Account
spec_type: tech
type: feature
status: built
domain: Identity
issue: none
created: 2026-12-10
updated: 2026-12-10
sdd_version: 7.3.0
---

# Delete Account

## Overview

Settings → Account gets a red "Delete account" action. It opens a confirmation modal that explains the deletion is
permanent and removes every balance, movement, category, tag and saved Binance key, asks for the current password, and
only then calls `DELETE /account`. On success the cached data is cleared and the app goes to the login page.

The backend is in [`../../backend/specs/2026-12-10-delete-account/SPEC.md`](../../../backend/specs/2026-12-10-delete-account/SPEC.md).
The stored Binance key is deleted; the Binance account and the key itself are outside Billetera, so the modal says to
revoke the key in Binance if the user wants that too.

## Current State

- `src/modules/settings/SettingsPage.tsx` shows the Binance `ConnectionCard` and an Account paper with a Log out button.
- `useLogout` (`src/modules/shared/session.ts`) clears the query cache, resets the sync cooldown and goes to `/login`.
- The axios interceptor treats every 401 except `POST /auth/login` as an ended session and redirects. The backend returns
  **400** for a wrong deletion password for that reason.
- `src/modules/shared/api-schema.d.ts` is generated from the backend OpenAPI; it gains `/account` and
  `auth.DELETE_ACCOUNT`.

## Behaviour

**B1. Action.** The Account card keeps Log out, then a separator, then a red "Delete account" button (`variant="subtle"`,
`color="red"`). It opens the modal; it doesn't navigate anywhere by itself.

**B2. Modal.** Title "Delete your account?". Body: the account and everything saved in Billetera — balances, movements,
categories, tags and the Binance key — are permanently deleted, it can't be undone, and the Binance account/API key are
not changed (revoke the key in Binance to remove it there). A `PasswordInput` labelled "Current password"
(`autoComplete="current-password"`), a Cancel button and a red Delete account button. The Delete button is disabled
while the field is empty and shows a loading state while the request runs. The close button is 44px and the modal is
centered, like the other destructive modal.

**B3. Request.** `axios.delete("/account", {data: {password}})` through the global axios (cookie, credentials and the
session interceptor apply).

**B4. Errors.** A 400 (wrong, missing or over-72-byte password) shows "That password is wrong." and keeps the modal
open with the account intact. Any other error shows `getApiErrorKey(error)`. The password stays so the user can correct
it; closing the modal clears it and resets the mutation.

**B5. Success.** 204: clear the query cache, reset `syncCooldownStore`, show `settings.deleteAccount.success`, and
navigate to `/login`. The backend has already cleared the session cookie.

**B6. i18n.** New keys under `settings.deleteAccount` in both locales: `action`, `title`, `body`, `password`,
`wrongPassword`, `cancel`, `confirm`, `success`. No existing keys change.

**B7. API types.** Running `pnpm api:generate` after the backend OpenAPI changes adds the operation and the body
schema; `pnpm api:check` stays green.

## Acceptance criteria

- **AC1.** Settings → Account shows Log out, a separator and a red Delete account button.
- **AC2.** Clicking it opens the modal with the warning and the password field; Cancel closes it and clears the
  password; the Delete button is disabled while the password is empty.
- **AC3.** The right password deletes the account, clears local data, shows the success toast and lands on `/login`.
- **AC4.** A wrong password shows "That password is wrong.", the modal stays open, and the backend logs no deletion.
- **AC5.** The session interceptor doesn't treat the wrong-password answer as an expired session (it's 400, not 401).
- **AC6.** The modal text names the Binance key and says it must be revoked in Binance to be removed there.
- **AC7.** Both locales have every new string; `pnpm verify` passes.

## Verification

No component-test library is set up, so the flow is covered by the backend contract test (`DELETE /account`: 400,
204, cookie cleared, old login fails) plus `pnpm verify` (types, lint, existing tests, build). The modal is a manual
check in the browser.
