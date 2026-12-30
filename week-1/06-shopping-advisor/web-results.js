const URL_PATTERN = /https?:\/\/[^\s<>()[\]"',]+/g;

// Reads what the web search really returned: a list of { query, urls, error }.
export function readSearches(messages) {
  const calls = new Map(messages.flatMap((message) => message.tool_calls ?? []).map((call) => [call.id, call]));

  return messages
    .filter((message) => message.type === "tool" && calls.get(message.tool_call_id)?.name === "tavily_search")
    .map((message) => {
      const query = calls.get(message.tool_call_id).args.query;
      try {
        const { results = [], error } = JSON.parse(message.text);
        return { query, urls: results.map((result) => result.url), error };
      } catch {
        return { query, urls: [], error: message.text }; // for example: search limit reached
      }
    });
}

// The model could still write a link that was never found. Such a link is removed.
export function removeUnknownLinks(text, knownUrls) {
  const withoutEnd = (url) => url.replace(/[.:;/]+$/, "");
  const known = new Set(knownUrls.map(withoutEnd));
  return text.replace(URL_PATTERN, (url) => (known.has(withoutEnd(url)) ? url : "(link removed: not in the search results)"));
}
