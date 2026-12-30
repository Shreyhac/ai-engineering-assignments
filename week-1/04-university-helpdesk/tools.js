import { tool } from "langchain";
import { z } from "zod";
import { topics, universityInformation } from "./data.js";

// A normal JavaScript lookup. It knows nothing about AI.
export function findInformation(topic) {
  const wanted = topic.trim().toLowerCase();
  const entry = universityInformation.find((item) => item.topic === wanted);
  if (entry) return { found: true, ...entry };
  // The list of topics lets the model correct a wrong word such as "exams".
  return { found: false, topic: wanted, message: "There is no information about this topic.", availableTopics: topics };
}

// The same lookup, wrapped so that the model can ask for it. Zod checks what the model sends.
export const getUniversityInformation = tool(
  ({ topic }) => {
    const result = findInformation(topic);
    console.log(`[tool] get_university_information("${topic}") -> ${result.found ? result.information : "not found"}`);
    return JSON.stringify(result);
  },
  {
    name: "get_university_information",
    description: "Returns the official university policy for ONE topic. For several topics, call it once for each topic.",
    schema: z.object({
      topic: z.string().trim().min(1).max(100).describe(`The topic to look up. Topics with information: ${topics.join(", ")}`),
    }),
  }
);
