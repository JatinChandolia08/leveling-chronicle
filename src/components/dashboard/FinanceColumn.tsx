import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Coins, TrendingUp, TrendingDown, Plus, Gem, Wallet } from "lucide-react";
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
    <Card className="p-6 bg-card border-gold/40 animate-slide-up [animation-delay:300ms] card-anime">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="relative">
          <Gem className="w-7 h-7 text-gold" />
          <div className="absolute -inset-1 bg-gold/20 rounded-full blur-md -z-10" />
        </div>
        <div>
          <h2 className="font-game text-xl font-bold text-gold text-glow-gold tracking-wide">
            TREASURY
          </h2>
          <p className="font-ui text-xs text-muted-foreground">
            {transactions.length} transactions
          </p>
        </div>
      </div>

      {/* Balance Display */}
      <div className="mb-6 p-5 rounded-lg bg-gradient-gold border border-gold/40 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-gold/20 rounded-full blur-2xl" />
        <div className="relative">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Wallet className="w-5 h-5 text-gold" />
            <p className="font-ui text-sm text-muted-foreground">Total Balance</p>
          </div>
          <p className="font-game text-4xl font-bold text-gold text-glow-gold">
            {balance.toLocaleString()}
          </p>
          <p className="font-game text-xs text-gold/80 mt-1">GOLD COINS</p>
        </div>
      </div>

      {/* Income/Expense Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="p-4 rounded-lg bg-gradient-accent border border-accent/30 group hover:scale-105 transition-all cursor-default">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5 text-accent group-hover:animate-bounce" />
            <span className="font-ui text-xs text-muted-foreground">Loot</span>
          </div>
          <p className="font-game text-xl font-bold text-accent">
            +{totalIncome.toLocaleString()}
          </p>
        </div>
        <div className="p-4 rounded-lg bg-gradient-primary border border-destructive/30 group hover:scale-105 transition-all cursor-default">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-5 h-5 text-destructive group-hover:animate-bounce" />
            <span className="font-ui text-xs text-muted-foreground">Spent</span>
          </div>
          <p className="font-game text-xl font-bold text-destructive">
            -{totalExpenses.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Add Transaction Button */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button className="w-full mb-4 font-ui bg-gold hover:bg-gold/80 text-gold-foreground glow-gold group">
            <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform" />
            Add Transaction
          </Button>
        </DialogTrigger>
        <DialogContent className="bg-card border-gold/40 card-anime">
          <DialogHeader>
            <DialogTitle className="font-game text-gold text-glow-gold">NEW TRANSACTION</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="font-ui">Type</Label>
              <Select
                value={newTransaction.type}
                onValueChange={(value: "income" | "expense") =>
                  setNewTransaction({ ...newTransaction, type: value })
                }
              >
                <SelectTrigger className="font-ui bg-muted/50 border-gold/30">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="income">💰 Loot (Income)</SelectItem>
                  <SelectItem value="expense">💸 Spend (Expense)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="font-ui">Amount</Label>
              <Input
                type="number"
                value={newTransaction.amount}
                onChange={(e) =>
                  setNewTransaction({ ...newTransaction, amount: e.target.value })
                }
                placeholder="0"
                className="font-ui bg-muted/50 border-gold/30 focus:border-gold"
              />
            </div>
            <div>
              <Label className="font-ui">Category</Label>
              <Input
                value={newTransaction.category}
                onChange={(e) =>
                  setNewTransaction({
                    ...newTransaction,
                    category: e.target.value,
                  })
                }
                placeholder="e.g., Quest Reward, Equipment..."
                className="font-ui bg-muted/50 border-gold/30 focus:border-gold"
              />
            </div>
            <div>
              <Label className="font-ui">Description (Optional)</Label>
              <Input
                value={newTransaction.description}
                onChange={(e) =>
                  setNewTransaction({
                    ...newTransaction,
                    description: e.target.value,
                  })
                }
                placeholder="Add details..."
                className="font-ui bg-muted/50 border-gold/30 focus:border-gold"
              />
            </div>
            <Button
              onClick={addTransaction}
              className="w-full font-ui bg-gold hover:bg-gold/80 text-gold-foreground glow-gold"
            >
              Confirm Transaction
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Transaction History */}
      <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
        <h3 className="font-game text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2">
          <Coins className="w-4 h-4" />
          TRANSACTION LOG
        </h3>
        {transactions.length === 0 ? (
          <div className="text-center py-8 animate-fade-in">
            <Gem className="w-12 h-12 text-gold/30 mx-auto mb-3" />
            <p className="font-ui text-muted-foreground">
              No transactions yet.
            </p>
            <p className="font-ui text-sm text-muted-foreground/70">
              Start tracking your gold!
            </p>
          </div>
        ) : (
          transactions.slice(0, 10).map((transaction, index) => (
            <div
              key={transaction.id}
              className="quest-item p-3 rounded-lg bg-gradient-gold border border-gold/30"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  {transaction.type === "income" ? (
                    <TrendingUp className="w-4 h-4 text-accent" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-destructive" />
                  )}
                  <span className="font-ui text-sm font-semibold text-foreground">
                    {transaction.category}
                  </span>
                </div>
                <span
                  className={`font-game text-sm font-bold ${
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
                <p className="font-ui text-xs text-muted-foreground">
                  {transaction.description}
                </p>
              )}
              <p className="font-ui text-xs text-muted-foreground/60 mt-1">
                {new Date(transaction.date).toLocaleDateString()}
              </p>
            </div>
          ))
        )}
      </div>
    </Card>
  );
};