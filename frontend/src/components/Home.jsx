import Hero from "./Hero";
import FeatureCards from "./FeatureCards";
import MoodTracker from "./MoodTracker";
import { useAuth } from "../context/AuthContext";
import CardSection from "./CardSection";
import TarotCards from "./TarotCards";
import TestimonialsSection from "./TestimonialsSection";
import FAQSection from "./FAQSection";
import Disclaimer from "./Disclaimer";
import Footer from "./Footer";
const Home = () => {
    const { setIsLoginModalOpen } = useAuth();

    return (
        <div className="relative">
            <Hero onSignIn={() => setIsLoginModalOpen(true)} />
            <FeatureCards />
            <MoodTracker />
            <CardSection />
            <TarotCards />
            <TestimonialsSection />
            <FAQSection />
            <Disclaimer />
            <Footer />

            {/* The Hook: Floating SOS Button - Mystic Purple Styling */}
            <a 
                href="/dil-ki-baat"
                className="fixed bottom-[100px] md:bottom-10 right-4 z-[90] animate-bounce cursor-pointer group"
            >
                <div className="bg-purple-600 hover:bg-purple-500 text-white px-7 py-5 rounded-full font-sans font-bold shadow-[0_20px_40px_rgba(147,51,234,0.3)] flex items-center gap-4 transition-all hover:scale-105 active:scale-95 group/sos">
                    <span className="text-2xl group-hover/sos:rotate-12 transition-transform">🎧</span>
                    <div className="flex flex-col text-left">
                        <span className="text-xs font-black leading-tight uppercase tracking-widest text-[#FFF]">Overthinking? Let's Talk</span>
                        <span className="text-[9px] font-black opacity-60 uppercase tracking-[0.2em] mt-1 text-white">10 Mins Free • Private Support</span>
                    </div>
                </div>
            </a>
        </div>
    );
};

export default Home;
