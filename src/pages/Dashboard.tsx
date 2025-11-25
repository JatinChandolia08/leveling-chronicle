import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { TasksColumn } from "@/components/dashboard/TasksColumn";
import { GoalsColumn } from "@/components/dashboard/GoalsColumn";
import { AchievementsColumn } from "@/components/dashboard/AchievementsColumn";
import { FinanceColumn } from "@/components/dashboard/FinanceColumn";
import { LevelUpModal } from "@/components/dashboard/LevelUpModal";
import { useToast } from "@/hooks/use-toast";
import { soundManager } from "@/lib/sounds";
import { Button } from "@/components/ui/button";
import { BarChart3 } from "lucide-react";

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  date: Date;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  progress: number;
  category: "short" | "long";
  color: string;
}

export interface Achievement {
  id: string;
  title: string;
  completedAt: Date;
  exp: number;
}

export interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description: string;
  date: Date;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [level, setLevel] = useState(1);
  const [exp, setExp] = useState(0);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [tasksCompleted, setTasksCompleted] = useState(0);

  const expToNextLevel = 20;
  const maxLevel = 100;

  useEffect(() => {
    // Load data from localStorage
    const savedData = localStorage.getItem("soloLevelingData");
    if (savedData) {
      const data = JSON.parse(savedData);
      setTasks(data.tasks || []);
      setGoals(data.goals || []);
      setAchievements(data.achievements || []);
      setTransactions(data.transactions || []);
      setLevel(data.level || 1);
      setExp(data.exp || 0);
      setTasksCompleted(data.tasksCompleted || 0);
    }
  }, []);

  useEffect(() => {
    // Save data to localStorage
    const data = {
      tasks,
      goals,
      achievements,
      transactions,
      level,
      exp,
      tasksCompleted,
    };
    localStorage.setItem("soloLevelingData", JSON.stringify(data));
  }, [tasks, goals, achievements, transactions, level, exp, tasksCompleted]);

  const addExp = (amount: number) => {
    let newExp = exp + amount;
    let newLevel = level;

    if (newExp >= expToNextLevel && level < maxLevel) {
      newExp = newExp - expToNextLevel;
      newLevel = level + 1;
      setShowLevelUp(true);
      soundManager.playLevelUp();
      
      toast({
        title: "⚡ LEVEL UP!",
        description: `You've reached Level ${newLevel}! Keep pushing forward, Hunter.`,
      });
    }

    setExp(newExp);
    setLevel(newLevel);
  };

  const completeTask = (taskId: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, completed: true } : task
      )
    );
    soundManager.playTaskComplete();
    addExp(1);
    setTasksCompleted((prev) => prev + 1);

    // Check if bot should give a harder challenge (every 10 tasks)
    if ((tasksCompleted + 1) % 10 === 0) {
      toast({
        title: "🤖 Bot Challenge",
        description: "Hunter, you're getting stronger! Ready for a harder quest?",
      });
    }
  };

  const handleViewStats = () => {
    soundManager.playClick();
    navigate("/statistics");
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-4xl md:text-5xl font-bold text-primary text-glow-primary animate-fade-in">
            SOLO LEVELING
          </h1>
          <Button
            onClick={handleViewStats}
            variant="outline"
            className="border-primary/30 text-primary hover:bg-primary/10 glow-primary"
          >
            <BarChart3 className="w-4 h-4 mr-2" />
            Statistics
          </Button>
        </div>
        <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
          <span>Level {level}</span>
          <div className="w-64 h-2 bg-muted rounded-full overflow-hidden border border-primary/30">
            <div
              className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-500 glow-primary"
              style={{ width: `${(exp / expToNextLevel) * 100}%` }}
            />
          </div>
          <span>
            {exp}/{expToNextLevel} EXP
          </span>
        </div>
      </div>

      {/* 4 Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <TasksColumn
          tasks={tasks}
          setTasks={setTasks}
          onCompleteTask={completeTask}
        />
        <GoalsColumn goals={goals} setGoals={setGoals} />
        <AchievementsColumn
          achievements={achievements}
          level={level}
          exp={exp}
          tasksCompleted={tasksCompleted}
        />
        <FinanceColumn
          transactions={transactions}
          setTransactions={setTransactions}
        />
      </div>

      {/* Level Up Modal */}
      <LevelUpModal
        open={showLevelUp}
        onClose={() => setShowLevelUp(false)}
        level={level}
      />
    </div>
  );
};

export default Dashboard;
