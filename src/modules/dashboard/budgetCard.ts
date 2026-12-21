import Big from "big.js";

/**
 * What the Budget card does with the budget query: nothing while it loads or when there is none, an error with retry
 * when it failed, and the figures when a budget is there.
 */
export type BudgetCardView = "loading" | "absent" | "error" | "ready";

export function budgetCardView(query: { data: unknown; isError: boolean }): BudgetCardView {
  if (query.isError) {
    return "error";
  }
  if (query.data === undefined) {
    return "loading";
  }
  return query.data === null ? "absent" : "ready";
}

/** The traffic-light tone of a spent amount: green below 50% used, yellow through 80%, red above. */
export type BudgetTone = "green" | "yellow" | "red";

/**
 * Tones a spent amount against its limit using decimal arithmetic. A zero limit is green with nothing spent and red
 * with any spend, so a tiny budget whose daily allowance rounds to $0.00 still reads sensibly.
 */
export function budgetTone(spent: string, limit: string): BudgetTone {
  const limitValue = new Big(limit);
  if (limitValue.eq(0)) {
    return new Big(spent).gt(0) ? "red" : "green";
  }
  const percent = new Big(spent).times(100).div(limitValue);
  if (percent.lt(50)) {
    return "green";
  }
  return percent.lte(80) ? "yellow" : "red";
}
