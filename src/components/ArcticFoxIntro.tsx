import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import arcticFoxImg from "@/assets/arctic-fox.png";
import { soundManager } from "@/lib/sounds";

interface ArcticFoxIntroProps {
  onComplete: () => void;
}

const ArcticFoxIntro = ({ onComplete }: ArcticFoxIntroProps) => {
  const [phase, setPhase] = useState<"fade-in" | "story" | "blast" | "exit">("fade-in");

  useEffect(() => {
    // Phase timeline
    const t1 = setTimeout(() => setPhase("story"), 600);
    const t2 = setTimeout(() => {
      setPhase("blast");
      soundManager.playAuroraBlast();
    }, 2200);
    const t3 = setTimeout(() => setPhase("exit"), 3800);
    const t4 = setTimeout(() => onComplete(), 4600);

    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== "exit" ? (
        <motion.div
          key="intro"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden"
          style={{ background: "linear-gradient(180deg, hsl(220 40% 8%), hsl(210 50% 12%), hsl(200 45% 10%))" }}
        >
          {/* Stars */}
          {Array.from({ length: 30 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-white"
              style={{
                width: Math.random() * 2 + 1,
                height: Math.random() * 2 + 1,
                top: `${Math.random() * 60}%`,
                left: `${Math.random() * 100}%`,
              }}
              animate={{ opacity: [0.2, 0.8, 0.2] }}
              transition={{ duration: 2 + Math.random() * 3, repeat: Infinity, delay: Math.random() * 2 }}
            />
          ))}

          {/* Snow ground gradient */}
          <div
            className="absolute bottom-0 left-0 right-0 h-[30%]"
            style={{ background: "linear-gradient(180deg, transparent, hsl(210 30% 20% / 0.5), hsl(210 20% 30% / 0.3))" }}
          />

          {/* Aurora blast beams — appear during blast phase */}
          <AnimatePresence>
            {(phase === "blast") && (
              <>
                {[0, 1, 2, 3, 4].map((i) => (
                  <motion.div
                    key={`beam-${i}`}
                    className="absolute"
                    style={{
                      bottom: "35%",
                      left: `${42 + i * 4}%`,
                      width: "3px",
                      height: "0%",
                      background: `linear-gradient(180deg, transparent, hsl(${180 + i * 10} 80% 60% / 0.8), hsl(${190 + i * 10} 70% 50% / 0.4), transparent)`,
                      filter: "blur(2px)",
                      transformOrigin: "bottom",
                    }}
                    initial={{ height: "0%", opacity: 0 }}
                    animate={{ height: "70%", opacity: [0, 1, 0.6] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2, delay: i * 0.08, ease: "easeOut" }}
                  />
                ))}

                {/* Wide aurora glow */}
                <motion.div
                  className="absolute inset-x-0 top-0 h-[50%]"
                  style={{
                    background: "radial-gradient(ellipse 80% 60% at 50% 0%, hsl(190 80% 55% / 0.4), hsl(200 70% 50% / 0.2), transparent)",
                    filter: "blur(30px)",
                  }}
                  initial={{ opacity: 0, scaleY: 0.3 }}
                  animate={{ opacity: 1, scaleY: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />

                {/* Particles shooting up */}
                {Array.from({ length: 12 }).map((_, i) => (
                  <motion.div
                    key={`particle-${i}`}
                    className="absolute rounded-full"
                    style={{
                      bottom: "35%",
                      left: `${46 + (Math.random() - 0.5) * 16}%`,
                      width: 3 + Math.random() * 3,
                      height: 3 + Math.random() * 3,
                      background: `hsl(${180 + Math.random() * 30} 80% 65%)`,
                      boxShadow: `0 0 8px hsl(${185 + Math.random() * 20} 70% 55%)`,
                    }}
                    initial={{ y: 0, opacity: 0 }}
                    animate={{
                      y: -(200 + Math.random() * 300),
                      x: (Math.random() - 0.5) * 100,
                      opacity: [0, 1, 0],
                    }}
                    transition={{ duration: 1 + Math.random() * 0.5, delay: 0.2 + Math.random() * 0.4, ease: "easeOut" }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>

          {/* Arctic Fox */}
          <motion.div
            className="relative z-10"
            style={{ marginTop: "10vh" }}
            initial={{ opacity: 0, y: 40, scale: 0.8 }}
            animate={
              phase === "blast"
                ? { opacity: 1, y: 0, scale: 1.05, filter: "brightness(1.3) drop-shadow(0 0 20px hsl(190 80% 55% / 0.6))" }
                : { opacity: 1, y: 0, scale: 1, filter: "brightness(1) drop-shadow(0 0 0px transparent)" }
            }
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <img
              src={arcticFoxImg}
              alt="Arctic Fox"
              width={220}
              height={220}
              className="drop-shadow-[0_0_30px_hsl(200_60%_50%/0.3)]"
            />
          </motion.div>

          {/* Story text */}
          <motion.div
            className="relative z-10 mt-6 text-center px-8"
            initial={{ opacity: 0, y: 20 }}
            animate={phase === "story" || phase === "blast"
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 20 }
            }
            transition={{ duration: 0.6 }}
          >
            <AnimatePresence mode="wait">
              {phase === "story" && (
                <motion.div
                  key="story-text"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <p className="text-sm md:text-base text-[hsl(200_60%_70%)] font-ui tracking-wide max-w-md">
                    In the silence of the frozen north, the Arctic Fox awakens…
                  </p>
                  <p className="text-xs text-[hsl(200_40%_50%)] font-ui mt-2 tracking-widest uppercase">
                    Guardian of the Aurora
                  </p>
                </motion.div>
              )}
              {phase === "blast" && (
                <motion.div
                  key="blast-text"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <p className="text-sm md:text-base text-[hsl(185_70%_75%)] font-game tracking-wider max-w-md">
                    ✦ The aurora ignites ✦
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Fox glow ring during blast */}
          {phase === "blast" && (
            <motion.div
              className="absolute rounded-full"
              style={{
                width: 260,
                height: 260,
                top: "calc(10vh + 50% - 130px)",
                border: "2px solid hsl(190 80% 55% / 0.3)",
                boxShadow: "0 0 40px hsl(190 70% 50% / 0.2), inset 0 0 40px hsl(190 70% 50% / 0.1)",
              }}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: [0.6, 1.5], opacity: [0.8, 0] }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          )}
        </motion.div>
      ) : (
        /* Exit flash */
        <motion.div
          key="exit-flash"
          className="fixed inset-0 z-[9999]"
          style={{ background: "hsl(190 80% 60%)" }}
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        />
      )}
    </AnimatePresence>
  );
};

export default ArcticFoxIntro;
