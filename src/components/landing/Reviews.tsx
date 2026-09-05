import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { SectionReveal } from "./SectionReveal";

const REVIEWS = [
  {
    text: "Empire Barber Studio stands out as a premier destination for exceptional grooming. The atmosphere is welcoming and the professionalism is unmatched.",
    author: "Verified Client",
    rating: 5,
    source: "Google Reviews",
  },
  {
    text: "Best barbershop in Yonkers. The attention to detail and the quality of service makes every visit worth it. This is where you go when you care about your look.",
    author: "Verified Client",
    rating: 5,
    source: "Google Reviews",
  },
  {
    text: "A cut above the rest — literally and figuratively. The team at Empire knows what they're doing and the studio feels like a premium experience from start to finish.",
    author: "Verified Client",
    rating: 5,
    source: "Google Reviews",
  },
  {
    text: "From the moment you walk in, you know this isn't an ordinary barbershop. Clean, professional, and they really listen to what you want.",
    author: "Verified Client",
    rating: 5,
    source: "Google Reviews",
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="text-gold text-sm">★</span>
      ))}
    </div>
  );
}

export default function Reviews() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  const next = useCallback(() => {
    setDirection(1);
    setCurrent((prev) => (prev + 1) % REVIEWS.length);
  }, []);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next]);

  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
  };

  return (
    <section id="reviews" className="relative bg-[#080909] py-20 sm:py-28 overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 sm:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <SectionReveal>
            <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-gold/70 mb-4">
              What They Say
            </p>
          </SectionReveal>
          <SectionReveal delay={0.1}>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light text-ivory tracking-wide">
              Reviews
            </h2>
          </SectionReveal>
          <SectionReveal delay={0.15}>
            <div className="w-16 h-px bg-gold/40 mx-auto mt-6" />
          </SectionReveal>
        </div>

        {/* Review Carousel */}
        <div className="relative min-h-[280px] flex items-center justify-center">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
              className="text-center max-w-2xl mx-auto"
            >
              <Quote className="w-10 h-10 text-gold/20 mx-auto mb-8" />
              <p className="font-display text-2xl sm:text-3xl text-ivory/90 leading-relaxed italic">
                "{REVIEWS[current].text}"
              </p>
              <div className="mt-8 flex flex-col items-center gap-2">
                <StarRating count={REVIEWS[current].rating} />
                <p className="text-[13px] sm:text-sm text-warm-gray/50 tracking-wider">
                  {REVIEWS[current].author}
                </p>
                <p className="text-[11px] sm:text-[12px] text-gold/40 tracking-[0.15em] uppercase">
                  via {REVIEWS[current].source}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6 mt-10">
          <button
            onClick={prev}
            className="w-10 h-10 border border-white/10 flex items-center justify-center text-warm-gray/40 hover:text-gold hover:border-gold/30 transition-all duration-300"
            aria-label="Previous review"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex gap-2">
            {REVIEWS.map((_, i) => (
              <button
                key={i}
                onClick={() => { setDirection(i > current ? 1 : -1); setCurrent(i); }}
                className={`w-2 h-2 transition-all duration-300 ${
                  i === current ? "bg-gold w-6" : "bg-white/10 hover:bg-white/20"
                }`}
                aria-label={`Go to review ${i + 1}`}
              />
            ))}
          </div>
          <button
            onClick={next}
            className="w-10 h-10 border border-white/10 flex items-center justify-center text-warm-gray/40 hover:text-gold hover:border-gold/30 transition-all duration-300"
            aria-label="Next review"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
