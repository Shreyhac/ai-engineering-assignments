// Tests the memory without any AI: npm test
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { stages } from "./services/memory/index.js";

process.env.GEMINI_API_KEY ||= "not-used-in-these-tests";
const { chatTurn } = await import("./services/chat.service.js");

const { stateless, array, map } = stages;
beforeEach(() => {
  array.clearHistory();
  map.clearHistory("a");
  map.clearHistory("b");
});

test("stateless: nothing is kept", () => {
  stateless.saveTurn("a", "Hi", "Hello");
  assert.deepEqual(stateless.getHistory("a"), []);
});

test("array: chat B sees what was said in chat A", () => {
  array.saveTurn("a", "I like JavaScript", "Good");
  assert.equal(array.getHistory("b")[0].content, "I like JavaScript");
});

test("map: every chat has its own history, in the right order", () => {
  map.saveTurn("a", "I like JavaScript", "Good");
  map.saveTurn("b", "I like Python", "Nice");
  map.saveTurn("a", "Thanks", "Welcome");
  assert.deepEqual(map.getHistory("a").map((message) => message.content), ["I like JavaScript", "Good", "Thanks", "Welcome"]);
  assert.deepEqual(map.getHistory("b"), [{ role: "user", content: "I like Python" }, { role: "assistant", content: "Nice" }]);
});

test("map: clearing A does not change B, and an unknown ID is empty", () => {
  map.saveTurn("a", "One", "Two");
  map.saveTurn("b", "Three", "Four");
  map.clearHistory("a");
  assert.deepEqual(map.getHistory("a"), []);
  assert.equal(map.getHistory("b").length, 2);
  assert.deepEqual(map.getHistory("never-used"), []);
});

test("map: changing the returned list does not change the memory", () => {
  map.saveTurn("a", "One", "Two");
  map.getHistory("a").push({ role: "user", content: "extra" });
  assert.equal(map.getHistory("a").length, 2);
});

test("a turn sends rules, history and the new question once, and saves both messages", async () => {
  await chatTurn(map, "a", "First", async () => "Answer 1");
  const { messages } = await chatTurn(map, "a", "Second", async () => "Answer 2");
  assert.deepEqual(messages.map((message) => message.role), ["system", "user", "assistant", "user"]);
  assert.deepEqual(messages.slice(1).map((message) => message.content), ["First", "Answer 1", "Second"]);
  assert.equal(map.getHistory("a").length, 4);
});

test("a failed model call saves nothing", async () => {
  await chatTurn(map, "a", "First", async () => "Answer 1");
  await assert.rejects(chatTurn(map, "a", "Second", async () => { throw new Error("no answer"); }));
  assert.equal(map.getHistory("a").length, 2);
});
