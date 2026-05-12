import { useState, useEffect } from "react";
import { useMizanData, saveIncome, saveRecurring, deleteRecurring, formatCurrency, Category } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/components/theme-provider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Trash2 } from "lucide-react";

const CATEGORIES: Category[] = ["Food", "Coffee", "Transport", "Study", "Subscriptions", "Shopping", "Entertainment", "Other"];

export default function Settings() {
  const { income, recurring } = useMizanData();
  const { t, language, setLanguage } = useI18n();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const currentIncomeObj = income.find(i => i.month === currentMonthStr);
  const currentIncome = currentIncomeObj ? currentIncomeObj.monthlyIncome : 0;

  const [incomeVal, setIncomeVal] = useState(currentIncome.toString());
  const [newRec, setNewRec] = useState({ name: "", amount: "", day: "1", category: "Other" as Category });

  useEffect(() => {
    setIncomeVal(currentIncome.toString());
  }, [currentIncome]);

  const handleSaveIncome = () => {
    saveIncome({ month: currentMonthStr, monthlyIncome: Number(incomeVal) });
    toast({ title: t("settings.income_saved") });
  };

  const handleAddRecurring = () => {
    if (!newRec.name || !newRec.amount) return;
    saveRecurring({
      id: Math.random().toString(36).substring(7),
      name: newRec.name,
      amount: Number(newRec.amount),
      dayOfMonth: Number(newRec.day),
      category: newRec.category,
    });
    setNewRec({ name: "", amount: "", day: "1", category: "Other" });
    toast({ title: t("settings.recurring_added") });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t("nav.settings")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("settings.income_title")}</CardTitle>
          <CardDescription>{t("settings.income_desc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="space-y-2 flex-1">
              <Label>{t("settings.income_label")}</Label>
              <Input
                data-testid="input-monthly-income"
                type="number"
                value={incomeVal}
                onChange={(e) => setIncomeVal(e.target.value)}
              />
            </div>
            <Button data-testid="button-save-income" onClick={handleSaveIncome}>
              {t("settings.save")}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("settings.prefs_title")}</CardTitle>
          <CardDescription>{t("settings.prefs_desc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t("settings.language")}</Label>
              <p className="text-sm text-muted-foreground">{t("settings.language_desc")}</p>
            </div>
            <Select value={language} onValueChange={(v: any) => setLanguage(v)}>
              <SelectTrigger className="w-[180px]" data-testid="select-language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ar">العربية</SelectItem>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t("settings.dark_mode")}</Label>
              <p className="text-sm text-muted-foreground">{t("settings.dark_mode_desc")}</p>
            </div>
            <Switch
              data-testid="switch-dark-mode"
              checked={theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)}
              onCheckedChange={(c) => setTheme(c ? "dark" : "light")}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("settings.recurring_title")}</CardTitle>
          <CardDescription>{t("settings.recurring_desc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            {recurring.map(r => (
              <div key={r.id} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`row-recurring-${r.id}`}>
                <div>
                  <p className="font-medium">{r.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("settings.recurring_day")} {r.dayOfMonth} · {t(`category.${r.category}`)}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold">{formatCurrency(r.amount)}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    data-testid={`button-delete-recurring-${r.id}`}
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => deleteRecurring(r.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            {recurring.length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center">{t("settings.recurring_empty")}</p>
            )}
          </div>

          <div className="pt-4 border-t space-y-4">
            <h4 className="text-sm font-medium">{t("settings.add_new")}</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2 col-span-2 md:col-span-1">
                <Label>{t("settings.name")}</Label>
                <Input
                  data-testid="input-recurring-name"
                  value={newRec.name}
                  onChange={e => setNewRec({ ...newRec, name: e.target.value })}
                  placeholder="Netflix"
                />
              </div>
              <div className="space-y-2 col-span-2 md:col-span-1">
                <Label>{t("settings.amount")}</Label>
                <Input
                  data-testid="input-recurring-amount"
                  type="number"
                  value={newRec.amount}
                  onChange={e => setNewRec({ ...newRec, amount: e.target.value })}
                  placeholder="800"
                />
              </div>
              <div className="space-y-2">
                <Label>{t("settings.day")}</Label>
                <Input
                  data-testid="input-recurring-day"
                  type="number"
                  min="1"
                  max="31"
                  value={newRec.day}
                  onChange={e => setNewRec({ ...newRec, day: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("settings.category")}</Label>
                <Select value={newRec.category} onValueChange={(v: Category) => setNewRec({ ...newRec, category: v })}>
                  <SelectTrigger data-testid="select-recurring-category"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => (
                      <SelectItem key={c} value={c}>{t(`category.${c}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button data-testid="button-add-recurring" onClick={handleAddRecurring} className="w-full">
              {t("settings.add_recurring")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
