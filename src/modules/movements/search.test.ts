import { describe, expect, it } from "vitest";
import { apiInstant, monthRange } from "../shared/dateRange";
import { parseSearch, stringifySearch } from "../shared/search-params";
import { queryString } from "./api";
import {
  activePreset,
  assetSymbols,
  hasFilters,
  type MovementsSearch,
  NEEDS_LABEL_SEARCH,
  parseMovementsSearch,
  pickedRange,
  pickerDays,
  presetRange,
  REVIEW_SEARCH,
  tagNames,
  toMovementsQuery,
  withFilter,
  withList,
  withoutKey,
  withText,
} from "./search";

// The router hands over the raw search; these tests pass the same shape.
const parse = (raw: Record<string, unknown>) => parseMovementsSearch(raw);

describe("parseMovementsSearch", () => {
  it("keeps valid filters as the API names them", () => {
    expect(
      parse({
        q: "rent",
        kind: "p2p,pay",
        direction: "out",
        status: "completed,pending",
        asset: "bnb",
        asset_match: "any",
        category_id: "3,none",
        has_reason: "false",
      }),
    ).toEqual({
      q: "rent",
      kind: "p2p,pay",
      direction: "out",
      status: "completed,pending",
      asset: "BNB",
      asset_match: "any",
      category_id: "3,none",
      has_reason: "false",
    });
  });

  it("drops the items the API would refuse, and keeps the rest", () => {
    expect(parse({ kind: "p2p,bogus,,pay", status: "nope", category_id: "0,-1,1.5,abc,7" })).toEqual({
      kind: "p2p,pay",
      category_id: "7",
    });
  });

  it("keeps the new kinds", () => {
    expect(parse({ kind: "card_spend,copy_trading,transfer,deposit" })).toEqual({
      kind: "card_spend,copy_trading,transfer,deposit",
    });
  });

  it("keeps the four review values, drops others and removes repeats", () => {
    expect(parse({ review: "suspected,dismissed,suspected,bogus,none,confirmed" })).toEqual({
      review: "suspected,dismissed,none,confirmed",
    });
    expect(parse({ review: "" })).toEqual({});
  });

  it("removes a repeated item, and caps a list at 20 items", () => {
    expect(parse({ kind: "p2p,p2p,pay" })).toEqual({ kind: "p2p,pay" });
    const many = Array.from({ length: 25 }, (_, index) => `${index + 1}`).join(",");
    expect(parse({ category_id: many }).category_id?.split(",")).toHaveLength(20);
  });

  it("drops an unknown direction, reason or asset match", () => {
    expect(parse({ direction: "both", has_reason: "yes", asset_match: "asset" })).toEqual({});
  });

  it("keeps asset_match only with a coin", () => {
    expect(parse({ asset_match: "any" })).toEqual({});
    expect(parse({ asset: "!!", asset_match: "any" })).toEqual({});
    expect(parse({ asset: "btc", asset_match: "any" })).toEqual({ asset: "BTC", asset_match: "any" });
  });

  it("normalises the tag names, drops the invalid ones and dedupes them", () => {
    expect(parse({ tag: "Trip-2026,TRIP-2026,shared" })).toEqual({ tag: "trip-2026,shared" });
    expect(parse({ tag: "a,,a,b,c" })).toEqual({ tag: "a,b,c" });
    expect(parse({ tag: `${"x".repeat(33)},ok` })).toEqual({ tag: "ok" });
    expect(parse({ tag: "a,b" })).toEqual({ tag: "a,b" });
  });

  it("caps the tag list at 20 names", () => {
    const many = Array.from({ length: 25 }, (_, index) => `tag-${index + 1}`).join(",");
    expect(parse({ tag: many }).tag?.split(",")).toHaveLength(20);
  });

  it("reads a space in a tag from a + or %20", () => {
    expect(parse(parseSearch("?tag=trip+2026"))).toEqual({ tag: "trip 2026" });
    expect(parse(parseSearch("?tag=trip%202026"))).toEqual({ tag: "trip 2026" });
  });

  it("keeps a valid exclude list, dropping the invalid items and a repeat", () => {
    expect(parse({ exclude_category_id: "7,9,none,7,0,abc,-1,1.5" })).toEqual({
      exclude_category_id: "7,9,none",
    });
  });

  it("caps the exclude list at 20 items", () => {
    const many = Array.from({ length: 25 }, (_, index) => `${index + 1}`).join(",");
    expect(parse({ exclude_category_id: many }).exclude_category_id?.split(",")).toHaveLength(20);
  });

  it("drops an excluded item that is also included, since include wins and the API refuses the overlap", () => {
    expect(parse({ category_id: "7,none", exclude_category_id: "7,9,none" })).toEqual({
      category_id: "7,none",
      exclude_category_id: "9",
    });
    expect(parse({ category_id: "7", exclude_category_id: "7" })).toEqual({ category_id: "7" });
  });

  it("keeps tag_match only as all, and only with a tag", () => {
    expect(parse({ tag_match: "all" })).toEqual({});
    expect(parse({ tag: "trip-2026", tag_match: "any" })).toEqual({ tag: "trip-2026" });
    expect(parse({ tag: "trip-2026", tag_match: "all" })).toEqual({
      tag: "trip-2026",
      tag_match: "all",
    });
    expect(parse({ tag: "x".repeat(33), tag_match: "all" })).toEqual({});
  });

  it("keeps the search text as typed, but trimmed and at most 100 characters", () => {
    expect(parse({ q: "  1.50  " })).toEqual({ q: "1.50" });
    expect(parse({ q: "   " })).toEqual({});
    expect(parse({ q: "x".repeat(150) }).q).toHaveLength(100);
  });

  it("reads a value that isn't text as absent", () => {
    expect(parse({ q: 5, kind: null, from: 1 })).toEqual({});
  });

  it("keeps a time with an offset, so that the + of the offset is read correctly", () => {
    const search = parseSearch("?from=2026-10-01T00%3A00%3A00%2B02%3A00&to=2026-11-01T00%3A00%3A00Z");
    expect(parse(search)).toEqual({ from: "2026-10-01T00:00:00+02:00", to: "2026-11-01T00:00:00Z" });
  });

  it("drops a range that doesn't parse, or that ends before it starts", () => {
    expect(parse({ from: "2026-10-01", to: "2026-11-01T00:00:00Z" })).toEqual({ to: "2026-11-01T00:00:00Z" });
    expect(parse({ from: "2026-11-01T00:00:00Z", to: "2026-10-01T00:00:00Z" })).toEqual({});
  });

  it("reads the Dashboard's Needs a label link exactly", () => {
    const link = stringifySearch(NEEDS_LABEL_SEARCH);
    expect(link).toBe("?kind=withdrawal,p2p,pay,card_spend&direction=out&status=completed&category_id=none");
    expect(parse(parseSearch(link))).toEqual(NEEDS_LABEL_SEARCH);
  });

  it("reads the Dashboard's Review all link, which adds the current month", () => {
    const { from, to } = monthRange(new Date(2026, 9, 15));
    const link = stringifySearch({ ...NEEDS_LABEL_SEARCH, from, to });
    expect(parse(parseSearch(link))).toEqual({ ...NEEDS_LABEL_SEARCH, from, to });
  });
});

