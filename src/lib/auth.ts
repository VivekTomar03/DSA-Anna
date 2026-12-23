import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sameString, sign } from "./crypto";
import { ApiError } from "./errors";
import { store } from "./store";
import type { User } from "./types";

const COOKIE = "td_session";
const DAYS = 30;

export async function startSession(userId: string, request: Request) {
  const expires = Date.now() + DAYS * 86_400_000;
  const payload = `${userId}.${expires}`;
  const https =
    new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: https,
    path: "/",
    expires: new Date(expires),
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [userId, expires, signature] = token.split(".");
  if (!userId || !expires || !signature) return null;
  if (!sameString(signature, sign(`${userId}.${expires}`)) || Number(expires) < Date.now()) return null;
  return store.findOne<User>("users", { id: userId });
}

/** For pages: sends signed-out visitors to the login screen. */
export async function pageUser(): Promise<User> {
  return (await currentUser()) ?? redirect("/login");
}

/** For API routes. */
export async function apiUser(): Promise<User> {
  const user = await currentUser();
  if (!user) throw new ApiError(401, "Please sign in again.");
  return user;
}
