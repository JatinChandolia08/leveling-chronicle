import { useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { DeepFocusSession } from "@/components/student/DeepFocusSession";
import { StudySchedule } from "@/components/student/StudySchedule";
import { HabitTracker } from "@/components/student/HabitTracker";
import { PomodoroTimer } from "@/components/student/PomodoroTimer";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";
import { ArrowLeft, GraduationCap, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const Study = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  return (
    <PageTransition>
      <div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
        <NatureAmbience showLeaves showFireflies showBreathing showCherryBlossoms leavesCount={5} firefliesCount={8} breathingVariant="mist" />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-full hover:bg-secondary/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-secondary/20 to-secondary/5 border-2 border-secondary/30 flex items-center justify-center shadow-lg shadow-secondary/20">
                  <GraduationCap className="w-7 h-7 text-secondary" />
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-secondary flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-secondary-foreground" />
                  </div>
                </div>
                <div>
                  <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground">Study Zone</h1>
                  <p className="font-ui text-sm text-muted-foreground">Deep focus sessions, schedules & habit building</p>
                </div>
              </div>
            </div>
            <DarkModeToggle />
          </div>

          {/* Deep Focus Session - Full Width */}
          <div className="mb-6">
            <DeepFocusSession onSessionComplete={(type) => {
              if (type === 'work') toast({ title: "🧠 Focus Block Complete!", description: "Great focus session!" });
            }} />
          </div>

          {/* Quick Pomodoro + Schedule */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <PomodoroTimer onSessionComplete={(type) => {
              if (type === 'work') toast({ title: "⚡ Quick Focus Done!", description: "25min session complete!" });
            }} />
            <StudySchedule />
          </div>

          {/* Habits */}
          <div className="mt-6">
            <HabitTracker onHabitComplete={() => toast({ title: "✓ Habit Done!", description: "Keep it up!" })} />
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default Study;
