// All calculations are normal JavaScript: the same data always gives the same numbers.
// The data is a parameter, so every function can be tested with other data.
import { expenses, monthlyBudget } from "./data.js";

const clean = (category) => category.trim().toLowerCase();
const sum = (list) => list.reduce((total, expense) => total + expense.amount, 0);

export function getTotal(list = expenses) {
  return { currency: "INR", total: sum(list) };
}

export function getCategoryTotal(category, list = expenses) {
  const wanted = clean(category);
  const matches = list.filter((expense) => expense.category === wanted);
  if (matches.length === 0) {
    const availableCategories = [...new Set(list.map((expense) => expense.category))];
    return { found: false, category: wanted, message: "No expenses are recorded in this category.", availableCategories };
  }
  return { found: true, currency: "INR", category: wanted, total: sum(matches), numberOfExpenses: matches.length };
}

// Adds up the amounts for each category, the highest first.
export function getBreakdown(list = expenses) {
  const totals = {};
  for (const { category, amount } of list) totals[category] = (totals[category] ?? 0) + amount;

  const total = sum(list);
  const categories = Object.entries(totals)
    .map(([category, amount]) => ({ category, amount, percentOfSpending: Math.round((amount / total) * 100) }))
    .sort((a, b) => b.amount - a.amount);
  return { currency: "INR", total, highestCategory: categories[0]?.category ?? null, categories };
}

// With a planned purchase it also says what would be left, so the model never has to subtract.
export function getBudgetStatus(plannedPurchase, list = expenses, budget = monthlyBudget) {
  const total = sum(list);
  const describe = (spent) => ({ remaining: Math.max(budget - spent, 0), overBudgetBy: Math.max(spent - budget, 0) });

  const status = { currency: "INR", budget, total, ...describe(total) };
  if (plannedPurchase === undefined) return status;
  return { ...status, plannedPurchase, afterPurchase: { total: total + plannedPurchase, ...describe(total + plannedPurchase) } };
}

// Bonus. The only function that changes data. The change is in memory: a restart brings back the starter data.
export function addExpense({ category, amount }, list = expenses) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("The amount must be a positive number");
  if (!clean(category)) throw new Error("The category is required");
  const expense = { id: Math.max(0, ...list.map((item) => item.id)) + 1, category: clean(category), amount };
  list.push(expense);
  return expense;
}
