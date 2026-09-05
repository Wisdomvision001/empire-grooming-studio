import { Instagram } from "lucide-react";
import { SectionReveal, StaggerContainer, StaggerItem } from "./SectionReveal";
import { IMAGES } from "@/lib/images";

// Placeholder barbers — replace with real staff info when publicly available
const BARBERS = [
  {
    name: "Our Team",
    role: "Expert Barbers",
    image: IMAGES.barber1,
    instagram: null,
  },
  {
    name: "Precision Specialists",
    role: "Haircuts & Styling",
    image: IMAGES.barber2,
    instagram: null,
  },
  {
    name: "Grooming Experts",
    role: "Beard & Shave",
    image: IMAGES.barber3,
    instagram: null,
  },
];

export default function Barbers() {
  return (
    <section id="barbers" className="relative bg-[#0a0a0a] py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <SectionReveal>
            <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-gold/70 mb-4">
              Meet the Artists
            </p>
          </SectionReveal>
          <SectionReveal delay={0.1}>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light text-ivory tracking-wide">
              The Barbers
            </h2>
          </SectionReveal>
          <SectionReveal delay={0.15}>
            <div className="w-16 h-px bg-gold/40 mx-auto mt-6" />
          </SectionReveal>
        </div>

        {/* Barber Cards */}
        <StaggerContainer
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          staggerDelay={0.1}
        >
          {BARBERS.map((barber) => (
            <StaggerItem key={barber.name}>
              <div className="group relative bg-[#111] border border-white/5 overflow-hidden hover:border-gold/15 transition-all duration-500">
                {/* Portrait */}
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={barber.image}
                    alt={`${barber.name} — ${barber.role} at Empire Barber Studio`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 grayscale-[30%] group-hover:grayscale-0"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-transparent opacity-80" />
                </div>

                {/* Info */}
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="font-display text-2xl sm:text-3xl text-ivory tracking-wide mb-1">
                    {barber.name}
                  </h3>
                  <p className="text-[12px] sm:text-[13px] tracking-[0.12em] uppercase text-gold/60 mb-3">
                    {barber.role}
                  </p>
                  {barber.instagram && (
                    <a
                      href={barber.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-warm-gray/40 hover:text-gold transition-colors duration-300"
                      aria-label={`${barber.name} Instagram`}
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      <span className="text-[10px] tracking-wider uppercase">Follow</span>
                    </a>
                  )}
                </div>

                {/* Gold line on hover */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <SectionReveal delay={0.3}>
          <p className="text-center text-[12px] sm:text-[13px] text-warm-gray/30 mt-10 tracking-wider">
            Staff information — coming soon with real team details
          </p>
        </SectionReveal>
      </div>
    </section>
  );
}
