import { useState, useEffect } from "react";
import { ReceiptData } from "./types";

const STORAGE_KEY = "receiptai_expenses";

const MOCK_SEED_DATA: ReceiptData[] = [
  {
    id: "rec_1",
    date: new Date().toISOString().split("T")[0],
    merchant: "Starbucks",
    category: "Food",
    items: [
      { description: "Latte", qty: 2, unitPrice: 150, total: 300 },
      { description: "Croissant", qty: 1, unitPrice: 150, total: 150 },
    ],
    subtotal: 450,
    tax: 22.5,
    total: 472.5,
    paymentMode: "Card",
    source: "generated",
    createdAt: new Date().toISOString(),
  },
  {
    id: "rec_2",
    date: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    merchant: "Shell Gas Station",
    category: "Travel",
    items: [
      { description: "Regular Unleaded", qty: 40, unitPrice: 100, total: 4000 },
    ],
    subtotal: 4000,
    tax: 0,
    total: 4000,
    paymentMode: "UPI",
    source: "parsed",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

export function useExpenses() {
  const [expenses, setExpenses] = useState<ReceiptData[]>(() => {
    try {
      const item = window.localStorage.getItem(STORAGE_KEY);
      if (item) {
        return JSON.parse(item);
      } else {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_SEED_DATA));
        return MOCK_SEED_DATA;
      }
    } catch (error) {
      console.warn("Error reading localStorage", error);
      return MOCK_SEED_DATA;
    }
  });

  const saveExpense = (expense: ReceiptData) => {
    const updated = [expense, ...expenses];
    setExpenses(updated);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const deleteExpense = (id: string) => {
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  return {
    expenses,
    saveExpense,
    deleteExpense,
  };
}
