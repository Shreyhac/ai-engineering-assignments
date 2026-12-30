// Sends real requests to the running server and prints the answers.
// Start the server first (npm start), then run this in a second terminal: npm run test:api
// It creates its own goals and deletes everything again at the end.
const API = `http://localhost:${process.env.PORT || 8082}/api`;

async function call(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}

const inDays = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const short = (text, max = 160) => (text.length > max ? `${text.slice(0, max).replaceAll("\n", " | ")}...` : text);
let number = 0;
function show(name, expected, { status, data }, details = "") {
  const ok = status === expected ? "OK " : "BAD";
  console.log(`${ok} ${++number}. ${name}\n       HTTP ${status} ${data?.error ?? details}\n`);
}

const goalIds = [];
async function addGoal(deadline) {
  const { data } = await call("POST", "/goals", {
    subject: "React", topics: ["Hooks", "Routing", "Redux"], deadline, hoursPerDay: 1.5, proficiency: "Beginner",
  });
  goalIds.push(data._id);
  return data;
}
const countPlans = async () => (await call("GET", "/plans")).data.filter((plan) => goalIds.includes(plan.goalId?._id)).length;

const goal = await addGoal(inDays(4));
const goalId = goal._id;

// Preview and regenerate
const first = await call("POST", "/plans/preview", { goalId });
show("Preview: deadline in four days, 1.5 hours a day", 200, first, `days: ${first.data.days}, availableHours: ${first.data.availableHours}`);
console.log(`${first.data.generatedPlan}\n`);
const second = await call("POST", "/plans/preview", { goalId });
show("Make a new preview", 200, second, `another text: ${second.data.generatedPlan !== first.data.generatedPlan}, saved plans: ${await countPlans()}`);

// Confirm
const { goalVersion, generatedPlan, previewId } = second.data;
const confirmed = await call("POST", "/plans/confirm", { goalId, goalVersion, generatedPlan, previewId });
show("Confirm the preview", 201, confirmed, `source: ${confirmed.data.source}, right goal: ${confirmed.data.goalId === goalId}, saved plans: ${await countPlans()}`);
const again = await call("POST", "/plans/confirm", { goalId, goalVersion, generatedPlan, previewId });
show("Confirm the same preview again (bonus)", 200, again, `same plan: ${again.data._id === confirmed.data._id}, saved plans: ${await countPlans()}`);

// The goal changes after the preview
await call("PATCH", `/goals/${goalId}`, { hoursPerDay: 3 });
show("Confirm a preview after the goal was edited", 409, await call("POST", "/plans/confirm", { goalId, goalVersion: first.data.goalVersion, generatedPlan }));

// Dates
const today = await addGoal(inDays(0));
const oneDay = await call("POST", "/plans/preview", { goalId: today._id });
show("Deadline today", 200, oneDay, `days: ${oneDay.data.days}, plan: ${short(oneDay.data.generatedPlan ?? "")}`);
show("Deadline yesterday", 400, await call("POST", "/plans/preview", { goalId: (await addGoal(inDays(-1)))._id }));
show("31 days", 400, await call("POST", "/plans/preview", { goalId: (await addGoal(inDays(30)))._id }));

// Wrong input
show("Invalid ID", 400, await call("POST", "/plans/preview", { goalId: "123" }));
show("Unknown ID", 404, await call("POST", "/plans/preview", { goalId: "0".repeat(24) }));
show("Confirm an empty plan", 400, await call("POST", "/plans/confirm", { goalId, goalVersion, generatedPlan: "  " }));
show("Confirm a plan with 50,001 characters", 400, await call("POST", "/plans/confirm", { goalId, goalVersion, generatedPlan: "x".repeat(50_001) }));
console.log(`Saved plans at the end: ${await countPlans()}`);

// Clean up
for (const plan of (await call("GET", "/plans")).data) {
  if (goalIds.includes(plan.goalId?._id)) await call("DELETE", `/plans/${plan._id}`);
}
for (const id of goalIds) await call("DELETE", `/goals/${id}`);
