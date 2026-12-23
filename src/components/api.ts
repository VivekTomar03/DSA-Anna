"use client";

/** JSON request to this app's API. Throws an Error carrying the server's message. */
export async function post<T = { ok: true }>(url: string, data?: unknown, method = "POST"): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: data === undefined ? undefined : { "content-type": "application/json" },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
  } catch {
    throw new Error("Could not reach the server. Check your connection.");
  }
  const json = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) throw new Error(json.error || "The request failed.");
  return json as T;
}

export const get = <T>(url: string) => post<T>(url, undefined, "GET");

export const message = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong.");
