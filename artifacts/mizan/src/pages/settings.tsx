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
    toast({ title: "Income updated" });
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
    toast({ title: "Recurring expense added" });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t("nav.settings")}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Income & Budget</CardTitle>
          <CardDescription>Set your monthly income to track your savings rate</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="space-y-2 flex-1">
              <Label>Monthly Income (DZD)</Label>
              <Input 
                type="number" 
                value={incomeVal} 
                onChange={(e) => setIncomeVal(e.target.value)} 
              />
            </div>
            <Button onClick={handleSaveIncome}>Save</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Preferences</CardTitle>
          <CardDescription>Customize your experience</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Language</Label>
              <p className="text-sm text-muted-foreground">Select your preferred language</p>
            </div>
            <Select value={language} onValueChange={(v: any) => setLanguage(v)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
                <SelectItem value="ar">العربية (Arabic)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Dark Mode</Label>
              <p className="text-sm text-muted-foreground">Toggle dark theme</p>
            </div>
            <Switch 
              checked={theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)} 
              onCheckedChange={(c) => setTheme(c ? "dark" : "light")} 
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recurring Expenses</CardTitle>
          <CardDescription>Manage subscriptions and monthly bills</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            {recurring.map(r => (
              <div key={r.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-medium">{r.name}</p>
                  <p className="text-xs text-muted-foreground">Day {r.dayOfMonth} • {r.category}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold">{formatCurrency(r.amount)}</span>
                  <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => deleteRecurring(r.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
            {recurring.length === 0 && <p className="text-sm text-muted-foreground py-4 text-center">No recurring expenses set.</p>}
          </div>

          <div className="pt-4 border-t space-y-4">
            <h4 className="text-sm font-medium">Add New</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2 col-span-2 md:col-span-1">
                <Label>Name</Label>
                <Input value={newRec.name} onChange={e => setNewRec({...newRec, name: e.target.value})} placeholder="Netflix" />
              </div>
              <div className="space-y-2 col-span-2 md:col-span-1">
                <Label>Amount</Label>
                <Input type="number" value={newRec.amount} onChange={e => setNewRec({...newRec, amount: e.target.value})} placeholder="800" />
              </div>
              <div className="space-y-2">
                <Label>Day</Label>
                <Input type="number" min="1" max="31" value={newRec.day} onChange={e => setNewRec({...newRec, day: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={newRec.category} onValueChange={(v: Category) => setNewRec({...newRec, category: v})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Subscriptions">Subscriptions</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleAddRecurring} className="w-full">Add Recurring Expense</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}