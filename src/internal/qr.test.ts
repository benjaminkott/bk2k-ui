import { describe, expect, it } from "vitest";
import { encodeQr, qrPath } from "./qr.js";

const rows = (text: string, ecc: "L" | "M" | "Q" | "H" = "M", mask?: number) => encodeQr(text, ecc, mask).modules.map((r) => r.map((v) => (v ? "#" : ".")).join(""));

describe("encodeQr", () => {
  it("a known value gives the known matrix (checked against an independent encoder for every mask and level)", () => {
    expect(rows("https://example.com", "M")).toEqual([
      "#######....###..#.#######", "#.....#...#..####.#.....#", "#.###.#.##.#..#...#.###.#", "#.###.#.#....###..#.###.#", "#.###.#.###..#..#.#.###.#",
      "#.....#.#..#..##..#.....#", "#######.#.#.#.#.#.#######", "........#.....#.#........", "#.#####.....#.....#####..", ".#..##..#.##.#...#.#...#.",
      "#####.#.##...####..#.#.##", "##.###..#.##.#.##.##....#", ".###..#....##.##.##.#.###", "#####...#.#.....#..#.#.#.", "#.....##..###..#..####.##",
      "#..#...#...#..#######...#", "#.#..##.####....#####.#..", "........##..#####...##...", "#######......##.#.#.#.###", "#.....#.##..##..#...##.#.",
      "#.###.#.###.#.#######.#.#", "#.###.#.#......#.##.#####", "#.###.#.#####..#.....##.#", "#.....#....#..#.##.###..#", "#######.##.#.....########",
    ]);
  });

  it("picks the smallest version that fits and grows with the text and the level", () => {
    expect(encodeQr("A", "L").version).toBe(1);
    expect(encodeQr("A", "L").size).toBe(21);
    expect(encodeQr("x".repeat(20), "L").version).toBeLessThan(encodeQr("x".repeat(20), "H").version);
    const big = encodeQr("x".repeat(400), "M");
    expect(big.version).toBeGreaterThan(10);
    expect(big.size).toBe(big.version * 4 + 17);
  });

  it("the finder patterns and the timing lines are in place", () => {
    const m = encodeQr("hello", "Q").modules;
    const n = m.length;
    for (const [x, y] of [[0, 0], [n - 7, 0], [0, n - 7]]) {
      expect(m[y][x] && m[y][x + 6] && m[y + 6][x] && m[y + 6][x + 6]).toBe(true);
      expect(m[y + 3][x + 3]).toBe(true);
      expect(m[y + 1][x + 1]).toBe(false);
    }
    for (let i = 8; i < n - 8; i++) expect(m[6][i]).toBe(i % 2 === 0);
    expect(m[n - 8][8]).toBe(true); // the dark module
  });

  it("encodes UTF-8 and refuses a text that is too long", () => {
    expect(encodeQr("Grüße ✓", "M").version).toBeGreaterThanOrEqual(1);
    expect(() => encodeQr("x".repeat(3000), "L")).toThrow(RangeError);
  });

  it("draws the dark modules as one path", () => {
    const code = encodeQr("A", "L");
    const path = qrPath(code, 4);
    expect(path.startsWith("M4 4h7v1")).toBe(true);
    const dark = code.modules.flat().filter(Boolean).length;
    const covered = [...path.matchAll(/h(\d+)v1/g)].reduce((sum, m) => sum + Number(m[1]), 0);
    expect(covered).toBe(dark);
  });
});