describe("toMovementsQuery", () => {
  it("sends a list with its commas and no empty keys", () => {
    const query = toMovementsQuery(parse({ kind: "p2p,pay", category_id: "none" }));
    expect(queryString(query)).toBe("?kind=p2p,pay&category_id=none");
  });

  it("sends a time with an offset as a Z time, so no + reaches the API", () => {
    const query = toMovementsQuery(parse({ from: "2026-10-01T00:00:00+02:00", to: "2026-11-01T00:00:00+02:00" }));
    expect(query.from).toBe("2026-09-30T22:00:00Z");
    expect(query.to).toBe("2026-10-31T22:00:00Z");
    expect(queryString(query)).not.toContain("+");
    expect(queryString(query)).not.toContain("%2B");
  });

  it("would send a + as %2B if one ever reached the query", () => {
    expect(queryString({ tz: "Etc/GMT+5", from: "2026-10-01T00:00:00+02:00" })).toBe(
      "?tz=Etc%2FGMT%2B5&from=2026-10-01T00%3A00%3A00%2B02%3A00",
    );
  });

  it("sends the same filters as the list, so the export matches what the user sees", () => {
    const search = parse({ q: "rent", direction: "out", asset: "btc", asset_match: "any", has_reason: "true" });
    expect(queryString(toMovementsQuery(search))).toBe(
      "?q=rent&direction=out&asset=BTC&asset_match=any&has_reason=true",
    );
  });

  it("sends a search text with its spaces as + and an ampersand escaped", () => {
    expect(queryString(toMovementsQuery(parse({ q: "rent & food" })))).toBe("?q=rent+%26+food");
  });

  it("carries the tag filter and tag_match to the list and the export", () => {
    const search = parse({ tag: "trip-2026,shared", tag_match: "all" });
    expect(queryString(toMovementsQuery(search))).toBe("?tag=trip-2026,shared&tag_match=all");
    expect(queryString(toMovementsQuery(parse({ tag: "trip 2026" })))).toBe("?tag=trip+2026");
  });

  it("carries the review filter to the list, the totals and the export", () => {
    expect(queryString(toMovementsQuery(parse({ review: "suspected,dismissed" })))).toBe(
      "?review=suspected,dismissed",
    );
  });

  it("carries the excluded categories to the list, the totals and the export", () => {
    expect(queryString(toMovementsQuery(parse({ exclude_category_id: "7,9" })))).toBe(
      "?exclude_category_id=7,9",
    );
    expect(
      queryString(toMovementsQuery(parse({ category_id: "3", exclude_category_id: "7,none" }))),
    ).toBe("?category_id=3&exclude_category_id=7,none");
  });

  it("sends the Review link's search", () => {
    expect(queryString(toMovementsQuery(REVIEW_SEARCH))).toBe("?review=suspected");
  });

  it("never carries paging, which the list adds itself", () => {
    expect(queryString(toMovementsQuery(parse({})))).toBe("");
  });
});

