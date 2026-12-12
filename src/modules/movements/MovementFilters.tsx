import { Button, Checkbox, Chip, Group, MultiSelect, SegmentedControl, SimpleGrid, Stack, TagsInput, Text } from "@mantine/core";
import { DatePickerInput, type DatesRangeValue, type DateStringValue } from "@mantine/dates";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { Category } from "../categories/types";
import { KIND_KEYS } from "./labels";
import {
  activePreset,
  assetSymbols,
  NEEDS_LABEL_SEARCH,
  DATE_PRESETS,
  type DatePreset,
  listItems,
  MOVEMENT_KINDS,
  MOVEMENT_STATUSES,
  REVIEW_ITEMS,
  type MovementsSearch,
  pickedRange,
  pickerDays,
  presetRange,
  withFilter,
  withList,
  withoutKey,
} from "./search";
import type { MovementStatus } from "./types";
import "@mantine/dates/styles.css";

/** Chips are at least 44px tall, as every control is. */
const CHIP_STYLES = { label: { minHeight: 44, paddingInline: 16 } };

interface MovementFiltersProps {
  search: MovementsSearch;
  onChange: (next: MovementsSearch) => void;
  /** The categories to offer. Until they load, only "No category" is offered. */
  categories: readonly Category[] | undefined;
  /** The tags the autocomplete offers. Empty until they load, or when they fail. */
  knownTags: readonly string[];
  /** The day the date presets are measured from. */
  now: Date;
}

