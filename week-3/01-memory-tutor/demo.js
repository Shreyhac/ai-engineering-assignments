// Runs the same short dialogue with all three kinds of memory and prints exactly what the model receives.
// npm run demo (needs the Gemini key, synthetic text only)
import { chatTurn } from "./services/chat.service.js";
import { stages } from "./services/memory/index.js";

const dialogue = [
  ["chat-A", "My preferred language is JavaScript. Answer with OK."],
  ["chat-A", "Which language do I prefer? Answer in one sentence."],
  ["chat-B", "Which language do I prefer? Answer in one sentence."],
];
const titles = {
  stateless: "STAGE 1: no memory",
  array: "STAGE 2: one array for everybody",
  map: "STAGE 3: one array for each conversation ID",
};
const oneLine = (text) => text.replace(/\s+/g, " ");

for (const [name, memory] of Object.entries(stages)) {
  console.log(`========== ${titles[name]} ==========`);
  for (const [id, prompt] of dialogue) {
    const { response, messages } = await chatTurn(memory, id, prompt);
    console.log(`\n${id}, sent to the model:`);
    for (const { role, content } of messages) console.log(`   ${role.padEnd(9)} ${role === "system" ? "(tutor rules)" : oneLine(content)}`);
    console.log(`${id}, answer: ${oneLine(response)}`);
  }
  console.log();
}
