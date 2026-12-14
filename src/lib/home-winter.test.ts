import assert from "node:assert/strict";
import test from "node:test";

import { homeWinter } from "./home-winter.ts";

test("disabled and invalid winter settings keep the original hero", () => {
  for (const [mode, end] of [
    ["off", "2027-01-07"],
    ["unknown", ""],
    ["snow", "2027-02-30"],
  ] as const) {
    const winter = homeWinter(mode, end, new Date("2026-12-14T10:00:00Z"));
    assert.equal(winter.mode, "off");
    assert.equal(winter.through, "");
  }
});

test("the last display day ends at midnight in Riyadh", () => {
  const before = new Date("2027-01-07T20:59:59.999Z");
  const after = new Date("2027-01-07T21:00:00Z");
  assert.equal(homeWinter("snow", "2027-01-07", before).mode, "snow");
  assert.equal(homeWinter("snow", "2027-01-07", after).mode, "off");
  assert.equal(homeWinter("snow", "", after).mode, "snow");
});

test("the New Year number stays the same across the December to January transition", () => {
  for (const date of ["2026-11-30T21:00:00Z", "2026-12-31T21:00:00Z"]) {
    const winter = homeWinter("new-year", "", new Date(date));
    assert.equal(winter.mode, "new-year");
    assert.equal(winter.year, 2027);
  }
});