/** The filters of the Movements view. Each control writes its filter to the URL, so the list follows at once. */
export function MovementFilters({ search, onChange, categories, knownTags, now }: MovementFiltersProps) {
  const { t } = useTranslation();
  const preset = activePreset(search, now);
  const hasRange = search.from !== undefined && search.to !== undefined;
  const dateValue = preset ?? (hasRange ? "custom" : "all");
  const categoryData = [
    { value: "none", label: t("movements.noCategory") },
    ...(categories ?? []).map((category) => ({ value: String(category.id), label: category.name })),
  ];
  const includedCategories = listItems(search.category_id);
  const excludedCategories = listItems(search.exclude_category_id);
  // The two category controls never offer an item the other one already has: the API refuses an overlap.
  const includedData = categoryData.filter((option) => !excludedCategories.includes(option.value));
  const excludedData = categoryData.filter((option) => !includedCategories.includes(option.value));

  function pickDates(value: string | null) {
    if (!value || value === "all") {
      onChange(withoutKey(search, "from"));
    } else if (value !== "custom") {
      const range = presetRange(value as DatePreset, now);
      onChange({ ...search, from: range.from, to: range.to });
    }
  }

  // The picker holds the URL's range plus its own in-progress pick, and the controlled value must echo the partial:
  // since Mantine 9.9, use-dates-state resets its internal pick whenever the value it is given is empty or complete,
  // so a value built from the URL alone (which only ever holds whole ranges) would wipe the first clicked day and no
  // range could ever finish. A whole pick reaches the URL, and a cleared picker removes it, like the All chip.
  const rangeKey = `${search.from ?? "none"}|${search.to ?? "none"}`;
  const [syncedKey, setSyncedKey] = useState(rangeKey);
  const [picked, setPicked] = useState<[Date | null, Date | null]>(() => pickerDays(search) ?? [null, null]);
  if (syncedKey !== rangeKey) {
    setSyncedKey(rangeKey);
    setPicked(pickerDays({ from: search.from, to: search.to }) ?? [null, null]);
  }

  function pickCustomRange(next: DatesRangeValue<DateStringValue>) {
    const [start, end] = next.map((day) => (day === null ? null : new Date(day))) as [Date | null, Date | null];
    setPicked([start, end]);
    if (start !== null && end !== null) {
      onChange({ ...search, ...pickedRange(start, end) });
    } else if (start === null && end === null) {
      onChange(withoutKey(search, "from"));
    }
  }

  return (
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg" verticalSpacing="lg">
      <FilterGroup label={t("movements.filters.kind")}>
        <Chip.Group multiple value={listItems(search.kind)} onChange={(items) => onChange(withList(search, "kind", items))}>
          <Group gap="xs">
            {MOVEMENT_KINDS.map((kind) => (
              <Chip key={kind} value={kind} variant="outline" color="accent" styles={CHIP_STYLES}>
                {t(KIND_KEYS[kind])}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
      </FilterGroup>

      <FilterGroup label={t("movements.filters.review")}>
        <Chip.Group
          multiple
          value={listItems(search.review)}
          onChange={(items) => onChange(withList(search, "review", items))}
        >
          <Group gap="xs">
            {REVIEW_ITEMS.map((item) => (
              <Chip key={item} value={item} variant="outline" color="accent" styles={CHIP_STYLES}>
                {t(`movements.review.${item}`)}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
      </FilterGroup>

      <FilterGroup label={t("movements.filters.status")}>
        <Chip.Group
          multiple
          value={listItems(search.status)}
          onChange={(items) => onChange(withList(search, "status", items))}
        >
          <Group gap="xs">
            {MOVEMENT_STATUSES.map((status: MovementStatus) => (
              <Chip key={status} value={status} variant="outline" color="accent" styles={CHIP_STYLES}>
                {t(`movements.status.${status}`)}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
      </FilterGroup>

      <FilterGroup label={t("movements.filters.direction")}>
        <SegmentedControl
          aria-label={t("movements.filters.direction")}
          value={search.direction ?? "any"}
          onChange={(value) => onChange(withFilter(search, "direction", value === "in" || value === "out" ? value : undefined))}
          data={[
            { value: "any", label: t("movements.direction.any") },
            { value: "in", label: t("movements.direction.in") },
            { value: "out", label: t("movements.direction.out") },
          ]}
        />
      </FilterGroup>

      <FilterGroup label={t("movements.filters.asset")}>
        <TagsInput
          aria-label={t("movements.filters.asset")}
          placeholder={t("movements.filters.assetPlaceholder")}
          value={listItems(search.asset)}
          onChange={(items) => onChange(withList(search, "asset", assetSymbols(items)))}
          clearable
        />
        <Checkbox
          label={t("movements.filters.assetMatch")}
          checked={search.asset_match === "any"}
          disabled={!search.asset}
          onChange={(event) =>
            onChange(withFilter(search, "asset_match", event.currentTarget.checked ? "any" : undefined))
          }
        />
      </FilterGroup>

      <FilterGroup label={t("movements.filters.category")}>
        <MultiSelect
          aria-label={t("movements.filters.category")}
          placeholder={t("movements.filters.categoryPlaceholder")}
          data={includedData}
          value={includedCategories}
          onChange={(items) => onChange(withList(search, "category_id", items))}
          searchable
          clearable
          hidePickedOptions
        />
        <MultiSelect
          label={t("movements.filters.excludeCategory")}
          aria-label={t("movements.filters.excludeCategory")}
          placeholder={t("movements.filters.excludeCategoryPlaceholder")}
          data={excludedData}
          value={excludedCategories}
          onChange={(items) => onChange(withList(search, "exclude_category_id", items))}
          searchable
          clearable
          hidePickedOptions
        />
        {/* The preset the Dashboard links with: spending with no category, from any date. It replaces the other filters. */}
        <Button variant="default" radius="xl" mih={44} onClick={() => onChange(NEEDS_LABEL_SEARCH)}>
          {t("movements.filters.needsLabel")}
        </Button>
      </FilterGroup>

      <FilterGroup label={t("movements.filters.tag")}>
        <TagsInput
          aria-label={t("movements.filters.tag")}
          placeholder={t("movements.filters.tagPlaceholder")}
          data={knownTags}
          value={listItems(search.tag)}
          onChange={(items) => onChange(withList(search, "tag", items))}
          clearable
        />
        <Checkbox
          label={t("movements.filters.tagMatch")}
          checked={search.tag_match === "all"}
          disabled={!search.tag}
          onChange={(event) =>
            onChange(withFilter(search, "tag_match", event.currentTarget.checked ? "all" : undefined))
          }
          styles={{ labelWrapper: { minHeight: 44, display: "flex", alignItems: "center" } }}
        />
      </FilterGroup>

      <FilterGroup label={t("movements.filters.dates")}>
        <Chip.Group value={dateValue} onChange={(value) => pickDates(value)}>
          <Group gap="xs">
            <Chip value="all" variant="outline" color="accent" styles={CHIP_STYLES}>
              {t("movements.dates.all")}
            </Chip>
            {DATE_PRESETS.map((item) => (
              <Chip key={item} value={item} variant="outline" color="accent" styles={CHIP_STYLES}>
                {t(`movements.dates.${item}`)}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
        <DatePickerInput
          type="range"
          allowSingleDateInRange
          clearable
          value={picked}
          onChange={pickCustomRange}
          placeholder={t("movements.dates.custom")}
          aria-label={t("movements.dates.custom")}
          styles={{ input: { minHeight: 44 } }}
        />
      </FilterGroup>

      <FilterGroup label={t("movements.filters.reason")}>
        <SegmentedControl
          aria-label={t("movements.filters.reason")}
          value={search.has_reason ?? "any"}
          onChange={(value) =>
            onChange(withFilter(search, "has_reason", value === "true" || value === "false" ? value : undefined))
          }
          data={[
            { value: "any", label: t("movements.reason.any") },
            { value: "true", label: t("movements.reason.yes") },
            { value: "false", label: t("movements.reason.no") },
          ]}
        />
      </FilterGroup>
    </SimpleGrid>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack gap={8} miw={0} role="group" aria-label={label}>
      <Text fz="sm" fw={500} c="dimmed">
        {label}
      </Text>
      {children}
    </Stack>
  );
}
