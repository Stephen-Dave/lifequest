/** A failed request, with a message to show and any field errors from the API. */
export class ApiError extends Error {
  constructor(status, message, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Calls the API and returns its data. `body` is sent as JSON, and `file` as it is. */
export async function api(path, { method = 'GET', body, file } = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      // The browser fills in the type of a file.
      body: body ? JSON.stringify(body) : file,
    });
  } catch {
    throw new ApiError(0, 'LifeQuest could not be reached. Check your connection and try again.');
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    throw new ApiError(
      res.status,
      data?.error?.message ?? 'Something went wrong. Please try again.',
      data?.error?.fields,
    );
  }
  return data;
}
