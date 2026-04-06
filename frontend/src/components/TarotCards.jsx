import React, { useState, useMemo } from "react";
import { motion, AnimatePresence, useMotionValue } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../translations";

const zodiacs_config = [
  { name: "Aries", date: "Mar 21 - Apr 19", image: "/aries.png" },
  { name: "Taurus", date: "Apr 20 - May 20", image: "/taurus.png" },
  { name: "Gemini", date: "May 21 - Jun 20", image: "/gemini.png" },
  { name: "Cancer", date: "Jun 21 - Jul 22", image: "/aries.png" },
  { name: "Leo", date: "Jul 23 - Aug 22", image: "/taurus.png" },
  { name: "Virgo", date: "Aug 23 - Sep 22", image: "/gemini.png" },
  { name: "Libra", date: "Sep 23 - Oct 22", image: "/aries.png" },
  { name: "Scorpio", date: "Oct 23 - Nov 21", image: "/aries.png" },
  { name: "Sagittarius", date: "Nov 22 - Dec 21", image: "/taurus.png" },
  { name: "Capricorn", date: "Dec 22 - Jan 19", image: "/gemini.png" },
  { name: "Aquarius", date: "Jan 20 - Feb 18", image: "/aries.png" },
  { name: "Pisces", date: "Feb 19 - Mar 20", image: "/taurus.png" },
];

