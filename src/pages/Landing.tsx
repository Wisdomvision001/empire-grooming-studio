import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import Header from "@/components/landing/Header";
import Intro from "@/components/landing/Intro";
import Hero from "@/components/landing/Hero";
import ExperienceStrip from "@/components/landing/ExperienceStrip";
import About from "@/components/landing/About";
import Services from "@/components/landing/Services";
import Barbers from "@/components/landing/Barbers";
import Stats from "@/components/landing/Stats";
import Gallery from "@/components/landing/Gallery";
import Reviews from "@/components/landing/Reviews";
import Location from "@/components/landing/Location";
import BookingCTA from "@/components/landing/BookingCTA";
import Footer from "@/components/landing/Footer";

const INTRO_KEY = "empire-intro-seen";

/** Play the cinematic intro once per session, and never for reduced-motion users. */
function shouldSkipIntro(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  try {
    return sessionStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}

export default function Landing() {
  const [introDone, setIntroDone] = useState(shouldSkipIntro);

  const handleIntroDone = useCallback(() => {
    setIntroDone(true);
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {
      /* sessionStorage unavailable — intro just replays next visit */
    }
  }, []);

  // Lock scrolling while the intro plays (runs after child effects, so it wins).
  useEffect(() => {
    if (introDone) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [introDone]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#080909] text-foreground">
        {!introDone && <Intro onDone={handleIntroDone} />}
        <Header ready={introDone} />
        <main>
          <Hero ready={introDone} />
          <ExperienceStrip />
          <About />
          <Services />
          <Barbers />
          <Stats />
          <Gallery />
          <Reviews />
          <Location />
          <BookingCTA />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
