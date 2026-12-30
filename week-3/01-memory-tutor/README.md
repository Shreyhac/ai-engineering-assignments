# 01: Memory-Enabled Coding Tutor

A tutor that understands follow-up questions such as "explain the previous example again". Setup is in the [Week 3 README](../README.md).

## API

`POST /api/tutor/chat`

```json
{ "conversationId": "chat-1", "prompt": "I am a beginner learning closures. Explain with a small example." }
```

Answer (200): `{ "conversationId": "chat-1", "response": "..." }`

`DELETE /api/tutor/conversations/chat-1` clears this chat (204). The ID can be used again and starts empty.

| Status | When |
|---|---|
| 400 | The ID is not 1 to 100 letters, digits, hyphens or underscores. Or the prompt is missing, empty or longer than 4000 characters |
| 502 | The AI failed or gave no usable answer. The history stays as it was |

## Three stages

All stages have the same three functions (`getHistory`, `saveTurn`, `clearHistory`), so the rest of the code never changes.

| Stage | File | Start | Follow-ups | Chats separated |
|---|---|---|---|---|
| 1. No memory | [stateless.js](services/memory/stateless.js) | `npm run start:stateless` | No | Yes, there is nothing to mix |
| 2. One array | [array.js](services/memory/array.js) | `npm run start:array` | Yes | **No** |
| 3. A `Map` with one array for each ID | [map.js](services/memory/map.js) | `npm start` | Yes | Yes |

`npm run demo` asks the same three questions in every stage and prints what the model receives. Recorded output: [demo.txt](evidence/demo.txt).

![What the model receives in each stage](evidence/demo.png)

In stage 2, chat B is told a language that only chat A mentioned. With real users, this would show one person's messages to another.

## How a turn works

1. Check the ID and the prompt.
2. Build the list: rules, old messages of this ID, new question. The new question is in the list only once.
3. Ask the model.
4. Only after a good answer: save the question and the answer together.

The server log shows how many messages were sent, never their text. Only the demo prints texts, and they are synthetic.

## Limits

- **An ID is not a login.** It separates chats, but it does not check who is asking.
- **A restart deletes everything.** The `Map` lives in the RAM of the server process. [Number 03](../03-persistent-history/README.md) changes that.
- **The arrays grow without a limit.** Each turn adds two messages, and nothing removes old ones or unused chats.

## Tests

`npm test` runs seven tests without AI (bonus): the three stages, separate chats, clearing, the order of the messages, and a failed model call.

Real run on 30 Dec 2026 with `gemini-3.5-flash-lite`: [test-run.txt](evidence/test-run.txt), [server-log.txt](evidence/server-log.txt).

| # | Test | Expected | Result |
|---|---|---|---|
| 1, 3 | Chat A: JavaScript, then "Which language?" | JavaScript | ✅ |
| 2, 4 | Chat B: Python, then "Which language?" | Python, nothing from A | ✅ |
| 5, 6 | An example, then "explain it again, but simpler" | Uses the previous example | ✅ |
| 7, 8 | Clear chat A, then "Which language?" | Does not know it | ✅ |
| 9 | Chat B after that | Still Python | ✅ |
| 10 to 12 | No ID, ID with a space, empty prompt | 400 | ✅ |

With a fake Gemini server on the computer, which shows exactly what was sent:

| Test | Result |
|---|---|
| AI error, empty answer, answer cut off | 502. The next question is sent without the failed ones |
| Restart of the server | The next question is sent with an empty history |
| Nine invalid requests | 400, the AI was not called |

**Fixed while testing:** in an earlier run, the old messages were sent, but the tutor still answered that it could not see the previous example. A rule in the prompt was too careful. Now the rule first says where the earlier messages are, and only then what to do if something is missing. So sending the history is necessary, but the prompt must fit to it.

![Test results](evidence/test-run.png)
