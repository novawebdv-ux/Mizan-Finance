import { useState } from "react";
import { useMizanData, deleteExpense, formatCurrency } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { format, parseISO } from "date-fns";
import { arDZ } from "date-fns/locale";
import { Trash2, Search, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = ["Food", "Coffee", "Transport", "Study", "Subscriptions", "Shopping", "Entertainment", "Other"] as const;

export default function Expenses() {
  const { expenses } = useMizanData();
  const { t, language } = useI18n();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredExpenses = expenses
    .filter(e =>
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase()) ||
      t(`category.${e.category}`).includes(search)
    )
    .filter(e => categoryFilter === "all" || e.category === categoryFilter)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const grouped = filteredExpenses.reduce((acc, expense) => {
    const date = expense.date.split("T")[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(expense);
    return acc;
  }, {} as Record<string, typeof expenses>);

  const formatDate = (dateStr: string) => {
    const d = parseISO(dateStr);
    if (language === "ar") {
      return format(d, "EEEE، d MMMM yyyy", { locale: arDZ });
    }
    return format(d, "EEEE, MMMM d, yyyy");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t("nav.expenses")}</h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            data-testid="input-search-expenses"
            placeholder={t("expenses.search")}
            className="ps-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-[180px]" data-testid="select-category-filter">
            <Filter className="w-4 h-4 ms-2" />
            <SelectValue placeholder={t("expenses.all_categories")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("expenses.all_categories")}</SelectItem>
            {CATEGORIES.map(c => (
              <SelectItem key={c} value={c}>{t(`category.${c}`)}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-8">
        {Object.entries(grouped).map(([date, items]) => (
          <div key={date} className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground border-b pb-2">
              {formatDate(date)}
            </h3>
            <AnimatePresence>
              {items.map(expense => (
                <motion.div
                  key={expense.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="overflow-hidden group" data-testid={`card-expense-${expense.id}`}>
                    <CardContent className="p-0 flex items-center">
                      <div className="flex-1 p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-base">
                          {t(`category.${expense.category}`).slice(0, 1)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate">{expense.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(expense.date), "HH:mm")} · {t(`category.${expense.category}`)}
                          </p>
                        </div>
                        <div className="text-end shrink-0">
                          <p className="font-bold text-red-500">-{formatCurrency(expense.amount)}</p>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        data-testid={`button-delete-expense-${expense.id}`}
                        className="h-auto self-stretch rounded-none px-5 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => deleteExpense(expense.id)}
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ))}
        {filteredExpenses.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            {t("expenses.empty")}
          </div>
        )}
      </div>
    </div>
  );
}
