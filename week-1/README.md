# Week 1: AI backends

| # | Assignment | Start | Test |
|---|---|---|---|
| 01 | [Customer Support Assistant](01-customer-support/README.md) | `npm run 01` | `npm run 01:test` |
| 02 | [Interview Feedback System](02-interview-evaluator/README.md) | `npm run 02` | `npm run 02:test` |
| 03 | [Career Research Assistant](03-career-research/README.md) | `npm run 03` | `npm run 03:test` |
| 04 | [University Helpdesk](04-university-helpdesk/README.md) | `npm run 04` | `npm run 04:test` |
| 05 | [Expense Assistant](05-expense-assistant/README.md) | `npm run 05` | `npm run 05:test` |
| 06 | [Shopping Advisor](06-shopping-advisor/README.md) | `npm run 06` | `npm run 06:test` |

`npm run unit` tests the lookups, calculations and tools of 04 to 06 without any AI.

## Setup

Needs Node.js 22 or newer and a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey). Assignments 03 and 06 also need a [Tavily](https://app.tavily.com) key for the web search.

```bash
cd week-1
npm install
cp .env.example .env   # then add your keys
npm run 01
```

| Variable | Meaning |
|---|---|
| `GEMINI_API_KEY` | Your key. Never commit it |
| `GEMINI_MODEL` | The model, for example `gemini-3.5-flash-lite` |
| `TAVILY_API_KEY` | Your search key. Never commit it |
| `PORT` | Port of the server, 8082 by default |

`.env` is ignored by Git. All assignments of this week share it, and they use the same port, so run one at a time.
