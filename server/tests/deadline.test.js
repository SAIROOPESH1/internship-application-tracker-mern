import { test } from "node:test";
import assert from "node:assert/strict";
import { deadlineLabel } from "../../client/src/deadline.js";

test("deadline labels use UTC days across midnight and year-end", () => {
  const now = new Date("2026-12-31T23:59:59.999Z");
  for (const [date, label] of [
    ["2026-12-30", "Overdue"],
    ["2026-12-31", "Due today"],
    ["2027-01-01", "Due tomorrow"],
    ["2027-01-02", "Due in 2 days"],
    ["2027-01-06", "Due in 6 days"],
    ["2027-01-07", ""],
  ]) {
    assert.equal(deadlineLabel(date, "Applied", now), label);
    for (const closed of ["Offer", "Rejected"])
      assert.equal(deadlineLabel(date, closed, now), "");
  }
  assert.equal(
    deadlineLabel("2027-01-01", "Saved", new Date("2027-01-01T00:00:00Z")),
    "Due today",
  );
});
