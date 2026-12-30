import { tool } from "langchain";
import { z } from "zod";
import { addExpense, getBreakdown, getBudgetStatus, getCategoryTotal, getTotal } from "./expenses.js";

const amount = z.number().positive().max(10_000_000);

// Logs every call, so the terminal shows which tools really ran. Returns the result as text for the model.
function report(name, input, result) {
  console.log(`[tool] ${name}(${JSON.stringify(input)}) -> ${JSON.stringify(result)}`);
  return JSON.stringify(result);
}

export const totalTool = tool((input) => report("get_total_expenses", input, getTotal()), {
  name: "get_total_expenses",
  description: "Returns the total amount spent this month, over all categories.",
  schema: z.object({}),
});

export const categoryTool = tool((input) => report("get_category_expenses", input, getCategoryTotal(input.category)), {
  name: "get_category_expenses",
  description: "Returns the amount spent in ONE category, or a not-found result if nothing is recorded there.",
  schema: z.object({
    category: z.string().trim().min(1).max(50).describe("One spending category, for example food, travel or rent"),
  }),
});

export const breakdownTool = tool((input) => report("get_expense_breakdown", input, getBreakdown()), {
  name: "get_expense_breakdown",
  description: "Returns the spending of every category, the highest first. Use it to compare categories and before giving saving tips.",
  schema: z.object({}),
});

export const budgetTool = tool((input) => report("get_budget_status", input, getBudgetStatus(input.plannedPurchase)), {
  name: "get_budget_status",
  description:
    "Returns the monthly budget, the total spent and what is left. Give plannedPurchase to find out what would be left after a purchase that the user is thinking about.",
  schema: z.object({
    plannedPurchase: amount.optional().describe("Optional: the amount in INR that the user might spend"),
  }),
});

// Bonus. The permission comes from the request (allowChanges), never from the model.
export const addExpenseTool = tool(
  (input, { context }) => {
    if (context?.allowChanges !== true) {
      return report("add_expense", input, {
        saved: false,
        message: "Not saved: the user has not allowed changes. They have to send the request again with allowChanges set to true.",
      });
    }
    const expense = addExpense(input);
    return report("add_expense", input, { saved: true, expense, note: "Kept in memory only, lost when the server restarts." });
  },
  {
    name: "add_expense",
    description: "Records one new expense. Use it only when the user clearly asks to add or record an expense, not for questions about a possible purchase.",
    schema: z.object({
      category: z.string().trim().min(1).max(50).describe("The category of the new expense"),
      amount: amount.describe("The amount in INR, above zero"),
    }),
  }
);

export const tools = [totalTool, categoryTool, breakdownTool, budgetTool, addExpenseTool];
