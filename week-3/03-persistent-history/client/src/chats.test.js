// Tests the chat state without a browser and without any AI: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { createChat, failTurn, finishTurn, fromServer, setDraft, setMessages, startTurn } from "./chats.js";

const twoChats = () => ({ a: createChat("a"), b: createChat("b") });
const texts = (chat) => chat.messages.map((message) => message.content);

test("every new chat has its own ID and no messages", () => {
  const [one, two] = [createChat(), createChat()];
  assert.notEqual(one.id, two.id);
  assert.match(one.id, /^[0-9a-f-]{36}$/);
  assert.deepEqual(one.messages, []);
});

test("an answer goes to the chat that asked, also when both chats are waiting", () => {
  let chats = startTurn(startTurn(twoChats(), "a", "Question A"), "b", "Question B");
  chats = finishTurn(chats, "b", "Answer B");
  assert.equal(chats.a.pending, true);
  chats = finishTurn(chats, "a", "Answer A");
  assert.deepEqual(texts(chats.a), ["Question A", "Answer A"]);
  assert.deepEqual(texts(chats.b), ["Question B", "Answer B"]);
});

test("a failed request shows an error, adds no answer and gives the question back", () => {
  const chats = failTurn(startTurn(twoChats(), "a", "Question A"), "a", "The AI could not answer");
  assert.deepEqual(chats.a, { ...createChat("a"), draft: "Question A", error: "The AI could not answer" });
});

test("text that was typed while waiting is not lost after an error", () => {
  const waiting = setDraft(startTurn(twoChats(), "a", "Question A"), "a", "Next question");
  assert.equal(failTurn(waiting, "a", "Error").a.draft, "Question A\nNext question");
});

test("the first question stays the title", () => {
  let chats = finishTurn(startTurn(twoChats(), "a", "First"), "a", "Answer");
  chats = failTurn(startTurn(chats, "a", "Second"), "a", "Error");
  assert.equal(chats.a.title, "First");
  assert.deepEqual(texts(chats.a), ["First", "Answer"]);
});

test("a saved chat has a title first, and its messages after opening it", () => {
  let chats = fromServer([{ id: "a", title: "Closures", updatedAt: "2026-12-30T00:00:00Z" }]);
  assert.equal(chats.a.title, "Closures");
  assert.equal(chats.a.loaded, false);
  chats = setMessages(chats, "a", [{ role: "user", content: "Closures" }, { role: "assistant", content: "Answer" }]);
  assert.equal(chats.a.loaded, true);
  assert.deepEqual(texts(chats.a), ["Closures", "Answer"]);
});

test("the old state is not changed", () => {
  const before = twoChats();
  startTurn(before, "a", "Question");
  assert.deepEqual(before, twoChats());
});
