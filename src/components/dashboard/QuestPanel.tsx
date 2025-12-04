import { useState } from "react";
import { useTasks, Task } from "@/hooks/useTasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Plus, Star, Trash2, Swords, Sparkles, CheckCircle2, Circle
} from "lucide-react";

export const QuestPanel = () => {
  const { tasks, addTask, toggleTask, deleteTask, pendingTasks, completedTasks } = useTasks();
  const [newTask, setNewTask] = useState("");
  const [isSpecial, setIsSpecial] = useState(false);

  const handleAddTask = () => {
    if (newTask.trim()) {
      addTask(newTask, isSpecial);
      setNewTask("");
      setIsSpecial(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAddTask();
    }
  };

  return (
    <div className="bg-card/60 backdrop-blur-sm rounded-xl p-4 border border-primary/30 card-anime h-full">
      <div className="flex items-center gap-2 mb-4">
        <Swords className="w-5 h-5 text-primary" />
        <h2 className="font-game text-lg text-primary">QUESTS</h2>
        <span className="ml-auto text-xs text-muted-foreground font-ui">
          {completedTasks.length}/{tasks.length} Complete
        </span>
      </div>

      {/* Add New Task */}
      <div className="flex gap-2 mb-4">
        <Input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Enter new quest..."
          className="bg-background/50 border-primary/20 text-sm"
          maxLength={200}
        />
        <Button
          onClick={() => setIsSpecial(!isSpecial)}
          variant="outline"
          size="icon"
          className={`shrink-0 ${isSpecial ? "bg-gold/20 border-gold text-gold" : "border-muted"}`}
          title="Toggle Special Quest (+5 EXP)"
        >
          <Star className={`w-4 h-4 ${isSpecial ? "fill-gold" : ""}`} />
        </Button>
        <Button
          onClick={handleAddTask}
          size="icon"
          className="shrink-0 bg-primary hover:bg-primary/80"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {isSpecial && (
        <p className="text-xs text-gold mb-3 flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          Special Quest: +5 EXP on completion
        </p>
      )}

      <ScrollArea className="h-[300px] pr-2">
        {/* Pending Quests */}
        {pendingTasks.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-muted-foreground mb-2 font-ui">ACTIVE QUESTS</p>
            <div className="space-y-2">
              {pendingTasks.map((task) => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={toggleTask} 
                  onDelete={deleteTask}
                />
              ))}
            </div>
          </div>
        )}

        {/* Completed Quests */}
        {completedTasks.length > 0 && (
          <div>
            <p className="text-xs text-muted-foreground mb-2 font-ui">COMPLETED</p>
            <div className="space-y-2">
              {completedTasks.slice(0, 10).map((task) => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={toggleTask} 
                  onDelete={deleteTask}
                />
              ))}
            </div>
          </div>
        )}

        {tasks.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Swords className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="font-ui text-sm">No quests yet. Add your first quest!</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
};

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const TaskItem = ({ task, onToggle, onDelete }: TaskItemProps) => {
  return (
    <div
      className={`group flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer hover:scale-[1.02] ${
        task.is_completed
          ? "bg-primary/5 border-primary/20 opacity-70"
          : task.is_special
          ? "bg-gold/5 border-gold/30 hover:border-gold/50"
          : "bg-background/30 border-border/50 hover:border-primary/50"
      }`}
      onClick={() => onToggle(task.id)}
    >
      <div className="shrink-0">
        {task.is_completed ? (
          <CheckCircle2 className="w-5 h-5 text-primary" />
        ) : (
          <Circle className={`w-5 h-5 ${task.is_special ? "text-gold" : "text-muted-foreground"}`} />
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <p className={`font-ui text-sm ${task.is_completed ? "line-through text-muted-foreground" : "text-foreground"}`}>
          {task.title}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          {task.is_special && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-gold/20 text-gold flex items-center gap-1">
              <Star className="w-2.5 h-2.5 fill-gold" /> SPECIAL
            </span>
          )}
          <span className="text-[10px] text-muted-foreground">+{task.exp_reward} EXP</span>
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(task.id);
        }}
      >
        <Trash2 className="w-3.5 h-3.5 text-destructive" />
      </Button>
    </div>
  );
};
