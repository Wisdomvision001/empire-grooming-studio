import { MapPin, Phone, Clock, Navigation } from "lucide-react";
import { SectionReveal, StaggerContainer, StaggerItem } from "./SectionReveal";

const HOURS = [
  { day: "Monday – Saturday", time: "9:00 AM – 6:00 PM" },
  { day: "Sunday", time: "8:30 AM – 1:00 PM" },
];

const MAPS_URL = "https://maps.google.com/?q=851+Yonkers+Ave+Yonkers+NY+10704";

export default function Location() {
  return (
    <section id="contact" className="relative bg-[#0a0a0a] py-20 sm:py-28">
      <div className="max-w-7xl mx-auto px-6 sm:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <SectionReveal>
            <p className="text-xs sm:text-sm tracking-[0.3em] uppercase text-gold/70 mb-4">
              Find Us
            </p>
          </SectionReveal>
          <SectionReveal delay={0.1}>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-light text-ivory tracking-wide">
              Visit the Empire
            </h2>
          </SectionReveal>
          <SectionReveal delay={0.15}>
            <div className="w-16 h-px bg-gold/40 mx-auto mt-6" />
          </SectionReveal>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Map */}
          <SectionReveal direction="left">
            <div className="aspect-[4/3] bg-[#111] border border-white/5 overflow-hidden">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3019.5!2d-73.898!3d40.928!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c294e0e8e8e8e9%3A0x1234567890abcdef!2s851+Yonkers+Ave%2C+Yonkers%2C+NY+10704!5e0!3m2!1sen!2sus!4v1"
                width="100%"
                height="100%"
                style={{ border: 0, filter: "grayscale(0.8) contrast(1.1) brightness(0.7)" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Empire Barber Studio location on Google Maps"
              />
            </div>
          </SectionReveal>

          {/* Info Cards */}
          <StaggerContainer className="space-y-4" staggerDelay={0.1}>
            {/* Address Card */}
            <StaggerItem>
              <div className="bg-[#111] border border-white/5 p-6 hover:border-gold/10 transition-colors duration-300">
                <div className="flex items-start gap-4">
                  <MapPin className="w-5 h-5 text-gold/60 mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <h3 className="text-[13px] sm:text-sm font-semibold tracking-[0.15em] uppercase text-ivory mb-1">
                      Empire Barber Studio
                    </h3>
                    <p className="text-[14px] sm:text-[15px] text-warm-gray/60">
                      851 Yonkers Ave, Suite C<br />
                      Yonkers, NY 10704
                    </p>
                  </div>
                </div>
              </div>
            </StaggerItem>

            {/* Hours Card */}
            <StaggerItem>
              <div className="bg-[#111] border border-white/5 p-6 hover:border-gold/10 transition-colors duration-300">
                <div className="flex items-start gap-4">
                  <Clock className="w-5 h-5 text-gold/60 mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div className="flex-1">
                    <h3 className="text-[13px] sm:text-sm font-semibold tracking-[0.15em] uppercase text-ivory mb-3">
                      Opening Hours
                    </h3>
                    <div className="space-y-2">
                      {HOURS.map((h) => (
                        <div key={h.day} className="flex justify-between items-center">
                          <span className="text-[14px] sm:text-[15px] text-warm-gray/60">{h.day}</span>
                          <span className="text-[14px] sm:text-[15px] text-ivory/80">{h.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </StaggerItem>

            {/* Phone Card */}
            <StaggerItem>
              <div className="bg-[#111] border border-white/5 p-6 hover:border-gold/10 transition-colors duration-300">
                <div className="flex items-start gap-4">
                  <Phone className="w-5 h-5 text-gold/60 mt-0.5 shrink-0" strokeWidth={1.5} />
                  <div>
                    <h3 className="text-[13px] sm:text-sm font-semibold tracking-[0.15em] uppercase text-ivory mb-1">
                      Contact
                    </h3>
                    <a
                      href="tel:+19144570483"
                      className="text-[14px] sm:text-[15px] text-warm-gray/60 hover:text-gold transition-colors"
                    >
                      (914) 457-0483
                    </a>
                  </div>
                </div>
              </div>
            </StaggerItem>

            {/* Directions Button */}
            <StaggerItem>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full py-4 bg-gold/10 border border-gold/30 text-gold text-[14px] sm:text-[15px] font-medium tracking-[0.12em] uppercase hover:bg-gold/20 hover:border-gold/50 transition-all duration-300"
              >
                <Navigation className="w-4 h-4" />
                Get Directions
              </a>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </div>
    </section>
  );
}
