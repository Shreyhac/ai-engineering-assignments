export async function api(path, method = "GET", body) {
  const res = await fetch("/api" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 204) return null;

  // If the server is not running, Vite answers with a page instead of JSON.
  const data = await res.json().catch(() => ({ error: "The server does not answer. Is it running?" }));
  if (!res.ok) {
    const error = new Error(data.error || "The request failed");
    error.status = res.status;
    throw error;
  }
  return data;
}
