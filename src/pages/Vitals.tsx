import { useEffect } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { VitalityDashboard } from "@/components/vitals/VitalityDashboard";
import { BodyMetricsTracker } from "@/components/vitals/BodyMetricsTracker";
import { NutritionTracker } from "@/components/vitals/NutritionTracker";
import { ProteinFoodGuide } from "@/components/vitals/ProteinFoodGuide";
import { HealthTracker } from "@/components/student/HealthTracker";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";
import { ArrowLeft, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

const Vitals = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  return (
    <PageTransition><div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
      <NatureAmbience showLeaves showFireflies showBreathing showCherryBlossoms leavesCount={3} firefliesCount={5} breathingVariant="mist" />
      
      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-full hover:bg-destructive/10">
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-destructive/10 border border-destructive/20 flex items-center justify-center">
                <Heart className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground">Vitals & Health</h1>
                <p className="font-ui text-sm text-muted-foreground">Body metrics, nutrition & wellness tracking</p>
              </div>
            </div>
          </div>
          <DarkModeToggle />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <VitalityDashboard />
          <BodyMetricsTracker />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <NutritionTracker />
          <div className="space-y-6">
            <ProteinFoodGuide />
            <HealthTracker />
          </div>
        </div>
      </div>
    </div></PageTransition>
  );
};

export default Vitals;
