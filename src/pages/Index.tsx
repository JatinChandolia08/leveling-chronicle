import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Swords, Shield, Crown, Flame, Zap, Star, Sparkles, Trophy, Target, ChevronRight } from "lucide-react";
import { soundManager } from "@/lib/sounds";
import NatureAmbience from "@/components/nature/NatureAmbience";
const Index = () => {
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [hoveredOrb, setHoveredOrb] = useState<number | null>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [clickRipples, setClickRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);

  // Memoized particles for performance
  const particles = useMemo(() => 
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 8,
      duration: 3 + Math.random() * 4,
      color: ['primary', 'secondary', 'accent', 'gold'][Math.floor(Math.random() * 4)],
      size: Math.random() * 5 + 2,
    }))
  , []);

  // Floating orbs configuration
  const orbs = useMemo(() => [
    { id: 1, icon: Swords, label: "QUESTS", color: "primary", x: 15, y: 25, size: 80 },
    { id: 2, icon: Shield, label: "DEFENSE", color: "secondary", x: 85, y: 20, size: 70 },
    { id: 3, icon: Crown, label: "RANK UP", color: "gold", x: 20, y: 70, size: 75 },
    { id: 4, icon: Flame, label: "STREAKS", color: "destructive", x: 80, y: 75, size: 70 },
    { id: 5, icon: Star, label: "SKILLS", color: "accent", x: 50, y: 15, size: 60 },
    { id: 6, icon: Trophy, label: "GLORY", color: "gold", x: 50, y: 85, size: 65 },
  ], []);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 300);
    return () => clearTimeout(timer);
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
    
    setTimeout(() => {
      setClickRipples(prev => prev.slice(1));
    }, 1000);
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
      {/* Nature Ambience Effects */}
      <NatureAmbience 
        showLeaves={true} 
        showFireflies={true} 
        showBreathing={true}
        leavesCount={8}
        firefliesCount={15}
        breathingVariant="mist"
      />
      
      {/* Dynamic Background - Follows Mouse */}
      <div 
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: `
            radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, hsl(var(--primary) / 0.2) 0%, transparent 40%),
            radial-gradient(circle at ${100 - mousePos.x}% ${100 - mousePos.y}%, hsl(var(--secondary) / 0.15) 0%, transparent 35%),
            radial-gradient(circle at 50% 50%, hsl(var(--accent) / 0.1) 0%, transparent 50%)
          `,
        }}
      />
      
      {/* Cyber Grid with Parallax */}
      <div 
        className="absolute inset-0 cyber-grid opacity-40 transition-transform duration-300"
        style={{ transform: `translate(${(mousePos.x - 50) * 0.1}px, ${(mousePos.y - 50) * 0.1}px)` }}
      />
      <div className="absolute inset-0 hex-pattern opacity-20" />

      {/* Click Ripple Effects */}
      {clickRipples.map(ripple => (
        <div
          key={ripple.id}
          className="absolute pointer-events-none animate-ripple"
          style={{
            left: `${ripple.x}%`,
            top: `${ripple.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div className="w-4 h-4 rounded-full border-2 border-primary animate-ping" />
          <div className="absolute inset-0 w-4 h-4 rounded-full bg-primary/30 animate-pulse" />
        </div>
      ))}

      {/* Animated Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((particle) => (
          <div
            key={particle.id}
            className="absolute rounded-full animate-particle-float"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: `hsl(var(--${particle.color}))`,
              animationDelay: `${particle.delay}s`,
              animationDuration: `${particle.duration}s`,
              boxShadow: `0 0 ${particle.size * 3}px hsl(var(--${particle.color}) / 0.8)`,
            }}
          />
        ))}
      </div>

      {/* Ambient Energy Waves */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%]">
          <div className="absolute inset-0 rounded-full border border-primary/20 animate-energy-wave" />
          <div className="absolute inset-[5%] rounded-full border border-secondary/15 animate-energy-wave [animation-delay:0.5s]" />
          <div className="absolute inset-[10%] rounded-full border border-accent/10 animate-energy-wave [animation-delay:1s]" />
        </div>
      </div>

      {/* Interactive Floating Orbs */}
      {orbs.map((orb) => {
        const isHovered = hoveredOrb === orb.id;
        const OrbIcon = orb.icon;
        return (
          <div
            key={orb.id}
            className={`absolute cursor-pointer transition-all duration-500 z-20 ${showContent ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}
            style={{
              left: `${orb.x}%`,
              top: `${orb.y}%`,
              transform: `translate(-50%, -50%) scale(${isHovered ? 1.3 : 1})`,
              transitionDelay: `${orb.id * 0.1}s`,
            }}
            onMouseEnter={() => {
              setHoveredOrb(orb.id);
              soundManager.playHover();
            }}
            onMouseLeave={() => setHoveredOrb(null)}
          >
            {/* Orb Glow */}
            <div 
              className={`absolute inset-0 rounded-full blur-xl transition-all duration-300 ${isHovered ? 'opacity-80 scale-150' : 'opacity-40'}`}
              style={{ 
                background: `radial-gradient(circle, hsl(var(--${orb.color})) 0%, transparent 70%)`,
                width: orb.size,
                height: orb.size,
              }}
            />
            
            {/* Orb Container */}
            <div 
              className={`relative rounded-full border-2 flex items-center justify-center animate-float backdrop-blur-sm transition-all duration-300 ${
                isHovered ? `border-${orb.color} bg-${orb.color}/30` : `border-${orb.color}/50 bg-${orb.color}/10`
              }`}
              style={{ 
                width: orb.size,
                height: orb.size,
                animationDelay: `${orb.id * 0.3}s`,
                boxShadow: isHovered 
                  ? `0 0 40px hsl(var(--${orb.color}) / 0.6), inset 0 0 20px hsl(var(--${orb.color}) / 0.2)`
                  : `0 0 20px hsl(var(--${orb.color}) / 0.3)`,
              }}
            >
              <OrbIcon 
                className={`transition-all duration-300 text-${orb.color}`}
                style={{ 
                  width: orb.size * 0.4,
                  height: orb.size * 0.4,
                  filter: isHovered ? `drop-shadow(0 0 10px hsl(var(--${orb.color})))` : 'none',
                }}
              />
              
              {/* Orbiting particles */}
              {isHovered && (
                <>
                  <div className="absolute w-2 h-2 rounded-full bg-current animate-orbit" style={{ color: `hsl(var(--${orb.color}))` }} />
                  <div className="absolute w-1.5 h-1.5 rounded-full bg-current animate-orbit-reverse" style={{ color: `hsl(var(--${orb.color}))` }} />
                </>
              )}
            </div>
            
            {/* Label */}
            <div 
              className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap transition-all duration-300 font-game text-xs tracking-wider ${
                isHovered ? 'opacity-100 translate-y-2' : 'opacity-0 translate-y-0'
              }`}
              style={{ 
                top: '100%',
                color: `hsl(var(--${orb.color}))`,
                textShadow: `0 0 10px hsl(var(--${orb.color}))`,
              }}
            >
              {orb.label}
            </div>
          </div>
        );
      })}

      {/* Center Portal - Main CTA */}
      <div
        className={`relative z-30 text-center transition-all duration-1000 ${
          isAnimating ? "opacity-0 scale-[3] blur-lg" : showContent ? "opacity-100 scale-100" : "opacity-0 scale-50"
        }`}
      >
        {/* Portal Rings */}
        <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto mb-6">
          {/* Outer rotating ring */}
          <div className="absolute inset-0 rounded-full border-4 border-primary/30 animate-spin-slow" />
          <div className="absolute inset-4 rounded-full border-2 border-secondary/40 animate-spin-reverse" />
          <div className="absolute inset-8 rounded-full border border-accent/50 animate-spin-slow [animation-duration:8s]" />
          
          {/* Energy core */}
          <div className="absolute inset-12 rounded-full bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 animate-pulse-glow backdrop-blur-md" />
          
          {/* Center content */}
          <div 
            className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer group"
            onClick={(e) => {
              e.stopPropagation();
              handleStart();
            }}
          >
            {/* Main icon */}
            <div className="relative mb-2">
              <Swords className="w-16 h-16 md:w-20 md:h-20 text-primary group-hover:scale-125 transition-transform duration-300" 
                style={{ filter: 'drop-shadow(0 0 20px hsl(var(--primary)))' }}
              />
              <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-gold animate-pulse" />
            </div>
            
            {/* Title */}
            <h1 className="font-game text-3xl md:text-4xl font-black tracking-widest text-primary text-glow-primary group-hover:scale-110 transition-transform">
              SOLO
            </h1>
            <h2 className="font-game text-2xl md:text-3xl font-bold tracking-wider bg-gradient-to-r from-secondary via-accent to-secondary bg-clip-text text-transparent">
              LEVELING
            </h2>
            
            {/* Start indicator */}
            <div className="mt-4 flex items-center gap-2 text-muted-foreground group-hover:text-primary transition-colors">
              <span className="font-ui text-sm animate-pulse">TAP TO ENTER</span>
              <ChevronRight className="w-4 h-4 animate-bounce-horizontal" />
            </div>
          </div>
          
          {/* Rank badges orbiting */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 animate-float">
            <span className="rank-badge rank-s text-sm animate-glow-pulse">S</span>
          </div>
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 animate-float [animation-delay:1s]">
            <span className="rank-badge rank-a text-sm">A</span>
          </div>
          <div className="absolute top-1/2 -left-6 -translate-y-1/2 animate-float [animation-delay:0.5s]">
            <span className="rank-badge rank-b text-xs">B</span>
          </div>
          <div className="absolute top-1/2 -right-6 -translate-y-1/2 animate-float [animation-delay:1.5s]">
            <span className="rank-badge rank-c text-xs">C</span>
          </div>
        </div>

        {/* Bottom Stats - Minimal */}
        <div className={`flex justify-center gap-8 transition-all duration-700 delay-500 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center group cursor-default">
            <span className="font-game text-3xl text-primary text-glow-primary group-hover:scale-125 inline-block transition-transform">∞</span>
            <p className="text-xs text-muted-foreground font-ui opacity-0 group-hover:opacity-100 transition-opacity">LEVELS</p>
          </div>
          <div className="text-center group cursor-default">
            <span className="font-game text-3xl text-gold text-glow-gold group-hover:scale-125 inline-block transition-transform">S</span>
            <p className="text-xs text-muted-foreground font-ui opacity-0 group-hover:opacity-100 transition-opacity">RANK</p>
          </div>
          <div className="text-center group cursor-default">
            <span className="font-game text-3xl text-destructive group-hover:scale-125 inline-block transition-transform">🔥</span>
            <p className="text-xs text-muted-foreground font-ui opacity-0 group-hover:opacity-100 transition-opacity">STREAKS</p>
          </div>
        </div>
      </div>

      {/* Scan lines overlay */}
      <div className="absolute inset-0 scan-lines pointer-events-none opacity-30" />
      
      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(circle at 50% 50%, transparent 30%, hsl(var(--background)) 100%)'
      }} />
    </div>
  );
};

export default Index;
