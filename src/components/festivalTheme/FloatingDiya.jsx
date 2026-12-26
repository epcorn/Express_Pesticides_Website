"use client";

import { motion } from "framer-motion";
import lantern from "@/assets/images/festiveTheme/lantern.png";
import candy from "@/assets/images/festiveTheme/candy-cane.png";
import bell from "@/assets/images/festiveTheme/christmas-bell.png";
import hat from "@/assets/images/festiveTheme/santa-hat.png";

const THEMES = {
  diwali: {
    items: [lantern],
    stringColor: "bg-amber-400/50",
    glowColor: "bg-amber-300/40",
    sparkleColor: "bg-amber-200",
    dropShadow: "drop-shadow-[0_0_10px_rgba(251,191,36,0.65)]",
    alt: "Diwali Lantern",
  },
  christmas: {
    items: [candy, bell, hat],
    stringColor: "bg-red-400/50",
    glowColor: "bg-amber-200/35",
    sparkleColor: "bg-yellow-100",
    dropShadow: "drop-shadow-[0_0_10px_rgba(253,224,71,0.55)]",
    alt: "Christmas Ornament",
  },
};

const hangingCount = Array.from({ length: 6 });

export default function FestiveHangingOrnaments({ theme = "christmas" }) {
  const activeTheme = THEMES[theme] || THEMES.christmas;

  return (
    <div className="fixed inset-x-0 top-8 h-48 pointer-events-none overflow-hidden z-50 flex justify-around">
      {hangingCount.map((_, index) => {
        const swingDuration = 3 + (index % 3) * 1.5;
        const twinkleDuration = 2.2 + (index % 4) * 0.6;
        const twinkleDelay = (index * 0.45) % 2;
        const stringHeight = 40 + ((index * 15) % 40);

        const currentAsset =
          activeTheme.items[index % activeTheme.items.length];
        const imgSrc =
          typeof currentAsset === "string" ? currentAsset : currentAsset.src;

        return (
          <div key={index} className="flex flex-col items-center z-[9999]">
            {/* Hanging string/wire */}
            <div
              className={`w-[1px] ${activeTheme.stringColor}`}
              style={{ height: `${stringHeight}px` }}
            />

            {/* Swinging ornament container */}
            <motion.div
              style={{ transformOrigin: "top center" }}
              animate={{
                rotate: [-8, 8, -8],
              }}
              transition={{
                duration: swingDuration,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative flex items-center justify-center"
            >
              {/* Soft pulsing aura behind the ornament */}
              <motion.div
                animate={{
                  opacity: [0.25, 0.75, 0.25],
                  scale: [0.85, 1.15, 0.85],
                }}
                transition={{
                  duration: twinkleDuration,
                  delay: twinkleDelay,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className={`absolute inset-0 rounded-full blur-md ${activeTheme.glowColor}`}
              />

              {/* Tiny twinkling star/sparkle accent */}
              <motion.span
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0.4, 1.2, 0.4],
                }}
                transition={{
                  duration: twinkleDuration * 0.8,
                  delay: twinkleDelay + 0.3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className={`absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full shadow-[0_0_6px_#fff] ${activeTheme.sparkleColor}`}
              />

              {/* Ornament image with subtle warm glow */}
              <div
                className={`relative w-12 h-12 sm:w-14 sm:h-14 ${activeTheme.dropShadow}`}
              >
                <img
                  src={imgSrc}
                  alt={activeTheme.alt}
                  className="w-full h-full object-contain"
                />
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
