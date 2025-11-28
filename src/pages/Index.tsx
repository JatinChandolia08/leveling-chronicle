import { useState, useEffect, Suspense } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Swords, Shield, Crown, Flame, Zap, Star, ChevronRight, Sparkles, Trophy, Target, BookOpen, Heart } from "lucide-react";
import { soundManager } from "@/lib/sounds";
import { FloatingCrystal } from "@/components/3d/FloatingCrystal";
import { MagicPortal } from "@/components/3d/MagicPortal";

const Index = () => {
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const [showFeatures, setShowFeatures] = useState(false);
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number; color: string; size: number }>>([]);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const newParticles = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      color: ['primary', 'secondary', 'accent', 'gold'][Math.floor(Math.random() * 4)],
      size: Math.random() * 6 + 2,
    }));
    setParticles(newParticles);

    setTimeout(() => setShowSubtitle(true), 600);
    setTimeout(() => setShowButton(true), 1000);
    setTimeout(() => setShowFeatures(true), 1400);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleStart = () => {
    soundManager.playLevelUp();
    setIsAnimating(true);
    setTimeout(() => {
      navigate("/dashboard");
    }, 1200);
  };

  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex items-center justify-center">
      {/* Dynamic Background */}
      <div 
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, hsl(var(--primary) / 0.15) 0%, transparent 50%)`,
        }}
      />
      
      {/* Cyber Grid */}
      <div className="absolute inset-0 cyber-grid opacity-30" />
      <div className="absolute inset-0 hex-pattern" />

      {/* Animated Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className={`particle bg-${particle.color}`}
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              animationDelay: `${particle.delay}s`,
              boxShadow: `0 0 ${particle.size * 2}px hsl(var(--${particle.color}) / 0.6)`,
            }}
          />
        ))}
      </div>

      {/* Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[150px] animate-glow-pulse" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-secondary/10 rounded-full blur-[120px] animate-glow-pulse [animation-delay:1s]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[100px] animate-glow-pulse [animation-delay:0.5s]" />
        <div className="absolute bottom-1/4 left-1/4 w-[400px] h-[400px] bg-accent/8 rounded-full blur-[80px] animate-glow-pulse [animation-delay:1.5s]" />
      </div>

      {/* 3D Elements */}
      <div className="absolute top-10 left-10 w-32 h-32 pointer-events-none">
        <Suspense fallback={null}>
          <FloatingCrystal color="#8b5cf6" scale={0.8} />
        </Suspense>
      </div>
      <div className="absolute top-20 right-16 w-28 h-28 pointer-events-none">
        <Suspense fallback={null}>
          <FloatingCrystal color="#00d4ff" scale={0.6} />
        </Suspense>
      </div>
      <div className="absolute bottom-20 left-20 w-36 h-36 pointer-events-none">
        <Suspense fallback={null}>
          <FloatingCrystal color="#22c55e" scale={0.7} />
        </Suspense>
      </div>
      <div className="absolute bottom-32 right-24 w-24 h-24 pointer-events-none">
        <Suspense fallback={null}>
          <FloatingCrystal color="#ffd700" scale={0.5} />
        </Suspense>
      </div>

      {/* Floating Icons */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Swords className="absolute top-[15%] left-[8%] w-10 h-10 text-primary/30 animate-float" />
        <Shield className="absolute top-[25%] right-[10%] w-12 h-12 text-secondary/30 animate-float [animation-delay:0.5s]" />
        <Crown className="absolute bottom-[25%] left-[12%] w-11 h-11 text-gold/30 animate-float [animation-delay:1s]" />
        <Flame className="absolute bottom-[20%] right-[15%] w-10 h-10 text-destructive/30 animate-float [animation-delay:1.5s]" />
        <Star className="absolute top-[45%] left-[5%] w-8 h-8 text-accent/30 animate-float [animation-delay:2s]" />
        <Zap className="absolute top-[35%] right-[8%] w-9 h-9 text-primary/30 animate-float [animation-delay:2.5s]" />
        <Trophy className="absolute top-[60%] right-[5%] w-10 h-10 text-gold/30 animate-float [animation-delay:0.8s]" />
        <Target className="absolute bottom-[40%] left-[8%] w-9 h-9 text-destructive/30 animate-float [animation-delay:1.2s]" />
        <Sparkles className="absolute top-[70%] left-[15%] w-8 h-8 text-secondary/30 animate-float [animation-delay:1.8s]" />
        <BookOpen className="absolute top-[20%] left-[45%] w-8 h-8 text-accent/30 animate-float [animation-delay:2.2s]" />
        <Heart className="absolute bottom-[15%] left-[40%] w-7 h-7 text-destructive/30 animate-float [animation-delay:0.3s]" />
      </div>

      {/* Main Content */}
      <div
        className={`relative z-10 text-center px-4 max-w-5xl mx-auto transition-all duration-1000 ${
          isAnimating ? "opacity-0 scale-150 blur-lg" : "opacity-100 scale-100"
        }`}
      >
        {/* 3D Portal Logo */}
        <div className="mb-6 relative">
          <div className="w-48 h-48 md:w-64 md:h-64 mx-auto relative">
            <Suspense fallback={
              <div className="w-full h-full flex items-center justify-center">
                <Swords className="w-24 h-24 text-primary animate-glow-pulse" />
              </div>
            }>
              <MagicPortal />
            </Suspense>
            {/* Orbiting badges */}
            <div className="absolute -top-4 -right-4 animate-float">
              <div className="rank-badge rank-s text-xs">S</div>
            </div>
            <div className="absolute -bottom-4 -left-4 animate-float [animation-delay:0.5s]">
              <div className="rank-badge rank-a text-xs">A</div>
            </div>
          </div>
        </div>

        {/* Title */}
        <div className="mb-4 animate-fade-in">
          <div className="inline-block relative">
            <h1 
              className="font-game text-5xl md:text-7xl lg:text-8xl font-black tracking-widest anime-title relative"
              data-text="SOLO"
            >
              <span className="text-primary text-glow-primary bg-clip-text">SOLO</span>
            </h1>
            <div className="absolute -right-8 -top-2">
              <Sparkles className="w-8 h-8 text-gold animate-glow-pulse" />
            </div>
          </div>
          <h1 
            className="font-game text-5xl md:text-7xl lg:text-8xl font-black tracking-widest anime-title mt-1"
            data-text="LEVELING"
          >
            <span className="bg-gradient-to-r from-foreground via-secondary to-foreground bg-clip-text text-transparent">
              LEVELING
            </span>
          </h1>
          <p className="font-pixel text-xs md:text-sm text-gold mt-4 tracking-wider animate-glow-pulse">
            ⚔️ STUDENT EDITION ⚔️
          </p>
        </div>

        {/* Subtitle */}
        <div className={`mb-8 transition-all duration-700 ${showSubtitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <p className="font-ui text-lg md:text-xl text-muted-foreground mb-4 max-w-2xl mx-auto">
            Transform your daily routine into an epic adventure. 
            <span className="text-primary font-semibold"> Level up</span> your productivity, 
            <span className="text-accent font-semibold"> conquer</span> your goals, and become the 
            <span className="text-gold font-semibold"> ultimate student hunter</span>.
          </p>
          
          {/* Rank Progression */}
          <div className="flex justify-center items-center gap-1 md:gap-2 flex-wrap">
            <span className="rank-badge rank-c text-[10px] md:text-xs scale-90">E</span>
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground/50" />
            <span className="rank-badge rank-c text-[10px] md:text-xs scale-95">D</span>
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground/50" />
            <span className="rank-badge rank-c text-[10px] md:text-xs">C</span>
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground/50" />
            <span className="rank-badge rank-b text-[10px] md:text-xs scale-105">B</span>
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground/50" />
            <span className="rank-badge rank-a text-[10px] md:text-xs scale-110">A</span>
            <ChevronRight className="w-4 h-4 md:w-5 md:h-5 text-muted-foreground/50" />
            <span className="rank-badge rank-s text-[10px] md:text-xs scale-115 animate-glow-pulse">S</span>
          </div>
        </div>

        {/* Start Button */}
        <div className={`mb-8 transition-all duration-700 ${showButton ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <Button
            onClick={handleStart}
            size="lg"
            className="font-game text-lg md:text-xl px-10 md:px-16 py-8 md:py-10 bg-gradient-to-r from-primary via-primary/90 to-primary hover:from-primary/90 hover:to-primary/80 text-primary-foreground glow-primary transition-all hover:scale-110 active:scale-95 power-surge group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
            <Swords className="w-6 h-6 md:w-7 md:h-7 mr-3 group-hover:rotate-45 transition-transform" />
            <span className="relative">AWAKEN YOUR POWER</span>
            <Zap className="w-6 h-6 md:w-7 md:h-7 ml-3 group-hover:animate-bounce" />
          </Button>
        </div>

        {/* Feature Pills */}
        <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 md:gap-3 transition-all duration-700 ${showFeatures ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {[
            { icon: Swords, label: 'Daily Quests', color: 'secondary' },
            { icon: Target, label: 'Skill Tree', color: 'accent' },
            { icon: Flame, label: 'Streaks', color: 'destructive' },
            { icon: Trophy, label: 'Achievements', color: 'gold' },
            { icon: Heart, label: 'Vitality', color: 'destructive' },
            { icon: BookOpen, label: 'Study Hub', color: 'primary' },
          ].map((feature, index) => (
            <div
              key={feature.label}
              className={`px-4 py-3 rounded-xl bg-gradient-${feature.color} border border-${feature.color}/40 text-sm text-foreground font-ui hover:scale-105 transition-all cursor-default flex items-center justify-center gap-2 backdrop-blur-sm`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <feature.icon className={`w-4 h-4 text-${feature.color}`} />
              <span className="hidden md:inline">{feature.label}</span>
            </div>
          ))}
        </div>

        {/* Stats Preview */}
        <div className={`mt-8 flex justify-center gap-6 md:gap-12 transition-all duration-700 delay-300 ${showFeatures ? 'opacity-100' : 'opacity-0'}`}>
          <div className="text-center">
            <span className="font-game text-2xl md:text-3xl text-primary text-glow-primary">∞</span>
            <p className="text-xs text-muted-foreground font-ui">Possibilities</p>
          </div>
          <div className="text-center">
            <span className="font-game text-2xl md:text-3xl text-accent text-glow-accent">100</span>
            <p className="text-xs text-muted-foreground font-ui">Max Level</p>
          </div>
          <div className="text-center">
            <span className="font-game text-2xl md:text-3xl text-gold text-glow-gold">S</span>
            <p className="text-xs text-muted-foreground font-ui">Top Rank</p>
          </div>
        </div>
      </div>

      {/* Scan lines */}
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-50" />
      
      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
    </div>
  );
};

export default Index;
