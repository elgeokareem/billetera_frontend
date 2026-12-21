// @vitest-environment happy-dom
import { MantineProvider } from "@mantine/core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMovementTotals } from "../movements/hooks";
import { useBudget } from "../planning/hooks";
import { balancesStore } from "../shared/balancesStore";
import { apiInstant } from "../shared/dateRange";
import i18n from "../shared/i18n";
import { MASK } from "../shared/privacy";
import { theme } from "../shared/theme";
import { BudgetCard } from "./BudgetCard";

vi.mock("../planning/hooks", () => ({ useBudget: vi.fn() }));
vi.mock("../movements/hooks", () => ({ useMovementTotals: vi.fn() }));

type Budget = {
  amount: string;
  cycle_days: number;
  started_at: string;
  created_at: string;
  updated_at: string;
};

// Local noon on Dec 11, 2026, in the pinned America/Santiago test zone.
const NOW = new Date(2026, 11, 11, 12, 0, 0);
const TIME_ZONE = "America/Santiago";
const CYCLE_FROM = apiInstant(new Date(2026, 11, 1));
const TODAY_FROM = apiInstant(new Date(2026, 11, 11));

function budget(overrides: Partial<Budget> = {}): Budget {
  return {
    amount: "200",
    cycle_days: 14,
    started_at: apiInstant(new Date(2026, 11, 1)),
    created_at: apiInstant(new Date(2026, 11, 1)),
    updated_at: apiInstant(new Date(2026, 11, 1)),
    ...overrides,
  };
}

