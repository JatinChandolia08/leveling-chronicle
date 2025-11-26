import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Plus, Calendar as CalendarIcon, Trash2, Undo2 } from "lucide-react";
import { Task } from "@/pages/Dashboard";
import { soundManager } from "@/lib/sounds";

interface TasksColumnProps {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  onToggleTask: (taskId: string) => void;
}

export const TasksColumn = ({
  tasks,
  setTasks,
  onToggleTask,
}: TasksColumnProps) => {
  const [newTask, setNewTask] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const addTask = () => {
    if (newTask.trim()) {
      soundManager.playClick();
      const task: Task = {
        id: Date.now().toString(),
        text: newTask,
        completed: false,
        date: selectedDate || new Date(),
      };
      setTasks([...tasks, task]);
      setNewTask("");
    }
  };

  const deleteTask = (taskId: string) => {
    soundManager.playClick();
    setTasks(tasks.filter((task) => task.id !== taskId));
  };

  const todayTasks = tasks.filter(
    (task) =>
      new Date(task.date).toDateString() === new Date().toDateString()
  );

  return (
    <Card className="p-6 bg-card border-glow-secondary animate-slide-up hover:border-secondary/50 transition-all">
      <div className="flex items-center gap-2 mb-4">
        <CalendarIcon className="w-5 h-5 text-secondary animate-glow" />
        <h2 className="text-xl font-bold text-secondary text-glow-secondary">
          Daily Quests
        </h2>
      </div>

      {/* Add Task */}
      <div className="flex gap-2 mb-4">
        <Input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && addTask()}
          placeholder="New quest..."
          className="bg-muted border-secondary/30 focus:border-secondary transition-all"
        />
        <Button
          onClick={addTask}
          size="icon"
          className="bg-secondary hover:bg-secondary/80 glow-secondary transition-all hover:scale-110"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Task List */}
      <div className="space-y-2 mb-4 max-h-60 overflow-y-auto">
        {todayTasks.map((task, index) => (
          <div
            key={task.id}
            className={`flex items-center gap-3 p-3 rounded-lg border transition-all hover:scale-[1.02] ${
              task.completed
                ? "bg-muted/50 border-muted"
                : "bg-gradient-secondary border-secondary/30 hover:border-secondary/50"
            }`}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            <Checkbox
              checked={task.completed}
              onCheckedChange={() => onToggleTask(task.id)}
              className="border-secondary data-[state=checked]:bg-secondary data-[state=checked]:border-secondary transition-all"
            />
            <span
              className={`flex-1 transition-all ${
                task.completed
                  ? "line-through text-muted-foreground"
                  : "text-foreground"
              }`}
            >
              {task.text}
            </span>
            {task.completed && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onToggleTask(task.id)}
                className="h-8 w-8 text-muted-foreground hover:text-secondary hover:bg-secondary/10 transition-all"
                title="Undo completion (-1 EXP)"
              >
                <Undo2 className="w-4 h-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => deleteTask(task.id)}
              className="h-8 w-8 text-destructive hover:bg-destructive/10 transition-all hover:scale-110"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        {todayTasks.length === 0 && (
          <p className="text-center text-muted-foreground py-8 animate-fade-in">
            No quests for today. Add one above!
          </p>
        )}
      </div>

      {/* Mini Calendar */}
      <div className="border-t border-secondary/30 pt-4">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          className="rounded-md border border-secondary/30 p-3"
        />
      </div>
    </Card>
  );
};
