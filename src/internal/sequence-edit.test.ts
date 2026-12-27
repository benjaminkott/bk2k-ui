import { describe, expect, it } from "vitest";
import { moveRoom, nextTarget, placeOn, snapTo, trimRoom } from "./sequence-edit.js";

const span = (start: number, end: number) => ({ start, end });

describe("moveRoom", () => {
  it("a clip stops at the ends and at its neighbours", () => {
    const a = span(0, 3), b = span(5, 8), c = span(8, 10), row = [a, b, c];
    expect(moveRoom([a], () => row, 20)).toEqual({ min: 0, max: 2, before: undefined, after: b });
    expect(moveRoom([b], () => row, 20)).toEqual({ min: -2, max: 0, before: a, after: c });
    expect(moveRoom([c], () => row, 20)).toEqual({ min: 0, max: 10, before: b, after: undefined });
  });

  it("the clip with the least room limits all, and moving clips do not stop each other", () => {
    const a = span(2, 3), b = span(3, 6), c = span(9, 10), other = span(4, 19), rows = new Map([[a, [a, b, c]], [b, [a, b, c]], [other, [other]]]);
    expect(moveRoom([a, b], (s) => rows.get(s)!, 20)).toEqual({ min: -2, max: 3, before: undefined, after: c });
    expect(moveRoom([a, b, other], (s) => rows.get(s)!, 20)).toEqual({ min: -2, max: 1, before: undefined, after: undefined });
  });

  it("a clip that already lies over the clip, or outside the sequence, does not push it", () => {
    const a = span(2, 6), over = span(4, 9), late = span(18, 25);
    expect(moveRoom([a], () => [a, over], 20)).toMatchObject({ min: -2, max: 14 });
    expect(moveRoom([late], () => [late], 20)).toMatchObject({ min: -18, max: 0 });
  });
});

describe("trimRoom", () => {
  it("an edge stops at the neighbour, at the ends and at the shortest length", () => {
    const a = span(1, 3), b = span(5, 8), row = [a, b];
    expect(trimRoom("end", [a], () => row, 20, 0.5)).toMatchObject({ min: -1.5, max: 2, after: b });
    expect(trimRoom("start", [a], () => row, 20, 0.5)).toMatchObject({ min: -1, max: 1.5, before: undefined });
    expect(trimRoom("start", [b], () => row, 20, 0.5)).toMatchObject({ min: -2, max: 2.5, before: a });
    expect(trimRoom("end", [b], () => row, 20, 0.5)).toMatchObject({ min: -2.5, max: 12 });
  });

  it("clips that touch stop each other, and the least room limits all", () => {
    const a = span(0, 3), b = span(3, 4), row = [a, b];
    expect(trimRoom("end", [a, b], () => row, 20, 0.5)).toMatchObject({ min: -0.5, max: 0, after: b });
  });

  it("an edge stops where the material ends, or before at a neighbour", () => {
    const a = { ...span(2, 4), roomBefore: 0.5, roomAfter: 9 }, b = span(6, 8), row = [a, b];
    expect(trimRoom("start", [a], () => row, 20, 0.5)).toMatchObject({ min: -0.5, spentBefore: true });
    expect(trimRoom("end", [a], () => row, 20, 0.5)).toMatchObject({ max: 2, after: b, spentAfter: undefined });
    expect(moveRoom([a], () => row, 20)).toMatchObject({ min: -2, max: 2 });
  });
});

describe("targets", () => {
  const targets = [{ time: 10, label: "Beat" }, { time: 12.26 }], room = { min: -5, max: 9 };

  it("the nearer edge snaps, inside the reach and the room, on a whole step", () => {
    expect(snapTo(targets, [4, 7], 2.8, 0.5, room, 0.5)).toEqual({ by: 3, time: 10, label: "Beat" });
    expect(snapTo(targets, [4, 7], 5.4, 0.5, room, 0.5)).toEqual({ by: 5.5, time: 12.5, label: undefined });
    expect(snapTo(targets, [4, 7], 2.4, 0.5, room, 0.5)).toBe(undefined);
    expect(snapTo(targets, [4, 7], 2.8, 0.5, { min: 0, max: 2.9 }, 0.5)).toBe(undefined);
  });

  it("the next target is the nearest one on a side", () => {
    expect(nextTarget(targets, [4, 7], 0, 1, 0.5)).toMatchObject({ by: 3, time: 10 });
    expect(nextTarget(targets, [4, 7], 3, 1, 0.5)).toMatchObject({ by: 5.5, time: 12.5 });
    expect(nextTarget(targets, [4, 7], 8.5, 1, 0.5)).toBe(undefined);
    expect(nextTarget(targets, [4, 7], 5.5, -1, 0.5)).toMatchObject({ by: 3, time: 10 });
  });
});

describe("earliest and latest", () => {
  it("limit a move and both edges, and the clip with the least room stops all", () => {
    const a = { ...span(5, 7), earliest: 4, latest: 10 }, b = span(8, 9), before = span(0, 2);
    expect(moveRoom([a], () => [before, a], 20)).toEqual({ min: -1, max: 3, before: undefined, after: undefined });
    expect(moveRoom([a, b], () => [], 20)).toEqual({ min: -1, max: 3, before: undefined, after: undefined });
    expect(trimRoom("start", [a], () => [before, a], 20, 1)).toEqual({ min: -1, max: 1, before: undefined });
    expect(trimRoom("end", [a], () => [a], 20, 1)).toEqual({ min: -1, max: 3, after: undefined });
  });

  it("a nearer neighbour or less material stops first", () => {
    const a = { ...span(5, 7), earliest: 1, latest: 12, roomAfter: 1 }, before = span(0, 4), after = span(9, 10);
    expect(moveRoom([a], () => [before, a, after], 20)).toEqual({ min: -1, max: 2, before, after });
    expect(trimRoom("end", [a], () => [a], 20, 1)).toEqual({ min: -1, max: 1, spentAfter: true });
  });

  it("a clip outside its limits can stay, and only goes back in", () => {
    expect(moveRoom([{ ...span(2, 4), earliest: 5, latest: 9 }], () => [], 20)).toMatchObject({ min: 0, max: 5 });
  });

  it("limit the place on another track", () => {
    const a = { ...span(5, 7), earliest: 4, latest: 10 };
    expect(placeOn([a], () => [], 8, 20, Infinity)).toBe(3);
    expect(placeOn([a], () => [span(4, 10)], 0, 20, Infinity)).toBe(undefined);
  });
});

describe("placeOn", () => {
  const a = span(1, 3), row = [span(4, 6), span(6, 8), span(11, 12)];

  it("gives the free distance nearest to the wanted one", () => {
    const place = (by: number, reach = Infinity) => placeOn([a], () => row, by, 20, reach);
    expect(place(0)).toBe(0);
    expect(place(1.5)).toBe(1);
    // Two clips that touch have no place between them.
    expect(place(4.9)).toBe(7);
    expect(place(4.9, 2)).toBe(undefined);
    expect(place(8.4)).toBe(8);
    expect(place(40)).toBe(17);
    expect(place(-9)).toBe(-1);
  });

  it("several clips need a place at the same distance", () => {
    const b = span(4, 5), rows = new Map([[a, [span(3, 4)]], [b, [span(9, 10), a]]]);
    expect(placeOn([a, b], (c) => rows.get(c)!, 1, 20, Infinity)).toBe(0);
    expect(placeOn([a, b], (c) => rows.get(c)!, 2, 20, Infinity)).toBe(3);
    expect(placeOn([span(0, 20)], () => row, 0, 20, Infinity)).toBe(undefined);
  });
});
