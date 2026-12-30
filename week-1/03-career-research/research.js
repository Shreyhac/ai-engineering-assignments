import { agent } from "./agent.js";
import { buildRequest } from "./prompt.js";

const TIMEOUT_MS = 60_000;
const URL_PATTERN = /https?:\/\/[^\s<>()[\]"',]+/g;

// Reads what the search tool really returned: a list of { query, urls, error }.
function readSearches(messages) {
  const calls = new Map(messages.flatMap((message) => message.tool_calls ?? []).map((call) => [call.id, call]));

  return messages
    .filter((message) => message.type === "tool")
    .map((message) => {
      const query = calls.get(message.tool_call_id)?.args?.query;
      try {
        const { results = [], error } = JSON.parse(message.text);
        return { query, urls: results.map((result) => result.url), error };
      } catch {
        return { query, urls: [], error: message.text }; // for example: search limit reached
      }
    });
}

// The model could still write a link that was never found. Such a link is removed.
function removeUnknownLinks(text, knownUrls) {
  const withoutSlash = (url) => url.replace(/[.:;/]+$/, "");
  const known = new Set(knownUrls.map(withoutSlash));
  return text.replace(URL_PATTERN, (url) => (known.has(withoutSlash(url)) ? url : "(link removed: not in the search results)"));
}

// Runs the agent for one student. Returns the text (empty if there is no final answer),
// or null if there was no usable research.
export async function researchCareer(profile) {
  const { messages } = await agent.invoke(
    { messages: [{ role: "user", content: buildRequest(profile) }] },
    { signal: AbortSignal.timeout(TIMEOUT_MS) }
  );

  // The log proves that the tool really ran. It contains no keys.
  const searches = readSearches(messages);
  for (const { query, urls, error } of searches) {
    // Only the start of an error: the full text can contain folder names of this computer.
    const outcome = error ? `failed: ${error.split("\n")[0].slice(0, 80)}` : `${urls.length} results`;
    console.log(`[search] ${query ? `"${query}"` : "(no query)"} -> ${outcome}`);
    urls.forEach((url) => console.log(`         ${url}`));
  }

  // Without results every market claim would be a guess, so the text is not used.
  const urls = searches.flatMap((search) => search.urls);
  if (urls.length === 0) {
    console.log("[search] no results, the answer is not used");
    return null;
  }

  // The last message is normally the final answer. If the search limit stopped the agent, it is a tool message.
  const last = messages.at(-1);
  if (last.type !== "ai") return "";
  return removeUnknownLinks(last.text.trim(), urls);
}
