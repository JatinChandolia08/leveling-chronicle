import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Coins, TrendingUp, TrendingDown, Plus } from "lucide-react";
import { Transaction } from "@/pages/Dashboard";
import { soundManager } from "@/lib/sounds";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FinanceColumnProps {
  transactions: Transaction[];
  setTransactions: (transactions: Transaction[]) => void;
}

export const FinanceColumn = ({
  transactions,
  setTransactions,
}: FinanceColumnProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTransaction, setNewTransaction] = useState({
    type: "income" as "income" | "expense",
    amount: "",
    category: "",
    description: "",
  });

  const addTransaction = () => {
    if (newTransaction.amount && newTransaction.category) {
      const transaction: Transaction = {
        id: Date.now().toString(),
        type: newTransaction.type,
        amount: parseFloat(newTransaction.amount),
        category: newTransaction.category,
        description: newTransaction.description,
        date: new Date(),
      };
      setTransactions([transaction, ...transactions]);
      setNewTransaction({
        type: "income",
        amount: "",
        category: "",
        description: "",
      });
      setIsDialogOpen(false);
      soundManager.playTransaction();
    }
  };

  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  return (
    <Card className="p-6 bg-card border-glow-gold animate-slide-up [animation-delay:300ms]">
      <div className="flex items-center gap-2 mb-4">
        <Coins className="w-5 h-5 text-gold" />
        <h2 className="text-xl font-bold text-gold text-glow-gold">
          Treasury
        </h2>
      </div>

      {/* Balance Display */}
      <div className="mb-6 p-4 rounded-lg bg-gradient-gold border border-gold/30 text-center">
        <p className="text-sm text-gold-foreground mb-1">Total Balance</p>
        <p className="text-3xl font-bold text-gold text-glow-gold">
          {balance.toLocaleString()} Coins
        </p>
      </div>

      {/* Income/Expense Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-3 rounded-lg bg-gradient-accent border border-accent/30">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-accent" />
            <span className="text-xs text-muted-foreground">Income</span>
          </div>
          <p className="text-lg font-bold text-accent">
            {totalIncome.toLocaleString()}
          </p>
        </div>
        <div className="p-3 rounded-lg bg-gradient-primary border border-destructive/30">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown className="w-4 h-4 text-destructive" />
            <span className="text-xs text-muted-foreground">Expenses</span>
          </div>
          <p className="text-lg font-bold text-destructive">
            {totalExpenses.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Add Transaction Button */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button className="w-full mb-4 bg-gold hover:bg-gold/80 text-gold-foreground glow-gold">
            <Plus className="w-4 h-4 mr-2" />
            Add Transaction
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-card border-gold/30">
          <DialogHeader>
            <DialogTitle className="text-gold">New Transaction</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Type</Label>
              <Select
                value={newTransaction.type}
                onValueChange={(value: "income" | "expense") =>
                  setNewTransaction({ ...newTransaction, type: value })
                }
              >
                <SelectTrigger className="bg-muted border-gold/30">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="expense">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Amount</Label>
              <Input
                type="number"
                value={newTransaction.amount}
                onChange={(e) =>
                  setNewTransaction({ ...newTransaction, amount: e.target.value })
                }
                placeholder="0"
                className="bg-muted border-gold/30"
              />
            </div>
            <div>
              <Label>Category</Label>
              <Input
                value={newTransaction.category}
                onChange={(e) =>
                  setNewTransaction({
                    ...newTransaction,
                    category: e.target.value,
                  })
                }
                placeholder="e.g., Salary, Food, etc."
                className="bg-muted border-gold/30"
              />
            </div>
            <div>
              <Label>Description (Optional)</Label>
              <Input
                value={newTransaction.description}
                onChange={(e) =>
                  setNewTransaction({
                    ...newTransaction,
                    description: e.target.value,
                  })
                }
                placeholder="Add details..."
                className="bg-muted border-gold/30"
              />
            </div>
            <Button
              onClick={addTransaction}
              className="w-full bg-gold hover:bg-gold/80 text-gold-foreground"
            >
              Add Transaction
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Transaction History */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        <h3 className="text-sm font-semibold text-muted-foreground mb-2">
          Recent Transactions
        </h3>
        {transactions.length === 0 ? (
          <p className="text-center text-muted-foreground py-8 text-sm">
            No transactions yet. Add one above!
          </p>
        ) : (
          transactions.slice(0, 10).map((transaction) => (
            <div
              key={transaction.id}
              className="p-3 rounded-lg bg-gradient-gold border border-gold/30"
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  {transaction.type === "income" ? (
                    <TrendingUp className="w-4 h-4 text-accent" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-destructive" />
                  )}
                  <span className="text-sm font-semibold text-gold-foreground">
                    {transaction.category}
                  </span>
                </div>
                <span
                  className={`text-sm font-bold ${
                    transaction.type === "income"
                      ? "text-accent"
                      : "text-destructive"
                  }`}
                >
                  {transaction.type === "income" ? "+" : "-"}
                  {transaction.amount.toLocaleString()}
                </span>
              </div>
              {transaction.description && (
                <p className="text-xs text-muted-foreground">
                  {transaction.description}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(transaction.date).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};
