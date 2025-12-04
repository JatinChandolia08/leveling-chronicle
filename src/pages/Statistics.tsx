import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, TrendingUp, Target, Coins, Zap, Download, FileJson, FileSpreadsheet } from "lucide-react";
import { soundManager } from "@/lib/sounds";
import { exportToJSON, exportToCSV } from "@/lib/export";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { format, subDays, startOfDay } from "date-fns";

interface StatisticsData {
  tasks: any[];
  goals: any[];
  achievements: any[];
  transactions: any[];
  level: number;
  exp: number;
  tasksCompleted: number;
}

const Statistics = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [data, setData] = useState<StatisticsData | null>(null);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const savedData = localStorage.getItem("soloLevelingData");
    if (savedData) {
      setData(JSON.parse(savedData));
    }
  }, []);

  // Generate task completion data for last 7 days
  const getTaskCompletionData = () => {
    if (!data) return [];

    const tasks = data.tasks || [];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, "MMM dd"),
        fullDate: startOfDay(date),
      };
    });

    return last7Days.map(({ date, fullDate }) => {
      const completedTasks = tasks.filter((task) => {
        if (!task.completed) return false;
        const taskDate = startOfDay(new Date(task.date));
        return taskDate.getTime() === fullDate.getTime();
      }).length;

      return {
        date,
        completed: completedTasks,
      };
    });
  };

  // Generate level progression data
  const getLevelProgressionData = () => {
    if (!data) return [];

    // Simulate historical level data based on current progress
    const totalLevels = data.level;
    const dataPoints = Math.min(totalLevels, 10);

    return Array.from({ length: dataPoints }, (_, i) => {
      const level = Math.floor((totalLevels / dataPoints) * (i + 1));
      return {
        milestone: `Level ${level}`,
        level: level,
        exp: level * 20, // Simplified calculation
      };
    });
  };

  // Generate financial trends data for last 7 days
  const getFinancialTrendsData = () => {
    if (!data) return [];

    const transactions = data.transactions || [];
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, "MMM dd"),
        fullDate: startOfDay(date),
      };
    });

    return last7Days.map(({ date, fullDate }) => {
      const dayTransactions = transactions.filter((t) => {
        const tDate = startOfDay(new Date(t.date));
        return tDate.getTime() === fullDate.getTime();
      });

      const income = dayTransactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

      const expenses = dayTransactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        date,
        income,
        expenses,
        net: income - expenses,
      };
    });
  };

  // Calculate summary statistics
  const getSummaryStats = () => {
    if (!data) return { totalTasks: 0, totalGoals: 0, totalIncome: 0, totalExpenses: 0 };

    const transactions = data.transactions || [];
    const goals = data.goals || [];

    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      totalTasks: data.tasksCompleted || 0,
      totalGoals: goals.length,
      totalIncome,
      totalExpenses,
    };
  };

  const taskData = getTaskCompletionData();
  const levelData = getLevelProgressionData();
  const financialData = getFinancialTrendsData();
  const summary = getSummaryStats();

  const handleBack = () => {
    soundManager.playClick();
    navigate("/dashboard");
  };

  const handleExportJSON = () => {
    soundManager.playClick();
    exportToJSON(data!);
  };

  const handleExportCSV = () => {
    soundManager.playClick();
    exportToCSV(data!);
  };

  if (loading || !user || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading statistics...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-4 text-primary hover:text-primary/80"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-primary text-glow-primary mb-2 animate-fade-in">
              HUNTER STATISTICS
            </h1>
            <p className="text-muted-foreground">Your journey at a glance</p>
          </div>
          <div className="flex gap-2 animate-fade-in">
            <Button
              onClick={handleExportJSON}
              variant="outline"
              className="border-primary/30 text-primary hover:bg-primary/10"
            >
              <FileJson className="w-4 h-4 mr-2" />
              Export JSON
            </Button>
            <Button
              onClick={handleExportCSV}
              variant="outline"
              className="border-secondary/30 text-secondary hover:bg-secondary/10"
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="p-6 bg-card border-glow-primary animate-slide-up">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Current Level</p>
              <p className="text-3xl font-bold text-primary">{data.level}</p>
            </div>
            <Zap className="w-10 h-10 text-primary glow-primary" />
          </div>
        </Card>

        <Card className="p-6 bg-card border-glow-secondary animate-slide-up [animation-delay:100ms]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Quests</p>
              <p className="text-3xl font-bold text-secondary">{summary.totalTasks}</p>
            </div>
            <Target className="w-10 h-10 text-secondary glow-secondary" />
          </div>
        </Card>

        <Card className="p-6 bg-card border-glow-accent animate-slide-up [animation-delay:200ms]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Active Goals</p>
              <p className="text-3xl font-bold text-accent">{summary.totalGoals}</p>
            </div>
            <TrendingUp className="w-10 h-10 text-accent glow-accent" />
          </div>
        </Card>

        <Card className="p-6 bg-card border-glow-gold animate-slide-up [animation-delay:300ms]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Net Balance</p>
              <p className="text-3xl font-bold text-gold">
                {(summary.totalIncome - summary.totalExpenses).toLocaleString()}
              </p>
            </div>
            <Coins className="w-10 h-10 text-gold glow-gold" />
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Completion Chart */}
        <Card className="p-6 bg-card border-glow-secondary animate-fade-in">
          <h2 className="text-xl font-bold text-secondary mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Quest Completion (Last 7 Days)
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={taskData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="date"
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: "12px" }}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: "12px" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Bar
                dataKey="completed"
                fill="hsl(var(--secondary))"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Level Progression Chart */}
        <Card className="p-6 bg-card border-glow-primary animate-fade-in [animation-delay:100ms]">
          <h2 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Level Progression
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={levelData}>
              <defs>
                <linearGradient id="levelGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="hsl(var(--primary))"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="milestone"
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: "12px" }}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: "12px" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Area
                type="monotone"
                dataKey="level"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="url(#levelGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Financial Trends Chart */}
        <Card className="p-6 bg-card border-glow-gold animate-fade-in [animation-delay:200ms] lg:col-span-2">
          <h2 className="text-xl font-bold text-gold mb-4 flex items-center gap-2">
            <Coins className="w-5 h-5" />
            Treasury Trends (Last 7 Days)
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={financialData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis
                dataKey="date"
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: "12px" }}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: "12px" }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="income"
                stroke="hsl(var(--accent))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--accent))", r: 4 }}
                name="Income"
              />
              <Line
                type="monotone"
                dataKey="expenses"
                stroke="hsl(var(--destructive))"
                strokeWidth={2}
                dot={{ fill: "hsl(var(--destructive))", r: 4 }}
                name="Expenses"
              />
              <Line
                type="monotone"
                dataKey="net"
                stroke="hsl(var(--gold))"
                strokeWidth={3}
                dot={{ fill: "hsl(var(--gold))", r: 5 }}
                name="Net"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Goals Progress Overview */}
      <Card className="p-6 bg-card border-glow-accent mt-6 animate-fade-in [animation-delay:300ms]">
        <h2 className="text-xl font-bold text-accent mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Goal Progress Overview
        </h2>
        <div className="space-y-4">
          {(data.goals || []).length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No goals set yet. Plant your first goal to track progress!
            </p>
          ) : (
            (data.goals || []).map((goal) => (
              <div
                key={goal.id}
                className="p-4 rounded-lg bg-gradient-accent border border-accent/30"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-accent-foreground">
                    {goal.title}
                  </h3>
                  <span className="text-sm font-bold text-accent">
                    {goal.progress}%
                  </span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent transition-all duration-500"
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {goal.category === "short" ? "Short-term" : "Long-term"} Goal
                </p>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};

export default Statistics;
