# Connect Binance Guide — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Connect Binance page visual: a themed SVG guide with numbered callouts, step icons, and a direct link
to Binance's API Management page.

**Architecture:** A new `ConnectIllustration.tsx` draws the guide as inline SVG using the theme colours and i18n labels.
`ConnectPage.tsx` places it above the steps, adds icons to the steps and a secondary external-link button, and keeps the
form unchanged. A tiny `links.ts` helper owns the language-aware URL.

**Tech Stack:** React 19, TypeScript, Mantine, Tabler icons, react-i18next, Vitest.

**Spec:** `specs/2026-12-11-connect-binance-guide/SPEC.md`

## Global Constraints

- No screenshots or new image assets: the illustration is inline SVG.
- The SVG is decorative (`aria-hidden`); the steps and link carry the accessible text.
- All new labels go in `src/locales/en.json` and `src/locales/es.json`.
- The form, validation, save and first-sync flow must not change.
- Never commit; leave the change uncommitted.
- Run `pnpm verify` before claiming success.
- Update `specs/INDEX.md` by hand.

## Review Focus

- The SVG's labels must not overflow in Spanish; keep the labels short and the font small.
- The external link must use `target="_blank"` and `rel="noopener noreferrer"`.
- The form's Connect button must stay the primary action visually; the Binance link is secondary.
- The illustration must not be read as data by screen readers.
- The page must not overflow at 360px.

---

### Task 1: URL helper and test

**Files:**
- Create: `src/modules/binance/links.ts`
- Test: `src/modules/binance/links.test.ts`

**Interfaces:**
- Produces: `binanceApiManagementUrl(language: string): string`.

- [x] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { binanceApiManagementUrl } from "./links";

describe("binanceApiManagementUrl", () => {
  it("uses the Spanish path for Spanish, including a region", () => {
    expect(binanceApiManagementUrl("es")).toBe("https://www.binance.com/es/my/settings/api-management");
    expect(binanceApiManagementUrl("es-ES")).toBe("https://www.binance.com/es/my/settings/api-management");
  });

  it("uses the English path for everything else", () => {
    expect(binanceApiManagementUrl("en")).toBe("https://www.binance.com/en/my/settings/api-management");
    expect(binanceApiManagementUrl("fr")).toBe("https://www.binance.com/en/my/settings/api-management");
  });
});
```

Run: `pnpm test src/modules/binance/links.test.ts`
Expected: FAIL because the module/function doesn't exist.

- [x] **Step 2: Implement** with a lowercase `startsWith("es")` check and the path above.

- [x] **Step 3: Run the test**; expect PASS.

### Task 2: Illustration, page, i18n

**Files:**
- Create: `src/modules/binance/ConnectIllustration.tsx`
- Modify: `src/modules/binance/ConnectPage.tsx`, `src/locales/en.json`, `src/locales/es.json`

- [x] **Step 1: Add the illustration**
  - A `<svg viewBox="0 0 360 200" width="100%" aria-hidden="true" focusable="false">` with
    `style={{display: "block", height: "auto"}}`.
  - Outer rounded card `#0B211D` / stroke `#2B5247`; accent `#C8F169`; ink `#16270C`; body `#EEF5F1`; dim `#8BA89C`.
  - Left rail with numbered circles 1–3; a header "API Management" and an accent "Create API" pill; an "Enable Reading"
    row with an on toggle; two field boxes labelled "API key" and "Secret" with a copy icon.
  - Labels via `useTranslation` keys `binance.connect.mock.*`.
- [x] **Step 2: Update `ConnectPage.tsx`**
  - Render `<Box mb="lg"><ConnectIllustration /></Box>` at the top of the paper, before `stepsTitle`.
  - Add the Tabler icons (`IconKey`, `IconToggleRight`, `IconClipboardText`, `IconExternalLink`) and show one next to
    each step's number. Keep the number and text.
  - Under the steps, add:
    ```tsx
    <Button
      component="a"
      href={binanceApiManagementUrl(i18n.language)}
      target="_blank"
      rel="noopener noreferrer"
      variant="default"
      fullWidth
      leftSection={<IconExternalLink size={18} aria-hidden />}
      mb="xl"
    >
      {t("binance.connect.openBinance")}
    </Button>
    ```
  - Use `const { t, i18n } = useTranslation()`.
- [x] **Step 3: Add the translations**
  - `binance.connect.openBinance`: "Open Binance API Management" / "Abrir la gestión de API de Binance"
  - `binance.connect.mock.title`: "API Management" / "Gestión de API"
  - `binance.connect.mock.create`: "Create API" / "Crear API"
  - `binance.connect.mock.read`: "Enable Reading" / "Activar lectura"
  - `binance.connect.mock.apiKey`: "API key" / "Clave de API"
  - `binance.connect.mock.secret`: "Secret" / "Secreto"

### Task 3: Verification and index

- [x] **Step 1:** `pnpm verify` — API check, lint, tests and build pass.
- [x] **Step 2:** manual check of the page in both languages, at 360px and 440px: callouts, labels, link, no overflow.
- [x] **Step 3:** add to `specs/INDEX.md`:
  `| [Connect Binance Guide](2026-12-11-connect-binance-guide/SPEC.md) ([plan](2026-12-11-connect-binance-guide/PLAN.md)) | feature | built | Identity | 2026-12-11 |`
