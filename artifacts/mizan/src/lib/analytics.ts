import { Expense, Category } from './storage';

export const getCategoryTotals = (expenses: Expense[], month: string) => {
  const filtered = expenses.filter(e => e.date.startsWith(month));
  const totals: Record<Category, number> = {
    Food: 0, Coffee: 0, Transport: 0, Study: 0, Subscriptions: 0, Shopping: 0, Entertainment: 0, Other: 0
  };

  filtered.forEach(e => {
    totals[e.category] += e.amount;
  });

  return Object.entries(totals)
    .map(([name, value]) => ({ name, value }))
    .filter(c => c.value > 0)
    .sort((a, b) => b.value - a.value);
};

export const getMonthlyTotals = (expenses: Expense[], months: string[]) => {
  return months.map(month => {
    const total = expenses
      .filter(e => e.date.startsWith(month))
      .reduce((sum, e) => sum + e.amount, 0);
    return { month, total };
  });
};

export const getDailyAverage = (expenses: Expense[], month: string) => {
  const filtered = expenses.filter(e => e.date.startsWith(month));
  const total = filtered.reduce((sum, e) => sum + e.amount, 0);
  const daysInMonth = new Date(new Date(month + '-01').getFullYear(), new Date(month + '-01').getMonth() + 1, 0).getDate();
  const currentDay = new Date().toISOString().startsWith(month) ? new Date().getDate() : daysInMonth;
  return total / (currentDay || 1);
};

export const getFinancialScore = (spent: number, income: number) => {
  if (income === 0) return { score: "Unknown", color: "text-muted-foreground", label: "score.unknown" };
  const ratio = spent / income;
  if (ratio < 0.5) return { score: "Excellent", color: "text-green-500", label: "score.excellent" };
  if (ratio <= 0.7) return { score: "Good", color: "text-blue-500", label: "score.good" };
  if (ratio <= 0.9) return { score: "Warning", color: "text-orange-500", label: "score.warning" };
  return { score: "Dangerous", color: "text-red-500", label: "score.dangerous" };
};

export const getSpendingPrediction = (expenses: Expense[], month: string, income: number) => {
  const filtered = expenses.filter(e => e.date.startsWith(month));
  const totalSpent = filtered.reduce((sum, e) => sum + e.amount, 0);
  const daysInMonth = new Date(new Date(month + '-01').getFullYear(), new Date(month + '-01').getMonth() + 1, 0).getDate();

  if (!new Date().toISOString().startsWith(month)) {
    return { predictedTotal: totalSpent, remaining: income - totalSpent };
  }

  const currentDay = new Date().getDate();
  const dailyAvg = totalSpent / (currentDay || 1);
  const predictedTotal = totalSpent + (dailyAvg * (daysInMonth - currentDay));

  return { predictedTotal, remaining: income - predictedTotal };
};

export const getSmartInsights = (expenses: Expense[], income: number) => {
  const insights: string[] = [];
  const currentMonth = new Date().toISOString().slice(0, 7);

  const spent = expenses.filter(e => e.date.startsWith(currentMonth)).reduce((sum, e) => sum + e.amount, 0);
  const ratio = income > 0 ? spent / income : 0;

  if (ratio > 0.8) {
    insights.push("لقد استنفدت 80% من ميزانيتك الشهرية");
  }

  const { predictedTotal } = getSpendingPrediction(expenses, currentMonth, income);
  if (predictedTotal > income && income > 0) {
    const overspend = Math.round(predictedTotal - income).toLocaleString('ar-DZ');
    insights.push(`أنت في طريقك لتجاوز ميزانيتك بـ ${overspend} د.ج هذا الشهر`);
  }

  const categories = getCategoryTotals(expenses, currentMonth);
  if (categories.length > 0 && categories[0].name === 'Coffee') {
    insights.push("أنفقت كثيراً على القهوة هذا الشهر");
  }

  return insights;
};
