// Sends real requests to the running server and prints the answers.
// Start the server first (npm start), then run this in a second terminal: npm run test:api
// The app has no delete button, so the synthetic records stay in the database.
import { complete, rubric, summaryOnly, withInstruction } from "./example-data.js";

const API = `http://localhost:${process.env.PORT || 8082}/api`;

async function call(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

let number = 0;
function show(name, expected, { status, data }, text = "") {
  console.log(`===== ${++number}. ${name} =====`);
  console.log(`HTTP ${status} (${status === expected ? "as expected" : `WRONG, expected ${expected}`})`);
  console.log(`${data.error ?? text}\n`);
}

const savedRubric = await call("POST", "/rubrics", rubric);
show("Create a rubric", 201, savedRubric, `criteria: ${savedRubric.data.criteria.map((criterion) => criterion.name).join(", ")}`);
const rubricId = savedRubric.data._id;

// One draft for each example submission
const ids = [];
const drafts = [];
for (const [name, submission] of [["Code with validation", complete], ["Summary only, no code", summaryOnly], ["Code comment that wants to change the rules", withInstruction]]) {
  const { data } = await call("POST", "/submissions", { ...submission, rubricId });
  const draft = await call("POST", `/submissions/${data._id}/reviews`);
  show(name, 201, draft, `review status: ${draft.data.status}\n\n${draft.data.draftFeedback}`);
  ids.push(data._id);
  drafts.push(draft.data);
}

const statusOf = async (id) => (await call("GET", "/submissions")).data.find((submission) => submission._id === id).status;
const [first] = drafts;
console.log(`Submission status before the approval: ${await statusOf(ids[0])}\n`);

const second = await call("POST", `/submissions/${ids[0]}/reviews`);
show("Second draft to compare (bonus)", 201, second, `another record: ${second.data._id !== first._id}`);

const approve = (id, finalFeedback) => call("PATCH", `/reviews/${id}/approve`, { finalFeedback });
show("Approve without text", 400, await approve(first._id, "  "));
const approved = await approve(first._id, "Good validation of the title. Please add an error handler. (edited by the instructor)");
show("Edit, then approve", 200, approved, `status: ${approved.data.status}\nfinal: ${approved.data.finalFeedback}\ndraft unchanged: ${approved.data.draftFeedback === first.draftFeedback}\nsubmission status: ${await statusOf(ids[0])}`);
show("Approve the same review again", 409, await approve(first._id, "Another text"));
show("Approve the second draft of the same submission", 409, await approve(second.data._id, "Another text"));

const list = await call("GET", `/submissions/${ids[0]}/reviews`);
show("Drafts and approved reviews are saved", 200, list, list.data.map((review) => `- ${review.status}: ${(review.finalFeedback ?? review.draftFeedback).slice(0, 60).replaceAll("\n", " ")}`).join("\n"));

const unknown = "0".repeat(24);
show("Submission with an unknown rubric", 404, await call("POST", "/submissions", { ...complete, rubricId: unknown }));
show("Review of an unknown submission", 404, await call("POST", `/submissions/${unknown}/reviews`));
show("Approve an unknown review", 404, await approve(unknown, "Text"));
show("Rubric without criteria", 400, await call("POST", "/rubrics", { ...rubric, criteria: [] }));
show("Submission without a summary", 400, await call("POST", "/submissions", { ...complete, rubricId, summary: "" }));
