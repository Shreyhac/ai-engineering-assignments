// Tests the lookup and the tool without any AI: npm run unit
import assert from "node:assert/strict";
import { test } from "node:test";
import { findInformation, getUniversityInformation } from "./tools.js";

test("finds a topic, with other capitals and extra spaces too", () => {
  assert.equal(findInformation("fees").information, "The semester fee payment deadline is December 5.");
  assert.equal(findInformation("  Library ").found, true);
});

test("says not found for an unknown topic and lists the known ones", () => {
  const result = findInformation("hostel");
  assert.equal(result.found, false);
  assert.equal(result.availableTopics.length, 6);
});

test("the tool returns the same result as text", async () => {
  const result = JSON.parse(await getUniversityInformation.invoke({ topic: "attendance" }));
  assert.match(result.information, /75%/);
});

test("the tool refuses a wrong input type", async () => {
  await assert.rejects(getUniversityInformation.invoke({ topic: 42 }));
  await assert.rejects(getUniversityInformation.invoke({}));
});
