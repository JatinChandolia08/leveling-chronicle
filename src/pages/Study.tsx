import { useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { PomodoroTimer } from "@/components/student/PomodoroTimer";
import { StudySchedule } from "@/components/student/StudySchedule";
import { HabitTracker } from "@/components/student/HabitTracker";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";
import { ArrowLeft, GraduationCap } from "lucide-react";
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
    <PageTransition><div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
      <NatureAmbience showLeaves showFireflies showBreathing showCherryBlossoms leavesCount={5} firefliesCount={8} breathingVariant="mist" />
      
      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-full hover:bg-secondary/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-secondary/10 border border-secondary/20 flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-secondary" />
              </div>
              <div>
                <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground">Study Zone</h1>
                <p className="font-ui text-sm text-muted-foreground">Focus sessions, schedules & habit building</p>
              </div>
            </div>
          </div>
          <DarkModeToggle />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PomodoroTimer onSessionComplete={(type) => {
            if (type === 'work') toast({ title: "🧠 Focus Complete!", description: "Great session!" });
          }} />
          <StudySchedule />
        </div>
        <div className="mt-6">
          <HabitTracker onHabitComplete={() => toast({ title: "✓ Habit Done!", description: "Keep it up!" })} />
        </div>
      </div>
    </div></PageTransition>
  );
};

export default Study;
