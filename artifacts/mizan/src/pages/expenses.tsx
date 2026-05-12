import { useState } from "react";
import { useMizanData, deleteExpense, formatCurrency } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { format, parseISO } from "date-fns";
import { Trash2, Search, Filter } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Expenses() {
  const { expenses } = useMizanData();
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filteredExpenses = expenses
    .filter(e => e.description.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase()))
    .filter(e => categoryFilter === "all" || e.category === categoryFilter)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  // Group by date
  const grouped = filteredExpenses.reduce((acc, expense) => {
    const date = expense.date.split("T")[0];
    if (!acc[date]) acc[date] = [];
    acc[date].push(expense);
    return acc;
  }, {} as Record<string, typeof expenses>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t("nav.expenses")}</h1>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search expenses..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="Food">Food</SelectItem>
            <SelectItem value="Coffee">Coffee</SelectItem>
            <SelectItem value="Transport">Transport</SelectItem>
            <SelectItem value="Study">Study</SelectItem>
            <SelectItem value="Subscriptions">Subscriptions</SelectItem>
            <SelectItem value="Shopping">Shopping</SelectItem>
            <SelectItem value="Entertainment">Entertainment</SelectItem>
            <SelectItem value="Other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-8">
        {Object.entries(grouped).map(([date, items]) => (
          <div key={date} className="space-y-3">
            <h3 className="text-sm font-medium text-muted-foreground border-b pb-2">
              {format(parseISO(date), "EEEE, MMMM d, yyyy")}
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
                  <Card className="overflow-hidden group">
                    <CardContent className="p-0 flex items-center">
                      <div className="flex-1 p-4 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold">
                          {expense.category.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold">{expense.description}</p>
                          <p className="text-xs text-muted-foreground">{format(parseISO(expense.date), "HH:mm")} • {expense.category}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-red-500">-{formatCurrency(expense.amount)}</p>
                        </div>
                      </div>
                      <Button 
                        variant="destructive" 
                        className="h-auto self-stretch rounded-none px-6 opacity-0 group-hover:opacity-100 transition-opacity"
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
            No expenses found.
          </div>
        )}
      </div>
    </div>
  );
}