export default function TarotCards() {
  const { language } = useLanguage();
  const t = translations[language].celestialWisdom;
  const [index, setIndex] = useState(2);
  const dragX = useMotionValue(0);

  // Generate random stars for the background
  const starsArr = useMemo(() => {
    return Array.from({ length: 50 }).map(() => ({
      id: Math.random(),
      top: Math.random() * 100 + "%",
      left: Math.random() * 100 + "%",
      size: Math.random() * 2 + 1 + "px",
      animationDuration: Math.random() * 3 + 2 + "s",
      animationDelay: Math.random() * 2 + "s",
      opacity: Math.random() * 0.4 + 0.2,
    }));
  }, []);

  const nextZodiac = () => setIndex((prev) => (prev + 1) % zodiacs_config.length);
  const prevZodiac = () =>
    setIndex((prev) => (prev - 1 + zodiacs_config.length) % zodiacs_config.length);

  const visibleZodiacs = useMemo(() => {
    const range = [-2, -1, 0, 1, 2];
    return range.map((offset) => {
      const idx = (index + offset + zodiacs_config.length) % zodiacs_config.length;
      return { ...zodiacs_config[idx], offset };
    });
  }, [index]);

  return (
    <div className="min-h-screen bg-[#020205] text-white overflow-hidden flex flex-col items-center justify-center font-serif py-12 md:py-24 relative">
      {/* Background Video */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        <video
          src="/tarot.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-linear-to-b from-black via-transparent to-black"></div>
      </div>
      {/* Stary Background Effect */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {starsArr.map((star) => (
          <div
            key={star.id}
            className="absolute bg-white rounded-full animate-pulse"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animationDuration: star.animationDuration,
              animationDelay: star.animationDelay,
              opacity: star.opacity,
            }}
          ></div>
        ))}
      </div>
      {/* Background Glow  */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-purple-900/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="container mx-auto px-3 md:px-12 relative z-10 flex flex-col items-center">
        {/* Title Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8 md:mb-16"
        >
          <span className="text-xs uppercase tracking-[0.5em] text-purple-500/80 mb-3 block">
            {t.tag}
          </span>
          <h1 className="text-4xl md:text-6xl tracking-tight uppercase font-extralight mb-4">
            {t.title}{" "}
            <span className="text-purple-400 italic font-medium">{t.italic}</span>
          </h1>
          <div className="w-24 h-px bg-linear-to-r from-transparent via-purple-500/50 to-transparent mx-auto mb-6"></div>
          <p className="max-w-2xl mx-auto text-white/60 text-sm md:text-lg leading-relaxed tracking-wide font-light">
            {t.desc}
          </p>
        </motion.div>

        {/* Carousel / Arc Container */}
        <div className="relative w-full max-w-7xl h-[320px] md:h-[550px] flex items-center justify-center">
          {/* Navigation Arrows */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between items-center z-50 pointer-events-none px-4 md:px-0 md:-mx-8 lg:-mx-16">
            <button
              onClick={prevZodiac}
              className="pointer-events-auto group opacity-40 hover:opacity-100 transition-all p-3 bg-black/20 rounded-full hover:bg-white/5 active:scale-90"
            >
              <svg
                width="45"
                height="45"
                viewBox="0 0 100 100"
                className="rotate-180"
              >
                <path
                  d="M20 50 L80 50 M65 35 L80 50 L65 65"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <button
              onClick={nextZodiac}
              className="pointer-events-auto group opacity-40 hover:opacity-100 transition-all p-3 bg-black/20 rounded-full hover:bg-white/5 active:scale-90"
            >
              <svg width="45" height="45" viewBox="0 0 100 100">
                <path
                  d="M20 50 L80 50 M65 35 L80 50 L65 65"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          {/* Fanned Cards Container */}
          <motion.div
            className="relative w-full h-full flex items-center justify-center perspective-1000 cursor-grab active:cursor-grabbing"
            drag="x"
            style={{ x: dragX }}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            onDragEnd={(e, { offset }) => {
              const swipe = offset.x;
              if (swipe < -60) nextZodiac();
              else if (swipe > 60) prevZodiac();
              dragX.set(0);
            }}
          >
            <AnimatePresence mode="popLayout">
              {visibleZodiacs.map((sign) => {
                const isMobile =
                  typeof window !== "undefined" && window.innerWidth < 768;

                const xSpread = isMobile ? 55 : 240;
                const ySpread = isMobile ? 12 : 55;
                
                const xBase = sign.offset * xSpread;
                const yBase = Math.abs(sign.offset) * ySpread;
                
                return (
                  <motion.div
                    key={sign.name}
                    initial={false}
                    animate={{
                      x: xBase,
                      y: yBase,
                      rotate: sign.offset * (isMobile ? 6 : 12),
                      scale: 1 - Math.abs(sign.offset) * (isMobile ? 0.12 : 0.15),
                      opacity: 1 - Math.abs(sign.offset) * (isMobile ? 0.4 : 0.45),
                      zIndex: 10 - Math.abs(sign.offset),
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 32,
                      mass: 0.5,
                    }}
                    className="absolute pointer-events-none"
                  >
                    <div
                      className={`relative w-[135px] h-[190px] md:w-[260px] md:h-[360px] bg-[#0a0a12] border rounded-lg flex flex-col items-center justify-center shadow-2xl select-none overflow-hidden ${
                        sign.offset === 0
                          ? "border-purple-500/60 shadow-purple-900/30"
                          : "border-white/10"
                      }`}
                    >
                      {/* Inner Decorative Border */}
                      <div className="absolute inset-2 border border-white/5 rounded-md pointer-events-none"></div>

                      {/* Image Section */}
                      <div className="absolute inset-0 w-full h-full overflow-hidden">
                        <img
                          src={sign.image}
                          alt={t.signs[sign.name]}
                          className="w-full h-full object-cover opacity-60 grayscale-40 group-hover:grayscale-0 transition-all duration-700"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-[#0a0a12] via-transparent to-transparent"></div>
                      </div>

                      {/* Subtle Overlay Highlight */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.03)_0%,transparent_70%)] pointer-events-none"></div>

                      {/* Zodiac Name for the center card */}
                      {sign.offset === 0 && (
                        <div className="absolute bottom-6 left-0 right-0 text-center z-20">
                           <span className="text-white text-lg md:text-2xl font-light tracking-widest uppercase">
                             {t.signs[sign.name]}
                           </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-6 md:mt-20 text-center"
        >
          <p className="text-sm md:text-base font-extralight tracking-[0.4em] uppercase opacity-60">
            {t.footer.line1} <br />
            <span className="font-medium tracking-[0.2em] text-purple-300">
              {t.footer.line2}
            </span>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
