# Connect Binance Walkthrough — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single Connect Binance illustration with a six-step accordion that shows the Binance navigation
with partial mock screens.

**Architecture:** `ConnectMocks.tsx` holds five decorative SVG mocks and a shared frame. `ConnectWalkthrough.tsx` renders
the steps title and the Mantine accordion. `ConnectPage.tsx` keeps the direct link and form, and drops the old
`ConnectIllustration`.

**Tech Stack:** React 19, TypeScript, Mantine Accordion, Tabler icons, react-i18next.

**Spec:** `specs/2026-12-12-connect-binance-walkthrough/SPEC.md`

## Global Constraints

- No screenshots or image assets; the mocks are inline SVG.
- Every mock is `aria-hidden`; the step text and the link carry the accessible instructions.
- All labels go in `src/locales/en.json` and `src/locales/es.json`.
- The direct link, form, validation, save, first sync and logout must not change.
- Never commit; leave the change uncommitted.
- Run `pnpm verify` before claiming success.
- Update `specs/INDEX.md` by hand.

## Review Focus

- The Spanish permission labels are long; the 300px mock must fit them without overflow.
- The accordion's first panel is open and the other panels close when one opens.
- The mock labels are legible after scaling at 360px.
- The mocks are decorative, and the step text alone is enough to complete the task.
- The old `ConnectIllustration` must be gone, with no dangling import.

---

### Task 1: Mock screens

**Files:**
- Create: `src/modules/binance/ConnectMocks.tsx`
- Delete: `src/modules/binance/ConnectIllustration.tsx`

**Interfaces:**
- Produces: `ProfileMenuMock`, `AccountMenuMock`, `ApiManagementMock`, `CreateApiMock`, `RestrictionsMock`, `KeysMock`.

- [x] **Step 1: Build the shared `MockFrame`** as a 300px-wide inline SVG with the dark card, border and `aria-hidden`.
- [x] **Step 2: Draw the six mocks** with the gold `#F0B90B` accent and app colours:
  - `ProfileMenuMock`: top bar, gold profile ring, user header, dropdown with Dashboard / Assets / Orders / Account
    (highlighted) / Referral / Settings / Log Out.
  - `AccountMenuMock`: the Account sidebar with Dashboard / Assets / Orders / Referral / Account (expanded) /
    Identification / Security / Payment / API Management (highlighted) / Account Statement, plus the page header.
  - `ApiManagementMock`: header, ringed gold Create API button, partial key list.
  - `CreateApiMock`: title, API key label field, System generated selected, Self-generated, Next.
  - `RestrictionsMock`: header, six permission checkboxes (only Enable Reading checked), IP access restrictions with
    Unrestricted selected and the trusted-IPs option.
  - `KeysMock`: API Key and Secret Key fields with copy icons and an eye.
  Use props-free components with `useTranslation` and the `binance.connect.mock.*` keys.

### Task 2: Accordion, page and translations

**Files:**
- Create: `src/modules/binance/ConnectWalkthrough.tsx`
- Modify: `src/modules/binance/ConnectPage.tsx`, `src/locales/en.json`, `src/locales/es.json`

- [x] **Step 1: Build the accordion**:
  - `Accordion variant="separated" radius="md" defaultValue="step-1"`.
  - Six items; each control shows the number, a Tabler icon and the step title; each panel shows the body and `<Mock />`.
  - The step icons: `IconUserCircle`, `IconMenu2`, `IconPlus`, `IconKey`, `IconToggleRight`, `IconClipboardText`.
  - The accordion sits under the existing `stepsTitle` and above the direct link.
- [x] **Step 2: Update `ConnectPage`** to render `<ConnectWalkthrough />` instead of the old illustration and steps list;
  keep the direct link button and the form.
- [x] **Step 3: Update i18n**:
  - `step1..6` become `{title, body}` objects with the six instructions: profile menu, Account, API Management,
    Create API, System generated, restrictions, keys.
  - `mock.dashboard`, `assets`, `referral`, `settings`, `identification`, `security`, `payment`, `accountStatement`,
    `regularUser`, `verified`, plus the existing menu, dialog, permission, IP and key labels. Remove the old `wallet`.
  - English and Spanish.
- [x] **Step 4: Remove `ConnectIllustration.tsx`** and any import of it.

### Task 3: Verification and index

- [x] **Step 1:** `pnpm verify` — API check, lint, tests and build pass.
- [x] **Step 2:** manual check in both languages at 360px and 440px: accordion opens, mocks fit, labels readable, link
  works, form reachable.
- [x] **Step 3:** add to `specs/INDEX.md`:
  `| [Connect Binance Walkthrough](2026-12-12-connect-binance-walkthrough/SPEC.md) ([plan](2026-12-12-connect-binance-walkthrough/PLAN.md)) | feature | built | Identity | 2026-12-12 |`
