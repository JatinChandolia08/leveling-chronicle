import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Swords, Shield, Crown, Flame, Zap, Star, Sparkles, Trophy, ChevronRight, GraduationCap } from "lucide-react";
import { soundManager } from "@/lib/sounds";
import NatureAmbience from "@/components/nature/NatureAmbience";

const Index = () => {
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [hoveredOrb, setHoveredOrb] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [clickRipples, setClickRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [glitchText, setGlitchText] = useState(false);

  const particles = useMemo(() => 
    Array.from({ length: 50 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 8,
      duration: 3 + Math.random() * 4,
      color: ['primary', 'secondary', 'accent', 'gold'][Math.floor(Math.random() * 4)],
      size: Math.random() * 5 + 1,
    }))
  , []);

  const menuItems = useMemo(() => [
    { id: 1, icon: Swords, label: "DAILY QUESTS", desc: "Complete tasks, earn EXP", color: "primary", delay: 0 },
    { id: 2, icon: Shield, label: "SKILL TREE", desc: "Unlock abilities", color: "secondary", delay: 100 },
    { id: 3, icon: Crown, label: "RANK SYSTEM", desc: "E-Rank to S-Rank", color: "gold", delay: 200 },
    { id: 4, icon: GraduationCap, label: "CAMPUS AI", desc: "Lucy guides you", color: "accent", delay: 300 },
  ], []);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitchText(true);
      setTimeout(() => setGlitchText(false), 150);
    }, 4000);
    return () => clearInterval(interval);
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

  const handleClick = useCallback((e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setClickRipples(prev => [...prev, { id: Date.now(), x, y }]);
    soundManager.playClick();
    setTimeout(() => setClickRipples(prev => prev.slice(1)), 1000);
  }, []);

  const handleStart = useCallback(() => {
    soundManager.playLevelUp();
    setIsAnimating(true);
    setTimeout(() => navigate("/auth"), 1200);
  }, [navigate]);

  return (
    <div 
      className="relative min-h-screen bg-background overflow-hidden flex items-center justify-center cursor-crosshair"
      onClick={handleClick}
    >
      <NatureAmbience showLeaves showFireflies showBreathing leavesCount={6} firefliesCount={12} breathingVariant="mist" />
      
      {/* Dynamic radial follow */}
      <div className="absolute inset-0 transition-all duration-700" style={{
        background: `
          radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, hsl(var(--primary) / 0.15) 0%, transparent 40%),
          radial-gradient(circle at ${100 - mousePos.x}% ${100 - mousePos.y}%, hsl(var(--secondary) / 0.1) 0%, transparent 35%)
        `,
      }} />

      {/* Grid & hex */}
      <div className="absolute inset-0 cyber-grid opacity-30" style={{ transform: `translate(${(mousePos.x - 50) * 0.05}px, ${(mousePos.y - 50) * 0.05}px)` }} />
      <div className="absolute inset-0 hex-pattern opacity-15" />

      {/* Click ripples */}
      {clickRipples.map(r => (
        <div key={r.id} className="absolute pointer-events-none" style={{ left: `${r.x}%`, top: `${r.y}%`, transform: 'translate(-50%,-50%)' }}>
          <div className="w-4 h-4 rounded-full border-2 border-primary animate-ping" />
        </div>
      ))}

      {/* Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map(p => (
          <div key={p.id} className="absolute rounded-full animate-particle-float" style={{
            left: `${p.x}%`, top: `${p.y}%`,
            width: `${p.size}px`, height: `${p.size}px`,
            backgroundColor: `hsl(var(--${p.color}))`,
            animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
            boxShadow: `0 0 ${p.size * 3}px hsl(var(--${p.color}) / 0.6)`,
          }} />
        ))}
      </div>

      {/* Energy waves */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%]">
          <div className="absolute inset-0 rounded-full border border-primary/15 animate-energy-wave" />
          <div className="absolute inset-[8%] rounded-full border border-secondary/10 animate-energy-wave [animation-delay:0.6s]" />
        </div>
      </div>

      {/* Main Content */}
      <div className={`relative z-30 w-full max-w-lg mx-auto px-6 text-center transition-all duration-1000 ${
        isAnimating ? "opacity-0 scale-[3] blur-lg" : showContent ? "opacity-100 scale-100" : "opacity-0 scale-75"
      }`}>
        
        {/* Anime-style System Window */}
        <div className="relative mb-8">
          {/* Window chrome */}
          <div className="absolute -inset-px rounded-2xl bg-gradient-to-b from-primary/40 via-primary/20 to-primary/5" />
          <div className="relative rounded-2xl bg-card/80 backdrop-blur-xl border border-primary/30 overflow-hidden">
            
            {/* Title bar */}
            <div className="flex items-center justify-between px-4 py-2 bg-primary/10 border-b border-primary/20">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-destructive/80" />
                <div className="w-2 h-2 rounded-full bg-gold/80" />
                <div className="w-2 h-2 rounded-full bg-primary/80" />
              </div>
              <span className="font-game text-[10px] text-muted-foreground tracking-widest">SYSTEM INTERFACE v2.0</span>
              <Sparkles className="w-3.5 h-3.5 text-primary animate-pulse" />
            </div>

            {/* Content */}
            <div className="p-6 md:p-8">
              {/* Main title with glitch effect */}
              <div className="relative mb-2">
                <h1 className={`font-game text-4xl md:text-5xl font-black tracking-[0.2em] text-primary text-glow-primary transition-all ${glitchText ? 'translate-x-[2px] opacity-80' : ''}`}>
                  SOLO
                </h1>
                {glitchText && (
                  <h1 className="absolute inset-0 font-game text-4xl md:text-5xl font-black tracking-[0.2em] text-secondary opacity-50 -translate-x-[2px]">
                    SOLO
                  </h1>
                )}
              </div>
              <h2 className="font-game text-2xl md:text-3xl font-bold tracking-wider bg-gradient-to-r from-secondary via-accent to-primary bg-clip-text text-transparent mb-1">
                LEVELING
              </h2>
              <p className="font-ui text-xs text-muted-foreground mb-6">⚔️ Student Hunter System</p>

              {/* Feature cards */}
              <div className="grid grid-cols-2 gap-2 mb-6">
                {menuItems.map(item => {
                  const Icon = item.icon;
                  return (
                    <div 
                      key={item.id}
                      className={`group p-3 rounded-xl border border-${item.color}/20 bg-${item.color}/5 hover:bg-${item.color}/15 hover:border-${item.color}/40 transition-all duration-300 cursor-pointer animate-fade-in`}
                      style={{ animationDelay: `${item.delay + 500}ms` }}
                      onMouseEnter={() => soundManager.playHover()}
                    >
                      <Icon className={`w-5 h-5 text-${item.color} mb-1 group-hover:scale-110 transition-transform`} />
                      <p className={`font-game text-[10px] text-${item.color} tracking-wider`}>{item.label}</p>
                      <p className="font-ui text-[9px] text-muted-foreground">{item.desc}</p>
                    </div>
                  );
                })}
              </div>

              {/* CTA Button */}
              <button
                onClick={(e) => { e.stopPropagation(); handleStart(); }}
                className="w-full relative group"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary via-secondary to-accent rounded-xl blur-sm opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center justify-center gap-3 py-3 px-6 rounded-xl bg-gradient-to-r from-primary to-secondary text-primary-foreground font-game text-lg tracking-wider group-hover:scale-[1.02] transition-transform">
                  <Swords className="w-5 h-5" />
                  ENTER THE SYSTEM
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom stats */}
        <div className={`flex justify-center gap-8 transition-all duration-700 delay-700 ${showContent ? 'opacity-100' : 'opacity-0 translate-y-4'}`}>
          {[
            { icon: "∞", label: "LEVELS", color: "primary" },
            { icon: "S", label: "MAX RANK", color: "gold" },
            { icon: "🔥", label: "STREAKS", color: "destructive" },
          ].map(stat => (
            <div key={stat.label} className="text-center group cursor-default">
              <span className={`font-game text-2xl text-${stat.color} group-hover:scale-125 inline-block transition-transform`}>{stat.icon}</span>
              <p className="text-[10px] text-muted-foreground font-ui opacity-0 group-hover:opacity-100 transition-opacity">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Overlays */}
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-20" />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at 50% 50%, transparent 40%, hsl(var(--background)) 100%)'
      }} />
    </div>
  );
};

export default Index;
