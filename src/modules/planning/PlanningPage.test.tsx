// @vitest-environment happy-dom
import { MantineProvider } from "@mantine/core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AxiosError } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { apiInstant } from "../shared/dateRange";
import i18n from "../shared/i18n";
import { theme } from "../shared/theme";
import { useBudget, useDeleteBudget, useSaveBudget } from "./hooks";
import { PlanningPage } from "./PlanningPage";

vi.mock("react-toastify", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("./hooks", () => ({
  useBudget: vi.fn(),
  useSaveBudget: vi.fn(),
  useDeleteBudget: vi.fn(),
}));

import { toast } from "react-toastify";

type Budget = {
  amount: string;
  cycle_days: number;
  started_at: string;
  created_at: string;
  updated_at: string;
};

const savedBudget: Budget = {
  amount: "200",
  cycle_days: 14,
  started_at: apiInstant(new Date(2026, 11, 1)),
  created_at: apiInstant(new Date(2026, 11, 1)),
  updated_at: apiInstant(new Date(2026, 11, 1)),
};

const refetch = vi.fn();
const saveMutate = vi.fn();
const removeMutate = vi.fn();

function setBudgetResult(
  overrides: Partial<{ data: Budget | null; isPending: boolean; isError: boolean; error: unknown }> = {},
) {
  vi.mocked(useBudget).mockReturnValue({
    data: null,
    isPending: false,
    isError: false,
    error: null,
    refetch,
    ...overrides,
  } as unknown as ReturnType<typeof useBudget>);
}

function setMutations({ savePending = false, removePending = false } = {}) {
  vi.mocked(useSaveBudget).mockReturnValue({
    mutate: saveMutate,
    isPending: savePending,
    isError: false,
    error: null,
  } as unknown as ReturnType<typeof useSaveBudget>);
  vi.mocked(useDeleteBudget).mockReturnValue({
    mutate: removeMutate,
    isPending: removePending,
    isError: false,
    error: null,
  } as unknown as ReturnType<typeof useDeleteBudget>);
}

function renderPage() {
  return render(
    <MantineProvider theme={theme} forceColorScheme="dark">
      <PlanningPage />
    </MantineProvider>,
  );
}

beforeEach(async () => {
  await i18n.changeLanguage("en");
  vi.mocked(useBudget).mockReset();
  vi.mocked(useSaveBudget).mockReset();
  vi.mocked(useDeleteBudget).mockReset();
  vi.mocked(toast.success).mockClear();
  saveMutate.mockReset();
  removeMutate.mockReset();
  refetch.mockReset();
  setBudgetResult();
  setMutations();
});

afterEach(() => cleanup());

describe("PlanningPage", () => {
  it("prefills the form from the stored budget and offers Remove", () => {
    setBudgetResult({ data: savedBudget });
    renderPage();

    expect((screen.getByLabelText("Budget amount") as HTMLInputElement).value).toBe("200");
    expect((screen.getByLabelText("Cycle (days)") as HTMLInputElement).value).toBe("14");
    expect(screen.getByLabelText("Starts on").textContent).toBe("December 1, 2026");
    expect(screen.getByRole("button", { name: "Remove budget" })).toBeTruthy();
  });

  it("starts empty with no Remove when there is no budget", () => {
    renderPage();

    expect((screen.getByLabelText("Budget amount") as HTMLInputElement).value).toBe("");
    expect(screen.queryByRole("button", { name: "Remove budget" })).toBeNull();
  });

  it("validates the amount before saving, then saves the local midnight start", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Save budget" }));

    expect(screen.getByText("Enter a positive amount with at most two decimals")).toBeTruthy();
    expect(saveMutate).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Budget amount"), { target: { value: "200.00" } });
    fireEvent.click(screen.getByRole("button", { name: "Save budget" }));

    expect(saveMutate).toHaveBeenCalledTimes(1);
    const [body, options] = saveMutate.mock.calls[0];
    const today = new Date();
    const expectedStart = apiInstant(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
    expect(body).toEqual({ amount: "200.00", cycle_days: 14, started_at: expectedStart });
    options.onSuccess();
    expect(toast.success).toHaveBeenCalledWith("Budget saved.");
  });

  it("validates the cycle before saving", () => {
    const { container } = renderPage();
    fireEvent.change(screen.getByLabelText("Budget amount"), { target: { value: "200" } });
    fireEvent.change(screen.getByLabelText("Cycle (days)"), { target: { value: "366" } });
    // Submit the form itself, so the NumberInput doesn't clamp the value on blur first.
    fireEvent.submit(container.querySelector("form")!);

    expect(screen.getByText("The cycle must be 1 to 365 days")).toBeTruthy();
    expect(saveMutate).not.toHaveBeenCalled();
  });

  it("removes the budget and confirms with a toast", () => {
    setBudgetResult({ data: savedBudget });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Remove budget" }));

    expect(removeMutate).toHaveBeenCalledTimes(1);
    const [variables, options] = removeMutate.mock.calls[0];
    expect(variables).toBeUndefined();
    options.onSuccess();
    expect(toast.success).toHaveBeenCalledWith("Budget removed.");
  });

  it("disables Remove while a save is pending", () => {
    setBudgetResult({ data: savedBudget });
    setMutations({ savePending: true });
    renderPage();
    expect((screen.getByRole("button", { name: "Remove budget" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("disables Save while a removal is pending", () => {
    setBudgetResult({ data: savedBudget });
    setMutations({ removePending: true });
    renderPage();
    expect((screen.getByRole("button", { name: "Save budget" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("shows the budget query error with a retry", () => {
    setBudgetResult({ isError: true, error: new Error("boom") });
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it("shows a mapped save error from the backend", () => {
    const error = new AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, undefined, {
      data: { error: "budget cycle must be between 1 and 365 days" },
      status: 400,
      statusText: "Bad Request",
      headers: {},
      config: { headers: {} } as never,
    });
    vi.mocked(useSaveBudget).mockReturnValue({
      mutate: saveMutate,
      isPending: false,
      isError: true,
      error,
    } as unknown as ReturnType<typeof useSaveBudget>);
    renderPage();
    expect(screen.getByText("The cycle must be 1 to 365 days")).toBeTruthy();
  });
});
