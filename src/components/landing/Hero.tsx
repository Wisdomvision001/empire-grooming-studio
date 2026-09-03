import { motion } from "framer-motion";
import { ChevronDown, Instagram, MapPin } from "lucide-react";
import { IMAGES } from "@/lib/images";

const BOOKSY_URL = "https://booksy.com/en-us/1505688_empire-nail-studio_nail-salon_30923_yonkers";

export default function Hero() {
  const handleScroll = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="home" className="relative h-screen min-h-[600px] overflow-hidden">
      {/* Background Image */}
      <motion.div
        initial={{ scale: 1.15, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2, ease: [0.25, 0.1, 0.25, 1] }}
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
      <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6">
        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="text-[11px] sm:text-xs tracking-[0.35em] uppercase text-gold/80 mb-6"
        >
          Welcome to the Empire
        </motion.p>

        {/* Main Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
          className="font-display font-light text-[clamp(4rem,12vw,11rem)] leading-[0.85] tracking-[0.04em] text-ivory"
        >
          EMPIRE
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="font-display text-lg sm:text-xl md:text-2xl tracking-[0.3em] uppercase text-warm-gray mt-3"
        >
          Barber Studio
        </motion.p>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.4 }}
          className="text-sm text-warm-gray/60 mt-6 tracking-wider italic font-display"
        >
          Where Kings Get Their Crown
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.6 }}
          className="flex flex-col sm:flex-row items-center gap-4 mt-10"
        >
          <a
            href={BOOKSY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group px-8 py-3.5 bg-gold text-[#080909] text-[13px] font-semibold tracking-[0.12em] uppercase hover:bg-gold-light transition-all duration-300 flex items-center gap-3"
          >
            Book Your Chair
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </a>
          <button
            onClick={() => handleScroll("#services")}
            className="px-8 py-3.5 border border-white/15 text-ivory text-[13px] font-medium tracking-[0.12em] uppercase hover:border-gold/40 hover:text-gold transition-all duration-300"
          >
            Explore Services
          </button>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 0.8 }}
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
