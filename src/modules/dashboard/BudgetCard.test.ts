import { describe, expect, it } from "vitest";
import { budgetCardView } from "./budgetCard";

describe("budgetCardView", () => {
  it("reports the error, so the card can show it and retry", () => {
    expect(budgetCardView({ data: undefined, isError: true })).toBe("error");
  });

  it("reports loading while the budget is still unknown", () => {
    expect(budgetCardView({ data: undefined, isError: false })).toBe("loading");
  });

  it("reports absent when the user has no budget", () => {
    expect(budgetCardView({ data: null, isError: false })).toBe("absent");
  });

  it("reports ready with a budget", () => {
    const budget = {
      amount: "200",
      cycle_days: 14,
      started_at: "2026-12-01T03:00:00Z",
      created_at: "2026-12-01T03:00:00Z",
      updated_at: "2026-12-01T03:00:00Z",
    };
    expect(budgetCardView({ data: budget, isError: false })).toBe("ready");
  });
});
