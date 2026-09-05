import { Link } from "react-router";
import { Crown, Instagram, MapPin, Phone } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Barbers", href: "#barbers" },
  { label: "Gallery", href: "#gallery" },
  { label: "Reviews", href: "#reviews" },
  { label: "Contact", href: "#contact" },
  { label: "My Booking", href: "/my-booking" },
];

export default function Footer() {
  const handleNavClick = (href: string) => {
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="bg-[#060606] border-t border-white/5">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              <Crown className="w-5 h-5 text-gold" strokeWidth={1.5} />
              <span className="font-display text-2xl font-semibold tracking-[0.15em] text-ivory">
                EMPIRE
              </span>
            </div>
            <p className="text-[13px] sm:text-sm text-warm-gray/50 leading-relaxed mb-6">
              Premium men's grooming in the heart of Yonkers, New York. Where precision meets luxury.
            </p>
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gold/10 border border-gold/30 text-gold text-[12px] sm:text-[13px] font-medium tracking-[0.12em] uppercase hover:bg-gold/20 transition-all duration-300"
            >
              Book Now
            </Link>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-[12px] sm:text-[13px] font-semibold tracking-[0.2em] uppercase text-ivory mb-5">
              Navigation
            </h4>
            <ul className="space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  {link.href.startsWith("#") ? (
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavClick(link.href);
                      }}
                      className="text-[14px] sm:text-[15px] text-warm-gray/50 hover:text-gold transition-colors duration-300"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="text-[14px] sm:text-[15px] text-warm-gray/50 hover:text-gold transition-colors duration-300"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
              <li>
                <Link
                  to="/staff-login"
                  className="text-[12px] sm:text-[13px] text-warm-gray/30 hover:text-gold/60 transition-colors duration-300"
                >
                  Staff Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Location */}
          <div>
            <h4 className="text-[12px] sm:text-[13px] font-semibold tracking-[0.2em] uppercase text-ivory mb-5">
              Location
            </h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-gold/40 mt-0.5 shrink-0" strokeWidth={1.5} />
                <p className="text-[14px] sm:text-[15px] text-warm-gray/50">
                  851 Yonkers Ave, Suite C<br />
                  Yonkers, NY 10704
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-gold/40 shrink-0" strokeWidth={1.5} />
                <a
                  href="tel:+19144570483"
                  className="text-[14px] sm:text-[15px] text-warm-gray/50 hover:text-gold transition-colors"
                >
                  (914) 457-0483
                </a>
              </div>
            </div>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-[12px] sm:text-[13px] font-semibold tracking-[0.2em] uppercase text-ivory mb-5">
              Connect
            </h4>
            <div className="flex gap-3">
              <a
                href="https://www.instagram.com/empirebarberstudio.inc/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-white/10 flex items-center justify-center text-warm-gray/40 hover:text-gold hover:border-gold/30 transition-all duration-300"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://maps.google.com/?q=851+Yonkers+Ave+Yonkers+NY+10704"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 border border-white/10 flex items-center justify-center text-warm-gray/40 hover:text-gold hover:border-gold/30 transition-all duration-300"
                aria-label="Google Maps"
              >
                <MapPin className="w-4 h-4" />
              </a>
            </div>
            <p className="text-[12px] sm:text-[13px] text-warm-gray/30 mt-5">
              Yonkers, New York
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-[12px] sm:text-[13px] text-warm-gray/30 tracking-wider">
            © {new Date().getFullYear()} Empire Barber Studio. All rights reserved.
          </p>
          <p className="text-[11px] sm:text-[12px] text-warm-gray/20 tracking-wider">
            851 Yonkers Ave, Suite C · Yonkers, NY 10704
          </p>
        </div>
      </div>
    </footer>
  );
}
