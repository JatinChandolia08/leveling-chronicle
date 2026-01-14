import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { 
  Utensils, Flame, Droplets, Wheat, Beef, Plus, Check,
  Apple, Fish, Egg, Milk, Leaf, Cookie, ChevronRight
} from "lucide-react";
import { soundManager } from "@/lib/sounds";
import { format } from "date-fns";

interface NutritionData {
  date: string;
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fats: number; // grams
  fiber: number; // grams
  water: number; // liters
}

interface FoodItem {
  id: string;
  name: string;
  icon: React.ElementType;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  category: 'protein' | 'carbs' | 'dairy' | 'vegetable' | 'fruit' | 'snack';
}

const QUICK_FOODS: FoodItem[] = [
  { id: '1', name: 'Chicken Breast', icon: Beef, calories: 165, protein: 31, carbs: 0, fats: 3.6, category: 'protein' },
  { id: '2', name: 'Eggs (2)', icon: Egg, calories: 140, protein: 12, carbs: 1, fats: 10, category: 'protein' },
  { id: '3', name: 'Salmon', icon: Fish, calories: 208, protein: 20, carbs: 0, fats: 13, category: 'protein' },
  { id: '4', name: 'Greek Yogurt', icon: Milk, calories: 100, protein: 17, carbs: 6, fats: 0.7, category: 'dairy' },
  { id: '5', name: 'Brown Rice', icon: Wheat, calories: 216, protein: 5, carbs: 45, fats: 1.8, category: 'carbs' },
  { id: '6', name: 'Banana', icon: Apple, calories: 105, protein: 1.3, carbs: 27, fats: 0.4, category: 'fruit' },
  { id: '7', name: 'Spinach Salad', icon: Leaf, calories: 40, protein: 3, carbs: 4, fats: 0.5, category: 'vegetable' },
  { id: '8', name: 'Protein Shake', icon: Droplets, calories: 120, protein: 24, carbs: 3, fats: 1, category: 'protein' },
];

const DAILY_GOALS = {
  calories: 2200,
  protein: 150,
  carbs: 250,
  fats: 70,
  fiber: 30,
  water: 3,
};

