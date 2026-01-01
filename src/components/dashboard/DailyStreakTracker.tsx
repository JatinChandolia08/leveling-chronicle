import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Calendar, Plus, Flame, Check, X, Target, Zap, Trophy
} from "lucide-react";
import { soundManager } from "@/lib/sounds";
import { format, subDays, startOfDay, isSameDay } from "date-fns";

interface RoutineTask {
  id: string;
  name: string;
  completedDates: string[]; // Array of date strings in 'yyyy-MM-dd' format
}

export const DailyStreakTracker = () => {
  const [routineTasks, setRoutineTasks] = useState<RoutineTask[]>([]);
  const [newTaskName, setNewTaskName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('dailyStreakTracker');
    if (saved) {
      setRoutineTasks(JSON.parse(saved));
    } else {
      // Default routine tasks
      setRoutineTasks([
        { id: '1', name: 'Morning Workout', completedDates: [] },
        { id: '2', name: 'Study 2 Hours', completedDates: [] },
        { id: '3', name: 'Read 30 Minutes', completedDates: [] },
        { id: '4', name: 'Drink 8 Glasses Water', completedDates: [] },
      ]);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (routineTasks.length > 0) {
      localStorage.setItem('dailyStreakTracker', JSON.stringify(routineTasks));
    }
  }, [routineTasks]);

  const today = format(new Date(), 'yyyy-MM-dd');
  
  // Generate last 30 days
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i);
    return {
      date: format(date, 'yyyy-MM-dd'),
      dayNum: format(date, 'd'),
      isToday: isSameDay(date, new Date()),
    };
  });

  const toggleTaskForDate = (taskId: string, dateStr: string) => {
    soundManager.playTaskComplete();
    
    setRoutineTasks(tasks => tasks.map(task => {
      if (task.id === taskId) {
        const hasDate = task.completedDates.includes(dateStr);
        return {
          ...task,
          completedDates: hasDate
            ? task.completedDates.filter(d => d !== dateStr)
            : [...task.completedDates, dateStr],
        };
      }
      return task;
    }));
  };

  const addTask = () => {
    if (!newTaskName.trim()) return;
    
    soundManager.playClick();
    const newTask: RoutineTask = {
      id: Date.now().toString(),
      name: newTaskName,
      completedDates: [],
    };
    
    setRoutineTasks([...routineTasks, newTask]);
    setNewTaskName("");
    setDialogOpen(false);
  };

  const deleteTask = (taskId: string) => {
    soundManager.playClick();
    setRoutineTasks(routineTasks.filter(t => t.id !== taskId));
  };

  // Calculate streak for a task
  const getStreak = (task: RoutineTask) => {
    let streak = 0;
    const sortedDates = [...task.completedDates].sort().reverse();
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    
    for (let i = 0; i < 30; i++) {
      const checkDate = format(subDays(new Date(), i), 'yyyy-MM-dd');
      if (sortedDates.includes(checkDate)) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    return streak;
  };

  // Calculate completion rate
  const getCompletionRate = (task: RoutineTask) => {
    const last30 = last30Days.map(d => d.date);
    const completed = task.completedDates.filter(d => last30.includes(d)).length;
    return Math.round((completed / 30) * 100);
  };

  // Get total completed today
  const todayCompleted = routineTasks.filter(t => t.completedDates.includes(today)).length;

  return (
    <Card className="card-anime border-emerald-500/40 bg-gradient-to-br from-slate-900/80 via-gray-900/80 to-slate-800/80 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-game text-lg flex items-center gap-2 text-emerald-400">
            <Calendar className="w-5 h-5" />
            DAILY STREAK
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-xs font-ui text-slate-400 bg-slate-800/50 px-2 py-1 rounded-lg border border-slate-700">
              {todayCompleted}/{routineTasks.length} Today
            </span>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="ghost" className="text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/30">
                  <Plus className="w-4 h-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-900 border-emerald-500/30">
                <DialogHeader>
                  <DialogTitle className="font-game text-emerald-400">Add Routine Task</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Input
                    placeholder="Task name..."
                    value={newTaskName}
                    onChange={(e) => setNewTaskName(e.target.value)}
                    className="font-ui bg-slate-800/50 border-emerald-500/30 text-slate-100 placeholder:text-slate-500"
                    onKeyDown={(e) => e.key === 'Enter' && addTask()}
                  />
                  <Button 
                    onClick={addTask} 
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-ui"
                  >
                    Add Task
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* 30-Day Header */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[600px]">
            {/* Day Numbers Row */}
            <div className="flex items-center gap-0.5 mb-2">
              <div className="w-32 shrink-0" />
              {last30Days.map((day, idx) => (
                <div 
                  key={day.date}
                  className={`w-5 h-5 flex items-center justify-center text-[10px] font-ui ${
                    day.isToday 
                      ? 'text-emerald-400 font-bold' 
                      : 'text-slate-500'
                  }`}
                >
                  {day.dayNum}
                </div>
              ))}
              <div className="w-16 shrink-0 text-center text-[10px] font-ui text-slate-500">
                Streak
              </div>
            </div>

            {/* Tasks Grid */}
            <div className="space-y-1.5">
              {routineTasks.map((task) => {
                const streak = getStreak(task);
                const completionRate = getCompletionRate(task);
                
                return (
                  <div key={task.id} className="flex items-center gap-0.5 group">
                    {/* Task Name */}
                    <div className="w-32 shrink-0 flex items-center gap-2 pr-2">
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-300"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <span className="font-ui text-xs text-slate-300 truncate flex-1" title={task.name}>
                        {task.name}
                      </span>
                    </div>
                    
                    {/* 30-Day Grid */}
                    {last30Days.map((day) => {
                      const isCompleted = task.completedDates.includes(day.date);
                      
                      return (
                        <button
                          key={day.date}
                          onClick={() => toggleTaskForDate(task.id, day.date)}
                          className={`w-5 h-5 rounded-sm border transition-all flex items-center justify-center ${
                            isCompleted
                              ? 'bg-emerald-500/80 border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                              : day.isToday
                                ? 'bg-slate-700/50 border-emerald-500/50 hover:border-emerald-400'
                                : 'bg-slate-800/30 border-slate-700/50 hover:border-slate-500'
                          }`}
                        >
                          {isCompleted && (
                            <Check className="w-3 h-3 text-white" />
                          )}
                        </button>
                      );
                    })}
                    
                    {/* Streak Count */}
                    <div className="w-16 shrink-0 flex items-center justify-center gap-1">
                      {streak > 0 ? (
                        <div className="flex items-center gap-1 text-xs">
                          <Flame className={`w-3 h-3 ${streak >= 7 ? 'text-orange-400 animate-pulse' : 'text-orange-500/70'}`} />
                          <span className={`font-game ${streak >= 7 ? 'text-orange-400' : 'text-slate-400'}`}>
                            {streak}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-600 text-[10px]">-</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-700/50">
          <div className="text-center p-2 rounded-lg bg-slate-800/30 border border-slate-700/30">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Target className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <p className="font-game text-lg text-emerald-400">{routineTasks.length}</p>
            <p className="font-ui text-[10px] text-slate-500 uppercase">Routines</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-slate-800/30 border border-slate-700/30">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Zap className="w-3.5 h-3.5 text-yellow-400" />
            </div>
            <p className="font-game text-lg text-yellow-400">{todayCompleted}</p>
            <p className="font-ui text-[10px] text-slate-500 uppercase">Today</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-slate-800/30 border border-slate-700/30">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Trophy className="w-3.5 h-3.5 text-orange-400" />
            </div>
            <p className="font-game text-lg text-orange-400">
              {Math.max(...routineTasks.map(t => getStreak(t)), 0)}
            </p>
            <p className="font-ui text-[10px] text-slate-500 uppercase">Best Streak</p>
          </div>
        </div>

        {routineTasks.length === 0 && (
          <div className="text-center py-6 text-slate-500 font-ui">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No routines yet. Add your first daily task!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
