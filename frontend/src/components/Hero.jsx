import React from "react";
import Navbar from "./Navbar";
import { useLanguage } from "../context/LanguageContext";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, ShieldCheck, HeartPulse } from "lucide-react";

const Hero = ({ onSignIn }) => {
  const { language } = useLanguage();
  
  const content = {
      en: {
          title: "Find Your Inner",
          subtitle: "Peace",
          desc: "Connect with certified astrologers, psychologists, and listeners who care. A safe space for your thoughts, anytime you need.",
          cta: "Talk to Someone",
          expert_cta: "Our Experts"
      },
      hi: {
          title: "अपनी आंतरिक",
          subtitle: "शांति पाएं",
          desc: "प्रमाणित ज्योतिषियों, मनोवैज्ञानिकों और उन लोगों से जुड़ें जो परवाह करते हैं। जब भी आपको आवश्यकता हो, आपके विचारों के लिए एक सुरक्षित स्थान।",
          cta: "किसी से बात करें",
          expert_cta: "हमारे विशेषज्ञ"
      }
  };

  const t = content[language] || content.en;

  return (
    <section className="relative w-full min-h-screen overflow-hidden bg-black font-serif selection:bg-purple-500 selection:text-white">
      {/* Mystic Background Visuals */}
      <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 opacity-20">
               <video 
                 src="/hero2.mp4" 
                 autoPlay 
                 muted 
                 loop 
                 playsInline 
                 className="w-full h-full object-cover" 
               />
          </div>
          
          <div className="absolute top-0 right-0 w-[80vw] h-[80vh] bg-gradient-to-br from-purple-900/10 to-transparent rounded-full blur-[120px] -translate-y-1/2 translate-x-1/4"></div>
          <div className="absolute bottom-0 left-0 w-[60vw] h-[60vh] bg-gradient-to-tr from-indigo-900/10 to-transparent rounded-full blur-[100px] translate-y-1/2 -translate-x-1/4"></div>
      </div>

      <div className="relative z-50">
        <Navbar onSignIn={onSignIn} />
      </div>

      <div className="relative z-10 h-full flex flex-col justify-center items-center px-6 pt-24 md:pt-40 max-w-7xl mx-auto text-center">
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
          
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-[10px] font-sans font-bold uppercase tracking-widest text-purple-400 shadow-2xl">
              <ShieldCheck className="w-4 h-4" /> 100% Private • SECURE SPACE • VERIFIED
          </div>

          <h1 className="text-4xl md:text-8xl lg:text-9xl text-white leading-[0.9] tracking-tight font-extralight uppercase">
            {t.title} <br />
            <span className="text-purple-400 italic font-medium">
               {t.subtitle}
            </span>
          </h1>

          <p className="text-sm md:text-xl text-white/50 leading-relaxed max-w-2xl mx-auto font-light font-serif">
            {t.desc}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-8 w-full max-w-md mx-auto">
            <Link 
              to="/dil-ki-baat"
              className="group w-full sm:flex-1 px-8 py-5 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-sans font-bold text-xs uppercase tracking-widest transition-all duration-500 transform hover:scale-[1.05] active:scale-95 flex items-center justify-center gap-2"
            >
              <HeartPulse className="w-5 h-5 animate-pulse" /> {t.cta}
            </Link>
            
            <Link 
              to="/experts"
              className="group w-full sm:flex-1 px-8 py-5 rounded-full bg-white/5 border border-white/10 text-white font-sans font-bold text-xs uppercase tracking-widest transition-all duration-500 transform hover:bg-white/10 hover:border-purple-400/30 active:scale-95 flex items-center justify-center gap-2"
            >
              {t.expert_cta} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
