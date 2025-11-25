import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sparkles, Zap, Target } from "lucide-react";
import { soundManager } from "@/lib/sounds";

const Index = () => {
  const navigate = useNavigate();
  const [isAnimating, setIsAnimating] = useState(false);

  const handleStart = () => {
    soundManager.playClick();
    setIsAnimating(true);
    setTimeout(() => {
      navigate("/dashboard");
    }, 800);
  };

  return (
    <div className="relative min-h-screen bg-background overflow-hidden flex items-center justify-center">
      {/* Animated Background Particles */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-2 h-2 bg-primary rounded-full animate-float" />
        <div className="absolute top-40 right-32 w-3 h-3 bg-secondary rounded-full animate-float [animation-delay:0.5s]" />
        <div className="absolute bottom-32 left-40 w-2 h-2 bg-accent rounded-full animate-float [animation-delay:1s]" />
        <div className="absolute bottom-20 right-20 w-3 h-3 bg-gold rounded-full animate-float [animation-delay:1.5s]" />
        <div className="absolute top-1/2 left-1/4 w-2 h-2 bg-primary rounded-full animate-float [animation-delay:2s]" />
        <div className="absolute top-1/3 right-1/4 w-2 h-2 bg-secondary rounded-full animate-float [animation-delay:2.5s]" />
      </div>

      {/* Main Content */}
      <div
        className={`relative z-10 text-center px-4 transition-all duration-700 ${
          isAnimating ? "opacity-0 scale-95" : "opacity-100 scale-100"
        }`}
      >
        {/* Logo/Icon */}
        <div className="mb-8 relative">
          <div className="inline-block relative">
            <Sparkles className="w-24 h-24 text-primary mx-auto glow-primary animate-glow" />
            <Zap className="w-12 h-12 text-secondary absolute top-0 right-0 animate-float" />
            <Target className="w-10 h-10 text-accent absolute bottom-0 left-0 animate-float [animation-delay:0.5s]" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-6xl md:text-8xl font-bold mb-6 animate-fade-in">
          <span className="text-primary text-glow-primary">LET'S</span>
          <br />
          <span className="text-foreground">LEVEL UP</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xl md:text-2xl text-muted-foreground mb-12 animate-fade-in [animation-delay:200ms]">
          Your journey from E-Rank to S-Rank starts here.
        </p>

        {/* Start Button */}
        <Button
          onClick={handleStart}
          size="lg"
          className="text-lg px-12 py-6 bg-primary hover:bg-primary/80 text-primary-foreground glow-primary animate-slide-up [animation-delay:400ms] transition-all hover:scale-105"
        >
          <Zap className="w-5 h-5 mr-2" />
          START
        </Button>

        {/* Feature Pills */}
        <div className="mt-12 flex flex-wrap justify-center gap-3 animate-fade-in [animation-delay:600ms]">
          <div className="px-4 py-2 rounded-full bg-gradient-secondary border border-secondary/30 text-sm text-secondary-foreground">
            Daily Quests
          </div>
          <div className="px-4 py-2 rounded-full bg-gradient-accent border border-accent/30 text-sm text-accent-foreground">
            Growth Garden
          </div>
          <div className="px-4 py-2 rounded-full bg-gradient-primary border border-primary/30 text-sm text-primary-foreground">
            Level System
          </div>
          <div className="px-4 py-2 rounded-full bg-gradient-gold border border-gold/30 text-sm text-gold-foreground">
            Treasury
          </div>
        </div>
      </div>

      {/* Glow Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
      </div>
    </div>
  );
};

export default Index;
