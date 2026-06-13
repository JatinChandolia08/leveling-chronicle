import { useState } from "react";
import { useGoals, GoalPeriod, Goal } from "@/hooks/useGoals";
import { useTasks } from "@/hooks/useTasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Target, Plus, Trash2, CheckCircle2, Trophy } from "lucide-react";

const PERIODS: { value: GoalPeriod; label: string; emoji: string }[] = [
  { value: 'weekly', label: 'Weekly', emoji: '📆' },
  { value: 'monthly', label: 'Monthly', emoji: '🗓️' },
  { value: 'yearly', label: 'Yearly', emoji: '🏆' },
];

export default function GoalsSection() {
  const { goals, addGoal, deleteGoal, toggleGoalComplete } = useGoals();
  const { tasks } = useTasks();
  const [active, setActive] = useState<GoalPeriod>('weekly');
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState<number>(5);

  const submit = async () => {
    if (!title.trim()) return;
    await addGoal(title.trim(), active, target);
    setTitle(""); setTarget(5);
  };

  const progressFor = (g: Goal) => {
    const start = new Date(g.period_start);
    const end = new Date(g.period_end); end.setHours(23, 59, 59, 999);
    const completedInRange = tasks.filter((t) => t.is_completed && t.completed_at && (() => {
      const d = new Date(t.completed_at!); return d >= start && d <= end;
    })()).length;
    return Math.min(100, Math.round((completedInRange / g.target_count) * 100));
  };

  return (
    <div className="bg-card rounded-xl border border-border p-5">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-5 h-5 text-primary" />
        <h2 className="text-lg font-semibold text-foreground">Goals</h2>
        <span className="ml-auto text-xs text-muted-foreground">Tracked from completed quests</span>
      </div>

      <Tabs value={active} onValueChange={(v) => setActive(v as GoalPeriod)}>
        <TabsList className="grid grid-cols-3 w-full mb-4">
          {PERIODS.map((p) => (
            <TabsTrigger key={p.value} value={p.value}>{p.emoji} {p.label}</TabsTrigger>
          ))}
        </TabsList>

        {PERIODS.map((p) => {
          const list = goals.filter((g) => g.period === p.value);
          return (
            <TabsContent key={p.value} value={p.value} className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  placeholder={`Add a ${p.label.toLowerCase()} goal (e.g. complete 10 quests)`}
                  maxLength={120}
                  className="flex-1"
                />
                <Input
                  type="number" min={1} max={999}
                  value={target}
                  onChange={(e) => setTarget(parseInt(e.target.value || '1'))}
                  className="w-20 text-center"
                  title="Target count"
                />
                <Button onClick={submit} disabled={!title.trim()} size="icon">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {list.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No {p.label.toLowerCase()} goals yet. Add one above.
                </div>
              ) : (
                <div className="space-y-2">
                  {list.map((g) => {
                    const pct = progressFor(g);
                    const reached = pct >= 100;
                    return (
                      <div key={g.id} className={`group p-3 rounded-lg border ${reached ? 'bg-primary/5 border-primary/40' : 'bg-background border-border'}`}>
                        <div className="flex items-center gap-2 mb-1">
                          {reached ? <Trophy className="w-4 h-4 text-gold" /> : <CheckCircle2 className="w-4 h-4 text-muted-foreground" />}
                          <span className={`text-sm font-medium flex-1 ${g.is_completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{g.title}</span>
                          <span className="text-xs text-muted-foreground tabular-nums">{pct}% · target {g.target_count}</span>
                          <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100" onClick={() => deleteGoal(g.id)}>
                            <Trash2 className="w-3.5 h-3.5 text-destructive" />
                          </Button>
                        </div>
                        <Progress value={pct} className="h-2" />
                        <div className="flex items-center justify-between mt-1.5 text-[10px] text-muted-foreground">
                          <span>{g.period_start} → {g.period_end}</span>
                          {reached && !g.is_completed && (
                            <Button variant="ghost" size="sm" className="h-6 text-[10px] text-primary" onClick={() => toggleGoalComplete(g.id, true)}>
                              Mark achieved
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}