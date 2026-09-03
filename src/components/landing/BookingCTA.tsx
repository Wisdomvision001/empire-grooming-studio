import { SectionReveal } from "./SectionReveal";
import { IMAGES } from "@/lib/images";

const BOOKSY_URL = "https://booksy.com/en-us/1505688_empire-nail-studio_nail-salon_30923_yonkers";

export default function BookingCTA() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={IMAGES.interior}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-[#080909]/85" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto px-6 text-center">
        <SectionReveal>
          <p className="text-[11px] tracking-[0.3em] uppercase text-gold/70 mb-4">
            Your Next Look Starts Here
          </p>
        </SectionReveal>

        <SectionReveal delay={0.1}>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-7xl font-light text-ivory tracking-wide leading-tight">
            Ready to Enter
            <br />
            <span className="text-gold">the Empire?</span>
          </h2>
        </SectionReveal>

        <SectionReveal delay={0.2}>
          <div className="w-16 h-px bg-gold/40 mx-auto my-8" />
        </SectionReveal>

        <SectionReveal delay={0.3}>
          <a
            href={BOOKSY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3 px-10 py-4 bg-gold text-[#080909] text-[14px] font-semibold tracking-[0.12em] uppercase hover:bg-gold-light transition-all duration-300"
          >
            Book Appointment
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </a>
        </SectionReveal>
      </div>
    </section>
  );
}
