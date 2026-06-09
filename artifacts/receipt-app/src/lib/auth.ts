import { useState, useEffect } from "react";
import { apiFetch, getToken, setToken, clearToken, decodeJwtPayload } from "./api-client";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  plan: "free" | "pro" | "business";
  createdAt: string;
  avatar: string;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function tokenToUser(token: string): AuthUser | null {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  return {
    id: payload.userId as string,
    name: payload.name as string,
    email: payload.email as string,
    role: (payload.role as "admin" | "user") ?? "user",
    plan: (payload.plan as "free" | "pro" | "business") ?? "free",
    createdAt: typeof payload.createdAt === "string" ? payload.createdAt : typeof payload.iat === "number" ? new Date(payload.iat * 1000).toISOString() : new Date().toISOString(),
    avatar: getInitials((payload.name as string) ?? "?"),
  };
}

export function getSession(): AuthUser | null {
  const token = getToken();
  if (!token) return null;
  try {
    const user = tokenToUser(token);
    if (!user) return null;
    const payload = decodeJwtPayload(token);
    const exp = payload?.exp as number | undefined;
    if (exp && Date.now() / 1000 > exp) {
      clearToken();
      return null;
    }
    return user;
  } catch {
    clearToken();
    return null;
  }
}

interface SignInResponse {
  token: string;
  user: { id: string; name: string; email: string; role: string; plan: string; createdAt: string };
}

export async function signIn(
  email: string,
  password: string
): Promise<{ user: AuthUser } | { error: string }> {
  try {
    const res = await apiFetch<SignInResponse>("/auth/signin", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setToken(res.token);
    window.dispatchEvent(new Event("receiptai:auth"));
    const user = tokenToUser(res.token)!;
    return { user };
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Sign in failed" };
  }
}

export async function signUp(
  name: string,
  email: string,
  password: string
): Promise<{ user: AuthUser } | { error: string }> {
  try {
    const res = await apiFetch<SignInResponse>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
    setToken(res.token);
    window.dispatchEvent(new Event("receiptai:auth"));
    const user = tokenToUser(res.token)!;
    return { user };
  } catch (e: unknown) {
    return { error: e instanceof Error ? e.message : "Sign up failed" };
  }
}

export function signOut() {
  clearToken();
  window.dispatchEvent(new Event("receiptai:auth"));
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(getSession);
  useEffect(() => {
    const handler = () => setUser(getSession());
    window.addEventListener("receiptai:auth", handler);
    return () => window.removeEventListener("receiptai:auth", handler);
  }, []);
  return { user, isAdmin: user?.role === "admin", isLoggedIn: !!user };
}
