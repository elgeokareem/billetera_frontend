import {
  Alert,
  Box,
  Button,
  Group,
  NumberInput,
  Paper,
  Skeleton,
  Stack,
  TextInput,
  Title,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import Big from "big.js";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { getApiErrorKey } from "../shared/api-errors";
import { PrimaryButton } from "../shared/components/Buttons";
import { apiInstant } from "../shared/dateRange";
import type { Budget } from "./hooks";
import { useBudget, useDeleteBudget, useSaveBudget } from "./hooks";
import "@mantine/dates/styles.css";

// A decimal string above 0 with at most two decimals and at most ten digits before the point, as PUT /budget takes it.
const AMOUNT_PATTERN = /^\d{1,10}(\.\d{1,2})?$/;

interface PlanningValues {
  amount: string;
  cycleDays: number | string;
  startDay: string | null;
}

/** The local day of a date, as the date picker's string value. */
function dayValue(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** The local midnight of a date picker value. new Date("YYYY-MM-DD") would parse it as UTC instead. */
function localDay(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function PlanningPage() {
  const { t } = useTranslation();
  const budget = useBudget();

  return (
    <>
      <Title order={1}>{t("planning.title")}</Title>
      <Box mt="xl" maw={640}>
        {budget.isPending ? (
          <Skeleton height={280} radius="lg" />
        ) : budget.isError ? (
          <Alert color="red">
            {t(getApiErrorKey(budget.error))}
            <Button variant="subtle" mt="md" onClick={() => budget.refetch()}>
              {t("common.retry")}
            </Button>
          </Alert>
        ) : (
          // A save or a removal changes the row, and the key remounts the form with the stored values.
          <BudgetForm key={budget.data?.updated_at ?? "none"} budget={budget.data} />
        )}
      </Box>
    </>
  );
}

/** The one form of the Planning page. A missing budget starts empty, with today as the start day. */
function BudgetForm({ budget }: { budget: Budget | null }) {
  const { t } = useTranslation();
  const save = useSaveBudget();
  const remove = useDeleteBudget();
  const form = useForm<PlanningValues>({
    initialValues: {
      amount: budget?.amount ?? "",
      cycleDays: budget?.cycle_days ?? 14,
      startDay: dayValue(budget ? new Date(budget.started_at) : new Date()),
    },
    validate: {
      amount: (value) => {
        const amount = value.trim();
        return AMOUNT_PATTERN.test(amount) && new Big(amount).gt(0)
          ? null
          : t("planning.amountInvalid");
      },
      cycleDays: (value) => {
        const days = Number(value);
        return Number.isInteger(days) && days >= 1 && days <= 365
          ? null
          : t("planning.cycleInvalid");
      },
    },
  });

  const onSubmit = (values: PlanningValues) => {
    const startDay = values.startDay ? localDay(values.startDay) : new Date();
    save.mutate(
      {
        amount: values.amount.trim(),
        cycle_days: Number(values.cycleDays),
        started_at: apiInstant(startDay),
      },
      { onSuccess: () => toast.success(t("planning.saved")) },
    );
  };

  return (
    <Paper bg="dark.6" radius="lg" p="xl">
      <form onSubmit={form.onSubmit(onSubmit)}>
        <Stack gap="md">
          <TextInput
            label={t("planning.amount")}
            placeholder="200.00"
            inputMode="decimal"
            autoComplete="off"
            disabled={save.isPending}
            {...form.getInputProps("amount")}
          />
          <NumberInput
            label={t("planning.cycleDays")}
            description={t("planning.cycleDaysHint")}
            min={1}
            max={365}
            allowDecimal={false}
            disabled={save.isPending}
            {...form.getInputProps("cycleDays")}
          />
          <DatePickerInput
            label={t("planning.startsOn")}
            allowDeselect={false}
            disabled={save.isPending}
            {...form.getInputProps("startDay")}
          />
          {save.isError && <Alert color="red">{t(getApiErrorKey(save.error))}</Alert>}
          {remove.isError && <Alert color="red">{t(getApiErrorKey(remove.error))}</Alert>}
          <Group gap="sm">
            <PrimaryButton type="submit" loading={save.isPending} disabled={remove.isPending}>
              {t("planning.save")}
            </PrimaryButton>
            {budget && (
              <Button
                variant="subtle"
                color="red"
                loading={remove.isPending}
                disabled={save.isPending}
                onClick={() =>
                  remove.mutate(undefined, {
                    onSuccess: () => toast.success(t("planning.removed")),
                  })
                }
              >
                {t("planning.remove")}
              </Button>
            )}
          </Group>
        </Stack>
      </form>
    </Paper>
  );
}
