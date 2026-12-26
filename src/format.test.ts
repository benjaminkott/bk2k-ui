import { describe, expect, it } from "vitest";
import { formatBytes, formatCompactNumber, formatDateRange, formatDateTime, formatDuration, formatNumber, formatRelative, formatTimecode, toDate, toDateTimeLocal } from "./format.js";

const now = Date.UTC(2026, 10, 1, 12, 0, 0);
const MIN = 60_000;

describe("format", () => {
  it("formatRelative picks a unit and follows the locale", () => {
    expect(formatRelative(now - 10_000, { now, locale: "en" })).toBe("now");
    expect(formatRelative(now - 10_000, { now, locale: "en", numeric: "always" })).toBe("10 seconds ago");
    expect(formatRelative(now - 3 * MIN, { now, locale: "en" })).toBe("3 minutes ago");
    expect(formatRelative(now - 3 * MIN, { now, locale: "de" })).toBe("vor 3 Minuten");
    expect(formatRelative(now + 2 * 1440 * MIN, { now, locale: "en", numeric: "always" })).toBe("in 2 days");
    expect(formatRelative(now - 26 * 60 * MIN, { now, locale: "en" })).toBe("yesterday");
    expect(formatRelative(new Date(now - 400 * 1440 * MIN).toISOString(), { now, locale: "en" })).toBe("last year");
    expect(formatRelative("nonsense", { now })).toBe("");
  });

  it("formatDuration shows the two largest units", () => {
    const en = formatDuration(135 * MIN + 30_000, { locale: "en" });
    expect(en).toMatch(/2\s?hr/);
    expect(en).toMatch(/15\s?min/);
    expect(en).not.toMatch(/sec/);
    expect(formatDuration(4 * MIN + 12_000, { locale: "en", style: "narrow" })).toMatch(/4m.*12s/);
    expect(formatDuration(0, { locale: "en", style: "long" })).toMatch(/0 seconds/);
    expect(formatDuration(3_725_000, { locale: "en", style: "digital" })).toBe("1:02:05");
  });

  it("formatCompactNumber uses compact notation", () => {
    expect(formatCompactNumber(12_400, { locale: "en" })).toBe("12.4K");
    expect(formatCompactNumber(3_200_000, { locale: "de" })).toMatch(/3,2\s?Mio\./);
  });

  it("toDate and formatDateTime accept ISO, ms and Date", () => {
    expect(toDate(String(now))?.getTime()).toBe(now);
    expect(toDate(new Date(now))?.getTime()).toBe(now);
    expect(toDate("")).toBeUndefined();
    expect(formatDateTime(now, { locale: "de", timeZone: "UTC", dateStyle: "short", timeStyle: "short" })).toBe("01.11.26, 12:00");
  });

  it("formatDateTime writes the date in an IANA time zone", () => {
    expect(formatDateTime("2026-11-12T23:30:00Z", { locale: "en-GB", timeZone: "Asia/Tokyo", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })).toBe("13/11, 08:30");
  });

  it("formatDateTime adds the zone to the styles, at the place of the language", () => {
    const at = "2026-12-12T13:48:08Z";
    const zoned = (locale: string, options: Intl.DateTimeFormatOptions) => formatDateTime(at, { locale, timeZone: "Europe/Berlin", timeZoneName: "short", ...options });
    expect(zoned("en-GB", { dateStyle: "medium", timeStyle: "short" })).toBe("12 Dec 2026, 14:48 CET");
    expect(zoned("de", { timeStyle: "medium" })).toBe("14:48:08 MEZ");
    expect(zoned("en-GB", { dateStyle: "medium" })).toBe("12 Dec 2026 CET");
    expect(zoned("en-GB", { timeStyle: "long" })).toBe("14:48:08 CET");
    expect(zoned("en-GB", { timeStyle: "short", timeZoneName: "long" })).toBe("14:48 Central European Standard Time");
    // Chinese writes the zone before the time, Vietnamese the time before the date, Korean "long" in words.
    expect(zoned("zh", { dateStyle: "medium", timeStyle: "short" })).toBe("2026年12月12日 GMT+1 14:48");
    expect(zoned("vi", { dateStyle: "medium", timeStyle: "short" })).toMatch(/^14:48 GMT\+1 12/);
    expect(zoned("ko", { timeStyle: "short" })).toMatch(/2:48 GMT\+1$/);
  });

  it("formats in English for an invalid locale, and throws for an unknown zone", () => {
    expect(formatDateTime(now, { locale: "de_DE", timeZone: "UTC", dateStyle: "medium" })).toBe("Nov 1, 2026");
    expect(formatCompactNumber(12_400, { locale: "de_DE" })).toBe("12.4K");
    expect(() => formatDateTime(now, { locale: "en", timeZone: "Mars/Base" })).toThrow(RangeError);
  });

  it("formatNumber writes numbers, shares, money and measures", () => {
    expect(formatNumber(12400, { locale: "de" })).toBe("12.400");
    expect(formatNumber(0.46, { locale: "en", style: "percent" })).toBe("46%");
    expect(formatNumber(19.9, { locale: "en", style: "currency", currency: "EUR" })).toBe("€19.90");
    expect(formatNumber(12, { locale: "en", style: "unit", unit: "kilometer" })).toBe("12 km");
    expect([formatNumber(NaN), formatNumber(Infinity)]).toEqual(["", ""]);
  });

  it("formatDateRange leaves out the parts that both dates share", () => {
    const range = (a: string, b: string, options = {}) => formatDateRange(a, b, { locale: "en", ...options }).replace(/\s/g, " ");
    expect(range("2026-12-16", "2026-12-18")).toBe("Dec 16 – 18, 2026");
    expect(range("2026-12-16", "2026-12-18", { locale: "de", dateStyle: "long" })).toBe("16.–18. Dezember 2026");
    expect(range("2026-12-16", "2026-12-16")).toBe("Dec 16, 2026");
    // Calendar days do not move in a zone west of UTC; a moment does.
    expect(range("2026-12-16", "2026-12-18", { timeZone: "America/New_York" })).toBe("Dec 16 – 18, 2026");
    expect(range("2026-12-16T02:00:00Z", "2026-12-18T02:00:00Z", { timeZone: "America/New_York" })).toBe("Dec 15 – 17, 2026");
    expect([formatDateRange("", "2026-12-18"), formatDateRange("2026-12-16", "nope")]).toEqual(["", ""]);
  });

  it("toDateTimeLocal gives the value of a datetime-local input in a zone", () => {
    expect(toDateTimeLocal("2026-11-12T09:30:00Z", { timeZone: "UTC" })).toBe("2026-11-12T09:30");
    expect(toDateTimeLocal("2026-11-12T09:30:00Z", { timeZone: "Asia/Tokyo" })).toBe("2026-11-12T18:30");
    expect(toDateTimeLocal("2026-11-12T00:05:07Z", { timeZone: "UTC" })).toBe("2026-11-12T00:05:07");
    expect(toDateTimeLocal("nope")).toBe("");
  });

  it("formatTimecode writes a clock for seconds and a timecode for frames", () => {
    const at = (time: number, options = {}) => formatTimecode(time, { locale: "en", ...options });
    expect([at(0), at(65.2), at(59.999), at(3725.5), at(-1.5)]).toEqual(["0:00.00", "1:05.20", "1:00.00", "1:02:05.50", "-0:01.50"]);
    expect([at(65.2, { digits: 0 }), at(65.2, { digits: 1 }), at(65.2, { locale: "de" })]).toEqual(["1:05", "1:05.2", "1:05,20"]);
    expect([at(1962, { rate: 30 }), at(11.9999999, { rate: 30 }), at(29, { rate: 30 }), at(30, { rate: 30 })]).toEqual(["0:01:05:12", "0:00:00:12", "0:00:00:29", "0:00:01:00"]);
    // A rate that is not a whole number counts all frames; 1000 units in a second need three digits.
    expect([at(30, { rate: 30000 / 1001 }), at(1250, { rate: 1000 })]).toEqual(["0:00:01:00", "0:00:01:250"]);
    expect([at(1956, { rate: 30, style: "clock" }), at(65, { style: "frames" })]).toEqual(["1:05.20", "0:01:05:00"]);
    expect([at(NaN), at(Infinity), at(-0.001)]).toEqual(["", "", "0:00.00"]);
  });

  it("formatBytes picks a unit and follows the locale", () => {
    expect(formatBytes(512, { locale: "en" })).toBe("512 B");
    expect(formatBytes(512, { locale: "de" })).toBe("512 B");
    expect(formatBytes(0, { locale: "en" })).toBe("0 B");
    expect(formatBytes(1_500_000, { locale: "en" })).toBe("1.5 MB");
    expect(formatBytes(1_500_000, { locale: "de" })).toMatch(/^1,5\s?MB$/);
    expect(formatBytes(5_000_000_000_000, { locale: "en" })).toBe("5 TB");
    expect(formatBytes(5_000_000_000_000_000, { locale: "en" })).toBe("5,000 TB");
  });
});
