import { useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { QuestPanel } from "@/components/dashboard/QuestPanel";
import { TreasuryPanel } from "@/components/dashboard/TreasuryPanel";
import { useTasks } from "@/hooks/useTasks";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";
import { ArrowLeft, Swords, Sparkles, Shield, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePlayerStats } from "@/hooks/usePlayerStats";

const Quests = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { completedTasks, tasks } = useTasks();
  const { currentLevel, rankInfo } = usePlayerStats();

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  const activeTasks = tasks?.filter(t => !t.is_completed)?.length || 0;

  return (
    <PageTransition>
      <div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
        <NatureAmbience showLeaves showFireflies showBreathing leavesCount={4} firefliesCount={6} breathingVariant="subtle" />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-full hover:bg-primary/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border-2 border-primary/30 flex items-center justify-center shadow-lg shadow-primary/20">
                  <Swords className="w-7 h-7 text-primary" />
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-primary-foreground" />
                  </div>
                </div>
                <div>
                  <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground tracking-wide">
                    Quest Board
                  </h1>
                  <p className="font-ui text-sm text-muted-foreground">
                    Accept missions • Earn rewards • Get stronger
                  </p>
                </div>
              </div>
            </div>
            <DarkModeToggle />
          </div>

          {/* Quick Stats Bar */}
          <div className="grid grid-cols-3 gap-3 mb-8">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 text-center backdrop-blur-sm">
              <Shield className="w-5 h-5 text-primary mx-auto mb-1" />
              <span className="font-game text-2xl text-primary">{activeTasks}</span>
              <p className="text-xs text-muted-foreground font-ui">Active Quests</p>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 text-center backdrop-blur-sm">
              <Swords className="w-5 h-5 text-accent mx-auto mb-1" />
              <span className="font-game text-2xl text-accent">{completedTasks.length}</span>
              <p className="text-xs text-muted-foreground font-ui">Completed</p>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-destructive/10 to-destructive/5 border border-destructive/20 text-center backdrop-blur-sm">
              <Flame className="w-5 h-5 text-destructive mx-auto mb-1" />
              <span className="font-game text-2xl text-destructive">Lv.{currentLevel}</span>
              <p className="text-xs text-muted-foreground font-ui">{rankInfo.rank}</p>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <QuestPanel />
            <TreasuryPanel />
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Quests;
