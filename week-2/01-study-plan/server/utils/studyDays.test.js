import assert from "node:assert/strict";
import { test } from "node:test";
import { countStudyDays, findDateProblem } from "./studyDays.js";

const now = new Date("2026-12-30T21:45:00Z");
const days = (deadline) => countStudyDays(new Date(deadline), now);

test("counts today and the deadline", () => {
  assert.equal(days("2027-01-03"), 5); // four days later, over the end of the year
  assert.equal(days("2026-12-30"), 1);
  assert.equal(days("2026-12-29"), 0);
});

test("the time of the day does not matter", () => {
  assert.equal(days("2026-12-31T00:00:00Z"), 2);
  assert.equal(days("2026-12-31T23:59:59Z"), 2);
  assert.equal(countStudyDays(new Date("2028-03-01"), new Date("2028-02-28")), 3); // leap year
});

test("refuses a past deadline and more than 30 days", () => {
  assert.match(findDateProblem(0), /passed/);
  assert.equal(findDateProblem(1), null);
  assert.equal(findDateProblem(30), null);
  assert.match(findDateProblem(31), /30 days/);
});
