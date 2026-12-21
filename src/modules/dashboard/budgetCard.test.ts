import { describe, expect, it } from "vitest";
import { budgetCardView, budgetTone } from "./budgetCard";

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

describe("budgetTone", () => {
  it.each([
    ["0", "200", "green"],
    ["99.98", "200", "green"],
    ["100", "200", "yellow"],
    ["160", "200", "yellow"],
    ["160.02", "200", "red"],
    ["250", "200", "red"],
  ] as const)("colors spent %s of limit %s as %s", (spent, limit, tone) => {
    expect(budgetTone(spent, limit)).toBe(tone);
  });

  it("is green with nothing spent against a zero limit", () => {
    expect(budgetTone("0", "0")).toBe("green");
  });

  it("is red with any spend against a zero limit", () => {
    expect(budgetTone("0.01", "0")).toBe("red");
  });
});
