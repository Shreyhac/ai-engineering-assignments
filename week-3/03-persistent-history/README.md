# 03: Persistent AI Conversation History

The tutor of number 01, now with its chats in MongoDB. They are still there after a restart, and the page can open them again (bonus). Setup is in the [Week 3 README](../README.md).

## API

| Request | Answer |
|---|---|
| `POST /api/tutor/chat` with `conversationId`, `prompt` | 200, `{ conversationId, response }`, the same as in number 01 |
| `GET /api/conversations` | 200, `[{ id, title, updatedAt }]`, the latest first |
| `GET /api/conversations/:id/messages` | 200, `{ conversationId, messages: [{ role, content }] }`, the oldest first |

| Status | When |
|---|---|
| 400 | Wrong ID or prompt |
| 404 | `GET` for an unknown conversation |
| 502 | The AI failed. Nothing is saved |
| 500 | The database failed |

The two `GET` routes only read the database. They never call the AI.

## Data

| Collection | Fields |
|---|---|
| `conversations` | `_id` (the ID from the page), `title` (first 100 characters of the first question), `createdAt`, `updatedAt` |
| `messages` | `_id`, `conversationId`, `role`, `content`, `createdAt`, `updatedAt` |

`messages` has an index on `conversationId`, `createdAt`, `_id`. `conversationId` is only a text that points to a conversation: MongoDB does not check that it exists.

## From the database to the model

```text
documents of this ID, sorted by createdAt and _id
   → only role and content
   → [rules, ...old messages, new question]
   → Gemini
```

A question and its answer can get the same `createdAt`. Then `_id` decides, because it grows with every saved message. Without it, an answer could appear before its question.

## Saving a turn

After a good answer, [memory.service.js](server/services/memory.service.js) does two writes and waits for both:

1. Conversation: `updateOne` with `upsert`. It creates the record the first time. `$setOnInsert` sets the title only then, so later turns keep it.
2. Messages: the question and the answer.

**This is not one atomic step.** If the database stops between the two writes, the conversation can be in the list without this turn. The client gets a 500, never a false success. A transaction would solve this, but it needs a MongoDB replica set.

## Tests

`npm test` in `client/` runs seven tests of the chat state.

Real run on 30 Dec 2026 with `gemini-3.5-flash-lite`, with a server restart between the two parts: [part 1](evidence/test-run-before-restart.txt), [part 2](evidence/test-run-after-restart.txt), [database records](evidence/database.txt).

| Part | Test | Expected | Result |
|---|---|---|---|
| 1 | Chat A and B learn different languages | Two conversations | ✅ |
| 1 | Chat A: "Which language?" | JavaScript | ✅ |
| 1 | List and messages | Latest first, messages in order | ✅ |
| 1 | Unknown ID, ID with a dot, empty prompt, no ID | 404, 400, 400, 400 | ✅ |
| 2 | Chat A and B after the restart | JavaScript and Python | ✅ |
| 2 | A new ID | Knows nothing | ✅ |

With a fake Gemini server and a separate test database:

| Test | Result |
|---|---|
| First and second turn | One conversation, two and then four messages, same title |
| Question with 150 characters | Title with 100 |
| AI error, empty answer, answer cut off | 502, nothing saved |
| Database stopped while the AI was answering | 500, no false success |
| Database stopped before the question | 500 after 5 seconds, the AI was not called |
| Database started again | Works again without a restart of the server |
| The page in a real browser: refresh and server restart | List and messages are back, the next question includes the old history |

![Saved chats after a refresh and a restart](evidence/page-after-restart.png)
![Before the restart](evidence/test-run-before-restart.png)
![After the restart](evidence/test-run-after-restart.png)
![Database records](evidence/database.png)
