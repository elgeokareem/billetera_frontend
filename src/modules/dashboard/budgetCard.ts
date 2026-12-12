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
