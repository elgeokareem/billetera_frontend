import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import type { Schemas } from "../shared/api-types";

/** The stored spending budget, as GET and PUT /budget describe it. */
export type Budget = Schemas["budget.BudgetResponse"];

const BUDGET_PATH = "/budget";

// A user with no budget gets 404. That's a normal state, not an error, so the query reads it as null.
async function fetchBudget(): Promise<Budget | null> {
  try {
    const { data } = await axios.get<Schemas["budget.BudgetEnvelope"]>(BUDGET_PATH);
    return data.budget;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export const budgetQuery = queryOptions({
  queryKey: ["budget"],
  queryFn: fetchBudget,
  retry: false,
});

/** The user's budget: undefined while loading, null when none is set. */
export function useBudget() {
  return useQuery(budgetQuery);
}

/** PUT /budget. A save replaces the whole row, so the cached budget is read again. */
export function useSaveBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: Schemas["budget.UpdateBudgetRequest"]) => {
      const { data } = await axios.put<Schemas["budget.BudgetEnvelope"]>(BUDGET_PATH, body);
      return data.budget;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: budgetQuery.queryKey }),
  });
}

/** DELETE /budget. A 404 means the budget is already gone, which is the result we want anyway. */
export function useDeleteBudget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      try {
        await axios.delete(BUDGET_PATH);
      } catch (error) {
        if (!(axios.isAxiosError(error) && error.response?.status === 404)) {
          throw error;
        }
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: budgetQuery.queryKey }),
  });
}