describe("date presets", () => {
  const now = new Date(2026, 9, 15, 12, 30);

  it("this month is the calendar month of now", () => {
    expect(presetRange("thisMonth", now)).toEqual(monthRange(now));
  });

  it("last month is the calendar month before now", () => {
    expect(presetRange("lastMonth", now)).toEqual({
      from: apiInstant(new Date(2026, 8, 1)),
      to: apiInstant(new Date(2026, 9, 1)),
    });
  });

  it("the last 90 days include today, and their end is tomorrow", () => {
    expect(presetRange("last90Days", now)).toEqual({
      from: apiInstant(new Date(2026, 6, 18)),
      to: apiInstant(new Date(2026, 9, 16)),
    });
  });

  it("recognises the range of a preset, and no other", () => {
    const search = { ...presetRange("lastMonth", now) };
    expect(activePreset({ from: search.from, to: search.to }, now)).toBe("lastMonth");
    expect(activePreset({ from: search.from, to: "2026-10-02T00:00:00Z" }, now)).toBeUndefined();
    expect(activePreset({}, now)).toBeUndefined();
  });
});

describe("picked range", () => {
  it("spans from the first day's midnight to the day after the last, as instants", () => {
    expect(pickedRange(new Date(2026, 8, 1), new Date(2026, 8, 30))).toEqual({
      from: apiInstant(new Date(2026, 8, 1)),
      to: apiInstant(new Date(2026, 9, 1)),
    });
  });

  it("a day picked twice is a single-day range", () => {
    expect(pickedRange(new Date(2026, 8, 15), new Date(2026, 8, 15))).toEqual({
      from: apiInstant(new Date(2026, 8, 15)),
      to: apiInstant(new Date(2026, 8, 16)),
    });
  });

  it("rolls over the month and the year", () => {
    expect(pickedRange(new Date(2026, 0, 31), new Date(2026, 1, 2))).toEqual({
      from: apiInstant(new Date(2026, 0, 31)),
      to: apiInstant(new Date(2026, 1, 3)),
    });
    expect(pickedRange(new Date(2026, 11, 30), new Date(2027, 0, 2))).toEqual({
      from: apiInstant(new Date(2026, 11, 30)),
      to: apiInstant(new Date(2027, 0, 3)),
    });
  });

  it("keeps the picker's time of day out of the range", () => {
    expect(pickedRange(new Date(2026, 8, 1, 14, 45), new Date(2026, 8, 30, 23, 59))).toEqual(
      pickedRange(new Date(2026, 8, 1), new Date(2026, 8, 30)),
    );
  });

  it("shows a preset's days in the picker, the last day included", () => {
    const now = new Date(2026, 9, 15, 12, 30);
    const days = pickerDays({ ...presetRange("last90Days", now) });
    expect(days).toEqual([new Date(2026, 6, 18), new Date(2026, 9, 15)]);
  });

  it("shows nothing when the search has no range", () => {
    expect(pickerDays({})).toBeUndefined();
  });

  it("round-trips a picked range through the picker's days", () => {
    const range = pickedRange(new Date(2026, 8, 1), new Date(2026, 8, 30));
    expect(pickerDays(range)).toEqual([new Date(2026, 8, 1), new Date(2026, 8, 30)]);
  });

  it("holds the Santiago DST midnight: the day the clocks jump has no 00:00, so the day starts at 01:00", () => {
    // America/Santiago springs forward on 2026-09-06 at midnight (vitest pins the zone). The local Date
    // constructor resolves that day's start to 01:00, and the range keeps it, as the tz rule decides the days.
    const from = new Date(2026, 8, 6);
    expect(from.getHours()).toBe(1);
    expect(pickedRange(from, new Date(2026, 8, 7))).toEqual({
      from: apiInstant(new Date(2026, 8, 6, 1)),
      to: apiInstant(new Date(2026, 8, 8)),
    });
  });
});

