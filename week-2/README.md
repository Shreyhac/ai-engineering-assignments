# Week 2: AI in full-stack apps

Three independent apps with React, Express, MongoDB and Gemini (through LangChain).

| # | Assignment | Folder |
|---|---|---|
| 01 | [Personalized Study Plan](01-study-plan/README.md) | An extension of the class project StudyPilot |
| 02 | [Interview Preparation Workspace](02-interview-prep/README.md) | A new app |
| 03 | [Project Submission Review Dashboard](03-project-reviewer/README.md) | A new app |

## Setup

Needs Node.js 22 or newer, a local MongoDB and a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

```bash
brew services start mongodb-community   # macOS, starts MongoDB
cd week-2
cp .env.example .env                     # then add your key
```

Every app has a server and a client, so it needs two terminals. For example for number 01:

```bash
cd week-2/01-study-plan/server && npm install && npm run seed && npm start   # terminal 1
cd week-2/01-study-plan/client && npm install && npm run dev                 # terminal 2
```

Then open http://localhost:5173. `npm run seed` adds synthetic example data. `npm run test:api` in the server folder sends the test requests to the running server.

| Variable | Meaning |
|---|---|
| `GEMINI_API_KEY` | Your key. Never commit it |
| `GEMINI_MODEL` | The model, for example `gemini-3.5-flash-lite` |
| `MONGO_URI` | The database server, `mongodb://127.0.0.1:27017` by default. Every app uses its own database on it |
| `PORT` | Port of the API, 8082 by default. If you change it, change `vite.config.js` too |

`.env` is ignored by Git. All three apps share it and use the same ports, so run one app at a time.

## The same structure in every app

```text
React page → /api (Vite passes it on) → route → controller → service → Gemini
                                                    ↓
                                                 MongoDB
```

| Folder in `server/` | Job |
|---|---|
| `routes/`, `controllers/` | Endpoints, checks, status codes, reading and writing the database |
| `services/` | Calls to the model. `llm.service.js` is the only file that knows Gemini |
| `prompts/` | The rules for the model and the text for one request |
| `models/` | The Mongoose schemas |

An empty answer, an answer that was cut off, an error or more than 60 seconds count as an AI failure: status 502, and nothing is saved. A database error is a 500.

These apps have no login. Run them only on your own computer, with synthetic data.
