---
title: Username Accounts
spec_type: tech
type: feature
status: built
domain: Identity
issue: none
created: 2026-12-10
updated: 2026-12-10
sdd_version: 7.3.0
---

# Username Accounts

## Overview

New accounts sign up with a username and no email. The 2 existing accounts keep their email logins. The login field says
"Email or username" and accepts either, so the same form works for both. The backend renames the stored identifier and
accepts usernames; see
[`../../backend/specs/2026-12-10-username-accounts/SPEC.md`](../../../backend/specs/2026-12-10-username-accounts/SPEC.md).

This is a frontend-only follow-up to the backend contract:

- **Login** keeps the API's `email` field (the backend keeps it for the deployed frontend), but the form calls the value
  an identifier and no longer checks for an email shape.
- **Register** replaces the email field with a username and mirrors the backend's rule.
- **i18n** gains the username/identifier strings and drops the email-only ones.

## Current State

- `src/modules/login/LoginPage.tsx`: form field `email`, regex `^\S+@\S+$`, `type="email"`, `autoComplete="email"`;
  posts `{email, password}`.
- `src/modules/register/RegisterPage.tsx`, `types.ts`, `validation.ts`, `validation.test.ts`: `email`, `emailError`,
  `auth.invalidEmail`, `auth.email`, `auth.emailPlaceholder`.
- `src/locales/en.json` and `es.json`: `auth.email`, `auth.emailPlaceholder`, `auth.invalidEmail`,
  `errors.alreadyRegistered` ("That email already has an account"), `errors.invalidLogin` ("Wrong email or password").
- `src/modules/shared/api-schema.d.ts` is generated from the backend OpenAPI; `auth.REGISTER` changes from `email` to
  `username` there.

## Behaviour

**B1. Login.** One required field labelled "Email or username" (placeholder "you@example.com or your username"), with
`autoComplete="username"`, no `type="email"` and no email regex. Blank or whitespace-only is `auth.identifierRequired`.
The mutation posts the value in the API's existing `email` field: `{email: values.identifier, password}`. The backend
normalizes and looks it up, so an old email and a new username both work, in any case. The 401 text stays
`errors.invalidLogin`.

**B2. Register.** Fields: username, password, confirm password. No email field. The username is trimmed and must match
`^[A-Za-z0-9][A-Za-z0-9._-]{2,31}$`: 3 to 32 characters, starting with a letter or digit, then letters, digits, `.`, `_`
or `-`. Failure shows `auth.invalidUsername`. The value is sent as `username`; the backend lowercases and stores it. The
form keeps the existing quiet/live validation (blur with a value, or after a submit attempt) and the password rules.

**B3. i18n.** Add `auth.identifier`, `auth.identifierPlaceholder`, `auth.identifierRequired`, `auth.username`,
`auth.usernamePlaceholder`, `auth.invalidUsername` in both locales. Remove `auth.email`, `auth.emailPlaceholder` and
`auth.invalidEmail`. Change `errors.alreadyRegistered` to "That username already has an account." / "Ese nombre de
usuario ya tiene una cuenta." and `errors.invalidLogin` to "Wrong email or username, or wrong password." / "Correo o
nombre de usuario, o contraseña, incorrectos.".

**B4. Types.** `RegisterForm` and `RegisterField` use `username` instead of `email`. `fieldsToRevalidate` is unchanged
apart from the field name.

**B5. API types.** Run `pnpm api:generate` after the backend OpenAPI changes. `auth.REGISTER` gains `username`; the login
schema keeps `email` (its description now says email or username). No other generated type changes.

**B6. Existing behaviour.** The session cookie, logout, redirects, Hide Balances, and the password length/confirm rules
are untouched. The two existing accounts log in with their email as before, typed into the new field.

## Acceptance criteria

- **AC1.** The login page shows "Email or username", accepts `seed-user@example.test` or a new username, and sends it in
  the API's `email` field.
- **AC2.** A blank or whitespace-only login identifier shows "Enter your email or username" and sends nothing.
- **AC3.** The register page has no email field; it has username, password and confirm password.
- **AC4.** A username shorter than 3, longer than 32, starting with `.`/`-`/`_`, containing `@`, a space or a non-ASCII
  letter shows the username error and blocks the request.
- **AC5.** A valid mixed-case username (`New.User`, `a.b_c-d`, 32 characters) is accepted and sent unchanged; the
  backend stores it lowercase.
- **AC6.** The username field validates on blur with a value and live afterwards, like the other register fields; an
  empty field stays quiet until a submit attempt.
- **AC7.** The existing email account still logs in, and a new account created with a username logs in through the same
  form.
- **AC8.** The register error for a taken username shows the updated `errors.alreadyRegistered` text.
- **AC9.** `pnpm verify` passes (API types current, lint, tests, build).

## Unit tests (`src/modules/register/validation.test.ts`)

- `usernameError`: accepts `abc`, `New.User`, `a.b_c-d`, 32 characters; rejects `""`, `ab`, 33 characters, `.abc`,
  `-abc`, `_abc`, `a@b`, `a b`, `ñandú`; trims surrounding whitespace before checking.
- `fieldsToRevalidate`: the existing cases with `username` in place of `email`.
- Password and confirm tests are unchanged.
