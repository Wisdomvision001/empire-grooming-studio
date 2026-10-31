import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router";
import { ChevronDown, Instagram, MapPin } from "lucide-react";
import { IMAGES } from "@/lib/images";

const EASE = [0.25, 0.1, 0.25, 1] as const;

interface HeroProps {
  /** Held false while the cinematic intro plays, so the hero choreographs after it. */
  ready?: boolean;
}

export default function Hero({ ready = true }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Restrained parallax: background drifts down, foreground content lifts and fades.
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-9%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);

  const handleScroll = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative h-screen min-h-[600px] overflow-hidden"
    >
      {/* Background Image — cinematic mask reveal */}
      <motion.div
        initial={{ clipPath: "inset(9% 7% 9% 7%)", scale: 1.18, opacity: 0 }}
        animate={
          ready
            ? { clipPath: "inset(0% 0% 0% 0%)", scale: 1, opacity: 1 }
            : { clipPath: "inset(9% 7% 9% 7%)", scale: 1.18, opacity: 0 }
        }
        transition={{ duration: 1.7, ease: EASE }}
        style={{ y: bgY }}
        className="absolute inset-0"
      >
        <img
          src={IMAGES.hero}
          alt="Premium barber performing a haircut at Empire Barber Studio"
          className="w-full h-full object-cover"
          loading="eager"
        />
        {/* Dark cinematic overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#080909]/70 via-[#080909]/40 to-[#080909]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080909]/60 to-transparent" />
      </motion.div>

      {/* Side Navigation (Desktop) */}
      <div className="hidden xl:flex absolute left-8 top-1/2 -translate-y-1/2 z-10 flex-col items-center gap-6">
        <div className="w-px h-12 bg-gradient-to-b from-transparent to-gold/40" />
        <span className="text-[10px] tracking-[0.2em] text-gold/60 rotate-[-90deg] whitespace-nowrap">
          SCROLL
        </span>
        <div className="w-px h-12 bg-gradient-to-b from-gold/40 to-transparent" />
      </div>

      {/* Social Icons (Desktop) */}
      <div className="hidden xl:flex absolute right-8 top-1/2 -translate-y-1/2 z-10 flex-col items-center gap-6">
        <a
          href="https://www.instagram.com/empirebarberstudio.inc/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-warm-gray/50 hover:text-gold transition-colors duration-300"
          aria-label="Instagram"
        >
          <Instagram className="w-4 h-4" />
        </a>
        <a
          href="https://maps.google.com/?q=851+Yonkers+Ave+Yonkers+NY+10704"
          target="_blank"
          rel="noopener noreferrer"
          className="text-warm-gray/50 hover:text-gold transition-colors duration-300"
          aria-label="Location"
        >
          <MapPin className="w-4 h-4" />
        </a>
        <div className="w-px h-8 bg-white/10" />
      </div>

      {/* Hero Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6"
      >
        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, delay: 0.35, ease: EASE }}
          className="text-xs sm:text-sm tracking-[0.35em] uppercase text-gold/80 mb-6"
        >
          Welcome to the Empire
        </motion.p>

        {/* Main Title — line-by-line reveal */}
        <div className="overflow-hidden">
          <motion.h1
            initial={{ opacity: 0, y: 60 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
            transition={{ duration: 1.1, delay: 0.45, ease: EASE }}
            className="font-display font-light text-[clamp(5rem,14vw,13rem)] leading-[0.85] tracking-[0.04em] text-ivory"
          >
            EMPIRE
          </motion.h1>
        </div>

        {/* Subtitle */}
        <div className="overflow-hidden mt-3">
          <motion.p
            initial={{ opacity: 0, y: 40 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
            transition={{ duration: 0.9, delay: 0.7, ease: EASE }}
            className="font-display text-2xl sm:text-3xl md:text-4xl tracking-[0.25em] uppercase text-warm-gray"
          >
            Barber Studio
          </motion.p>
        </div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.9, delay: 0.95 }}
          className="text-base sm:text-lg text-warm-gray/60 mt-6 tracking-wider italic font-display"
        >
          Where Kings Get Their Crown
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, delay: 1.15, ease: EASE }}
          className="flex flex-col sm:flex-row items-center gap-4 mt-10"
        >
          <Link
            to="/book"
            className="group px-8 py-3.5 bg-gold text-[#080909] text-[14px] sm:text-[15px] font-semibold tracking-[0.12em] uppercase hover:bg-gold-light active:scale-[0.97] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080909] flex items-center gap-3"
          >
            Book Your Chair
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
          <button
            onClick={() => handleScroll("#services")}
            className="px-8 py-3.5 border border-white/15 text-ivory text-[14px] sm:text-[15px] font-medium tracking-[0.12em] uppercase hover:border-gold/40 hover:text-gold active:scale-[0.97] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080909]"
          >
            Explore Services
          </button>
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : { opacity: 0 }}
        transition={{ delay: 1.7, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown className="w-5 h-5 text-warm-gray/40" />
        </motion.div>
      </motion.div>
    </section>
  );
}
