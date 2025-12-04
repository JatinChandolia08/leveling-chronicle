import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, BookOpen, Calendar, Save, Trash2, Sparkles, Quote, Scroll, Feather, Star } from "lucide-react";
import { soundManager } from "@/lib/sounds";
import { getDailyQuote, getRandomQuote } from "@/lib/quotes";
import { format } from "date-fns";

interface JournalEntry {
  id: string;
  date: string;
  content: string;
  mood?: string;
  createdAt: Date;
}

const moods = [
  { emoji: "⚔️", label: "Warrior" },
  { emoji: "🔥", label: "Fired Up" },
  { emoji: "💪", label: "Strong" },
  { emoji: "🌟", label: "Inspired" },
  { emoji: "😌", label: "Peaceful" },
  { emoji: "🤔", label: "Reflective" },
  { emoji: "😤", label: "Determined" },
  { emoji: "🎯", label: "Focused" },
];

const Journal = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [quote, setQuote] = useState(getDailyQuote());
  const [isWriting, setIsWriting] = useState(false);
  const [particles] = useState(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      color: ['primary', 'secondary', 'gold'][Math.floor(Math.random() * 3)],
    }))
  );

  const today = format(new Date(), "yyyy-MM-dd");
  const todayFormatted = format(new Date(), "MMMM dd, yyyy");

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    const savedEntries = localStorage.getItem("soloLevelingJournal");
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("soloLevelingJournal", JSON.stringify(entries));
  }, [entries]);

  const todayEntry = entries.find((e) => e.date === today);

  useEffect(() => {
    if (todayEntry) {
      setCurrentEntry(todayEntry.content);
      setSelectedMood(todayEntry.mood || null);
    }
  }, [todayEntry]);

  const handleSave = () => {
    soundManager.playClick();
    if (!currentEntry.trim()) return;

    const newEntry: JournalEntry = {
      id: todayEntry?.id || Date.now().toString(),
      date: today,
      content: currentEntry,
      mood: selectedMood || undefined,
      createdAt: todayEntry?.createdAt || new Date(),
    };

    if (todayEntry) {
      setEntries(entries.map((e) => (e.date === today ? newEntry : e)));
    } else {
      setEntries([newEntry, ...entries]);
    }
    setIsWriting(false);
  };

  const handleDelete = (id: string) => {
    soundManager.playClick();
    setEntries(entries.filter((e) => e.id !== id));
    if (todayEntry?.id === id) {
      setCurrentEntry("");
      setSelectedMood(null);
    }
  };

  const refreshQuote = () => {
    soundManager.playClick();
    setQuote(getRandomQuote());
  };

  const handleBack = () => {
    soundManager.playClick();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-6 relative overflow-hidden cyber-grid">
      {/* Animated Background */}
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
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] animate-glow-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-gold/5 rounded-full blur-[80px] animate-glow-pulse [animation-delay:1s]" />
      </div>

      {/* Header */}
      <div className="relative z-10 mb-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-4 font-ui text-primary hover:text-primary/80 hover:scale-105 transition-all group"
        >
          <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Button>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Scroll className="w-12 h-12 text-primary glow-primary animate-glow-pulse" />
              <Feather className="absolute -bottom-1 -right-1 w-6 h-6 text-gold" />
            </div>
            <div>
              <h1 className="font-game text-3xl md:text-4xl lg:text-5xl font-bold text-primary text-glow-primary tracking-wider animate-fade-in">
                HUNTER JOURNAL
              </h1>
              <p className="font-ui text-muted-foreground">Document your legendary journey</p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quote Card */}
        <Card className="lg:col-span-3 p-6 bg-card border-gold/40 animate-slide-up overflow-hidden relative card-anime">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full blur-2xl" />
          <div className="flex items-start gap-4 relative">
            <Quote className="w-10 h-10 text-gold shrink-0 animate-glow" />
            <div className="flex-1">
              <p className="font-ui text-lg md:text-xl text-foreground italic mb-3 animate-fade-in">
                "{quote.quote}"
              </p>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="font-ui text-sm">
                  <span className="text-gold font-semibold">— {quote.character}</span>
                  <span className="text-muted-foreground">, {quote.anime}</span>
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={refreshQuote}
                  className="font-ui text-gold hover:text-gold/80 hover:scale-105 transition-all group"
                >
                  <Sparkles className="w-4 h-4 mr-1 group-hover:animate-spin" />
                  New Quote
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Today's Entry */}
        <Card className="lg:col-span-2 p-6 bg-card border-primary/40 animate-slide-up [animation-delay:100ms] card-anime">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6 text-primary" />
              <h2 className="font-game text-xl font-bold text-primary text-glow-primary tracking-wide">
                {todayFormatted}
              </h2>
            </div>
            {todayEntry && (
              <span className="font-game text-xs px-3 py-1 rounded-full bg-primary/20 text-primary border border-primary/30 animate-glow-pulse">
                ✓ SAVED
              </span>
            )}
          </div>

          {/* Mood Selection */}
          <div className="mb-4">
            <p className="font-ui text-sm text-muted-foreground mb-3">How are you feeling, Hunter?</p>
            <div className="flex flex-wrap gap-2">
              {moods.map((mood) => (
                <button
                  key={mood.label}
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedMood(mood.emoji);
                  }}
                  className={`font-ui px-4 py-2 rounded-lg border transition-all hover:scale-105 ${
                    selectedMood === mood.emoji
                      ? "bg-primary/20 border-primary text-primary glow-primary"
                      : "bg-muted/50 border-border hover:border-primary/50"
                  }`}
                >
                  <span className="mr-2 text-lg">{mood.emoji}</span>
                  <span className="text-sm">{mood.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Journal Writing Area */}
          <div className="relative">
            <Textarea
              value={currentEntry}
              onChange={(e) => {
                setCurrentEntry(e.target.value);
                setIsWriting(true);
              }}
              placeholder="Write about your day, your battles, your victories, your learnings..."
              className="font-ui min-h-[250px] bg-muted/30 border-primary/30 focus:border-primary transition-all resize-none placeholder:text-muted-foreground/50"
            />
            {isWriting && (
              <div className="absolute bottom-3 right-3">
                <Feather className="w-5 h-5 text-primary/50 animate-bounce" />
              </div>
            )}
          </div>

          <div className="flex justify-end mt-4">
            <Button
              onClick={handleSave}
              disabled={!currentEntry.trim()}
              className={`font-ui bg-primary hover:bg-primary/80 glow-primary transition-all hover:scale-105 group ${
                isWriting ? "animate-glow-pulse" : ""
              }`}
            >
              <Save className="w-4 h-4 mr-2 group-hover:animate-bounce" />
              Save Entry
            </Button>
          </div>
        </Card>

        {/* Previous Entries */}
        <Card className="p-6 bg-card border-secondary/40 animate-slide-up [animation-delay:200ms] card-anime">
          <h2 className="font-game text-xl font-bold text-secondary text-glow-secondary mb-4 flex items-center gap-3 tracking-wide">
            <BookOpen className="w-6 h-6" />
            CHRONICLES
          </h2>
          <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2">
            {entries.length === 0 ? (
              <div className="text-center py-8 animate-fade-in">
                <Scroll className="w-12 h-12 text-secondary/30 mx-auto mb-3" />
                <p className="font-ui text-muted-foreground">
                  No entries yet.
                </p>
                <p className="font-ui text-sm text-muted-foreground/70">
                  Start writing your story!
                </p>
              </div>
            ) : (
              entries.map((entry, index) => (
                <div
                  key={entry.id}
                  className="quest-item p-4 rounded-lg bg-gradient-secondary border border-secondary/30 hover:border-secondary/50 transition-all group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {entry.mood && <span className="text-lg">{entry.mood}</span>}
                      <span className="font-game text-sm font-semibold text-secondary">
                        {format(new Date(entry.date), "MMM dd")}
                      </span>
                      {entry.date === today && (
                        <Star className="w-4 h-4 text-gold" />
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(entry.id);
                      }}
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive/50 hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="font-ui text-sm text-muted-foreground line-clamp-3">
                    {entry.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Scan lines overlay */}
      <div className="absolute inset-0 scan-lines pointer-events-none" />
    </div>
  );
};

export default Journal;