export const NutritionTracker = () => {
  const [nutrition, setNutrition] = useState<NutritionData>({
    date: format(new Date(), 'yyyy-MM-dd'),
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0,
    water: 0,
  });
  const [addedFoods, setAddedFoods] = useState<string[]>([]);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('nutritionTracker');
    if (saved) {
      const data = JSON.parse(saved);
      if (data.date === format(new Date(), 'yyyy-MM-dd')) {
        setNutrition(data);
        setAddedFoods(data.addedFoods || []);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('nutritionTracker', JSON.stringify({
      ...nutrition,
      addedFoods
    }));
  }, [nutrition, addedFoods]);

  const addFood = (food: FoodItem) => {
    soundManager.playClick();
    setNutrition(prev => ({
      ...prev,
      calories: prev.calories + food.calories,
      protein: prev.protein + food.protein,
      carbs: prev.carbs + food.carbs,
      fats: prev.fats + food.fats,
    }));
    setAddedFoods(prev => [...prev, food.id]);
  };

  const adjustWater = (amount: number) => {
    soundManager.playClick();
    setNutrition(prev => ({
      ...prev,
      water: Math.max(0, Math.min(5, prev.water + amount)),
    }));
  };

  const getMacroPercentage = (current: number, goal: number) => Math.min((current / goal) * 100, 100);
  
  const getCalorieStatus = () => {
    const percent = (nutrition.calories / DAILY_GOALS.calories) * 100;
    if (percent < 50) return { label: 'Undereating', color: 'text-secondary' };
    if (percent < 90) return { label: 'On Track', color: 'text-primary' };
    if (percent <= 110) return { label: 'Perfect', color: 'text-accent' };
    return { label: 'Excess', color: 'text-destructive' };
  };

  const calorieStatus = getCalorieStatus();
  const proteinProgress = getMacroPercentage(nutrition.protein, DAILY_GOALS.protein);

  return (
    <Card className="relative overflow-hidden border-gold/30 bg-gradient-to-br from-card/95 via-card/90 to-gold/5 backdrop-blur-xl shadow-2xl">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-gold/10 rounded-full blur-3xl animate-pulse-glow" />
        <div className="absolute -bottom-12 -right-12 w-36 h-36 bg-accent/10 rounded-full blur-2xl animate-pulse-glow [animation-delay:1.5s]" />
      </div>

      <CardHeader className="pb-2 relative z-10">
        <CardTitle className="font-game text-lg flex items-center justify-between">
          <div className="flex items-center gap-2 text-gold">
            <div className="p-2 rounded-lg bg-gold/20 border border-gold/30">
              <Utensils className="w-5 h-5" />
            </div>
            NUTRITION
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              soundManager.playClick();
              setShowQuickAdd(!showQuickAdd);
            }}
            className="font-ui text-xs border-gold/30 text-gold hover:bg-gold/10"
          >
            <Plus className="w-4 h-4 mr-1" />
            Add Food
          </Button>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4 relative z-10">
        {/* Calories Overview */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-gold/10 to-transparent border border-gold/20 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-gold" />
              <span className="font-ui text-sm text-muted-foreground">Daily Calories</span>
            </div>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${calorieStatus.color} bg-background/50`}>
              {calorieStatus.label}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-game text-4xl text-gold">{nutrition.calories}</span>
            <span className="text-muted-foreground">/ {DAILY_GOALS.calories} kcal</span>
          </div>
          <Progress 
            value={getMacroPercentage(nutrition.calories, DAILY_GOALS.calories)} 
            className="h-3 mt-3 bg-gold/10" 
          />
          <div className="flex justify-between text-[10px] text-muted-foreground mt-1">
            <span>{DAILY_GOALS.calories - nutrition.calories} remaining</span>
            <span>{Math.round(getMacroPercentage(nutrition.calories, DAILY_GOALS.calories))}%</span>
          </div>
        </div>

        {/* Macros Grid */}
        <div className="grid grid-cols-3 gap-2">
          {/* Protein */}
          <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 backdrop-blur-sm group hover:border-destructive/40 transition-all">
            <div className="flex items-center gap-1 mb-1">
              <Beef className="w-3 h-3 text-destructive" />
              <span className="text-[10px] text-muted-foreground uppercase">Protein</span>
            </div>
            <div className="font-game text-lg text-foreground group-hover:text-destructive transition-colors">
              {nutrition.protein}g
            </div>
            <Progress value={proteinProgress} className="h-1.5 mt-1 bg-destructive/10" />
            <span className="text-[9px] text-muted-foreground">{DAILY_GOALS.protein}g goal</span>
          </div>

          {/* Carbs */}
          <div className="p-3 rounded-xl bg-secondary/10 border border-secondary/20 backdrop-blur-sm group hover:border-secondary/40 transition-all">
            <div className="flex items-center gap-1 mb-1">
              <Wheat className="w-3 h-3 text-secondary" />
              <span className="text-[10px] text-muted-foreground uppercase">Carbs</span>
            </div>
            <div className="font-game text-lg text-foreground group-hover:text-secondary transition-colors">
              {nutrition.carbs}g
            </div>
            <Progress value={getMacroPercentage(nutrition.carbs, DAILY_GOALS.carbs)} className="h-1.5 mt-1 bg-secondary/10" />
            <span className="text-[9px] text-muted-foreground">{DAILY_GOALS.carbs}g goal</span>
          </div>

          {/* Fats */}
          <div className="p-3 rounded-xl bg-gold/10 border border-gold/20 backdrop-blur-sm group hover:border-gold/40 transition-all">
            <div className="flex items-center gap-1 mb-1">
              <Cookie className="w-3 h-3 text-gold" />
              <span className="text-[10px] text-muted-foreground uppercase">Fats</span>
            </div>
            <div className="font-game text-lg text-foreground group-hover:text-gold transition-colors">
              {nutrition.fats}g
            </div>
            <Progress value={getMacroPercentage(nutrition.fats, DAILY_GOALS.fats)} className="h-1.5 mt-1 bg-gold/10" />
            <span className="text-[9px] text-muted-foreground">{DAILY_GOALS.fats}g goal</span>
          </div>
        </div>

        {/* Water Intake */}
        <div className="p-3 rounded-xl bg-secondary/10 border border-secondary/20 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-secondary" />
              <span className="text-xs text-muted-foreground font-ui">Hydration</span>
            </div>
            <span className="font-game text-sm text-secondary">{nutrition.water}L / {DAILY_GOALS.water}L</span>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => adjustWater(-0.25)} className="h-7 w-7 p-0 border-secondary/30">
              -
            </Button>
            <div className="flex-1 flex gap-1">
              {Array.from({ length: 12 }).map((_, i) => (
                <div 
                  key={i} 
                  className={`flex-1 h-4 rounded transition-all ${
                    i < nutrition.water * 4 ? 'bg-secondary shadow-sm shadow-secondary/50' : 'bg-secondary/20'
                  }`}
                />
              ))}
            </div>
            <Button size="sm" variant="outline" onClick={() => adjustWater(0.25)} className="h-7 w-7 p-0 border-secondary/30">
              +
            </Button>
          </div>
        </div>

        {/* Quick Add Foods */}
        {showQuickAdd && (
          <div className="space-y-2 animate-slide-up">
            <p className="text-xs text-muted-foreground font-ui">Quick Add Foods:</p>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
              {QUICK_FOODS.map((food) => (
                <Button
                  key={food.id}
                  variant="outline"
                  size="sm"
                  onClick={() => addFood(food)}
                  className="justify-between h-auto py-2 px-3 border-border/50 hover:border-primary/50 hover:bg-primary/5 group"
                >
                  <div className="flex items-center gap-2">
                    <food.icon className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                    <div className="text-left">
                      <p className="text-xs font-medium">{food.name}</p>
                      <p className="text-[10px] text-muted-foreground">{food.protein}g protein</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gold">{food.calories} kcal</p>
                    {addedFoods.includes(food.id) && (
                      <Check className="w-3 h-3 text-accent ml-auto" />
                    )}
                  </div>
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Protein Focus Banner */}
        {proteinProgress < 50 && (
          <div className="p-3 rounded-xl bg-gradient-to-r from-destructive/10 to-accent/10 border border-destructive/20 flex items-center gap-3">
            <Beef className="w-8 h-8 text-destructive" />
            <div className="flex-1">
              <p className="font-ui text-xs font-medium text-foreground">Protein Goal Reminder</p>
              <p className="text-[10px] text-muted-foreground">
                {DAILY_GOALS.protein - nutrition.protein}g more protein needed today
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </div>
        )}
      </CardContent>
    </Card>
  );
};
