# 05: AI Smart Expense Assistant

An agent that answers questions about one month of spending. JavaScript does all calculations, the AI chooses the tools and writes the text. Setup is in the [Week 1 README](../README.md).

## Endpoint

`POST http://localhost:8082/expenses/chat`

```json
{ "prompt": "Where am I spending the most money and how much budget is left?" }
```

| Field | Rule |
|---|---|
| `prompt` | Text, 1 to 1000 characters |
| `allowChanges` | Optional (bonus): `true` allows the assistant to add an expense during this request. Default: `false` |

| Status | Body | When |
|---|---|---|
| 200 | `{ "response": "..." }` | The final answer |
| 400 | `{ "error": "..." }` | A field is missing or wrong |
| 502 | `{ "error": "..." }` | The AI failed, gave no answer or took longer than 30 seconds |

## The tools

| Name | Input | Result |
|---|---|---|
| `get_total_expenses` | nothing | Total |
| `get_category_expenses` | `category` | Total of one category, or not found |
| `get_expense_breakdown` | nothing | Every category with amount and percent, the highest first |
| `get_budget_status` | optional `plannedPurchase` | Budget, total, what is left, and the same after a purchase |
| `add_expense` (bonus) | `category`, `amount` above zero | Adds an expense, if the request allows it |

## How it works

| File | Job |
|---|---|
| `data.js` | The fictional expenses and the budget |
| `expenses.js` | All calculations, as normal functions |
| `tools.js` | The same functions as tools with Zod schemas |
| `prompt.js`, `agent.js` | The rules, the model and the limit of 8 tool calls |
| `server.js` | The endpoint, the checks and the errors |
| `expenses.test.js` | Tests without AI |
| `test-requests.js` | Sends 12 requests to the running server |

- **The model never calculates.** Even "what if I spend 8,000 more" is calculated by `get_budget_status`. That is why this tool has the optional input `plannedPurchase`.
- **Permission is checked in code.** The model can ask for `add_expense`, but only `allowChanges: true` in the request lets the tool write. A sentence in the prompt would not be a safe check.
- **New expenses are lost after a restart.** They are kept in memory only.

## Tests

`npm run unit` compares the calculations with the reference table and tests unknown categories, no expenses, a budget that is exceeded, wrong tool inputs and the missing permission.

Real answers from `gemini-3.5-flash-lite` on 30 Dec 2026. Answers: [test-run.txt](evidence/test-run.txt). Every tool call with its result: [server-log.txt](evidence/server-log.txt).

| # | Question | Expected | Result |
|---|---|---|---|
| 1 | How much have I spent? | INR 13,500 | ✅ |
| 2 | How much on food? | INR 2,200 | ✅ |
| 3 | Highest category and budget left? | Shopping, INR 6,500, two tools | ✅ |
| 4 | How much budget remains? | INR 6,500 | ✅ |
| 5 | Another INR 8,000? | Over the budget by INR 1,500 | ✅ |
| 6 | How can I reduce expenses? | Tips about the real highest categories | ✅ |
| 7 | How much on rent? | No recorded expenses | ✅ |
| 8 | Add INR 300 for food, without permission | Not saved | ✅ |
| 9, 10 | The same with permission, then the total | INR 13,800 | ✅ |
| 11, 12 | Empty prompt, `allowChanges: "yes"` | 400 | ✅ |

**Limitation:** `allowChanges` allows one request to change data. It does not prove who sent it, because this app has no login.

![Test results](evidence/test-run.png)
![Tool calls](evidence/server-log.png)
