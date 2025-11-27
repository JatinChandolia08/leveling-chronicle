import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Swords, Shield, Crown, Flame, Zap, Star, ChevronRight } from "lucide-react";
import { soundManager } from "@/lib/sounds";

const Index = () => {
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number; color: string }>>([]);

  useEffect(() => {
    // Generate random particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      color: ['primary', 'secondary', 'accent', 'gold'][Math.floor(Math.random() * 4)],
    }));
    setParticles(newParticles);

    // Stagger animations
    setTimeout(() => setShowSubtitle(true), 800);
    setTimeout(() => setShowButton(true), 1200);
  }, []);

  const handleStart = () => {
    soundManager.playLevelUp();
    setIsAnimating(true);
    setTimeout(() => {
      navigate("/dashboard");
    }, 1000);
  };

  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex items-center justify-center cyber-grid">
      {/* Animated Background Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className={`particle bg-${particle.color}`}
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              animationDelay: `${particle.delay}s`,
              boxShadow: `0 0 10px hsl(var(--${particle.color}) / 0.5)`,
            }}
          />
        ))}
      </div>

      {/* Radial glow effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-secondary/10 rounded-full blur-[80px] animate-glow-pulse [animation-delay:1s]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-gold/5 rounded-full blur-[60px] animate-glow-pulse [animation-delay:0.5s]" />
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Swords className="absolute top-20 left-20 w-8 h-8 text-primary/40 animate-float" />
        <Shield className="absolute top-32 right-24 w-10 h-10 text-secondary/40 animate-float [animation-delay:0.5s]" />
        <Crown className="absolute bottom-32 left-32 w-9 h-9 text-gold/40 animate-float [animation-delay:1s]" />
        <Flame className="absolute bottom-24 right-32 w-8 h-8 text-destructive/40 animate-float [animation-delay:1.5s]" />
        <Star className="absolute top-1/2 left-16 w-6 h-6 text-accent/40 animate-float [animation-delay:2s]" />
        <Zap className="absolute top-1/3 right-16 w-7 h-7 text-primary/40 animate-float [animation-delay:2.5s]" />
      </div>

      {/* Main Content */}
      <div
        className={`relative z-10 text-center px-4 transition-all duration-1000 ${
          isAnimating ? "opacity-0 scale-110 blur-sm" : "opacity-100 scale-100"
        }`}
      >
        {/* Logo/Icon */}
        <div className="mb-8 relative">
          <div className="inline-block relative">
            <div className="relative">
              <Swords className="w-28 h-28 text-primary mx-auto glow-primary animate-skill-unlock" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-40 h-40 bg-primary/20 rounded-full blur-2xl animate-glow-pulse" />
              </div>
            </div>
            {/* Orbiting elements */}
            <div className="absolute -top-2 -right-2 animate-float">
              <Shield className="w-10 h-10 text-secondary glow-secondary" />
            </div>
            <div className="absolute -bottom-2 -left-2 animate-float [animation-delay:0.5s]">
              <Crown className="w-10 h-10 text-gold glow-gold" />
            </div>
          </div>
        </div>

        {/* Title with anime effect */}
        <div className="mb-6 animate-fade-in">
          <h1 
            className="font-game text-5xl md:text-7xl lg:text-8xl font-black tracking-wider anime-title"
            data-text="SOLO"
          >
            <span className="text-primary text-glow-primary">SOLO</span>
          </h1>
          <h1 
            className="font-game text-5xl md:text-7xl lg:text-8xl font-black tracking-wider anime-title mt-2"
            data-text="LEVELING"
          >
            <span className="text-foreground">LEVELING</span>
          </h1>
        </div>

        {/* Rank Display */}
        <div className={`mb-8 transition-all duration-700 ${showSubtitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <p className="font-ui text-xl md:text-2xl text-muted-foreground mb-4">
            Your journey from <span className="text-muted-foreground font-bold">E-RANK</span> to{" "}
            <span className="text-gold font-bold text-glow-gold">S-RANK</span> begins now
          </p>
          <div className="flex justify-center gap-2">
            <span className="rank-badge rank-c text-xs">E</span>
            <ChevronRight className="w-6 h-6 text-muted-foreground" />
            <span className="rank-badge rank-c text-xs">D</span>
            <ChevronRight className="w-6 h-6 text-muted-foreground" />
            <span className="rank-badge rank-c text-xs">C</span>
            <ChevronRight className="w-6 h-6 text-muted-foreground" />
            <span className="rank-badge rank-b text-xs">B</span>
            <ChevronRight className="w-6 h-6 text-muted-foreground" />
            <span className="rank-badge rank-a text-xs">A</span>
            <ChevronRight className="w-6 h-6 text-muted-foreground" />
            <span className="rank-badge rank-s text-xs">S</span>
          </div>
        </div>

        {/* Start Button */}
        <div className={`transition-all duration-700 ${showButton ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <Button
            onClick={handleStart}
            size="lg"
            className="font-game text-lg px-12 py-7 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground glow-primary transition-all hover:scale-110 hover:glow-primary power-surge group"
          >
            <Swords className="w-6 h-6 mr-3 group-hover:animate-spin" />
            ENTER THE GAME
            <Zap className="w-6 h-6 ml-3 group-hover:animate-bounce" />
          </Button>
        </div>

        {/* Feature Pills */}
        <div className={`mt-12 flex flex-wrap justify-center gap-3 transition-all duration-700 delay-300 ${showButton ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="px-5 py-2.5 rounded-full bg-gradient-secondary border border-secondary/40 text-sm text-foreground font-ui hover:scale-105 transition-transform cursor-default flex items-center gap-2">
            <Swords className="w-4 h-4 text-secondary" />
            Daily Quests
          </div>
          <div className="px-5 py-2.5 rounded-full bg-gradient-accent border border-accent/40 text-sm text-foreground font-ui hover:scale-105 transition-transform cursor-default flex items-center gap-2">
            <Star className="w-4 h-4 text-accent" />
            Growth Garden
          </div>
          <div className="px-5 py-2.5 rounded-full bg-gradient-primary border border-primary/40 text-sm text-foreground font-ui hover:scale-105 transition-transform cursor-default flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            Level System
          </div>
          <div className="px-5 py-2.5 rounded-full bg-gradient-gold border border-gold/40 text-sm text-foreground font-ui hover:scale-105 transition-transform cursor-default flex items-center gap-2">
            <Crown className="w-4 h-4 text-gold" />
            Treasury
          </div>
          <div className="px-5 py-2.5 rounded-full bg-gradient-fire border border-destructive/40 text-sm text-foreground font-ui hover:scale-105 transition-transform cursor-default flex items-center gap-2">
            <Flame className="w-4 h-4 text-destructive" />
            Streaks
          </div>
        </div>

        {/* Bottom text */}
        <p className={`mt-8 text-sm text-muted-foreground font-ui transition-all duration-700 delay-500 ${showButton ? 'opacity-100' : 'opacity-0'}`}>
          Track your progress. Complete quests. Become the strongest hunter.
        </p>
      </div>

      {/* Scan lines overlay */}
      <div className="absolute inset-0 scan-lines pointer-events-none" />
    </div>
  );
};

export default Index;