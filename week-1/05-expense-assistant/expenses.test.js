// Tests the calculations and the tools without any AI: npm run unit
import assert from "node:assert/strict";
import { test } from "node:test";
import { expenses } from "./data.js";
import { addExpense, getBreakdown, getBudgetStatus, getCategoryTotal, getTotal } from "./expenses.js";
import { addExpenseTool, budgetTool, categoryTool } from "./tools.js";

test("the totals match the reference table", () => {
  assert.equal(getTotal().total, 13500);
  const totals = Object.fromEntries(getBreakdown().categories.map(({ category, amount }) => [category, amount]));
  assert.deepEqual(totals, { food: 2200, travel: 1800, shopping: 5500, entertainment: 2200, utilities: 1800 });
  assert.equal(getBreakdown().highestCategory, "shopping");
  assert.equal(getBudgetStatus().remaining, 6500);
});

test("a category works with capitals and spaces, an unknown one is not found", () => {
  assert.equal(getCategoryTotal(" Food ").total, 2200);
  assert.equal(getCategoryTotal("rent").found, false);
});

test("a planned purchase can go over the budget", () => {
  const { afterPurchase } = getBudgetStatus(8000);
  assert.equal(afterPurchase.overBudgetBy, 1500);
  assert.equal(afterPurchase.remaining, 0);
  assert.equal(getBudgetStatus(6500).afterPurchase.overBudgetBy, 0); // exactly the budget is fine
});

test("no expenses at all, and a month that is already over the budget", () => {
  assert.equal(getTotal([]).total, 0);
  assert.deepEqual(getBreakdown([]), { currency: "INR", total: 0, highestCategory: null, categories: [] });
  assert.equal(getBudgetStatus(undefined, [{ category: "food", amount: 120 }], 100).overBudgetBy, 20);
});

test("a new expense needs a positive amount", () => {
  const list = [];
  addExpense({ category: "Rent", amount: 500 }, list);
  assert.deepEqual(list, [{ id: 1, category: "rent", amount: 500 }]);
  for (const amount of [0, -5, NaN, Infinity]) assert.throws(() => addExpense({ category: "rent", amount }, list));
  assert.equal(list.length, 1);
});

test("the tools refuse wrong inputs", async () => {
  await assert.rejects(categoryTool.invoke({ category: 5 }));
  await assert.rejects(budgetTool.invoke({ plannedPurchase: -1 }));
  await assert.rejects(addExpenseTool.invoke({ category: "food", amount: 0 }, { context: { allowChanges: true } }));
});

test("add_expense writes nothing without permission from the request", async () => {
  const before = expenses.length;
  const refused = JSON.parse(await addExpenseTool.invoke({ category: "food", amount: 100 }, { context: { allowChanges: false } }));
  assert.equal(refused.saved, false);
  assert.equal(expenses.length, before);

  const saved = JSON.parse(await addExpenseTool.invoke({ category: "food", amount: 100 }, { context: { allowChanges: true } }));
  assert.equal(saved.saved, true);
  assert.equal(expenses.length, before + 1);
  expenses.pop();
});
