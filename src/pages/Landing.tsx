import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import ExperienceStrip from "@/components/landing/ExperienceStrip";
import About from "@/components/landing/About";
import Services from "@/components/landing/Services";
import Barbers from "@/components/landing/Barbers";
import Stats from "@/components/landing/Stats";
import Gallery from "@/components/landing/Gallery";
import Reviews from "@/components/landing/Reviews";
import Location from "@/components/landing/Location";
import BookingCTA from "@/components/landing/BookingCTA";
import Footer from "@/components/landing/Footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#080909] text-foreground">
      <Header />
      <main>
        <Hero />
        <ExperienceStrip />
        <About />
        <Services />
        <Barbers />
        <Stats />
        <Gallery />
        <Reviews />
        <Location />
        <BookingCTA />
      </main>
      <Footer />
    </div>
  );
}
