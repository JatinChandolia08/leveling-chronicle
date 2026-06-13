import { useState, useCallback } from "react";
import { useTasks, Task, TaskCategory } from "@/hooks/useTasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  Trash2, Swords, Sparkles, CheckCircle2, Circle,
  Calendar, CalendarDays, CalendarRange, Clock, Pencil, Check, X, Loader2, Wand2
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { soundManager } from "@/lib/sounds";

type Period = 'daily' | 'weekly' | 'monthly';

const PERIOD_CONFIG: Record<Period, { label: string; icon: typeof Calendar; color: string; exp: number; emoji: string }> = {
  daily:   { label: 'Daily',   icon: Calendar,      color: 'primary',   exp: 1, emoji: '📅' },
  weekly:  { label: 'Weekly',  icon: CalendarDays,  color: 'secondary', exp: 3, emoji: '📆' },
  monthly: { label: 'Monthly', icon: CalendarRange, color: 'gold',      exp: 5, emoji: '🗓️' },
};

export const QuestPanel = () => {
  const { tasks, toggleTask, deleteTask, updateTaskTitle, generateQuests, generating } = useTasks();
  const [activeTab, setActiveTab] = useState<Period>('daily');
  const [proofFor, setProofFor] = useState<Task | null>(null);
  const [proofText, setProofText] = useState("");
  const [submittingProof, setSubmittingProof] = useState(false);

  const playHover = useCallback(() => soundManager.playHover(), []);

  const periodTasks = tasks.filter((t) => t.category === activeTab);
  const pending = periodTasks.filter((t) => !t.is_completed);
  const completed = periodTasks.filter((t) => t.is_completed);

  const handleTab = (v: string) => { soundManager.playClick(); setActiveTab(v as Period); };

  const openProof = (task: Task) => {
    setProofText("");
    setProofFor(task);
  };

  const submitProof = async () => {
    if (!proofFor) return;
    setSubmittingProof(true);
    const ok = await toggleTask(proofFor.id, proofText);
    setSubmittingProof(false);
    if (ok) { setProofFor(null); setProofText(""); }
  };

  const handleClickTask = (task: Task) => {
    if (task.is_completed) {
      // uncomplete instantly, no proof needed
      soundManager.playClick();
      toggleTask(task.id);
    } else {
      openProof(task);
    }
  };

  const config = PERIOD_CONFIG[activeTab];

  return (
    <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-primary/30 card-anime h-full">
      <div className="flex items-center gap-2 mb-3">
        <Swords className="w-5 h-5 text-primary" />
        <h2 className="font-game text-lg text-primary">GUILD QUESTS</h2>
        <span className="ml-auto text-xs text-muted-foreground font-ui">
          {completed.length}/{periodTasks.length} {config.label}
        </span>
      </div>

      <Tabs value={activeTab} onValueChange={handleTab} className="mb-3">
        <TabsList className="w-full grid grid-cols-3 h-9 bg-muted/50">
          {(Object.keys(PERIOD_CONFIG) as Period[]).map((p) => {
            const c = PERIOD_CONFIG[p];
            return (
              <TabsTrigger key={p} value={p} onMouseEnter={playHover}
                className={`text-xs data-[state=active]:bg-${c.color}/20 data-[state=active]:text-${c.color}`}>
                {c.emoji} {c.label}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <Button
        onClick={() => { soundManager.playClick(); generateQuests(activeTab); }}
        onMouseEnter={playHover}
        disabled={generating}
        className="w-full mb-3 bg-primary/90 hover:bg-primary text-primary-foreground gap-2"
      >
        {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
        {generating ? "Summoning…" : `Summon AI ${config.label} Quests`}
        <span className="text-[10px] opacity-80">(+{config.exp} EXP each)</span>
      </Button>

      <ScrollArea className="h-[280px] pr-2">
        {pending.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-muted-foreground mb-2 font-ui">ACTIVE QUESTS</p>
            <div className="space-y-2">
              {pending.map((task) => (
                <TaskItem key={task.id} task={task} onClick={handleClickTask} onDelete={deleteTask} onEdit={updateTaskTitle} />
              ))}
            </div>
          </div>
        )}

        {completed.length > 0 && (
          <div>
            <p className="text-xs text-muted-foreground mb-2 font-ui">COMPLETED</p>
            <div className="space-y-2">
              {completed.slice(0, 10).map((task) => (
                <TaskItem key={task.id} task={task} onClick={handleClickTask} onDelete={deleteTask} onEdit={updateTaskTitle} />
              ))}
            </div>
          </div>
        )}

        {periodTasks.length === 0 && (
          <div className="text-center py-10 text-muted-foreground">
            <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-30 text-primary" />
            <p className="font-ui text-sm">No {config.label.toLowerCase()} quests yet.</p>
            <p className="font-ui text-xs mt-1 opacity-70">Tap "Summon AI Quests" above.</p>
          </div>
        )}
      </ScrollArea>

      <Dialog open={!!proofFor} onOpenChange={(o) => !o && setProofFor(null)}>
        <DialogContent className="card-anime border-primary/30 max-w-md">
          <DialogHeader>
            <DialogTitle className="font-game text-primary flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" /> Proof of Effort
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <p className="text-sm text-foreground/90 font-medium">{proofFor?.title}</p>
            <p className="text-xs text-muted-foreground">
              Write one short line about what you actually did. This locks in your EXP and keeps you honest.
            </p>
            <Input
              autoFocus
              value={proofText}
              onChange={(e) => setProofText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !submittingProof) submitProof(); }}
              placeholder="e.g. Studied calculus for 45 min, finished 8 problems"
              maxLength={280}
              className="bg-background/60"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground">
              <span>Min 3 chars · Max 280</span>
              <span>{proofText.length}/280</span>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="ghost" onClick={() => setProofFor(null)}>Cancel</Button>
            <Button onClick={submitProof} disabled={submittingProof || proofText.trim().length < 3} className="gap-2">
              {submittingProof && <Loader2 className="w-4 h-4 animate-spin" />}
              Complete Quest (+{proofFor?.exp_reward ?? 0} EXP)
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

interface TaskItemProps {
  task: Task;
  onClick: (task: Task) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, newTitle: string) => void;
}

const TaskItem = ({ task, onClick, onDelete, onEdit }: TaskItemProps) => {
  const cat = (PERIOD_CONFIG as any)[task.category] ?? PERIOD_CONFIG.daily;
  const Icon = cat.icon;
  const isOverdue = task.deadline && new Date(task.deadline) < new Date() && !task.is_completed;
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(task.title);

  const saveEdit = () => {
    const v = editValue.trim();
    if (v && v !== task.title) onEdit(task.id, v);
    setIsEditing(false);
  };

  return (
    <div
      className={`group flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer hover:scale-[1.01] ${
        task.is_completed
          ? "bg-primary/5 border-primary/20 opacity-80"
          : isOverdue
          ? "bg-destructive/10 border-destructive/40"
          : task.category === 'monthly'
          ? "bg-gold/5 border-gold/30 hover:border-gold/60"
          : task.category === 'weekly'
          ? "bg-secondary/5 border-secondary/30 hover:border-secondary/60"
          : "bg-background/30 border-border/50 hover:border-primary/50"
      }`}
      onClick={() => !isEditing && onClick(task)}
      onMouseEnter={() => soundManager.playHover()}
    >
      <div className="shrink-0">
        {task.is_completed ? (
          <CheckCircle2 className="w-5 h-5 text-primary" />
        ) : (
          <Circle className={`w-5 h-5 ${
            task.category === 'monthly' ? "text-gold" :
            task.category === 'weekly' ? "text-secondary" :
            "text-muted-foreground"
          }`} />
        )}
      </div>

      <div className="flex-1 min-w-0">
        {isEditing ? (
          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <Input
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveEdit();
                if (e.key === "Escape") { setEditValue(task.title); setIsEditing(false); }
              }}
              className="h-7 text-sm bg-background/70"
              autoFocus
              maxLength={200}
            />
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={saveEdit}>
              <Check className="w-3.5 h-3.5 text-accent" />
            </Button>
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => { setEditValue(task.title); setIsEditing(false); }}>
              <X className="w-3.5 h-3.5 text-muted-foreground" />
            </Button>
          </div>
        ) : (
          <p className={`font-ui text-sm ${task.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
            {task.title}
          </p>
        )}
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className={`text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 ${
            task.category === 'monthly' ? "bg-gold/20 text-gold"
            : task.category === 'weekly' ? "bg-secondary/20 text-secondary"
            : "bg-primary/20 text-primary"
          }`}>
            <Icon className="w-2.5 h-2.5" />
            {cat.label}
          </span>
          <span className="text-[10px] text-muted-foreground">+{task.exp_reward} EXP</span>
          {task.is_ai_generated && (
            <span className="text-[10px] px-1 rounded bg-primary/10 text-primary flex items-center gap-0.5">
              <Wand2 className="w-2.5 h-2.5" /> AI
            </span>
          )}
          {task.deadline && !task.is_completed && (
            <span className={`text-[10px] flex items-center gap-0.5 ${isOverdue ? "text-destructive" : "text-muted-foreground"}`}>
              <Clock className="w-2.5 h-2.5" />
              {isOverdue ? "Overdue" : formatDistanceToNow(new Date(task.deadline), { addSuffix: true })}
            </span>
          )}
        </div>
        {task.is_completed && task.proof_note && (
          <p className="text-[11px] text-muted-foreground italic mt-1 truncate" title={task.proof_note}>
            "{task.proof_note}"
          </p>
        )}
      </div>

      {!task.is_completed && !isEditing && (
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7"
          onClick={(e) => { e.stopPropagation(); setEditValue(task.title); setIsEditing(true); }}
        >
          <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7"
        onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
      >
        <Trash2 className="w-3.5 h-3.5 text-destructive" />
      </Button>
    </div>
  );
};