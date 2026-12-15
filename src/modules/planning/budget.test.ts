import { describe, expect, it } from "vitest";
import { cycleStart, daysLeftInCycle } from "./budget";

describe("cycleStart", () => {
  it("keeps the start day while the cycle is running", () => {
    expect(cycleStart(new Date(2026, 11, 1), 14, new Date(2026, 11, 10))).toEqual(
      new Date(2026, 11, 1),
    );
  });

  it("moves to the latest boundary on the day it starts", () => {
    expect(cycleStart(new Date(2026, 11, 1), 14, new Date(2026, 11, 15))).toEqual(
      new Date(2026, 11, 15),
    );
  });

  it("steps over two cycles at once", () => {
    expect(cycleStart(new Date(2026, 11, 1), 14, new Date(2026, 11, 30))).toEqual(
      new Date(2026, 11, 29),
    );
  });

  it("rolls across the year boundary", () => {
    expect(cycleStart(new Date(2026, 11, 20), 14, new Date(2027, 0, 5))).toEqual(
      new Date(2027, 0, 3),
    );
  });

  it("counts the leap day", () => {
    expect(cycleStart(new Date(2028, 1, 20), 14, new Date(2028, 2, 5))).toEqual(
      new Date(2028, 2, 5),
    );
  });

  it("keeps a future start as it is", () => {
    expect(cycleStart(new Date(2026, 11, 20), 14, new Date(2026, 11, 10))).toEqual(
      new Date(2026, 11, 20),
    );
  });

  it("starts a DST day at the hour the zone forces", () => {
    // America/Santiago springs forward on 2026-09-06 at midnight (vitest pins the zone), so the cycle that starts
    // that day begins at 01:00 local, as the day range in movements/search.test.ts does.
    const start = cycleStart(new Date(2026, 8, 5), 1, new Date(2026, 8, 6, 12));
    expect(start).toEqual(new Date(2026, 8, 6));
    expect(start.getHours()).toBe(1);
  });
});

describe("daysLeftInCycle", () => {
  it("leaves the whole cycle on its first day", () => {
    expect(daysLeftInCycle(new Date(2026, 11, 1), 14, new Date(2026, 11, 1))).toBe(14);
  });

  it("counts today on the last day", () => {
    expect(daysLeftInCycle(new Date(2026, 11, 1), 14, new Date(2026, 11, 14))).toBe(1);
  });

  it("counts today mid-cycle", () => {
    // Ten days after the start, the days 10 to 13 are left, today included: four.
    expect(daysLeftInCycle(new Date(2026, 11, 1), 14, new Date(2026, 11, 11))).toBe(4);
  });

  it("leaves the whole cycle for a future start", () => {
    expect(daysLeftInCycle(new Date(2026, 11, 20), 14, new Date(2026, 11, 10))).toBe(14);
  });

  it("counts from the rolled boundary", () => {
    // 30 days into a 14-day cycle, the boundary was 2 days ago: 12 days are left.
    expect(daysLeftInCycle(new Date(2026, 11, 1), 14, new Date(2026, 11, 31))).toBe(12);
  });

  it("counts from the boundary after a year rollover", () => {
    // Started Dec 20, the cycle rolled on Jan 3: 2 days in, 12 days are left.
    expect(daysLeftInCycle(new Date(2026, 11, 20), 14, new Date(2027, 0, 5))).toBe(12);
  });
});
