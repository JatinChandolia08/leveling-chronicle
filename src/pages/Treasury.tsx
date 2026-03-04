import { useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useTransactions } from "@/hooks/useTransactions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { format, subDays, startOfDay, eachDayOfInterval } from "date-fns";
import {
  TrendingUp, TrendingDown, Wallet, Plus, Trash2, DollarSign,
  ArrowLeft, Sparkles, PiggyBank, Receipt, Filter,
} from "lucide-react";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";
import { useState } from "react";
import { soundManager } from "@/lib/sounds";

const CATEGORIES = [
  { name: "Food", emoji: "🍔" },
  { name: "Transport", emoji: "🚗" },
  { name: "Entertainment", emoji: "🎮" },
  { name: "Shopping", emoji: "🛍️" },
  { name: "Bills", emoji: "📄" },
  { name: "Salary", emoji: "💰" },
  { name: "Freelance", emoji: "💻" },
  { name: "Education", emoji: "📚" },
  { name: "Health", emoji: "🏥" },
  { name: "Other", emoji: "📌" },
];

const PIE_COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--secondary))",
  "hsl(var(--accent))",
  "hsl(var(--destructive))",
  "hsl(var(--gold))",
  "hsl(190, 50%, 55%)",
  "hsl(260, 50%, 55%)",
  "hsl(30, 70%, 55%)",
  "hsl(340, 50%, 55%)",
  "hsl(160, 50%, 45%)",
];

