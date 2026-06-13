import { useMemo, useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { useGoals } from "@/hooks/useGoals";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from "recharts";
import { format, subDays, startOfDay } from "date-fns";
import { TrendingUp } from "lucide-react";

export default function ProgressChart() {
  const { tasks } = useTasks();
  const { goals } = useGoals();
  const [tab, setTab] = useState<'exp' | 'quests' | 'goals'>('exp');

  const last30 = useMemo(() => {
    const days: { date: string; label: string; exp: number; count: number }[] = [];
    const today = startOfDay(new Date());
    for (let i = 29; i >= 0; i--) {
      const d = subDays(today, i);
      const key = format(d, 'yyyy-MM-dd');
      days.push({ date: key, label: format(d, 'MMM d'), exp: 0, count: 0 });
    }
    const map = new Map(days.map((d) => [d.date, d]));
    tasks.forEach((t) => {
      if (t.is_completed && t.completed_at) {
        const k = format(new Date(t.completed_at), 'yyyy-MM-dd');
        const row = map.get(k);
        if (row) { row.exp += t.exp_reward; row.count += 1; }
      }
    });
    return days;
  }, [tasks]);

  const goalProgress = useMemo(() => {
    return goals.map((g) => {
      const start = new Date(g.period_start);
      const end = new Date(g.period_end); end.setHours(23,59,59,999);
      const completed = tasks.filter((t) => t.is_completed && t.completed_at && (() => {
        const d = new Date(t.completed_at!); return d >= start && d <= end;
      })()).length;
      const pct = Math.min(100, Math.round((completed / g.target_count) * 100));
      return { name: g.title.length > 18 ? g.title.slice(0, 18) + '…' : g.title, pct, period: g.period };
    });
  }, [goals, tasks]);

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Progress Over Time</h2>
      </div>
      <Tabs value={tab} onValueChange={(v) => setTab(v as any)}>
        <TabsList className="grid grid-cols-3 w-full mb-4">
          <TabsTrigger value="exp">EXP / day</TabsTrigger>
          <TabsTrigger value="quests">Quests / day</TabsTrigger>
          <TabsTrigger value="goals">Goal completion</TabsTrigger>
        </TabsList>

        <TabsContent value="exp">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={last30} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                <defs>
                  <linearGradient id="expFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={4} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="exp" stroke="hsl(var(--primary))" fill="url(#expFill)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        <TabsContent value="quests">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last30} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" tick={{ fontSize: 10 }} interval={4} />
                <YAxis tick={{ fontSize: 10 }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </TabsContent>

        <TabsContent value="goals">
          {goalProgress.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-muted-foreground">
              Add goals to see completion percentages here.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={goalProgress} layout="vertical" margin={{ top: 10, right: 20, bottom: 0, left: 80 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={120} />
                  <Tooltip formatter={(v) => `${v}%`} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="pct" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}