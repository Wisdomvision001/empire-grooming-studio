import { SectionReveal } from "./SectionReveal";

const STATS = [
  { value: "5.0", label: "Star Rating", suffix: "★" },
  { value: "222", label: "Reviews", suffix: "+" },
  { value: "6", label: "Services", suffix: "+" },
  { value: "851", label: "Yonkers Ave", suffix: "" },
];

export default function Stats() {
  return (
    <section className="relative bg-[#080909] border-y border-white/5 py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <SectionReveal key={stat.label} delay={i * 0.1}>
              <div className="flex flex-col items-center text-center px-6 py-4 sm:py-0">
                <div className="font-display text-5xl sm:text-6xl font-light text-gold tracking-wide">
                  {stat.value}
                  {stat.suffix && (
                    <span className="text-gold/50 text-xl sm:text-2xl ml-0.5">{stat.suffix}</span>
                  )}
                </div>
                <p className="text-[12px] sm:text-[13px] tracking-[0.2em] uppercase text-warm-gray/50 mt-3">
                  {stat.label}
                </p>
              </div>
            </SectionReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