function budgetResult(data: Budget | null | undefined, isError = false) {
  return {
    data,
    isError,
    error: isError ? new Error("boom") : null,
    isPending: data === undefined && !isError,
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useBudget>;
}

function totalsResult(usd: string, unpricedCount = 0) {
  return {
    data: {
      assets: [
        {
          amount: "1",
          asset: "USDT",
          category_id: null,
          count: 1,
          direction: "out",
          unpriced_count: unpricedCount,
          usd_value: usd,
        },
      ],
    },
    isPending: false,
    isError: false,
    error: null,
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useMovementTotals>;
}

function renderCard() {
  return render(
    <MantineProvider theme={theme} forceColorScheme="dark">
      <BudgetCard now={NOW} timeZone={TIME_ZONE} />
    </MantineProvider>,
  );
}

/** The left-hand amount element of a row and the row that holds it. */
function leftAmount(text: string) {
  const left = screen.getByText(text);
  const row = left.parentElement;
  if (!row) {
    throw new Error(`No row for ${text}`);
  }
  return { left, row };
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  balancesStore.setState({ shown: true });
  vi.mocked(useBudget).mockReset();
  vi.mocked(useMovementTotals).mockReset();
});

afterEach(() => cleanup());

describe("BudgetCard", () => {
  it("shows nothing while loading or absent, and keeps both totals queries off", () => {
    vi.mocked(useBudget).mockReturnValue(budgetResult(undefined));
    renderCard();
    expect(screen.queryByText("Budget")).toBeNull();
    for (const call of vi.mocked(useMovementTotals).mock.calls) {
      expect(call[1]).toEqual({ enabled: false });
    }
    cleanup();

    vi.mocked(useBudget).mockReturnValue(budgetResult(null));
    renderCard();
    expect(screen.queryByText("Budget")).toBeNull();
  });

  it("renders the daily and cycle lines from the two totals windows", () => {
    vi.mocked(useBudget).mockReturnValue(budgetResult(budget()));
    vi.mocked(useMovementTotals).mockImplementation((query) =>
      query.from === CYCLE_FROM ? totalsResult("50") : totalsResult("10"),
    );
    renderCard();

    expect(screen.getByText("Budget")).toBeTruthy();
    const daily = leftAmount("$10.00");
    expect(daily.row.textContent).toBe("$10.00 / $14.29");
    expect(daily.left.style.color).toBe("var(--mantine-color-yellow-text)");
    expect(daily.row.style.color).toBe("");
    const cycle = leftAmount("$150.00");
    expect(cycle.row.textContent).toBe("$150.00 / $200.00");
    expect(cycle.left.style.color).toBe("var(--mantine-color-green-text)");
    expect(cycle.row.style.color).toBe("");
    expect(screen.getByText("4 days left")).toBeTruthy();

    const calls = vi.mocked(useMovementTotals).mock.calls;
    expect(calls).toHaveLength(2);
    expect(calls[0][0]).toMatchObject({
      kind: "withdrawal,p2p,pay,card_spend",
      direction: "out",
      status: "completed",
      group_by: "category",
      counted_only: "true",
      from: CYCLE_FROM,
      to: apiInstant(NOW),
      tz: TIME_ZONE,
    });
    expect(calls[0][1]).toEqual({ enabled: true });
    expect(calls[1][0]).toMatchObject({
      group_by: "category",
      counted_only: "true",
      from: TODAY_FROM,
      to: apiInstant(NOW),
      tz: TIME_ZONE,
    });
    expect(calls[1][1]).toEqual({ enabled: true });
  });

  it("masks the amounts when balances are hidden", () => {
    balancesStore.setState({ shown: false });
    vi.mocked(useBudget).mockReturnValue(budgetResult(budget()));
    vi.mocked(useMovementTotals).mockImplementation((query) =>
      query.from === CYCLE_FROM ? totalsResult("50") : totalsResult("10"),
    );
    const { container } = renderCard();
    expect(container.textContent).toContain(MASK);
    expect(container.textContent).not.toContain("$10.00");
    expect(container.textContent).not.toContain("$150.00");
    const colored = Array.from(container.querySelectorAll<HTMLElement>("span")).filter(
      (span) => span.style.color !== "",
    );
    expect(colored.map((span) => span.style.color)).toEqual([
      "var(--mantine-color-yellow-text)",
      "var(--mantine-color-green-text)",
    ]);
    expect(colored.every((span) => span.textContent?.includes(MASK))).toBe(true);
  });

  it("shows the unpriced note when the cycle has unpriced rows", () => {
    vi.mocked(useBudget).mockReturnValue(budgetResult(budget()));
    vi.mocked(useMovementTotals).mockImplementation((query) =>
      query.from === CYCLE_FROM ? totalsResult("50", 1) : totalsResult("10"),
    );
    renderCard();
    expect(screen.getByText("1 movement not priced. The total is incomplete.")).toBeTruthy();
  });

  it("shows the full budget and start date for a future start, with the totals queries off", () => {
    const start = apiInstant(new Date(2026, 11, 20));
    vi.mocked(useBudget).mockReturnValue(budgetResult(budget({ started_at: start })));
    renderCard();

    expect(screen.getByText("Starts Dec 20, 2026")).toBeTruthy();
    const daily = leftAmount("$0.00");
    expect(daily.row.textContent).toBe("$0.00 / $14.29");
    expect(daily.left.style.color).toBe("var(--mantine-color-green-text)");
    const cycle = leftAmount("$200.00");
    expect(cycle.row.textContent).toBe("$200.00 / $200.00");
    expect(cycle.left.style.color).toBe("var(--mantine-color-green-text)");
    expect(screen.queryByText(/days left/)).toBeNull();
    for (const call of vi.mocked(useMovementTotals).mock.calls) {
      expect(call[1]).toEqual({ enabled: false });
    }
  });

  it("colors over-budget rows red", () => {
    vi.mocked(useBudget).mockReturnValue(budgetResult(budget()));
    vi.mocked(useMovementTotals).mockImplementation((query) =>
      query.from === CYCLE_FROM ? totalsResult("250") : totalsResult("20"),
    );
    renderCard();

    const daily = leftAmount("$20.00");
    expect(daily.row.textContent).toBe("$20.00 / $14.29");
    expect(daily.left.style.color).toBe("var(--mantine-color-red-text)");
    const cycle = leftAmount("-$50.00");
    expect(cycle.row.textContent).toBe("-$50.00 / $200.00");
    expect(cycle.left.style.color).toBe("var(--mantine-color-red-text)");
  });

  it("shows the budget error with a retry instead of disappearing", () => {
    const refetch = vi.fn();
    vi.mocked(useBudget).mockReturnValue({
      ...budgetResult(undefined, true),
      refetch,
    } as unknown as ReturnType<typeof useBudget>);
    renderCard();

    expect(screen.getByText("Budget")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
