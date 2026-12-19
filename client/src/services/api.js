export async function request(path = "", method = "GET", data) {
  const response = await fetch("/api/applications" + path, {
    method,
    ...(data && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }),
  });
  if (response.status === 204) return;
  const body = await response.json().catch(() => null);
  if (!response.ok || !body)
    throw new Error(
      body?.fields
        ? Object.values(body.fields).join(". ")
        : body?.message ||
            "Could not reach the API. Check that the server is running.",
    );
  return body;
}
