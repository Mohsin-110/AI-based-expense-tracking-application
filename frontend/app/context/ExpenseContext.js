// app/context/ExpenseContext.js
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { fetchExpenses, addExpense, deleteExpense } from '../services/apiService';
import { todayStr, currentMonthStr, totalAmount } from '../utils/helpers';

const ExpenseContext = createContext(null);

export function ExpenseProvider({ children }) {
  const { token } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load expenses when token changes
  useEffect(() => {
    if (token) loadExpenses();
    else setExpenses([]);
  }, [token]);

  const loadExpenses = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await fetchExpenses(token);
      setExpenses(data);
    } catch (e) {
      console.error('Load expenses error:', e);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const addNewExpense = useCallback(async (expenseData) => {
    if (!token) return;
    try {
      const saved = await addExpense(token, expenseData);
      setExpenses((prev) => [saved, ...prev]);
      return saved;
    } catch (e) {
      // Fallback: save locally if backend unavailable
      const local = {
        ...expenseData,
        _id: `local-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => [local, ...prev]);
      return local;
    }
  }, [token]);

  const addMultipleExpenses = useCallback(async (expensesArray) => {
    const saved = [];
    for (const e of expensesArray) {
      const result = await addNewExpense(e);
      saved.push(result);
    }
    return saved;
  }, [addNewExpense]);

  const removeExpense = useCallback(async (id) => {
    if (!token) return;
    try {
      await deleteExpense(token, id);
      setExpenses((prev) => prev.filter((e) => e._id !== id));
    } catch (e) {
      setExpenses((prev) => prev.filter((e) => e._id !== id));
    }
  }, [token]);

  // Derived data
  const todayExpenses = expenses.filter((e) => e.date?.startsWith(todayStr()));
  const monthExpenses = expenses.filter((e) => e.date?.startsWith(currentMonthStr()));

  return (
    <ExpenseContext.Provider value={{
      expenses,
      loading,
      loadExpenses,
      addNewExpense,
      addMultipleExpenses,
      removeExpense,
      todayExpenses,
      monthExpenses,
      todayTotal: totalAmount(todayExpenses),
      monthTotal: totalAmount(monthExpenses),
      grandTotal: totalAmount(expenses),
    }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  return useContext(ExpenseContext);
}
