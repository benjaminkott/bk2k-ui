import { describe, expect, it } from "vitest";
import { dayInZone, resolveInZone } from "./time-zone.js";

describe("resolveInZone", () => {
  // 2026-11-24 23:30 UTC is 2026-11-25 00:30 in Berlin (UTC+1) and 2026-11-24 18:30 in New York (UTC-5).
  const now = new Date(Date.UTC(2026, 10, 24, 23, 30));

  it("rounds to midnight in the zone", () => {
    expect(resolveInZone("now/d", now, false, "Europe/Berlin")?.toISOString()).toBe("2026-11-24T23:00:00.000Z");
    expect(resolveInZone("now/d", now, false, "America/New_York")?.toISOString()).toBe("2026-11-24T05:00:00.000Z");
  });

  it("ends a day at its last millisecond in the zone", () => {
    expect(resolveInZone("now/d", now, true, "Europe/Berlin")?.toISOString()).toBe("2026-11-25T22:59:59.999Z");
  });

  it("shifts by an amount and reads a date as wall clock", () => {
    expect(resolveInZone("now-30m", now, false, "Europe/Berlin")?.toISOString()).toBe("2026-11-24T23:00:00.000Z");
    expect(resolveInZone("2026-07-01T09:00", now, false, "Europe/Berlin")?.toISOString()).toBe("2026-07-01T07:00:00.000Z");
  });

  it("reads the browser's zone without a zone or with an unknown one", () => {
    expect(resolveInZone("now", now, false, undefined)?.getTime()).toBe(now.getTime());
    expect(resolveInZone("now", now, false, "Nowhere/Land")?.getTime()).toBe(now.getTime());
  });

  it("gives the day of an instant in the zone", () => {
    expect(dayInZone(now, "Europe/Berlin")).toBe("2026-11-25");
    expect(dayInZone(now, "America/New_York")).toBe("2026-11-24");
  });
});
