import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveExpense, Category } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";

const CATEGORIES: Category[] = ["Food", "Coffee", "Transport", "Study", "Subscriptions", "Shopping", "Entertainment", "Other"];

export function AddExpenseModal({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Food");
  const [isRecurring, setIsRecurring] = useState(false);
  const { t } = useI18n();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    saveExpense({
      id: Math.random().toString(36).substring(7),
      amount: Number(amount),
      description: description || t(`category.${category}`),
      category,
      date: new Date().toISOString(),
      isRecurring,
    });

    toast({
      title: t("modal.saved_title"),
      description: `${amount} د.ج — ${description || t(`category.${category}`)}`,
    });

    setAmount("");
    setDescription("");
    setIsRecurring(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("modal.title")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="exp-amount">{t("modal.amount")}</Label>
            <Input
              id="exp-amount"
              data-testid="input-expense-amount"
              type="number"
              placeholder={t("modal.amount_placeholder")}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="exp-category">{t("modal.category")}</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
              <SelectTrigger data-testid="select-expense-category">
                <SelectValue placeholder={t("modal.category_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{t(`category.${c}`)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="exp-description">{t("modal.description")}</Label>
            <Input
              id="exp-description"
              data-testid="input-expense-description"
              placeholder={t("modal.description_placeholder")}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="exp-recurring"
              data-testid="checkbox-expense-recurring"
              checked={isRecurring}
              onCheckedChange={(c) => setIsRecurring(c as boolean)}
            />
            <Label htmlFor="exp-recurring" className="font-normal cursor-pointer">
              {t("modal.recurring")}
            </Label>
          </div>

          <Button type="submit" className="w-full mt-4" data-testid="button-save-expense">
            {t("modal.save")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
