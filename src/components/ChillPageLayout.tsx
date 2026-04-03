import { ReactNode, useCallback } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import NatureAmbience from "@/components/nature/NatureAmbience";
import DarkModeToggle from "@/components/DarkModeToggle";

const stagger = {
  animate: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const fadeUp = {
  initial: { opacity: 0, y: 20, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] } },
};

const scaleUp = {
  initial: { opacity: 0, scale: 0.92 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } },
};

interface ChillPageLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
  icon: ReactNode;
  accentColor: string; // e.g. "primary", "secondary", etc.
  maxWidth?: string;
  stats?: Array<{ icon: ReactNode; value: string | number; label: string; color: string }>;
}

const ChillPageLayout = ({
  children,
  title,
  subtitle,
  icon,
  accentColor,
  maxWidth = "max-w-7xl",
  stats,
}: ChillPageLayoutProps) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit={{ opacity: 0, y: -10 }}
      className="min-h-screen bg-background relative overflow-hidden"
    >
      <NatureAmbience showFireflies showBreathing firefliesCount={6} breathingVariant="mist" />

      {/* Ambient background orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className={`absolute w-[400px] h-[400px] rounded-full bg-${accentColor}/5 blur-[100px]`}
          animate={{ y: [0, -30, 0], x: [0, 20, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          style={{ top: "10%", left: "5%" }}
        />
        <motion.div
          className="absolute w-[300px] h-[300px] rounded-full bg-secondary/5 blur-[80px]"
          animate={{ y: [0, 25, 0], x: [0, -15, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          style={{ bottom: "10%", right: "10%" }}
        />
      </div>

      <div className={`relative z-10 ${maxWidth} mx-auto px-4 md:px-8 py-6 md:py-8`}>
        {/* Header */}
        <motion.div variants={stagger} className="flex items-center justify-between mb-8">
          <motion.div variants={fadeUp} className="flex items-center gap-3 md:gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/dashboard")}
              className={`rounded-full hover:bg-${accentColor}/10 transition-colors`}
            >
              <ArrowLeft className="w-5 h-5 text-muted-foreground" />
            </Button>
            <div className="flex items-center gap-3">
              <motion.div
                whileHover={{ scale: 1.08, rotate: 3 }}
                transition={{ type: "spring", stiffness: 300 }}
                className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-${accentColor}/15 to-${accentColor}/5 border border-${accentColor}/20 flex items-center justify-center`}
              >
                {icon}
              </motion.div>
              <div>
                <h1 className="font-game text-xl md:text-2xl font-bold text-foreground tracking-wide">
                  {title}
                </h1>
                <p className="font-ui text-xs md:text-sm text-muted-foreground">{subtitle}</p>
              </div>
            </div>
          </motion.div>
          <motion.div variants={fadeUp}>
            <DarkModeToggle />
          </motion.div>
        </motion.div>

        {/* Stats Row */}
        {stats && stats.length > 0 && (
          <motion.div variants={stagger} className={`grid grid-cols-${stats.length} gap-3 mb-8`}>
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                variants={scaleUp}
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`p-4 rounded-2xl bg-gradient-to-br from-${stat.color}/8 to-${stat.color}/3 border border-${stat.color}/15 text-center backdrop-blur-sm cursor-default`}
              >
                <div className={`text-${stat.color} mx-auto mb-1 flex justify-center`}>{stat.icon}</div>
                <span className={`font-game text-xl md:text-2xl text-${stat.color}`}>{stat.value}</span>
                <p className="text-[10px] md:text-xs text-muted-foreground font-ui mt-0.5">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Content */}
        <motion.div variants={stagger}>
          {children}
        </motion.div>
      </div>
    </motion.div>
  );
};

export { ChillPageLayout, fadeUp, scaleUp, stagger };
export default ChillPageLayout;
