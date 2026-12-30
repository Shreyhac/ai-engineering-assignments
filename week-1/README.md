# Week 1: AI backends

| # | Assignment | Start | Test |
|---|---|---|---|
| 01 | [Customer Support Assistant](01-customer-support/README.md) | `npm run 01` | `npm run 01:test` |
| 02 | [Interview Feedback System](02-interview-evaluator/README.md) | `npm run 02` | `npm run 02:test` |

## Setup

Needs Node.js 22 or newer and a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

```bash
cd week-1
npm install
cp .env.example .env   # then add your key
npm run 01
```

| Variable | Meaning |
|---|---|
| `GEMINI_API_KEY` | Your key. Never commit it |
| `GEMINI_MODEL` | The model, for example `gemini-3.5-flash-lite` |
| `PORT` | Port of the server, 8082 by default |

`.env` is ignored by Git. All assignments of this week share it, and they use the same port, so run one at a time.
