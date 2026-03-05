import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { lazy, Suspense } from "react";
import { LucyChat } from "./components/lucy/LucyChat";

// Lazy load pages for performance
const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Quests = lazy(() => import("./pages/Quests"));
const Study = lazy(() => import("./pages/Study"));
const Growth = lazy(() => import("./pages/Growth"));
const SkillsAcademy = lazy(() => import("./pages/SkillsAcademy"));
const Vitals = lazy(() => import("./pages/Vitals"));
const Treasury = lazy(() => import("./pages/Treasury"));
const Statistics = lazy(() => import("./pages/Statistics"));
const Journal = lazy(() => import("./pages/Journal"));
const Streak = lazy(() => import("./pages/Streak"));
const Settings = lazy(() => import("./pages/Settings"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <div className="loading-spinner" />
  </div>
);

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<PageLoader />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/quests" element={<Quests />} />
          <Route path="/study" element={<Study />} />
          <Route path="/growth" element={<Growth />} />
          <Route path="/skills-academy" element={<SkillsAcademy />} />
          <Route path="/vitals" element={<Vitals />} />
          <Route path="/treasury" element={<Treasury />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/streak" element={<Streak />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AnimatedRoutes />
        <LucyChat />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
