import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useLifeSkills } from "@/hooks/useLifeSkills";
import { LIFE_SKILL_CATEGORIES } from "@/lib/lifeSkills";
import { SkillCategoryCard } from "@/components/skills/SkillCategoryCard";
import { CharacterStory } from "@/components/skills/CharacterStory";
import PageTransition from "@/components/PageTransition";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Sparkles, Brain, Trophy, Flame, BookOpen } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SkillsAcademy = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { skills, getSkillLevel, logPractice, getTotalProgress } = useLifeSkills();

  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  const { practiced, total } = getTotalProgress();
  const overallProgress = (practiced / total) * 100;

  // Build practice log lookup
  const practiceLog: Record<string, any[]> = {};
  skills.forEach(s => { practiceLog[s.skill_key] = (s.practice_log as any[]) || []; });

  const totalPractices = skills.reduce((sum, s) => sum + ((s.practice_log as any[])?.length || 0), 0);

  return (
    <PageTransition>
      <div className="min-h-screen bg-background p-4 md:p-8 relative overflow-hidden">
        <NatureAmbience showLeaves showFireflies showBreathing leavesCount={4} firefliesCount={8} breathingVariant="subtle" />

        <div className="relative z-10 max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")} className="rounded-full hover:bg-accent/10">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 via-secondary/15 to-accent/20 border-2 border-primary/30 flex items-center justify-center shadow-lg shadow-primary/20">
                  <Brain className="w-7 h-7 text-primary" />
                  <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-primary-foreground" />
                  </div>
                </div>
                <div>
                  <h1 className="font-game text-2xl md:text-3xl font-bold text-foreground tracking-wide">
                    Skills Academy
                  </h1>
                  <p className="font-ui text-sm text-muted-foreground">
                    Master real-life skills. Become unstoppable.
                  </p>
                </div>
              </div>
            </div>
            <DarkModeToggle />
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 text-center backdrop-blur-sm">
              <Trophy className="w-5 h-5 text-primary mx-auto mb-1" />
              <span className="font-game text-2xl text-primary">{practiced}</span>
              <p className="text-xs text-muted-foreground font-ui">Skills Touched</p>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-gold/10 to-gold/5 border border-gold/20 text-center backdrop-blur-sm">
              <Flame className="w-5 h-5 text-gold mx-auto mb-1" />
              <span className="font-game text-2xl text-gold">{totalPractices}</span>
              <p className="text-xs text-muted-foreground font-ui">Practices Done</p>
            </div>
            <div className="p-4 rounded-2xl bg-gradient-to-br from-secondary/10 to-secondary/5 border border-secondary/20 text-center backdrop-blur-sm">
              <BookOpen className="w-5 h-5 text-secondary mx-auto mb-1" />
              <span className="font-game text-2xl text-secondary">{LIFE_SKILL_CATEGORIES.length}</span>
              <p className="text-xs text-muted-foreground font-ui">Categories</p>
            </div>
          </div>

          {/* Overall Progress */}
          <div className="mb-8 p-4 rounded-2xl bg-card/70 backdrop-blur-sm border border-border/50">
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="font-game text-primary">OVERALL MASTERY</span>
              <span className="font-ui text-muted-foreground">{practiced}/{total} skills</span>
            </div>
            <Progress value={overallProgress} className="h-2" />
          </div>

          {/* Tabs */}
          <Tabs defaultValue="skills" className="space-y-6">
            <TabsList className="bg-muted/50 rounded-full p-1">
              <TabsTrigger value="skills" className="rounded-full font-game text-xs data-[state=active]:bg-background">
                <Brain className="w-3.5 h-3.5 mr-1.5" /> Skill Tree
              </TabsTrigger>
              <TabsTrigger value="story" className="rounded-full font-game text-xs data-[state=active]:bg-background">
                <BookOpen className="w-3.5 h-3.5 mr-1.5" /> My Story
              </TabsTrigger>
            </TabsList>

            <TabsContent value="skills" className="space-y-4">
              {LIFE_SKILL_CATEGORIES.map(cat => (
                <SkillCategoryCard
                  key={cat.key}
                  category={cat}
                  getSkillLevel={getSkillLevel}
                  logPractice={logPractice}
                  practiceLog={practiceLog}
                />
              ))}
            </TabsContent>

            <TabsContent value="story">
              <CharacterStory />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </PageTransition>
  );
};

export default SkillsAcademy;
