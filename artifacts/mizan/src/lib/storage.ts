import { useEffect, useState } from "react";

export type Category = "Food" | "Coffee" | "Transport" | "Study" | "Subscriptions" | "Shopping" | "Entertainment" | "Other";

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  isRecurring: boolean;
}

export interface Income {
  monthlyIncome: number;
  month: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
}

export interface RecurringExpense {
  id: string;
  name: string;
  amount: number;
  category: Category;
  dayOfMonth: number;
}

const STORAGE_KEYS = {
  EXPENSES: "mizan_expenses",
  INCOME: "mizan_income",
  GOALS: "mizan_goals",
  RECURRING: "mizan_recurring",
  HAS_SEEDED: "mizan_seeded",
};

export const getExpenses = (): Expense[] => {
  const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
  return data ? JSON.parse(data) : [];
};

export const saveExpense = (expense: Expense) => {
  const expenses = getExpenses();
  expenses.push(expense);
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  window.dispatchEvent(new Event('mizan_data_change'));
};

export const deleteExpense = (id: string) => {
  const expenses = getExpenses().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  window.dispatchEvent(new Event('mizan_data_change'));
};

export const getIncome = (): Income[] => {
  const data = localStorage.getItem(STORAGE_KEYS.INCOME);
  return data ? JSON.parse(data) : [];
};

export const saveIncome = (income: Income) => {
  const incomes = getIncome();
  const existingIndex = incomes.findIndex(i => i.month === income.month);
  if (existingIndex >= 0) {
    incomes[existingIndex] = income;
  } else {
    incomes.push(income);
  }
  localStorage.setItem(STORAGE_KEYS.INCOME, JSON.stringify(incomes));
  window.dispatchEvent(new Event('mizan_data_change'));
};

export const getGoals = (): SavingsGoal[] => {
  const data = localStorage.getItem(STORAGE_KEYS.GOALS);
  return data ? JSON.parse(data) : [];
};

export const saveGoal = (goal: SavingsGoal) => {
  const goals = getGoals();
  const existingIndex = goals.findIndex(g => g.id === goal.id);
  if (existingIndex >= 0) {
    goals[existingIndex] = goal;
  } else {
    goals.push(goal);
  }
  localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  window.dispatchEvent(new Event('mizan_data_change'));
};

export const deleteGoal = (id: string) => {
  const goals = getGoals().filter(g => g.id !== id);
  localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  window.dispatchEvent(new Event('mizan_data_change'));
};

export const getRecurring = (): RecurringExpense[] => {
  const data = localStorage.getItem(STORAGE_KEYS.RECURRING);
  return data ? JSON.parse(data) : [];
};

export const saveRecurring = (recurring: RecurringExpense) => {
  const list = getRecurring();
  list.push(recurring);
  localStorage.setItem(STORAGE_KEYS.RECURRING, JSON.stringify(list));
  window.dispatchEvent(new Event('mizan_data_change'));
};

export const deleteRecurring = (id: string) => {
  const list = getRecurring().filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.RECURRING, JSON.stringify(list));
  window.dispatchEvent(new Event('mizan_data_change'));
};

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-DZ', {
    style: 'currency',
    currency: 'DZD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace('DZD', '').trim() + ' DZD';
};

export const useMizanData = () => {
  const [data, setData] = useState({
    expenses: getExpenses(),
    income: getIncome(),
    goals: getGoals(),
    recurring: getRecurring(),
  });

  useEffect(() => {
    const handleStorageChange = () => {
      setData({
        expenses: getExpenses(),
        income: getIncome(),
        goals: getGoals(),
        recurring: getRecurring(),
      });
    };

    window.addEventListener('mizan_data_change', handleStorageChange);
    return () => window.removeEventListener('mizan_data_change', handleStorageChange);
  }, []);

  return data;
};

export const seedInitialData = () => {
  if (localStorage.getItem(STORAGE_KEYS.HAS_SEEDED)) return;

  const currentMonth = new Date().toISOString().slice(0, 7);
  
  const incomes: Income[] = [{ month: currentMonth, monthlyIncome: 25000 }];
  localStorage.setItem(STORAGE_KEYS.INCOME, JSON.stringify(incomes));

  const goals: SavingsGoal[] = [
    { id: '1', name: 'New Laptop', targetAmount: 80000, currentAmount: 12000, deadline: new Date(Date.now() + 180*24*60*60*1000).toISOString() },
    { id: '2', name: 'Emergency Fund', targetAmount: 30000, currentAmount: 8500, deadline: new Date(Date.now() + 365*24*60*60*1000).toISOString() }
  ];
  localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));

  const recurring: RecurringExpense[] = [
    { id: 'r1', name: 'Internet', amount: 2000, category: 'Subscriptions', dayOfMonth: 5 },
    { id: 'r2', name: 'Netflix', amount: 800, category: 'Subscriptions', dayOfMonth: 12 },
    { id: 'r3', name: 'Gym', amount: 3000, category: 'Other', dayOfMonth: 1 }
  ];
  localStorage.setItem(STORAGE_KEYS.RECURRING, JSON.stringify(recurring));

  const expenses: Expense[] = [
    { id: 'e1', amount: 150, category: 'Coffee', description: 'Morning coffee', date: new Date(Date.now() - 2*60*60*1000).toISOString(), isRecurring: false },
    { id: 'e2', amount: 450, category: 'Food', description: 'Lunch at campus', date: new Date(Date.now() - 24*60*60*1000).toISOString(), isRecurring: false },
    { id: 'e3', amount: 50, category: 'Transport', description: 'Bus ticket', date: new Date(Date.now() - 48*60*60*1000).toISOString(), isRecurring: false },
    { id: 'e4', amount: 1200, category: 'Study', description: 'Printed materials', date: new Date(Date.now() - 72*60*60*1000).toISOString(), isRecurring: false },
    { id: 'e5', amount: 300, category: 'Coffee', description: 'Coffee with friends', date: new Date(Date.now() - 4*24*60*60*1000).toISOString(), isRecurring: false },
  ];
  localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));

  localStorage.setItem(STORAGE_KEYS.HAS_SEEDED, 'true');
  window.dispatchEvent(new Event('mizan_data_change'));
};