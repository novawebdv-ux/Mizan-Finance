import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveExpense, Category } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Checkbox } from "@/components/ui/checkbox";

export function AddExpenseModal({ open, onOpenChange }: { open: boolean, onOpenChange: (open: boolean) => void }) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Food");
  const [isRecurring, setIsRecurring] = useState(false);
  const { toast } = useToast();

  const categories: Category[] = ["Food", "Coffee", "Transport", "Study", "Subscriptions", "Shopping", "Entertainment", "Other"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    saveExpense({
      id: Math.random().toString(36).substring(7),
      amount: Number(amount),
      description: description || category,
      category,
      date: new Date().toISOString(),
      isRecurring
    });

    toast({
      title: "Expense added",
      description: `${amount} DZD for ${description || category}`,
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
          <DialogTitle>Add Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (DZD)</Label>
            <Input 
              id="amount" 
              type="number" 
              placeholder="e.g. 1500" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Input 
              id="description" 
              placeholder="e.g. Lunch at Campus" 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox id="recurring" checked={isRecurring} onCheckedChange={(c) => setIsRecurring(c as boolean)} />
            <Label htmlFor="recurring" className="font-normal cursor-pointer">
              Mark as recurring expense
            </Label>
          </div>

          <Button type="submit" className="w-full mt-4">Save Expense</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}