import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  ArrowLeft, Calendar, Plus, Check, X, Flame, TrendingUp
} from "lucide-react";
import { soundManager } from "@/lib/sounds";
import { format, getDaysInMonth, startOfMonth, getDay } from "date-fns";

interface RoutineTask {
  id: string;
  name: string;
  completedDates: string[];
}

const Streak = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [routineTasks, setRoutineTasks] = useState<RoutineTask[]>([]);
  const [newTaskName, setNewTaskName] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentDate] = useState(new Date());

  const currentMonth = format(currentDate, "MMMM yyyy");
  const daysInMonth = getDaysInMonth(currentDate);
  const today = format(currentDate, 'yyyy-MM-dd');
  const todayDay = currentDate.getDate();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('streakTrackerData');
    if (saved) {
      setRoutineTasks(JSON.parse(saved));
    } else {
      setRoutineTasks([
        { id: '1', name: 'Morning Exercise', completedDates: [] },
        { id: '2', name: 'Study Session', completedDates: [] },
        { id: '3', name: 'Reading', completedDates: [] },
        { id: '4', name: 'Meditation', completedDates: [] },
        { id: '5', name: 'Healthy Eating', completedDates: [] },
      ]);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (routineTasks.length > 0) {
      localStorage.setItem('streakTrackerData', JSON.stringify(routineTasks));
    }
  }, [routineTasks]);

  // Generate days 1-30 (or days in current month)
  const days = Array.from({ length: Math.min(30, daysInMonth) }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = format(new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNum), 'yyyy-MM-dd');
    return {
      day: dayNum,
      date: dateStr,
      isToday: dayNum === todayDay,
      isPast: dayNum < todayDay,
    };
  });

  const toggleTaskForDate = (taskId: string, dateStr: string) => {
    soundManager.playClick();
    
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

  // Calculate current streak for a task
  const getStreak = (task: RoutineTask) => {
    let streak = 0;
    for (let i = todayDay; i >= 1; i--) {
      const checkDate = format(new Date(currentDate.getFullYear(), currentDate.getMonth(), i), 'yyyy-MM-dd');
      if (task.completedDates.includes(checkDate)) {
        streak++;
      } else if (i < todayDay) {
        break;
      }
    }
    return streak;
  };

  // Get completion count for month
  const getMonthlyCount = (task: RoutineTask) => {
    return task.completedDates.filter(d => d.startsWith(format(currentDate, 'yyyy-MM'))).length;
  };

  const handleBack = () => {
    soundManager.playClick();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-6 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold text-gray-900 tracking-tight">
              Daily Streak
            </h1>
            <p className="text-gray-500 mt-1">Track your daily habits and build consistency</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200 shadow-sm">
              <Calendar className="w-5 h-5 text-emerald-600" />
              <span className="font-medium text-gray-800">{currentMonth}</span>
            </div>
            
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Task
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-white border-gray-200">
                <DialogHeader>
                  <DialogTitle className="text-gray-900">Add New Routine</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <Input
                    placeholder="Enter task name..."
                    value={newTaskName}
                    onChange={(e) => setNewTaskName(e.target.value)}
                    className="border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                    onKeyDown={(e) => e.key === 'Enter' && addTask()}
                  />
                  <Button 
                    onClick={addTask} 
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    Add Task
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {/* Table Header - Days */}
          <div className="overflow-x-auto">
            <div className="min-w-[900px]">
              {/* Header Row */}
              <div className="flex items-center border-b border-gray-200 bg-gray-50">
                <div className="w-48 shrink-0 px-4 py-3 border-r border-gray-200">
                  <span className="text-sm font-medium text-gray-600">Routine</span>
                </div>
                <div className="flex-1 flex">
                  {days.map((day) => (
                    <div 
                      key={day.day}
                      className={`w-8 flex-shrink-0 py-3 text-center border-r border-gray-100 last:border-r-0 ${
                        day.isToday ? 'bg-emerald-50' : ''
                      }`}
                    >
                      <span className={`text-xs font-medium ${
                        day.isToday 
                          ? 'text-emerald-700' 
                          : day.isPast 
                            ? 'text-gray-400' 
                            : 'text-gray-500'
                      }`}>
                        {day.day}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="w-20 shrink-0 px-3 py-3 text-center border-l border-gray-200">
                  <span className="text-xs font-medium text-gray-600">Streak</span>
                </div>
                <div className="w-20 shrink-0 px-3 py-3 text-center border-l border-gray-200">
                  <span className="text-xs font-medium text-gray-600">Done</span>
                </div>
              </div>

              {/* Task Rows */}
              {routineTasks.map((task, idx) => {
                const streak = getStreak(task);
                const monthlyCount = getMonthlyCount(task);
                
                return (
                  <div 
                    key={task.id} 
                    className={`flex items-center border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50 transition-colors group ${
                      idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                    }`}
                  >
                    {/* Task Name */}
                    <div className="w-48 shrink-0 px-4 py-3 border-r border-gray-200">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <span className="text-sm text-gray-800 truncate" title={task.name}>
                          {task.name}
                        </span>
                      </div>
                    </div>
                    
                    {/* Day Cells */}
                    <div className="flex-1 flex">
                      {days.map((day) => {
                        const isCompleted = task.completedDates.includes(day.date);
                        
                        return (
                          <button
                            key={day.date}
                            onClick={() => toggleTaskForDate(task.id, day.date)}
                            className={`w-8 h-10 flex-shrink-0 flex items-center justify-center border-r border-gray-100 last:border-r-0 transition-all ${
                              day.isToday ? 'bg-emerald-50/50' : ''
                            }`}
                          >
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                              isCompleted
                                ? 'bg-emerald-500 border-emerald-500'
                                : day.isToday
                                  ? 'border-emerald-400 hover:border-emerald-500 bg-white'
                                  : 'border-gray-300 hover:border-gray-400 bg-white'
                            }`}>
                              {isCompleted && (
                                <Check className="w-3 h-3 text-white" strokeWidth={3} />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    
                    {/* Streak */}
                    <div className="w-20 shrink-0 px-3 py-3 text-center border-l border-gray-200">
                      {streak > 0 ? (
                        <div className="flex items-center justify-center gap-1">
                          <Flame className={`w-4 h-4 ${
                            streak >= 7 ? 'text-orange-500' : 'text-gray-400'
                          }`} />
                          <span className={`text-sm font-medium ${
                            streak >= 7 ? 'text-orange-600' : 'text-gray-600'
                          }`}>
                            {streak}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-300">—</span>
                      )}
                    </div>
                    
                    {/* Monthly Count */}
                    <div className="w-20 shrink-0 px-3 py-3 text-center border-l border-gray-200">
                      <div className="flex items-center justify-center gap-1">
                        <span className="text-sm font-medium text-gray-700">{monthlyCount}</span>
                        <span className="text-xs text-gray-400">/ {Math.min(30, daysInMonth)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {routineTasks.length === 0 && (
                <div className="py-16 text-center">
                  <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">No routines added yet</p>
                  <p className="text-gray-400 text-sm">Click "Add Task" to get started</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-gray-900">{routineTasks.length}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Total Routines</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Check className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-gray-900">
                  {routineTasks.filter(t => t.completedDates.includes(today)).length}
                </p>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Done Today</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <Flame className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-gray-900">
                  {Math.max(...routineTasks.map(t => getStreak(t)), 0)}
                </p>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Best Streak</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-gray-900">{todayDay}</p>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Day of Month</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Streak;
