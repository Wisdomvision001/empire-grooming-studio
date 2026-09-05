import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowUpRight } from "lucide-react";
import { SectionReveal, StaggerContainer, StaggerItem } from "./SectionReveal";
import { IMAGES } from "@/lib/images";

const GALLERY_ITEMS = [
  { src: IMAGES.gallery1, category: "Haircut", span: "col-span-1 row-span-2" },
  { src: IMAGES.gallery2, category: "Style", span: "col-span-1 row-span-1" },
  { src: IMAGES.gallery3, category: "Beard", span: "col-span-1 row-span-1" },
  { src: IMAGES.gallery4, category: "Studio", span: "col-span-1 row-span-2" },
  { src: IMAGES.gallery5, category: "Styling", span: "col-span-1 row-span-1" },
  { src: IMAGES.gallery6, category: "Shave", span: "col-span-1 row-span-1" },
];

export default function Gallery() {
  const [lightbox, setLightbox] = useState<string | null>(null);

  return (
    <section id="gallery" className="relative bg-[#0a0a0a] py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <SectionReveal>
            <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-gold/70 mb-4">
              The Empire Experience
            </p>
          </SectionReveal>
          <SectionReveal delay={0.1}>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light text-ivory tracking-wide">
              Gallery
            </h2>
          </SectionReveal>
          <SectionReveal delay={0.15}>
            <div className="w-16 h-px bg-gold/40 mx-auto mt-6" />
          </SectionReveal>
        </div>

        {/* Masonry Grid */}
        <StaggerContainer className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 auto-rows-[180px] sm:auto-rows-[220px]" staggerDelay={0.06}>
          {GALLERY_ITEMS.map((item, i) => (
            <StaggerItem key={i} className={item.span}>
              <button
                onClick={() => setLightbox(item.src)}
                className="group relative w-full h-full overflow-hidden bg-[#111] cursor-pointer focus:outline-none focus:ring-2 focus:ring-gold/40"
                aria-label={`View ${item.category} photo`}
              >
                <img
                  src={item.src}
                  alt={`${item.category} at Empire Barber Studio`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-[#080909]/0 group-hover:bg-[#080909]/60 transition-all duration-500 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="text-[12px] sm:text-[13px] tracking-[0.2em] uppercase text-gold mb-2">
                    {item.category}
                  </span>
                  <ArrowUpRight className="w-5 h-5 text-gold/60 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
                </div>
              </button>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100] bg-[#080909]/95 backdrop-blur-md flex items-center justify-center p-6"
            onClick={() => setLightbox(null)}
          >
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-6 right-6 text-ivory/60 hover:text-gold transition-colors"
              aria-label="Close lightbox"
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.3 }}
              src={lightbox}
              alt="Gallery photo enlarged view"
              className="max-w-full max-h-[85vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
