# Username Accounts — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** New accounts sign up with a username and no email; the login form accepts an email or a username.

**Architecture:** The backend owns identity and already accepts `username` on register and either value in the login
`email` field. The frontend renames the register field, mirrors the username rule, renames the login field locally to
`identifier` while sending the API's `email`, and regenerates the API types.

**Tech Stack:** React 19, TypeScript, Mantine, TanStack Query, axios, i18next, Vitest.

**Spec:** `specs/2026-12-10-username-accounts/SPEC.md`

## Global Constraints

- The backend must be deployed first; this frontend calls the new register shape.
- The login request keeps `{email, password}`; only the local form field is `identifier`.
- Add every string to both `src/locales/en.json` and `src/locales/es.json`.
- Never commit; leave the change uncommitted.
- Run `pnpm verify` before claiming success.
- Update `specs/INDEX.md` by hand.

## Review Focus

- The login identifier must not be checked as an email: `seed-user@example.test` and `new.user` both pass.
- The register username must be trimmed and refused for a leading `.`/`-`/`_`, `@`, spaces, non-ASCII and 2/33 chars.
- A 32-character username must be accepted, so the maximum is inclusive.
- The generated `auth.REGISTER` type must say `username`; the login `email` field must stay.
- The existing email account must still log in.

---

### Task 1: Register types, validation and tests

**Files:**
- Modify: `src/modules/register/types.ts`, `src/modules/register/validation.ts`
- Test: `src/modules/register/validation.test.ts`

**Interfaces:**
- Produces: `RegisterForm {username, password, confirm_password}`, `RegisterField`, `usernameError(value)`.

- [x] **Step 1: Write the failing tests** in `validation.test.ts`:
  - Replace the `email` field in the `form` helper with `username`.
  - Replace the `emailError` block with `usernameError`: accept `abc`, `New.User`, `a.b_c-d`, `"a".repeat(32)`; reject
    `""`, `ab`, `"a".repeat(33)`, `.abc`, `-abc`, `_abc`, `a@b`, `a b`, `ñandú`; `"  New.User  "` is accepted.
  - Update the `fieldsToRevalidate` cases from `email` to `username`.
- [x] **Step 2: Run the tests and watch them fail**

Run: `pnpm test src/modules/register/validation.test.ts`
Expected: FAIL because `usernameError` is not exported and the form has no `username`.

- [x] **Step 3: Implement** in `types.ts` and `validation.ts`:
  - `RegisterForm.username`, `REGISTER_FIELDS = ["username", "password", "confirm_password"]`.
  - `USERNAME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{2,31}$/`; `usernameError(value)` tests `value.trim()` and returns
    `"auth.invalidUsername"` or null. Remove `emailError` and `EMAIL_PATTERN`.
- [x] **Step 4: Run the tests and watch them pass**

Run: `pnpm test src/modules/register/validation.test.ts`
Expected: PASS.

### Task 2: Pages, i18n and generated API types

**Files:**
- Modify: `src/modules/login/LoginPage.tsx`, `src/modules/register/RegisterPage.tsx`
- Modify: `src/locales/en.json`, `src/locales/es.json`
- Modify: `src/modules/shared/api-schema.d.ts` (generated)

- [x] **Step 1: LoginPage**
  - Form values `{identifier, password}`; validate `identifier` as non-empty (trim), key `auth.identifierRequired`.
  - `TextInput` label `auth.identifier`, placeholder `auth.identifierPlaceholder`, `autoComplete="username"`, no
    `type="email"`.
  - Mutation: `axios.post("/auth/login", {email: values.identifier, password: values.password})`, with a comment that
    the API keeps the field name for the deployed frontend.
- [x] **Step 2: RegisterPage**
  - Initial values and validate use `username`/`usernameError`.
  - `TextInput` label `auth.username`, placeholder `auth.usernamePlaceholder`, `autoComplete="username"`, no `type="email"`;
    keep `onBlur={validateOnBlur("username")}`.
- [x] **Step 3: i18n**
  - Add `auth.identifier` ("Email or username" / "Correo o nombre de usuario"),
    `auth.identifierPlaceholder` ("you@example.com or your username" / "tu@correo.com o tu nombre de usuario"),
    `auth.identifierRequired` ("Enter your email or username" / "Escribe tu correo o nombre de usuario"),
    `auth.username` ("Username" / "Nombre de usuario"),
    `auth.usernamePlaceholder` ("your-username" / "tu-nombre-de-usuario"),
    `auth.invalidUsername` ("Use 3 to 32 letters, numbers, dots, dashes or underscores, starting with a letter or number."
    / "Usa de 3 a 32 letras, números, puntos, guiones o guiones bajos, empezando por una letra o un número.").
  - Remove `auth.email`, `auth.emailPlaceholder`, `auth.invalidEmail`.
  - Change `errors.alreadyRegistered` and `errors.invalidLogin` as in the spec.
- [x] **Step 4: Regenerate the API types**

Run: `OPENAPI_PATH=../backend/docs/openapi/openapi.json pnpm api:generate`
Expected: `auth.REGISTER` has `username`; `auth.LOGIN` still has `email`.

### Task 3: Verification and index

- [x] **Step 1: Run the frontend suite**

Run: `pnpm verify`
Expected: API check, lint, tests and build pass.

- [x] **Step 2: Walk the acceptance criteria** against the two pages and the validation tests; note that AC7 needs the
  backend running, so it is a manual check with the deployed or local API.
- [x] **Step 3: Add the row to `specs/INDEX.md`**

`| [Username Accounts](2026-12-10-username-accounts/SPEC.md) ([plan](2026-12-10-username-accounts/PLAN.md)) | feature | built | Identity | 2026-12-10 |`
