import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, BookOpen, Calendar, Save, Trash2, Sparkles, Quote } from "lucide-react";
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
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [quote, setQuote] = useState(getDailyQuote());
  const [isWriting, setIsWriting] = useState(false);

  const today = format(new Date(), "yyyy-MM-dd");
  const todayFormatted = format(new Date(), "MMMM dd, yyyy");

  useEffect(() => {
    const savedEntries = localStorage.getItem("soloLevelingJournal");
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("soloLevelingJournal", JSON.stringify(entries));
  }, [entries]);

  // Check if there's an entry for today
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
    <div className="min-h-screen bg-background p-4 md:p-6 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-3 h-3 bg-primary/30 rounded-full animate-float" />
        <div className="absolute top-40 right-20 w-2 h-2 bg-secondary/30 rounded-full animate-float [animation-delay:1s]" />
        <div className="absolute bottom-40 left-20 w-4 h-4 bg-accent/20 rounded-full animate-float [animation-delay:2s]" />
        <div className="absolute top-1/2 right-10 w-2 h-2 bg-gold/30 rounded-full animate-float [animation-delay:0.5s]" />
        <div className="absolute top-1/4 left-1/3 w-64 h-64 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/3 w-64 h-64 bg-secondary/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <div className="relative z-10 mb-6">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-4 text-primary hover:text-primary/80 hover:scale-105 transition-all"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-primary text-glow-primary mb-2 animate-fade-in flex items-center gap-3">
              <BookOpen className="w-10 h-10 animate-glow" />
              HUNTER JOURNAL
            </h1>
            <p className="text-muted-foreground">Document your journey, Hunter.</p>
          </div>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quote Card */}
        <Card className="lg:col-span-3 p-6 bg-card border-glow-gold animate-slide-up overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 rounded-full blur-2xl" />
          <div className="flex items-start gap-4 relative">
            <Quote className="w-8 h-8 text-gold shrink-0 animate-glow" />
            <div className="flex-1">
              <p className="text-lg md:text-xl text-foreground italic mb-3 animate-fade-in">
                "{quote.quote}"
              </p>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gold">
                  — {quote.character}, <span className="text-muted-foreground">{quote.anime}</span>
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={refreshQuote}
                  className="text-gold hover:text-gold/80 hover:scale-105 transition-all"
                >
                  <Sparkles className="w-4 h-4 mr-1" />
                  New Quote
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Today's Entry */}
        <Card className="lg:col-span-2 p-6 bg-card border-glow-primary animate-slide-up [animation-delay:100ms]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold text-primary text-glow-primary">
                {todayFormatted}
              </h2>
            </div>
            {todayEntry && (
              <span className="text-xs px-3 py-1 rounded-full bg-primary/20 text-primary border border-primary/30 animate-glow-pulse">
                Entry saved
              </span>
            )}
          </div>

          {/* Mood Selection */}
          <div className="mb-4">
            <p className="text-sm text-muted-foreground mb-2">How are you feeling, Hunter?</p>
            <div className="flex flex-wrap gap-2">
              {moods.map((mood) => (
                <button
                  key={mood.label}
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedMood(mood.emoji);
                  }}
                  className={`px-3 py-2 rounded-lg border transition-all hover:scale-105 ${
                    selectedMood === mood.emoji
                      ? "bg-primary/20 border-primary text-primary glow-primary"
                      : "bg-muted border-border hover:border-primary/50"
                  }`}
                >
                  <span className="mr-1">{mood.emoji}</span>
                  <span className="text-sm">{mood.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Journal Writing Area */}
          <Textarea
            value={currentEntry}
            onChange={(e) => {
              setCurrentEntry(e.target.value);
              setIsWriting(true);
            }}
            placeholder="Write about your day, your battles, your victories, your learnings..."
            className="min-h-[250px] bg-muted border-primary/30 focus:border-primary transition-all resize-none"
          />

          <div className="flex justify-end mt-4">
            <Button
              onClick={handleSave}
              disabled={!currentEntry.trim()}
              className={`bg-primary hover:bg-primary/80 glow-primary transition-all hover:scale-105 ${
                isWriting ? "animate-glow-pulse" : ""
              }`}
            >
              <Save className="w-4 h-4 mr-2" />
              Save Entry
            </Button>
          </div>
        </Card>

        {/* Previous Entries */}
        <Card className="p-6 bg-card border-glow-secondary animate-slide-up [animation-delay:200ms]">
          <h2 className="text-xl font-bold text-secondary text-glow-secondary mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Past Entries
          </h2>
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
            {entries.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                No entries yet. Start writing your story!
              </p>
            ) : (
              entries.map((entry, index) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-lg bg-gradient-secondary border border-secondary/30 hover:border-secondary/50 transition-all hover:scale-[1.02] cursor-pointer group"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {entry.mood && <span>{entry.mood}</span>}
                      <span className="text-sm font-semibold text-secondary">
                        {format(new Date(entry.date), "MMM dd, yyyy")}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(entry.id);
                      }}
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {entry.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Journal;
