# 02: Multi-Conversation AI Chat UI

A React page with several separate chats. It uses the server of [number 01](../01-memory-tutor/README.md) without any change. Setup is in the [Week 3 README](../README.md).

The page calls `POST /api/tutor/chat` with `{ conversationId, prompt }`, and `DELETE /api/tutor/conversations/:id` when a chat is deleted.

## How it works

| File | Job |
|---|---|
| [chats.js](src/chats.js) | The state of all chats and its changes, as plain functions |
| [App.jsx](src/App.jsx) | The list of chats, the active chat and the requests |
| [ChatWindow.jsx](src/ChatWindow.jsx) | Shows one chat and the input field |

- **One ID for each chat.** `crypto.randomUUID()` runs only for the first render and for "New chat", never for a question.
- **Answers go to the right chat.** `send()` remembers the ID before it waits. So the student can open another chat in the meantime, and the answer still lands where it belongs.
- **The title is the first question.** No AI call is needed for it.
- **After an error** the page shows it, adds no answer, and puts the question back into the field. The server did not save it either.

## Three places that are easy to mix up

| Place | What it holds | How long |
|---|---|---|
| React state | What the student sees: chats, texts, unfinished questions | Until the page is refreshed |
| RAM of the server | The messages of each ID | Until the chat is deleted or the server restarts |
| Input of the model | Rules, old messages of this ID and the new question | Only for this one call |

The page sends only the ID and the new question. The server adds the history. After a refresh the list is empty, because the page has forgotten the IDs, although the server still has the messages.

**Delete chat (bonus)** removes the history on the server and then the chat on the page. Deleting only the local copy would leave the messages in the RAM of the server, where nobody can reach them any more.

## Tests

`npm test` runs seven tests of the chat state without a browser and without AI.

In a real browser, with the server of number 01 and a fake Gemini server, all requests recorded:

| Test | Result |
|---|---|
| Two questions in chat A | Same ID in both requests |
| New chat B | Other ID, empty chat |
| Question in B | The request holds only this question and the ID of B, and the model gets nothing from A |
| Back to A, another question | Old texts are back, same ID as before |
| Open A while another chat waits for its answer | A stays usable, the answer appears only in the chat that asked |
| Server answers with 502 | Error visible, no answer added, question back in the field |
| Empty question, or only spaces | Nothing is sent |
| Delete B | `DELETE` with the ID of B, chat gone |
| Refresh the page | The list is empty |

With the real AI on 30 Dec 2026 (`gemini-3.5-flash-lite`). All requests with a good answer in this session: [requests.txt](evidence/requests.txt). For the last picture, the server was started with a wrong API key on purpose.

![Chat about JavaScript](evidence/chat-a.png)
![Second chat, which knows nothing about the first](evidence/chat-b.png)
![Back in the first chat](evidence/back-in-chat-a.png)
![The server fails](evidence/error-502.png)
