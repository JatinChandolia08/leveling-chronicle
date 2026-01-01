import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, BookOpen, Calendar, Save, Trash2, Sparkles, Quote, Scroll, Feather } from "lucide-react";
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
  { emoji: "😊", label: "Happy" },
  { emoji: "😌", label: "Calm" },
  { emoji: "💪", label: "Motivated" },
  { emoji: "🤔", label: "Thoughtful" },
  { emoji: "😤", label: "Determined" },
  { emoji: "😔", label: "Low" },
  { emoji: "🎯", label: "Focused" },
  { emoji: "✨", label: "Grateful" },
];

const Journal = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentEntry, setCurrentEntry] = useState("");
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [quote, setQuote] = useState(getDailyQuote());
  const [isWriting, setIsWriting] = useState(false);

  const today = format(new Date(), "yyyy-MM-dd");
  const todayFormatted = format(new Date(), "EEEE, MMMM dd, yyyy");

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
    <div className="min-h-screen bg-stone-100 p-4 md:p-8">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-8">
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-6 text-stone-500 hover:text-stone-700 hover:bg-stone-200/50 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-full bg-stone-50 border-2 border-teal-400 flex items-center justify-center">
            <Scroll className="w-6 h-6 text-stone-600" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-semibold text-stone-700 tracking-tight">
              Daily Journal
            </h1>
            <p className="text-stone-400 text-sm">Reflect on your day, track your thoughts</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quote Card */}
        <Card className="lg:col-span-3 p-6 bg-stone-50 border border-teal-200/60">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
              <Quote className="w-5 h-5 text-teal-600" />
            </div>
            <div className="flex-1">
              <p className="text-lg text-stone-600 italic mb-3 leading-relaxed">
                "{quote.quote}"
              </p>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <p className="text-sm text-stone-400">
                  <span className="font-medium text-stone-500">— {quote.character}</span>
                  <span className="text-stone-400">, {quote.anime}</span>
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={refreshQuote}
                  className="text-teal-600 hover:text-teal-700 hover:bg-teal-50 transition-colors"
                >
                  <Sparkles className="w-4 h-4 mr-1" />
                  New Quote
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Today's Entry */}
        <Card className="lg:col-span-2 p-6 bg-stone-50 border border-stone-200">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-stone-200/50 border border-stone-200 flex items-center justify-center">
                <Calendar className="w-4 h-4 text-stone-500" />
              </div>
              <h2 className="text-lg font-medium text-stone-700">
                {todayFormatted}
              </h2>
            </div>
            {todayEntry && (
              <span className="text-xs px-3 py-1 rounded-full bg-teal-50 text-teal-600 border border-teal-200 font-medium">
                ✓ Saved
              </span>
            )}
          </div>

          {/* Mood Selection */}
          <div className="mb-5">
            <p className="text-sm text-stone-400 mb-3">How are you feeling today?</p>
            <div className="flex flex-wrap gap-2">
              {moods.map((mood) => (
                <button
                  key={mood.label}
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedMood(mood.emoji);
                  }}
                  className={`px-4 py-2 rounded-lg border transition-all ${
                    selectedMood === mood.emoji
                      ? "bg-teal-50 border-teal-300 text-stone-700"
                      : "bg-stone-100/50 border-stone-200 text-stone-500 hover:border-teal-200 hover:bg-stone-50"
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
              placeholder="Write about your day, your thoughts, your goals, what you're grateful for..."
              className="min-h-[250px] bg-white border-stone-200 focus:border-teal-300 focus:ring-teal-100 transition-all resize-none placeholder:text-stone-400 text-stone-600"
            />
            {isWriting && (
              <div className="absolute bottom-3 right-3">
                <Feather className="w-5 h-5 text-teal-400 animate-pulse" />
              </div>
            )}
          </div>

          <div className="flex justify-end mt-4">
            <Button
              onClick={handleSave}
              disabled={!currentEntry.trim()}
              className="bg-teal-600 hover:bg-teal-700 text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Entry
            </Button>
          </div>
        </Card>

        {/* Previous Entries */}
        <Card className="p-6 bg-stone-50 border border-stone-200">
          <h2 className="text-lg font-medium text-stone-700 mb-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-stone-200/50 border border-stone-200 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-stone-500" />
            </div>
            Past Entries
          </h2>
          <div className="space-y-3 max-h-[450px] overflow-y-auto pr-2">
            {entries.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full bg-stone-200/50 border border-stone-200 flex items-center justify-center mx-auto mb-4">
                  <Scroll className="w-8 h-8 text-stone-400" />
                </div>
                <p className="text-stone-500 text-sm">
                  No entries yet.
                </p>
                <p className="text-stone-400 text-xs mt-1">
                  Start writing your first entry!
                </p>
              </div>
            ) : (
              entries.map((entry) => (
                <div
                  key={entry.id}
                  className={`p-4 rounded-lg border transition-all group ${
                    entry.date === today
                      ? "bg-teal-50/50 border-teal-200"
                      : "bg-stone-100/50 border-stone-200 hover:border-stone-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {entry.mood && <span className="text-lg">{entry.mood}</span>}
                      <span className="text-sm font-medium text-stone-600">
                        {format(new Date(entry.date), "MMM dd, yyyy")}
                      </span>
                      {entry.date === today && (
                        <span className="text-xs text-teal-600 font-medium">Today</span>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(entry.id);
                      }}
                      className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-stone-400 hover:text-rose-400 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <p className="text-sm text-stone-500 line-clamp-3 leading-relaxed">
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
