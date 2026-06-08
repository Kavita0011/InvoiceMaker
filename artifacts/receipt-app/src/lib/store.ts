import { useState, useEffect, useCallback } from "react";
import { ReceiptData } from "./types";
import { apiFetch, getToken } from "./api-client";

const LOCAL_KEY = "receiptai_expenses";

function loadLocal(): ReceiptData[] {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? (JSON.parse(raw) as ReceiptData[]) : [];
  } catch {
    return [];
  }
}

function saveLocal(data: ReceiptData[]) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<ReceiptData[]>(loadLocal);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    apiFetch<ReceiptData[]>("/receipts")
      .then((data) => {
        setExpenses(data);
        saveLocal(data);
      })
      .catch(() => { /* keep localStorage data on network failure */ })
      .finally(() => setLoading(false));
  }, []);

  const saveExpense = useCallback(async (expense: ReceiptData) => {
    const token = getToken();
    if (token) {
      try {
        await apiFetch<ReceiptData>("/receipts", {
          method: "POST",
          body: JSON.stringify(expense),
        });
        const updated = await apiFetch<ReceiptData[]>("/receipts");
        setExpenses(updated);
        saveLocal(updated);
        return;
      } catch { /* fall through to local */ }
    }
    const updated = [expense, ...expenses];
    setExpenses(updated);
    saveLocal(updated);
  }, [expenses]);

  const deleteExpense = useCallback(async (id: string) => {
    const token = getToken();
    if (token) {
      try {
        await apiFetch(`/receipts/${id}`, { method: "DELETE" });
        const updated = expenses.filter((e) => e.id !== id);
        setExpenses(updated);
        saveLocal(updated);
        return;
      } catch { /* fall through to local */ }
    }
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    saveLocal(updated);
  }, [expenses]);

  return { expenses, loading, saveExpense, deleteExpense };
}