describe("changing the search", () => {
  const search = parse({ kind: "p2p,pay", category_id: "none", direction: "out" });

  it("sets a list, and removes it when no item is left", () => {
    expect(withList(search, "kind", ["pay"])).toEqual({ kind: "pay", category_id: "none", direction: "out" });
    expect(withList(search, "kind", [])).toEqual({ category_id: "none", direction: "out" });
  });

  it("drops asset_match when the last coin goes", () => {
    expect(withList({ asset: "BTC", asset_match: "any", kind: "pay" }, "asset", [])).toEqual({ kind: "pay" });
  });

  it("keeps asset_match while a coin is left", () => {
    expect(withList({ asset: "BTC,ETH", asset_match: "any" }, "asset", ["BTC"])).toEqual({
      asset: "BTC",
      asset_match: "any",
    });
  });

  it("removing the asset filter drops asset_match too", () => {
    expect(withoutKey({ asset: "BTC", asset_match: "any" }, "asset")).toEqual({});
  });

  it("normalises a tag list, and drops tag_match with the last tag", () => {
    expect(withList({}, "tag", ["Trip", "a,b", "SHARED"])).toEqual({ tag: "trip,shared" });
    expect(withList({ tag: "a,b", tag_match: "all" }, "tag", ["a"])).toEqual({
      tag: "a",
      tag_match: "all",
    });
    expect(withList({ tag: "a", tag_match: "all" }, "tag", [])).toEqual({});
  });

  it("removing the tag filter drops tag_match too", () => {
    expect(withoutKey({ tag: "a", tag_match: "all" }, "tag")).toEqual({});
  });

  it("sets a category list, and removes those items from the exclusions", () => {
    expect(
      withList({ category_id: "3", exclude_category_id: "3,7,none" }, "category_id", ["3", "9"]),
    ).toEqual({ category_id: "3,9", exclude_category_id: "7,none" });
  });

  it("sets an exclusion, and removes those items from the included categories", () => {
    expect(
      withList({ category_id: "3,7", exclude_category_id: "9" }, "exclude_category_id", ["7", "9"]),
    ).toEqual({ category_id: "3", exclude_category_id: "7,9" });
  });

  it("clearing one category control leaves the other alone", () => {
    expect(withList({ category_id: "3", exclude_category_id: "7" }, "exclude_category_id", [])).toEqual({
      category_id: "3",
    });
    expect(withList({ category_id: "3", exclude_category_id: "7" }, "category_id", [])).toEqual({
      exclude_category_id: "7",
    });
  });

  it("keeps the first 20 tag names after normalising", () => {
    const many = Array.from({ length: 25 }, (_, index) => `Tag-${index + 1}`);
    expect(withList({}, "tag", many).tag?.split(",")).toHaveLength(20);
  });

  it("sets or removes one filter, with no undefined key left behind", () => {
    const cleared = withFilter(search, "direction", undefined);
    expect(cleared).not.toHaveProperty("direction");
    expect(withFilter(search, "has_reason", "true")).toMatchObject({ has_reason: "true" });
  });

  it("removes a date range as a whole", () => {
    const dated = { ...search, from: "2026-10-01T00:00:00Z", to: "2026-11-01T00:00:00Z" };
    expect(withoutKey(dated, "to")).toEqual(search);
  });

  it("removes an exclusion without touching the included categories", () => {
    expect(withoutKey({ category_id: "3", exclude_category_id: "7" }, "exclude_category_id")).toEqual({
      category_id: "3",
    });
  });

  it("sets the search text trimmed, and blank text removes it", () => {
    expect(withText(search, "  food ")).toMatchObject({ q: "food" });
    expect(withText(withText(search, "food"), "   ")).not.toHaveProperty("q");
  });

  it("tells whether a filter is set, and reads empty after the last one is removed", () => {
    expect(hasFilters(search)).toBe(true);
    expect(hasFilters({ exclude_category_id: "7" })).toBe(true);
    expect(hasFilters({ tag: "trip-2026" })).toBe(true);
    expect(hasFilters({ tag: "trip-2026", tag_match: "all" })).toBe(true);
    const none = withList(withList(search, "kind", []), "category_id", []);
    expect(hasFilters(withFilter(none, "direction", undefined))).toBe(false);
  });

  it("keeps only symbols, in upper case", () => {
    expect(assetSymbols(["btc", " usdt ", "BT C", "", "1INCH"])).toEqual(["BTC", "USDT", "1INCH"]);
  });

  it("keeps only valid tag names, normalised", () => {
    expect(tagNames(["Trip", "a,b", "", " shared "])).toEqual(["trip", "shared"]);
  });
});

describe("the tag search round trip", () => {
  it("survives stringifySearch and parseSearch", () => {
    const search = { tag: "trip 2026,shared", tag_match: "all" } as const;
    expect(parse(parseSearch(stringifySearch(search)))).toEqual(search);
  });

  it("leaves Needs a label with neither tag nor tag_match", () => {
    expect(NEEDS_LABEL_SEARCH).not.toHaveProperty("tag");
    expect(NEEDS_LABEL_SEARCH).not.toHaveProperty("tag_match");
  });
});

describe("hasFilters with a param that isn't a filter", () => {
  // A stale show_balances param from an old URL (Hide Balances D21) isn't a filter.
  const notAFilter = { show_balances: "true" } as MovementsSearch;

  it("doesn't count a key that isn't a filter", () => {
    expect(hasFilters(notAFilter)).toBe(false);
  });

  it("counts a real filter alongside it", () => {
    expect(hasFilters({ ...notAFilter, q: "rent" })).toBe(true);
  });
});
