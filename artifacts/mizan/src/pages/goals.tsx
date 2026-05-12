import { useState } from "react";
import { useMizanData, saveGoal, deleteGoal, formatCurrency } from "@/lib/storage";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, Target } from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";

export default function Goals() {
  const { goals } = useMizanData();
  const { t } = useI18n();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: "", targetAmount: "", currentAmount: "", deadline: "" });

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.name || !newGoal.targetAmount || !newGoal.deadline) return;
    saveGoal({
      id: Math.random().toString(36).substring(7),
      name: newGoal.name,
      targetAmount: Number(newGoal.targetAmount),
      currentAmount: Number(newGoal.currentAmount || 0),
      deadline: new Date(newGoal.deadline).toISOString(),
    });
    setIsAddOpen(false);
    setNewGoal({ name: "", targetAmount: "", currentAmount: "", deadline: "" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">{t("nav.goals")}</h1>
        <Button data-testid="button-add-goal" onClick={() => setIsAddOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {t("goals.add")}
        </Button>
      </div>

      {goals.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">{t("goals.empty")}</div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {goals.map(goal => {
          const progress = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
          const daysLeft = Math.max(0, differenceInDays(parseISO(goal.deadline), new Date()));
          const remainingAmount = goal.targetAmount - goal.currentAmount;
          const requiredDaily = daysLeft > 0 ? remainingAmount / daysLeft : 0;

          return (
            <Card key={goal.id} className="relative overflow-hidden" data-testid={`card-goal-${goal.id}`}>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-primary" />
                      {goal.name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    data-testid={`button-delete-goal-${goal.id}`}
                    className="text-muted-foreground hover:text-destructive -mt-2 -me-2"
                    onClick={() => deleteGoal(goal.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{progress}{t("goals.completed")}</span>
                      <span className="text-muted-foreground">{daysLeft} {t("goals.days_left")}</span>
                    </div>
                    <Progress value={progress} className="h-3" />
                  </div>

                  {remainingAmount > 0 && daysLeft > 0 && (
                    <div className="bg-muted p-3 rounded-md text-sm">
                      <span className="font-bold text-primary">{formatCurrency(requiredDaily)}</span>{" "}
                      {t("goals.daily_save")}
                    </div>
                  )}
                  {remainingAmount <= 0 && (
                    <div className="bg-green-500/10 text-green-600 p-3 rounded-md text-sm font-medium">
                      {t("goals.reached")}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("goals.dialog_title")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddGoal} className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label htmlFor="goal-name">{t("goals.name")}</Label>
              <Input
                id="goal-name"
                data-testid="input-goal-name"
                value={newGoal.name}
                onChange={e => setNewGoal({ ...newGoal, name: e.target.value })}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="goal-target">{t("goals.target")}</Label>
                <Input
                  id="goal-target"
                  data-testid="input-goal-target"
                  type="number"
                  value={newGoal.targetAmount}
                  onChange={e => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="goal-current">{t("goals.current")}</Label>
                <Input
                  id="goal-current"
                  data-testid="input-goal-current"
                  type="number"
                  value={newGoal.currentAmount}
                  onChange={e => setNewGoal({ ...newGoal, currentAmount: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="goal-deadline">{t("goals.deadline")}</Label>
              <Input
                id="goal-deadline"
                data-testid="input-goal-deadline"
                type="date"
                value={newGoal.deadline}
                onChange={e => setNewGoal({ ...newGoal, deadline: e.target.value })}
                required
              />
            </div>
            <Button type="submit" className="w-full" data-testid="button-create-goal">
              {t("goals.create")}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
