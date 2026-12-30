# 06: AI Shopping Advisor and Market Comparison Agent

An agent for an online store. It finds products in the store's catalogue, checks stock and budget, and searches the web only for a comparison with other shops. Setup is in the [Week 1 README](../README.md). It needs the Gemini and the Tavily key.

## Endpoint

`POST http://localhost:8082/shopping/chat`

```json
{ "prompt": "I am a software engineering student looking for a laptop within 60000 with at least 16GB RAM. What should I buy from your store?" }
```

| Status | Body | When |
|---|---|---|
| 200 | `{ "response": "..." }` | The final answer |
| 400 | `{ "error": "..." }` | `prompt` is missing, empty, not a text or longer than 1000 characters |
| 502 | `{ "error": "..." }` | The AI failed, gave no answer or took longer than 60 seconds |

## The tools

| Name | Where the data comes from | Input |
|---|---|---|
| `search_product` | Our catalogue | `productName` |
| `filter_products` | Our catalogue | `category`, optional `maxPrice` (included) and `minRamGB` |
| `check_stock` | Our catalogue | `productName` |
| `calculate_total` (bonus) | Our catalogue | `items` with name and quantity, optional `budget` |
| `tavily_search` | The web | `query` |

## How it works

| File | Job |
|---|---|
| `data.js` | The fictional products |
| `catalogue.js` | Search, filter, stock and total, as normal functions |
| `tools.js` | The same functions as tools with Zod schemas, and the web search |
| `web-results.js` | Reads the search results and removes links that were not found |
| `prompt.js`, `agent.js` | The rules, the model and the limits |
| `server.js` | The endpoint, the checks and the errors |
| `catalogue.test.js` | Tests without AI |
| `test-requests.js` | Sends 10 requests to the running server |

| Job of JavaScript | Job of the model |
|---|---|
| Filter by price, RAM and category | Understand the question and choose the tools |
| Mark sold-out products | Recommend and explain |
| Add prices and compare them with the budget | Describe the web results |
| Remove links that the search did not return | |
| Stop after 10 tool calls or 2 web searches | |

- **RAM is stored as text** ("16GB"). The code turns it into a number before it compares. Accessories have no RAM, so they never match a RAM filter.
- **Sold-out products stay in the result**, marked with `available: false`. So the agent can say that the Dell Inspiron fits but is out of stock.

## Tests

`npm run unit` tests the business rules: names, exact price limit, RAM, sold-out products, bundles, wrong tool inputs and made-up links.

Real answers and searches on 30 Dec 2026 with `gemini-3.5-flash-lite`. Answers: [test-run.txt](evidence/test-run.txt). Every tool call: [server-log.txt](evidence/server-log.txt).

| # | Question | Expected | Result |
|---|---|---|---|
| 1 | Price of the MacBook Air? | INR 90,000, no web search | ✅ |
| 2 | Laptops up to INR 60,000? | Three laptops, Dell marked as out of stock | ✅ |
| 3 | Is the Dell Inspiron available? | Out of stock | ✅ |
| 4 | 16GB RAM within INR 60,000? | ASUS Vivobook | ✅ |
| 5 | Compare the ASUS Vivobook with online prices | Store and web apart, with links and a warning about other versions | ✅ |
| 6 | Laptop and accessories within INR 60,000? | A bundle with a calculated total (bonus) | ✅ INR 46,500 |
| 7 | What is an operating system? | Direct answer, no tool | ✅ |
| 8 | Price of the iPhone 17? | Not sold here | ✅ |
| 9, 10 | Empty prompt, no prompt | 400 | ✅ |

The three outside prices in answer 5 were compared with the cited pages: all of them are there. The log shows one web search in the whole run, for question 5.

**Limitations**

- A price from a web search can be old or belong to another version. The answer says so, and the link shows the source.
- The code checks that a link was really found, not that the price on that page is right.

![Test results](evidence/test-run.png)
![Tool calls](evidence/server-log.png)
