import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Plus, Calendar as CalendarIcon, Trash2 } from "lucide-react";
import { Task } from "@/pages/Dashboard";
import { soundManager } from "@/lib/sounds";

interface TasksColumnProps {
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  onCompleteTask: (taskId: string) => void;
}

export const TasksColumn = ({
  tasks,
  setTasks,
  onCompleteTask,
}: TasksColumnProps) => {
  const [newTask, setNewTask] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const addTask = () => {
    if (newTask.trim()) {
      const task: Task = {
        id: Date.now().toString(),
        text: newTask,
        completed: false,
        date: selectedDate || new Date(),
      };
      setTasks([...tasks, task]);
      setNewTask("");
      soundManager.playClick();
    }
  };

  const deleteTask = (taskId: string) => {
    setTasks(tasks.filter((task) => task.id !== taskId));
  };

  const todayTasks = tasks.filter(
    (task) =>
      new Date(task.date).toDateString() === new Date().toDateString()
  );

  return (
    <Card className="p-6 bg-card border-glow-secondary animate-slide-up">
      <div className="flex items-center gap-2 mb-4">
        <CalendarIcon className="w-5 h-5 text-secondary" />
        <h2 className="text-xl font-bold text-secondary text-glow-secondary">
          Daily Tasks
        </h2>
      </div>

      {/* Add Task */}
      <div className="flex gap-2 mb-4">
        <Input
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && addTask()}
          placeholder="New task..."
          className="bg-muted border-secondary/30"
        />
        <Button
          onClick={addTask}
          size="icon"
          className="bg-secondary hover:bg-secondary/80 glow-secondary"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Task List */}
      <div className="space-y-2 mb-4 max-h-60 overflow-y-auto">
        {todayTasks.map((task) => (
          <div
            key={task.id}
            className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
              task.completed
                ? "bg-muted/50 border-muted"
                : "bg-gradient-secondary border-secondary/30"
            }`}
          >
            <Checkbox
              checked={task.completed}
              onCheckedChange={() => !task.completed && onCompleteTask(task.id)}
              className="border-secondary"
            />
            <span
              className={`flex-1 ${
                task.completed
                  ? "line-through text-muted-foreground"
                  : "text-foreground"
              }`}
            >
              {task.text}
            </span>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => deleteTask(task.id)}
              className="h-8 w-8 text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ))}
        {todayTasks.length === 0 && (
          <p className="text-center text-muted-foreground py-8">
            No tasks for today. Add one above!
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
