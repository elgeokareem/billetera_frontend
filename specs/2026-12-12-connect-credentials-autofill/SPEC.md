---
title: Connect Credentials Autofill
spec_type: tech
type: bugfix
status: draft
domain: Identity
issue: none
created: 2026-12-12
updated: 2026-12-12
sdd_version: 7.3.0
---

# Connect Credentials Autofill

## Problem

On `/connect` (and on Replace key in settings, which reuses the same form) the browser autofills the user's saved billetera login — username into the API key field and password into the secret field — in `src/modules/binance/CredentialsForm.tsx`. The fields say `autoComplete="off"`, but Chromium, Firefox and Safari deliberately ignore `off` on fields they classify as credentials: the form renders a text input followed by a password input on the same origin as the user's saved login, so the password manager classifies it as a login form and fills both fields anyway. This is documented behavior, not a browser bug.

The app already hits the same rule in the right direction: `src/modules/login/LoginPage.tsx` uses `autoComplete="username"` / `"current-password"` (so the browser *should* fill it), and `src/modules/register/RegisterPage.tsx` uses `autoComplete="new-password"` (so the browser *doesn't* offer saved logins on a signup form).

## Behaviour

| # | Rule |
|---|------|
| B1 | Neither the API key field nor the secret field is ever autofilled with saved site login credentials. |
| B2 | The secret `PasswordInput` uses `autoComplete="new-password"`, the standard token for "a new credential is being created here": password managers must not offer or fill saved logins for the pair. |
| B3 | The API key `TextInput` keeps `autoComplete="off"` (plus the existing `autoCapitalize="none"` and `spellCheck={false}`). With the password field no longer login-classified, `off` now holds, and it also suppresses history-based suggestions. |
| B4 | The change is in the shared `CredentialsForm`, so `/connect` (ConnectPage) and Replace key (ConnectionCard) both stop autofilling. |
| B5 | No other behavior changes: validation, the secret being cleared after submit, the show/hide toggle and the rest of the form are untouched. |

Known tradeoff: `new-password` is also the token browsers use for "create a new password", so Chrome/Firefox may show a small "use suggested password" affordance in the secret field. It fills nothing on its own and is the same behavior the register page already has. No standard token expresses "API secret, don't touch" — `off` is ignored, so `new-password` is the only reliable mechanism.

## Design

One prop in `src/modules/binance/CredentialsForm.tsx`:

- `PasswordInput` (apiSecret): `autoComplete="off"` → `autoComplete="new-password"`.

Mantine forwards `autoComplete` to the inner `<input>`. Mantine's `getInputProps` sets no `name` and only a `data-path` attribute, and ids are auto-generated, so no username-like hints feed the heuristics — the text+password shape alone caused the classification.

Out of scope: the login, register and settings (confirm password) forms; the SVG walkthrough mocks in `ConnectMocks.tsx` (they are illustrations, not inputs); password-manager behavior that ignores all hints (some extensions).

## Acceptance criteria

Manual browser check (password-manager heuristics cannot be unit tested, and the repo has no component-test setup):

- **Given** the browser has saved login credentials for the site (log in once and accept "save password"), **when** the user opens `/connect`, **then** both fields are empty, no saved-credential dropdown appears, and focusing either field offers no saved login.
- **Given** that state, **when** the user hard-reloads `/connect`, **then** the fields stay empty (Chrome fills on load, so this is the case that proves the fix).
- **Given** a configured account, **when** the user opens Replace key in settings, **then** its two fields are likewise not autofilled.
- **Given** the form, **when** the user types and submits, **then** validation, submit, error and navigation behavior are unchanged.
- The same holds in the site's real deployment, where the saved login is for `billetera.william-vegas.com`.

## Open questions

None.
