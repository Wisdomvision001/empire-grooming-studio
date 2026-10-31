import { Link } from "react-router";
import { SectionReveal } from "./SectionReveal";
import { IMAGES } from "@/lib/images";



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
          <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-gold/70 mb-4">
            Your Next Look Starts Here
          </p>
        </SectionReveal>

        <SectionReveal delay={0.1}>
          <h2 className="font-display text-5xl sm:text-6xl lg:text-8xl font-light text-ivory tracking-wide leading-tight">
            Ready to Enter
            <br />
            <span className="text-gold">the Empire?</span>
          </h2>
        </SectionReveal>

        <SectionReveal delay={0.2}>
          <div className="w-16 h-px bg-gold/40 mx-auto my-8" />
        </SectionReveal>

        <SectionReveal delay={0.3}>
          <Link
            to="/book"
            className="group inline-flex items-center gap-3 px-10 py-4 bg-gold text-[#080909] text-[14px] sm:text-[15px] font-semibold tracking-[0.12em] uppercase hover:bg-gold-light active:scale-[0.97] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080909]"
          >
            Book Appointment
            <span className="inline-block transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </Link>
        </SectionReveal>
      </div>
    </section>
  );
}
