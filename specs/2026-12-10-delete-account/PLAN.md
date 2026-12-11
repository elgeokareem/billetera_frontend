# Delete Account — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Settings → Account "Delete account" action with a password-confirmed modal that deletes the account and
returns the user to the login page.

**Architecture:** `useDeleteAccount` wraps `DELETE /account`, and clears the cache, resets the cooldown store and
navigates on success. `SettingsPage` owns the modal, the password field and the error message. The backend owns the
password check and the deletion.

**Tech Stack:** React 19, TypeScript, Mantine, TanStack Query, axios, react-i18next, react-toastify.

**Spec:** `specs/2026-12-10-delete-account/SPEC.md`

## Global Constraints

- The backend must be deployed first; the page calls the new endpoint.
- The wrong-password answer is 400; never special-case 401 here, the global interceptor owns it.
- Add every string to `src/locales/en.json` and `src/locales/es.json`.
- Never commit; leave the change uncommitted.
- Run `pnpm verify` before claiming success.
- Update `specs/INDEX.md` by hand.

## Review Focus

- The Delete button must not send an empty password.
- A wrong password must leave the modal and the account intact; only 204 navigates away.
- The cache and the sync-cooldown store must be cleared before `/login`, so the next account starts clean.
- The modal text must name the Binance key and say the Binance key itself is not revoked.
- Both locales must have every key.

---

### Task 1: Hook and generated API types

**Files:**
- Create: `src/modules/settings/hooks.ts`
- Modify: `src/modules/shared/api-schema.d.ts` (generated)

**Interfaces:**
- Produces: `useDeleteAccount(): UseMutationResult<AxiosResponse, unknown, string>` (the variable is the password).

- [x] **Step 1: Regenerate the API types**

Run: `pnpm api:generate`
Expected: `/account` and `auth.DELETE_ACCOUNT` appear in `api-schema.d.ts`.

- [x] **Step 2: Add the hook**

In `src/modules/settings/hooks.ts`:
```ts
export function useDeleteAccount() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (password: string) =>
      axios.delete("/account", { data: { password } }),
    onSuccess: () => {
      syncCooldownStore.getState().reset();
      queryClient.clear();
      toast.success(t("settings.deleteAccount.success"));
      navigate({ to: "/login" });
    },
  });
}
```
Import `syncCooldownStore` from `../binance/syncCooldown`, the query/navigate/axios/toast/i18n modules as in
`shared/session.ts`.

### Task 2: Settings card, modal and i18n

**Files:**
- Modify: `src/modules/settings/SettingsPage.tsx`
- Modify: `src/locales/en.json`, `src/locales/es.json`

- [x] **Step 1: Add the button and modal**
  - Imports: `Alert`, `Divider`, `Modal`, `PasswordInput` from Mantine; `useState`; `axios`; `getApiErrorKey`;
    `useDeleteAccount`.
  - State: `deleteOpened`, `password`; `const deleteAccount = useDeleteAccount()`.
  - `closeDelete`: close, clear the password, `deleteAccount.reset()`.
  - The Account paper: keep Log out, then `<Divider my="lg" />`, then
    `<Button variant="subtle" color="red" onClick={() => setDeleteOpened(true)}>{t("settings.deleteAccount.action")}</Button>`.
  - The modal: centered, `closeButtonProps` with `t("common.close")`, size 44; the body text; a `PasswordInput` with
    `autoComplete="current-password"`; an `Alert` when `deleteAccount.isError` (a 400 shows
    `settings.deleteAccount.wrongPassword`, anything else `getApiErrorKey`); a Cancel button and a red
    `loading={deleteAccount.isPending}` `disabled={password === ""}` confirm button that calls
    `deleteAccount.mutate(password)`.
- [x] **Step 2: Add the translations** to both locales, under `settings`:
  - `deleteAccount.action`: "Delete account" / "Eliminar cuenta"
  - `deleteAccount.title`: "Delete your account?" / "¿Eliminar tu cuenta?"
  - `deleteAccount.body`: the warning from the spec, naming balances, movements, categories, tags, the Binance key, and
    that the Binance account and key must be revoked there separately.
  - `deleteAccount.password`: "Current password" / "Contraseña actual"
  - `deleteAccount.wrongPassword`: "That password is wrong." / "Esa contraseña es incorrecta."
  - `deleteAccount.cancel`: "Cancel" / "Cancelar"
  - `deleteAccount.confirm`: "Delete account" / "Eliminar cuenta"
  - `deleteAccount.success`: "Your account was deleted." / "Tu cuenta fue eliminada."

### Task 3: Verification and index

- [x] **Step 1:** `pnpm verify` — API check, lint, tests and build pass.
- [x] **Step 2:** walk AC1–AC7 in the code; AC3/AC4 need the backend running, so note them as manual browser checks.
- [x] **Step 3:** add to `specs/INDEX.md`:
  `| [Delete Account](2026-12-10-delete-account/SPEC.md) ([plan](2026-12-10-delete-account/PLAN.md)) | feature | built | Identity | 2026-12-10 |`
