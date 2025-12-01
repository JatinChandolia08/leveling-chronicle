import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Zap, ChevronRight, Shield, Sword, Brain, Target, Trophy } from "lucide-react";

const Index = () => {
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    setTimeout(() => setShowContent(true), 300);
  }, []);

  const handleStart = () => {
    setIsAnimating(true);
    setTimeout(() => navigate("/dashboard"), 800);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 grid-pattern opacity-30" />
      <div className="absolute inset-0 hex-pattern opacity-20" />
      
      {/* Gradient Orbs */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[150px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-accent/5 rounded-full blur-[100px]" />

      {/* Main Content */}
      <div className={`relative z-10 text-center px-6 max-w-3xl mx-auto transition-all duration-1000 ${
        isAnimating ? "opacity-0 scale-110 blur-sm" : showContent ? "opacity-100 scale-100" : "opacity-0 scale-95"
      }`}>
        {/* Logo/Icon */}
        <div className="mb-8 animate-slide-up">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/30 glow-primary">
            <Shield className="w-12 h-12 text-primary" />
          </div>
        </div>

        {/* Title */}
        <div className="mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight mb-2">
            <span className="text-primary">LEVEL</span>
            <span className="text-foreground">UP</span>
          </h1>
          <p className="text-lg text-muted-foreground font-ui">
            Real-Time RPG Productivity System
          </p>
        </div>

        {/* Rank Preview */}
        <div className="flex justify-center items-center gap-2 mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          {['E', 'D', 'C', 'B', 'A', 'S'].map((rank, i) => (
            <div key={rank} className="flex items-center">
              <span className={`rank-badge rank-${rank.toLowerCase()} text-xs`}>{rank}</span>
              {i < 5 && <ChevronRight className="w-4 h-4 text-muted-foreground/50 mx-1" />}
            </div>
          ))}
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          {[
            { icon: Target, label: 'Quests', color: 'text-primary' },
            { icon: Sword, label: 'Battles', color: 'text-destructive' },
            { icon: Brain, label: 'Skills', color: 'text-intelligence' },
            { icon: Trophy, label: 'Achievements', color: 'text-gold' },
          ].map(feature => (
            <div key={feature.label} className="p-3 rounded-xl bg-muted/30 border border-border/50">
              <feature.icon className={`w-5 h-5 ${feature.color} mx-auto mb-1`} />
              <p className="text-xs text-muted-foreground">{feature.label}</p>
            </div>
          ))}
        </div>

        {/* CTA Button */}
        <div className="animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <Button
            onClick={handleStart}
            size="lg"
            className="font-display text-lg px-12 py-7 bg-primary hover:bg-primary/90 text-primary-foreground glow-primary transition-all hover:scale-105 gap-3"
          >
            <Zap className="w-5 h-5" />
            Begin Your Journey
          </Button>
        </div>

        {/* Stats Preview */}
        <div className="mt-12 flex justify-center gap-8 text-center animate-slide-up" style={{ animationDelay: '0.5s' }}>
          <div>
            <p className="font-mono text-2xl text-primary font-bold">∞</p>
            <p className="text-xs text-muted-foreground">Levels</p>
          </div>
          <div>
            <p className="font-mono text-2xl text-gold font-bold">S</p>
            <p className="text-xs text-muted-foreground">Max Rank</p>
          </div>
          <div>
            <p className="font-mono text-2xl text-accent font-bold">Real-Time</p>
            <p className="text-xs text-muted-foreground">Updates</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
