import { SkillNode } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sword, Brain, Heart, Lock, Check, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface SkillTreeProps {
  skills: SkillNode[];
  currentExp: number;
  onUnlock: (skillId: string) => void;
}

const branchIcons: Record<string, React.ElementType> = {
  combat: Sword,
  mental: Brain,
  life: Heart,
};

const branchColors: Record<string, { bg: string; border: string; text: string }> = {
  combat: { 
    bg: 'bg-destructive/10', 
    border: 'border-destructive/30',
    text: 'text-destructive',
  },
  mental: { 
    bg: 'bg-intelligence/10', 
    border: 'border-intelligence/30',
    text: 'text-intelligence',
  },
  life: { 
    bg: 'bg-accent/10', 
    border: 'border-accent/30',
    text: 'text-accent',
  },
};

export const SkillTree = ({ skills, currentExp, onUnlock }: SkillTreeProps) => {
  const [selectedSkill, setSelectedSkill] = useState<SkillNode | null>(null);

  const combatSkills = skills.filter(s => s.branch === 'combat').sort((a, b) => a.tier - b.tier);
  const mentalSkills = skills.filter(s => s.branch === 'mental').sort((a, b) => a.tier - b.tier);
  const lifeSkills = skills.filter(s => s.branch === 'life').sort((a, b) => a.tier - b.tier);

  const canUnlock = (skill: SkillNode): boolean => {
    if (skill.unlocked) return false;
    if (currentExp < skill.expCost) return false;
    if (skill.prerequisite) {
      const prereq = skills.find(s => s.id === skill.prerequisite);
      if (!prereq?.unlocked) return false;
    }
    return true;
  };

  const SkillNodeComponent = ({ skill }: { skill: SkillNode }) => {
    const colors = branchColors[skill.branch];
    const Icon = branchIcons[skill.branch];
    const isUnlockable = canUnlock(skill);

    return (
      <button
        onClick={() => setSelectedSkill(skill)}
        className={`relative p-3 rounded-xl border transition-all ${
          skill.unlocked 
            ? `${colors.bg} ${colors.border}` 
            : isUnlockable
              ? 'bg-muted/30 border-border/50 hover:border-primary/50'
              : 'bg-muted/10 border-border/20 opacity-50'
        }`}
      >
        <div className="flex items-center gap-2 mb-1">
          {skill.unlocked ? (
            <Check className={`w-4 h-4 ${colors.text}`} />
          ) : (
            <Lock className="w-4 h-4 text-muted-foreground" />
          )}
          <Icon className={`w-4 h-4 ${skill.unlocked ? colors.text : 'text-muted-foreground'}`} />
        </div>
        <p className={`text-xs font-medium ${skill.unlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
          {skill.name}
        </p>
        <p className="text-[10px] text-muted-foreground mt-1">
          {skill.expCost} XP
        </p>
      </button>
    );
  };

  const SkillBranch = ({ 
    title, 
    skillList, 
    icon: Icon,
    branch 
  }: { 
    title: string; 
    skillList: SkillNode[];
    icon: React.ElementType;
    branch: string;
  }) => {
    const colors = branchColors[branch];
    
    return (
      <div className="space-y-3">
        <div className={`flex items-center gap-2 pb-2 border-b ${colors.border}`}>
          <div className={`p-1.5 rounded-md ${colors.bg}`}>
            <Icon className={`w-4 h-4 ${colors.text}`} />
          </div>
          <h3 className={`font-display text-sm font-semibold ${colors.text}`}>
            {title}
          </h3>
        </div>
        <div className="space-y-2">
          {skillList.map((skill, index) => (
            <div key={skill.id} className="relative">
              <SkillNodeComponent skill={skill} />
              {index < skillList.length - 1 && (
                <div className={`absolute left-1/2 -bottom-2 w-0.5 h-2 ${
                  skill.unlocked ? colors.bg.replace('/10', '/50') : 'bg-border'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Skill Tree
        </h2>
        <span className="text-xs text-muted-foreground font-mono">
          {currentExp} XP Available
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <SkillBranch 
          title="Combat" 
          skillList={combatSkills} 
          icon={Sword}
          branch="combat"
        />
        <SkillBranch 
          title="Mental" 
          skillList={mentalSkills} 
          icon={Brain}
          branch="mental"
        />
        <SkillBranch 
          title="Life" 
          skillList={lifeSkills} 
          icon={Heart}
          branch="life"
        />
      </div>

      {/* Skill Detail Dialog */}
      <Dialog open={!!selectedSkill} onOpenChange={() => setSelectedSkill(null)}>
        <DialogContent className="glass-panel border-border/50 max-w-sm">
          {selectedSkill && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display flex items-center gap-2">
                  {(() => {
                    const Icon = branchIcons[selectedSkill.branch];
                    return <Icon className={`w-5 h-5 ${branchColors[selectedSkill.branch].text}`} />;
                  })()}
                  {selectedSkill.name}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {selectedSkill.description}
                </p>

                {selectedSkill.statBoosts && (
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                    <p className="text-xs text-muted-foreground mb-2">Bonuses:</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(selectedSkill.statBoosts).map(([stat, value]) => (
                        <span key={stat} className="text-sm text-accent font-mono flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          +{value} {stat.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Cost:</span>
                  <span className={`font-mono ${currentExp >= selectedSkill.expCost ? 'text-accent' : 'text-destructive'}`}>
                    {selectedSkill.expCost} XP
                  </span>
                </div>

                {selectedSkill.prerequisite && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Requires:</span>
                    <span className="text-foreground">
                      {skills.find(s => s.id === selectedSkill.prerequisite)?.name}
                    </span>
                  </div>
                )}

                {!selectedSkill.unlocked && (
                  <Button
                    onClick={() => {
                      onUnlock(selectedSkill.id);
                      setSelectedSkill(null);
                    }}
                    disabled={!canUnlock(selectedSkill)}
                    className="w-full"
                  >
                    {selectedSkill.unlocked ? 'Unlocked' : 'Unlock Skill'}
                  </Button>
                )}

                {selectedSkill.unlocked && (
                  <div className="text-center py-2">
                    <span className="text-accent text-sm flex items-center justify-center gap-2">
                      <Check className="w-4 h-4" />
                      Skill Unlocked
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
