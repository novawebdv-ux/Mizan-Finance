import { useEffect, useState } from "react";
import { formatCurrency, useMizanData, seedInitialData } from "@/lib/storage";
import { getFinancialScore, getSmartInsights } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n";
import { AnimatedCounter } from "@/components/animated-counter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, TrendingUp, ArrowUpRight, ArrowDownRight, Wallet } from "lucide-react";
import { AddExpenseModal } from "@/components/add-expense-modal";
import { format, parseISO } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { expenses, income } = useMizanData();
  const { t } = useI18n();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const { toast } = useToast();

  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const currentIncomeObj = income.find(i => i.month === currentMonthStr);
  const currentIncome = currentIncomeObj ? currentIncomeObj.monthlyIncome : 0;

  const currentMonthExpenses = expenses.filter(e => e.date.startsWith(currentMonthStr));
  const totalSpent = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const currentBalance = currentIncome - totalSpent;
  const savingsRate = currentIncome > 0 ? ((currentIncome - totalSpent) / currentIncome) * 100 : 0;

  const score = getFinancialScore(totalSpent, currentIncome);
  const todayStr = new Date().toISOString().slice(0, 10);
  const todayExpenses = expenses
    .filter(e => e.date.startsWith(todayStr))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  useEffect(() => {
    seedInitialData();
  }, []);

  useEffect(() => {
    const insights = getSmartInsights(expenses, currentIncome);
    insights.forEach(insight => {
      toast({
        title: t("insight.title"),
        description: insight,
        variant: "destructive",
      });
    });
  }, [expenses.length, currentIncome]);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t("nav.dashboard")}</h1>
        <div className={`px-3 py-1 rounded-full text-xs font-semibold bg-muted ${score.color} flex items-center gap-1`}>
          <div className="w-2 h-2 rounded-full bg-current" />
          {t(score.label || "score.unknown")}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <motion.div variants={item}>
          <Card className="bg-primary text-primary-foreground border-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium opacity-90">{t("dashboard.balance")}</CardTitle>
              <Wallet className="h-4 w-4 opacity-75" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                <AnimatedCounter value={currentBalance} suffix=" د.ج" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("dashboard.income")}</CardTitle>
              <ArrowDownRight className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <AnimatedCounter value={currentIncome} suffix=" د.ج" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("dashboard.spent")}</CardTitle>
              <ArrowUpRight className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <AnimatedCounter value={totalSpent} suffix=" د.ج" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{t("dashboard.savings_rate")}</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <AnimatedCounter value={savingsRate > 0 ? savingsRate : 0} suffix="%" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div variants={item}>
        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.recent_activity")}</CardTitle>
          </CardHeader>
          <CardContent>
            {todayExpenses.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                {t("dashboard.no_activity")}
              </div>
            ) : (
              <div className="space-y-4">
                {todayExpenses.map((expense) => (
                  <div key={expense.id} data-testid={`expense-item-${expense.id}`} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        {t(`category.${expense.category}`).slice(0, 1)}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{expense.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {format(parseISO(expense.date), "HH:mm")} · {t(`category.${expense.category}`)}
                        </p>
                      </div>
                    </div>
                    <div className="font-semibold text-red-500">
                      -{formatCurrency(expense.amount)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <Button
        data-testid="button-add-expense-fab"
        size="icon"
        className="fixed bottom-[84px] md:bottom-8 right-4 md:right-8 h-14 w-14 rounded-full shadow-xl shadow-primary/20 hover:scale-105 transition-transform"
        onClick={() => setIsAddOpen(true)}
      >
        <Plus className="h-6 w-6" />
      </Button>

      <AddExpenseModal open={isAddOpen} onOpenChange={setIsAddOpen} />
    </motion.div>
  );
}
