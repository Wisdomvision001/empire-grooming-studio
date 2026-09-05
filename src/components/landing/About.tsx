import { SectionReveal, StaggerContainer, StaggerItem } from "./SectionReveal";
import { IMAGES } from "@/lib/images";

const EXPERIENCE_ITEMS = [
  { num: "01", title: "Precision", desc: "Every line, every detail" },
  { num: "02", title: "Style", desc: "Your look, elevated" },
  { num: "03", title: "Comfort", desc: "Relax, you're in good hands" },
  { num: "04", title: "Confidence", desc: "Walk out feeling powerful" },
];

export default function About() {
  return (
    <section id="about" className="relative bg-[#080909] py-20 sm:py-28 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Image Side */}
          <SectionReveal direction="left">
            <div className="relative">
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={IMAGES.about}
                  alt="Empire Barber Studio interior — premium grooming environment"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
              </div>
              {/* Gold accent line */}
              <div className="absolute -bottom-4 -right-4 w-24 h-24 border-r-2 border-b-2 border-gold/30" />
              <div className="absolute -top-4 -left-4 w-24 h-24 border-l-2 border-t-2 border-gold/30" />
            </div>
          </SectionReveal>

          {/* Text Side */}
          <div>
            <SectionReveal>
              <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-gold/70 mb-4">
                The Empire Experience
              </p>
            </SectionReveal>

            <SectionReveal delay={0.1}>
              <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light text-ivory leading-[1.1] tracking-wide">
                More than a cut.
                <br />
                <span className="text-gold">It's the experience.</span>
              </h2>
            </SectionReveal>

            <SectionReveal delay={0.2}>
              <p className="mt-6 text-warm-gray/70 text-base sm:text-lg leading-relaxed max-w-md">
                Empire Barber Studio is where precision meets luxury. Every visit is a curated experience designed to make you look and feel your absolute best.
              </p>
            </SectionReveal>

            {/* Experience List */}
            <StaggerContainer className="mt-10 space-y-6" staggerDelay={0.12}>
              {EXPERIENCE_ITEMS.map((item) => (
                <StaggerItem key={item.num}>
                  <div className="flex items-center gap-5 group">
                    <span className="font-display text-3xl text-gold/40 font-light w-12 shrink-0 group-hover:text-gold transition-colors duration-300">
                      {item.num}
                    </span>
                    <div className="h-px flex-1 bg-white/5 group-hover:bg-gold/20 transition-colors duration-300" />
                    <div className="text-right">
                      <h4 className="text-[14px] sm:text-[15px] font-semibold tracking-[0.15em] uppercase text-ivory group-hover:text-gold transition-colors duration-300">
                        {item.title}
                      </h4>
                      <p className="text-[12px] sm:text-[13px] text-warm-gray/50 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
