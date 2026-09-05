import { Crown, Scissors, Diamond, ShieldCheck } from "lucide-react";
import { SectionReveal } from "./SectionReveal";

const BENEFITS = [
  {
    icon: Crown,
    title: "Premium Experience",
    description: "Elevated grooming beyond the ordinary",
  },
  {
    icon: Scissors,
    title: "Expert Barbers",
    description: "Skilled hands, precision craft",
  },
  {
    icon: Diamond,
    title: "Quality Products",
    description: "Only the finest for your look",
  },
  {
    icon: ShieldCheck,
    title: "Hygiene First",
    description: "Sanitized tools, safe environment",
  },
];

export default function ExperienceStrip() {
  return (
    <section className="relative bg-[#0c0c0c] border-y border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0">
          {BENEFITS.map((benefit, i) => (
            <SectionReveal key={benefit.title} delay={i * 0.1}>
              <div className={`flex flex-col items-center text-center px-6 ${
                i < 3 ? "lg:border-r lg:border-white/5" : ""
              }`}>
                <benefit.icon
                  className="w-7 h-7 text-gold mb-4"
                  strokeWidth={1.2}
                />
                <h3 className="text-[13px] sm:text-sm font-semibold tracking-[0.15em] uppercase text-ivory mb-2">
                  {benefit.title}
                </h3>
                <p className="text-sm text-warm-gray/60 tracking-wide">
                  {benefit.description}
                </p>
              </div>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
