const test = require("node:test");
const assert = require("node:assert");
const s = require("./store.js");

test("days left between two ISO dates", () => {
    assert.strictEqual(s.daysLeft("2026-12-13", "2026-12-05"), 8);
    assert.strictEqual(s.daysLeft("2027-01-01", "2026-12-31"), 1);
});

test("expired specials are hidden, soonest-ending first", () => {
    const v = s.visibleSpecials(s.SPECIALS, "2026-12-05");
    assert.deepStrictEqual(v.map((x) => x.id), ["cooldrink-2l", "chicken-combo", "veg-pack", "maize-10kg"]);
    assert.strictEqual(v[0].label, "ends tomorrow");
});

test("basket total in cents, bad quantity refused", () => {
    assert.strictEqual(s.basketTotal({ "chicken-combo": 2, "veg-pack": 1 }, s.SPECIALS), 26597);
    assert.throws(() => s.basketTotal({ "veg-pack": 1.5 }, s.SPECIALS));
});

test("budget line: left or OVER", () => {
    assert.strictEqual(s.budgetLine(26597, 30000), "Total R265.97 - R34.03 left");
    assert.strictEqual(s.budgetLine(26597, 20000), "Total R265.97 - R65.97 OVER budget");
});

test("pickup: 1 day ahead, inside opening hours", () => {
    assert.strictEqual(s.pickupProblem("2026-12-05", "10:00", "2026-12-05"), "Platters are made fresh: order at least 1 day ahead.");
    assert.strictEqual(s.pickupProblem("2026-12-06", "07:30", "2026-12-05"), "Pickup between 08:00 and 17:30.");
    assert.strictEqual(s.pickupProblem("2026-12-06", "17:30", "2026-12-05"), null);
});