const Treasury = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const {
    transactions, loading: txLoading, addTransaction, deleteTransaction,
    getBalance, getTotalIncome, getTotalExpenses,
  } = useTransactions();

  const [newTitle, setNewTitle] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newType, setNewType] = useState<"income" | "expense">("expense");
  const [newCategory, setNewCategory] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  if (loading || !user || txLoading) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newAmount) return;
    soundManager.playClick();
    await addTransaction(newTitle, parseFloat(newAmount), newType, newCategory);
    setNewTitle("");
    setNewAmount("");
    setNewCategory("");
  };

  const balance = getBalance();
  const totalIncome = getTotalIncome();
  const totalExpenses = getTotalExpenses();

  // Chart data - last 7 days
  const chartData = (() => {
    const today = new Date();
    const days = eachDayOfInterval({ start: subDays(today, 6), end: today });
    return days.map((day) => {
      const dayStart = startOfDay(day);
      const dayTx = transactions.filter(t => startOfDay(new Date(t.created_at)).getTime() === dayStart.getTime());
      const income = dayTx.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
      const expense = dayTx.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
      return { date: format(day, "MMM dd"), income, expense };
    });
  })();

  // Category breakdown for expenses
  const categoryData = (() => {
    const map: Record<string, number> = {};
    transactions.filter(t => t.type === "expense").forEach(t => {
      const cat = t.category || "Other";
      map[cat] = (map[cat] || 0) + Number(t.amount);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  })();

  const filteredTransactions = transactions.filter(t => filterType === "all" || t.type === filterType);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
        <NatureAmbience showLeaves showFireflies showBreathing leavesCount={3} firefliesCount={5} breathingVariant="subtle" />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-full hover:bg-gold/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-gold/20 to-gold/5 border-2 border-gold/30 flex items-center justify-center shadow-lg shadow-gold/20">
                  <Wallet className="w-7 h-7 text-gold" />
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gold flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-background" />
                  </div>
                </div>
                <div>
                  <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground tracking-wide">Treasury</h1>
                  <p className="font-ui text-sm text-muted-foreground">Track income, expenses & manage your finances</p>
                </div>
              </div>
            </div>
            <DarkModeToggle />
          </div>

          {/* Balance Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card className="border-gold/20 bg-gradient-to-br from-gold/10 to-gold/5 backdrop-blur-sm">
              <CardContent className="p-5 text-center">
                <DollarSign className="w-6 h-6 text-gold mx-auto mb-2" />
                <p className="text-xs text-muted-foreground font-ui uppercase tracking-wide">Total Balance</p>
                <p className={`font-game text-3xl font-bold mt-1 ${balance >= 0 ? 'text-accent' : 'text-destructive'}`}>
                  ${balance.toFixed(2)}
                </p>
              </CardContent>
            </Card>
            <Card className="border-accent/20 bg-gradient-to-br from-accent/10 to-accent/5 backdrop-blur-sm">
              <CardContent className="p-5 text-center">
                <TrendingUp className="w-6 h-6 text-accent mx-auto mb-2" />
                <p className="text-xs text-muted-foreground font-ui uppercase tracking-wide">Total Income</p>
                <p className="font-game text-3xl font-bold mt-1 text-accent">${totalIncome.toFixed(2)}</p>
              </CardContent>
            </Card>
            <Card className="border-destructive/20 bg-gradient-to-br from-destructive/10 to-destructive/5 backdrop-blur-sm">
              <CardContent className="p-5 text-center">
                <TrendingDown className="w-6 h-6 text-destructive mx-auto mb-2" />
                <p className="text-xs text-muted-foreground font-ui uppercase tracking-wide">Total Expenses</p>
                <p className="font-game text-3xl font-bold mt-1 text-destructive">${totalExpenses.toFixed(2)}</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Charts */}
            <div className="lg:col-span-2 space-y-6">
              {/* Income vs Expense Chart */}
              <Card className="border-border/30 bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="font-game text-base flex items-center gap-2 text-foreground">
                    <Receipt className="w-5 h-5 text-primary" />
                    7-Day Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="incGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                        <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "12px" }} />
                        <Area type="monotone" dataKey="income" stroke="hsl(var(--accent))" fill="url(#incGrad)" strokeWidth={2} name="Income" />
                        <Area type="monotone" dataKey="expense" stroke="hsl(var(--destructive))" fill="url(#expGrad)" strokeWidth={2} name="Expense" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Category Breakdown */}
              {categoryData.length > 0 && (
                <Card className="border-border/30 bg-card/80 backdrop-blur-sm">
                  <CardHeader className="pb-2">
                    <CardTitle className="font-game text-base flex items-center gap-2 text-foreground">
                      <PiggyBank className="w-5 h-5 text-gold" />
                      Spending by Category
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-col md:flex-row items-center gap-6">
                      <div className="w-48 h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                              {categoryData.map((_, i) => (
                                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "12px", fontSize: "12px" }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="flex-1 space-y-2">
                        {categoryData.map((cat, i) => {
                          const catInfo = CATEGORIES.find(c => c.name === cat.name);
                          return (
                            <div key={cat.name} className="flex items-center justify-between p-2 rounded-lg bg-background/30">
                              <div className="flex items-center gap-2">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                                <span className="text-sm font-ui">{catInfo?.emoji} {cat.name}</span>
                              </div>
                              <span className="text-sm font-game text-destructive">${cat.value.toFixed(2)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right: Add + Transactions */}
            <div className="space-y-6">
              {/* Add Transaction */}
              <Card className="border-gold/20 bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="font-game text-base flex items-center gap-2 text-gold">
                    <Plus className="w-5 h-5" />
                    Add Transaction
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <Input
                      placeholder="What did you spend on?"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="bg-background/50 font-ui border-border/30"
                    />
                    <Input
                      type="number"
                      placeholder="Amount"
                      value={newAmount}
                      onChange={(e) => setNewAmount(e.target.value)}
                      className="bg-background/50 font-ui border-border/30"
                      step="0.01"
                    />
                    <Select value={newType} onValueChange={(v: "income" | "expense") => setNewType(v)}>
                      <SelectTrigger className="bg-background/50 font-ui border-border/30">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="expense">💸 Expense</SelectItem>
                        <SelectItem value="income">💰 Income</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={newCategory} onValueChange={setNewCategory}>
                      <SelectTrigger className="bg-background/50 font-ui border-border/30">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat.name} value={cat.name}>
                            {cat.emoji} {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button type="submit" className="w-full font-ui bg-gold text-background hover:bg-gold/90 shadow-lg shadow-gold/20">
                      <Plus className="w-4 h-4 mr-2" /> Add Entry
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Transaction History */}
              <Card className="border-border/30 bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-game text-base flex items-center gap-2 text-foreground">
                      <Receipt className="w-5 h-5 text-muted-foreground" />
                      History
                    </CardTitle>
                    <Select value={filterType} onValueChange={(v: "all" | "income" | "expense") => setFilterType(v)}>
                      <SelectTrigger className="w-28 h-8 text-xs bg-background/50 border-border/30">
                        <Filter className="w-3 h-3 mr-1" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="expense">Expenses</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                    {filteredTransactions.map((t) => {
                      const catInfo = CATEGORIES.find(c => c.name === t.category);
                      return (
                        <div key={t.id} className="flex items-center justify-between p-3 rounded-xl bg-background/30 border border-border/20 group hover:border-border/50 transition-all">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg ${
                              t.type === "income" ? "bg-accent/10" : "bg-destructive/10"
                            }`}>
                              {catInfo?.emoji || (t.type === "income" ? "💰" : "💸")}
                            </div>
                            <div className="min-w-0">
                              <p className="font-ui text-sm font-medium truncate">{t.title}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {t.category && `${t.category} • `}{format(new Date(t.created_at), "MMM dd, HH:mm")}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className={`font-game text-sm ${t.type === "income" ? "text-accent" : "text-destructive"}`}>
                              {t.type === "income" ? "+" : "-"}${Number(t.amount).toFixed(2)}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                              onClick={() => { soundManager.playClick(); deleteTransaction(t.id); }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                    {filteredTransactions.length === 0 && (
                      <div className="text-center py-8 text-muted-foreground">
                        <Wallet className="w-8 h-8 mx-auto mb-2 opacity-30" />
                        <p className="font-ui text-sm">No transactions yet</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Treasury;
