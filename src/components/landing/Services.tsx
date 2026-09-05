import { Scissors, Swords, Sparkles, Paintbrush, Gem, Package } from "lucide-react";
import { SectionReveal, StaggerContainer, StaggerItem } from "./SectionReveal";
import { IMAGES } from "@/lib/images";

const SERVICES = [
  {
    icon: Scissors,
    title: "Haircuts",
    description: "Precision cuts tailored to your style",
    price: "From $30",
    image: IMAGES.haircut,
  },
  {
    icon: Swords,
    title: "Beard Care",
    description: "Expert shaping and grooming",
    price: "From $15",
    image: IMAGES.beard,
  },
  {
    icon: Sparkles,
    title: "Head Shave",
    description: "Clean shave with hot towel finish",
    price: "From $20",
    image: IMAGES.shave,
  },
  {
    icon: Paintbrush,
    title: "Styling",
    description: "Professional hair styling and finishing",
    price: "From $25",
    image: IMAGES.styling,
  },
  {
    icon: Gem,
    title: "Nail Services",
    description: "Manicure and grooming details",
    price: "From $20",
    image: IMAGES.nails,
  },
  {
    icon: Package,
    title: "Packages",
    description: "Full grooming bundles for the complete look",
    price: "Custom",
    image: IMAGES.packages,
  },
];

export default function Services() {
  return (
    <section id="services" className="relative bg-[#0a0a0a] py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <SectionReveal>
            <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-gold/70 mb-4">
              Crafted for You
            </p>
          </SectionReveal>
          <SectionReveal delay={0.1}>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light text-ivory tracking-wide">
              The Services
            </h2>
          </SectionReveal>
          <SectionReveal delay={0.15}>
            <div className="w-16 h-px bg-gold/40 mx-auto mt-6" />
          </SectionReveal>
        </div>

        {/* Service Grid */}
        <StaggerContainer
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          staggerDelay={0.08}
        >
          {SERVICES.map((service) => (
            <StaggerItem key={service.title}>
              <div className="group relative bg-[#111] border border-white/5 overflow-hidden hover:border-gold/20 transition-all duration-500 cursor-pointer">
                {/* Image */}
                <div className="relative h-52 overflow-hidden">
                  <img
                    src={service.image}
                    alt={`${service.title} at Empire Barber Studio`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/40 to-transparent" />
                  {/* Price badge */}
                  <div className="absolute top-4 right-4 px-3 py-1 bg-[#080909]/80 backdrop-blur-sm border border-gold/20">
                    <span className="text-[12px] sm:text-[13px] font-semibold tracking-wider text-gold">
                      {service.price}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <service.icon className="w-4 h-4 text-gold/60 group-hover:text-gold transition-colors duration-300" strokeWidth={1.5} />
                    <h3 className="text-[14px] sm:text-[15px] font-semibold tracking-[0.12em] uppercase text-ivory">
                      {service.title}
                    </h3>
                  </div>
                  <p className="text-[13px] sm:text-sm text-warm-gray/50 leading-relaxed mb-4">
                    {service.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] sm:text-xs text-gold/40 group-hover:text-gold transition-colors duration-300 tracking-wider uppercase">
                      VIEW DETAILS
                    </span>
                    <span className="text-gold/30 group-hover:text-gold group-hover:translate-x-1 transition-all duration-300">
                      →
                    </span>
                  </div>
                </div>

                {/* Gold accent line on hover */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
