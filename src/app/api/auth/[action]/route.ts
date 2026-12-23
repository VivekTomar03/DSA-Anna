import { body, route, text } from "@/lib/api";
import { endSession, startSession } from "@/lib/auth";
import { hashPassword, newId, verifyPassword } from "@/lib/crypto";
import { ApiError } from "@/lib/errors";
import { store } from "@/lib/store";
import type { User } from "@/lib/types";

// Slows down password guessing. Kept in memory, per server process.
const failures = new Map<string, { count: number; until: number }>();
const WINDOW = 10 * 60_000;

function newUser(name: string, email: string, passwordHash: string): User {
  return {
    id: newId(),
    email,
    name,
    passwordHash,
    createdAt: new Date().toISOString(),
    profile: { experience: "student", language: "javascript", level: "beginner", summary: "", summarySource: "" },
    ai: { provider: "off", model: "", lang: "hinglish", keys: {} },
  };
}

export const POST = route(async (request, { action }) => {
  if (action === "logout") {
    await endSession();
    return { ok: true };
  }

  const data = await body(request, 5_000);
  const email = text(data.email, "Email", 200, 3).toLowerCase();
  const password = typeof data.password === "string" ? data.password : "";

  if (action === "signup") {
    const name = text(data.name, "Name", 60, 2);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, "Enter a valid email address.");
    if (password.length < 8 || password.length > 128) throw new ApiError(400, "Use a password of 8 to 128 characters.");
    const user = newUser(name, email, await hashPassword(password));
    await store.update<User>("users", { email }, (existing) => {
      if (existing) throw new ApiError(409, "An account with this email already exists. Sign in instead.");
      return user;
    });
    await startSession(user.id, request);
    return { ok: true };
  }

  if (action === "login") {
    const failed = failures.get(email);
    if (failed && failed.count >= 8 && failed.until > Date.now()) {
      throw new ApiError(429, "Too many wrong attempts. Try again in a few minutes.");
    }
    const user = await store.findOne<User>("users", { email });
    if (!user || password.length > 128 || !(await verifyPassword(password, user.passwordHash))) {
      const count = failed && failed.until > Date.now() ? failed.count + 1 : 1;
      failures.set(email, { count, until: Date.now() + WINDOW });
      throw new ApiError(401, "Email or password is not right.");
    }
    failures.delete(email);
    await startSession(user.id, request);
    return { ok: true };
  }

  throw new ApiError(404, "Unknown action.");
});
