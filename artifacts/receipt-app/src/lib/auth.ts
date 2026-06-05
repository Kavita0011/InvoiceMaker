import { useState, useEffect } from "react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  plan: "free" | "pro" | "business";
  createdAt: string;
  avatar: string;
}

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "admin" | "user";
  plan: "free" | "pro" | "business";
  createdAt: string;
}

const ACCOUNTS_KEY = "receiptai:accounts";
const SESSION_KEY = "receiptai:session";

const SEED_ACCOUNTS: StoredAccount[] = [
  {
    id: "admin-001",
    name: "Admin",
    email: "admin@receiptai.com",
    password: "admin123",
    role: "admin",
    plan: "business",
    createdAt: "2024-01-01T00:00:00Z",
  },
  {
    id: "demo-001",
    name: "Arjun Mehta",
    email: "demo@receiptai.com",
    password: "demo123",
    role: "user",
    plan: "pro",
    createdAt: "2024-03-15T00:00:00Z",
  },
];

function initAccounts(): StoredAccount[] {
  const raw = localStorage.getItem(ACCOUNTS_KEY);
  if (raw) return JSON.parse(raw) as StoredAccount[];
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(SEED_ACCOUNTS));
  return SEED_ACCOUNTS;
}

function saveAccounts(accounts: StoredAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function toAuthUser(a: StoredAccount): AuthUser {
  return {
    id: a.id,
    name: a.name,
    email: a.email,
    role: a.role,
    plan: a.plan,
    createdAt: a.createdAt,
    avatar: getInitials(a.name),
  };
}

export function signIn(email: string, password: string): { user: AuthUser } | { error: string } {
  const accounts = initAccounts();
  const account = accounts.find(
    (a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password
  );
  if (!account) return { error: "Invalid email or password." };
  const user = toAuthUser(account);
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("receiptai:auth"));
  return { user };
}

export function signUp(
  name: string,
  email: string,
  password: string
): { user: AuthUser } | { error: string } {
  const accounts = initAccounts();
  if (accounts.find((a) => a.email.toLowerCase() === email.toLowerCase())) {
    return { error: "An account with this email already exists." };
  }
  const newAccount: StoredAccount = {
    id: `user-${Date.now()}`,
    name,
    email,
    password,
    role: "user",
    plan: "free",
    createdAt: new Date().toISOString(),
  };
  accounts.push(newAccount);
  saveAccounts(accounts);
  const user = toAuthUser(newAccount);
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("receiptai:auth"));
  return { user };
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event("receiptai:auth"));
}

export function getSession(): AuthUser | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  return JSON.parse(raw) as AuthUser;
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
