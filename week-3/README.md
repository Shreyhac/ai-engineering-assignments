# Week 3: chats with memory

One coding tutor, built in three steps. Every step has its own folder, so each version can be run and checked alone.

| # | Assignment | Folder | Where the memory is |
|---|---|---|---|
| 01 | [Memory-Enabled Coding Tutor](01-memory-tutor/README.md) | Server | RAM of the server |
| 02 | [Multi-Conversation AI Chat UI](02-multi-chat/README.md) | React page for the server of 01 | RAM of the server, and the browser tab for display |
| 03 | [Persistent AI Conversation History](03-persistent-history/README.md) | Server and page | MongoDB |

**The main idea:** the model remembers nothing. For every question, our code sends the rules, the old messages of this chat and the new question again. "Memory" is only this list of messages.

## Setup

Needs Node.js 22 or newer and a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey). Number 03 also needs a local MongoDB (`brew services start mongodb-community` on macOS).

```bash
cd week-3
cp .env.example .env   # then add your key
```

```bash
# 01
cd week-3/01-memory-tutor && npm install && npm start

# 02: keep the server of 01 running, and in a second terminal:
cd week-3/02-multi-chat && npm install && npm run dev                  # http://localhost:5173

# 03: stop the others first, then use two terminals:
cd week-3/03-persistent-history/server && npm install && npm start
cd week-3/03-persistent-history/client && npm install && npm run dev   # http://localhost:5173
```

| Variable | Meaning |
|---|---|
| `GEMINI_API_KEY` | Your key. Never commit it |
| `GEMINI_MODEL` | The model, for example `gemini-3.5-flash-lite` |
| `MONGO_URI` | Only for 03. `mongodb://127.0.0.1:27017` by default, the database is `coding-tutor` |
| `PORT` | Port of the server, 8082 by default. If you change it, change `vite.config.js` too |

`.env` is ignored by Git.

## Limits of all three versions

- **An ID is not a login.** Who knows the ID of a chat can continue it, and in 03 also read it. Real users would need accounts and a check of the owner. Run this only on your own computer, with synthetic data.
- **Two questions at the same time in one chat** both get the same old history, and their answers can be saved in a different order. The page prevents this by waiting for each answer.
- **The history has no limit.** Every question sends the whole chat again, so long chats get slower and more expensive, and at some point too long for the model.
