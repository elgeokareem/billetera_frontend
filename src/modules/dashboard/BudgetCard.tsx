import { Group, Paper, Progress, Stack, Text } from "@mantine/core";
import Big from "big.js";
import { useTranslation } from "react-i18next";
import { useMovementTotals } from "../movements/hooks";
import { spendingBreakdown, SPENDING_FILTER } from "../movements/spending";
import type { TotalsQuery } from "../movements/api";
import { cycleStart, daysLeftInCycle } from "../planning/budget";
import { useBudget } from "../planning/hooks";
import { Sensitive } from "../shared/components/Sensitive";
import { apiInstant } from "../shared/dateRange";
import { formatDate, formatUsd } from "../shared/format";
import { compare, diff, percentOf } from "../shared/money";
import { budgetCardView, budgetTone } from "./budgetCard";
import { SectionError, SectionSkeleton } from "./SectionStates";

interface BudgetCardProps {
  now: Date;
  timeZone: string;
}

/** A Mantine Progress value: a decimal percentage, clamped to what the bar can show. */
function progressValue(percent: string | null) {
  if (percent === null) {
    return 0;
  }
  return Math.min(100, Math.max(0, Number(percent)));
}

/**
 * The spending budget, above the spending and holdings cards. It shows today's spending against the daily allowance
 * (the amount divided by the cycle) and what remains of the cycle total, from GET /movements/totals with the same
 * spending filters as the Spending card. Nothing shows while the budget loads or when there is none.
 */
export function BudgetCard({ now, timeZone }: BudgetCardProps) {
  const { t } = useTranslation();
  const budget = useBudget();
  const view = budgetCardView({ data: budget.data, isError: budget.isError });
  const data = budget.data;
  const start = data ? cycleStart(new Date(data.started_at), data.cycle_days, now) : null;
  // A start day in the future hasn't opened a cycle: the card shows the full budget and when it starts.
  const future = start !== null && start.getTime() > now.getTime();
  const active = start !== null && !future && !budget.isError;

  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const cycleTotals = useMovementTotals(
    {
      ...SPENDING_FILTER,
      group_by: "category",
      counted_only: "true",
      from: start ? apiInstant(start) : undefined,
      to: apiInstant(now),
      tz: timeZone,
    } satisfies TotalsQuery,
    { enabled: active },
  );
  const todayTotals = useMovementTotals(
    {
      ...SPENDING_FILTER,
      group_by: "category",
      counted_only: "true",
      from: apiInstant(todayStart),
      to: apiInstant(now),
      tz: timeZone,
    } satisfies TotalsQuery,
    { enabled: active },
  );

  if (view === "error") {
    return (
      <Paper className="dash__budget" bg="dark.6" radius={12} p={{ base: 20, sm: 24 }}>
        <Text component="h2" fw={600} fz={16} m={0} mb={4}>
          {t("dashboard.budget.title")}
        </Text>
        <SectionError error={budget.error} onRetry={() => budget.refetch()} />
      </Paper>
    );
  }

  if (!data || !start) {
    return null;
  }

  const total = data.amount;
  const dailyAllowance = new Big(total).div(data.cycle_days).round(2).toFixed();

  let body;
  if (future) {
    body = (
      <BudgetFigures
        spentToday="0"
        dailyAllowance={dailyAllowance}
        remaining={total}
        total={total}
        startsText={t("dashboard.budget.startsFuture", { date: formatDate(data.started_at) })}
        unpricedCount={0}
      />
    );
  } else if (cycleTotals.isPending || todayTotals.isPending) {
    body = <SectionSkeleton lines={4} />;
  } else if (cycleTotals.isError || todayTotals.isError) {
    const failing = cycleTotals.isError ? cycleTotals : todayTotals;
    body = (
      <SectionError
        error={failing.error}
        onRetry={() => {
          void cycleTotals.refetch();
          void todayTotals.refetch();
        }}
      />
    );
  } else {
    const cycle = spendingBreakdown(cycleTotals.data.assets);
    const today = spendingBreakdown(todayTotals.data.assets);
    body = (
      <BudgetFigures
        spentToday={today.total}
        dailyAllowance={dailyAllowance}
        remaining={new Big(total).minus(cycle.total).round(2).toFixed()}
        total={total}
        daysLeft={daysLeftInCycle(new Date(data.started_at), data.cycle_days, now)}
        unpricedCount={cycle.unpricedCount}
      />
    );
  }

  return (
    <Paper className="dash__budget" bg="dark.6" radius={12} p={{ base: 20, sm: 24 }}>
      <Text component="h2" fw={600} fz={16} m={0} mb={4}>
        {t("dashboard.budget.title")}
      </Text>
      {body}
    </Paper>
  );
}

interface BudgetFiguresProps {
  spentToday: string;
  dailyAllowance: string;
  remaining: string;
  total: string;
  /** The days left in the cycle, today included. Left out for a future start. */
  daysLeft?: number;
  /** The future-start message, which replaces the days left. */
  startsText?: string;
  unpricedCount: number;
}

/** The two lines and their bars, shared by a running cycle and a future start. */
function BudgetFigures({
  spentToday,
  dailyAllowance,
  remaining,
  total,
  daysLeft,
  startsText,
  unpricedCount,
}: BudgetFiguresProps) {
  const { t } = useTranslation();
  const dailyPercent = percentOf(spentToday, dailyAllowance);
  const cyclePercent = percentOf(remaining, total);
  const dailyTone = budgetTone(spentToday, dailyAllowance);
  const cycleTone = budgetTone(diff(total, remaining), total);

  return (
    <Stack gap="md">
      <Stack gap={6}>
        <Group justify="space-between" wrap="nowrap" gap="md">
          <Text size="sm" c="dimmed">
            {t("dashboard.budget.daily")}
          </Text>
          <Text size="sm" fw={500} style={{ whiteSpace: "nowrap" }}>
            <Text component="span" inherit c={dailyTone}>
              <Sensitive>{formatUsd(spentToday)}</Sensitive>
            </Text>
            {" / "}
            <Sensitive>{formatUsd(dailyAllowance)}</Sensitive>
          </Text>
        </Group>
        <Progress
          value={progressValue(dailyPercent)}
          color={compare(spentToday, dailyAllowance) > 0 ? "red" : "accent"}
          size={8}
          radius="xl"
          aria-label={t("dashboard.budget.daily")}
        />
      </Stack>
      <Stack gap={6}>
        <Group justify="space-between" wrap="nowrap" gap="md">
          <Text size="sm" c="dimmed">
            {t("dashboard.budget.cycle")}
          </Text>
          <Text size="sm" fw={500} style={{ whiteSpace: "nowrap" }}>
            <Text component="span" inherit c={cycleTone}>
              <Sensitive>{formatUsd(remaining)}</Sensitive>
            </Text>
            {" / "}
            <Sensitive>{formatUsd(total)}</Sensitive>
          </Text>
        </Group>
        <Progress
          value={progressValue(cyclePercent)}
          color={compare(remaining, "0") < 0 ? "red" : "accent"}
          size={8}
          radius="xl"
          aria-label={t("dashboard.budget.cycle")}
        />
      </Stack>
      {daysLeft !== undefined && (
        <Text size="xs" c="dimmed">
          {t("dashboard.budget.daysLeft", { count: daysLeft })}
        </Text>
      )}
      {startsText !== undefined && (
        <Text size="xs" c="dimmed">
          {startsText}
        </Text>
      )}
      {unpricedCount > 0 && (
        <Text size="sm" c="yellow.4">
          {t("dashboard.spending.notPriced", { count: unpricedCount })}
        </Text>
      )}
    </Stack>
  );
}
