import "server-only";
import { ApiError } from "./errors";

type Params = Record<string, string>;
type Handler = (request: Request, params: Params) => Promise<unknown>;

/** Browsers send Origin on cross-site POSTs; reject any that is not this site. */
function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Wraps a route handler: origin check, JSON reply, and errors turned into `{ error }`. */
export function route(handler: Handler) {
  return async (request: Request, context: { params: Promise<Params> }) => {
    try {
      if (request.method !== "GET" && !sameOrigin(request)) {
        throw new ApiError(403, "This request came from another site.");
      }
      const result = await handler(request, (await context?.params) ?? {});
      return Response.json(result ?? { ok: true });
    } catch (error) {
      if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status });
      console.error(error);
      return Response.json({ error: "Something went wrong on the server." }, { status: 500 });
    }
  };
}

export async function body(request: Request, maxBytes = 200_000): Promise<Record<string, unknown>> {
  const tooBig = new ApiError(413, "That is too large to send.");
  if (Number(request.headers.get("content-length") ?? 0) > maxBytes) throw tooBig;
  const raw = await request.text();
  if (raw.length > maxBytes) throw tooBig;
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
  } catch {
    // handled below
  }
  throw new ApiError(400, "The request body is not valid JSON.");
}

export function text(value: unknown, label: string, max: number, min = 0): string {
  const result = typeof value === "string" ? value.trim() : "";
  if (result.length < min) throw new ApiError(400, min > 1 ? `${label} needs at least ${min} characters.` : `${label} is required.`);
  if (result.length > max) throw new ApiError(400, `${label} is too long (max ${max} characters).`);
  return result;
}

export function pick<T extends string>(value: unknown, allowed: readonly T[], label: string): T {
  if (typeof value === "string" && (allowed as readonly string[]).includes(value)) return value as T;
  throw new ApiError(400, `${label} must be one of: ${allowed.join(", ")}.`);
}
