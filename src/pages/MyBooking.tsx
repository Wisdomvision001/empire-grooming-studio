import { useState } from "react";
import { Link } from "react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Crown, Search, Calendar, Clock, User, Scissors, Hash, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
}

export default function MyBookingPage() {
  const [reference, setReference] = useState("");
  const [searchVal, setSearchVal] = useState("");
  const [cancelConfirm, setCancelConfirm] = useState(false);

  const booking = useQuery(
    api.bookings.getByReference,
    searchVal ? { reference: searchVal } : "skip",
  );

  const services = useQuery(api.services.listActive);
  const barbers = useQuery(api.barbers.listAll);
  const cancelBooking = useMutation(api.bookings.cancel);

  const service = services?.find((s) => s._id === booking?.serviceId);
  const barber =
    booking?.barberId === "any"
      ? { name: "Next Available" }
      : barbers?.find((b) => b._id === booking?.barberId);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchVal(reference.trim().toUpperCase());
    setCancelConfirm(false);
  };

  const handleCancel = async () => {
    if (!booking) return;
    await cancelBooking({ reference: booking.reference });
    setCancelConfirm(false);
  };

  return (
    <div className="min-h-screen bg-[#080909]">
      {/* Header */}
      <header className="border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <Crown className="w-5 h-5 text-gold transition-colors group-hover:text-gold-light" strokeWidth={1.5} />
            <span className="font-display text-xl font-semibold tracking-[0.15em] text-ivory">
              EMPIRE
            </span>
          </Link>
          <span className="text-[11px] tracking-[0.15em] uppercase text-warm-gray/40">
            My Booking
          </span>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-6 py-16">
        {/* Search form */}
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl sm:text-4xl font-light text-ivory tracking-wide mb-2">
            Find Your Booking
          </h1>
          <p className="text-sm text-warm-gray/50">
            Enter your booking reference to view details
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray/30" />
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="EB-20260903-A1B2"
              className="w-full pl-10 pr-4 py-3 bg-[#111] border border-white/5 text-ivory text-sm font-mono tracking-wider placeholder:text-warm-gray/20 focus:border-gold/40 focus:outline-none transition-colors uppercase"
            />
          </div>
          <button
            type="submit"
            disabled={!reference.trim()}
            className="px-6 py-3 bg-gold text-[#080909] text-[12px] font-semibold tracking-wider uppercase hover:bg-gold-light transition-all duration-300 disabled:bg-white/5 disabled:text-warm-gray/30 disabled:cursor-not-allowed"
          >
            Search
          </button>
        </form>

        {/* Results */}
        <AnimatePresence mode="wait">
          {searchVal && (
            <motion.div
              key={searchVal}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {!booking ? (
                <div className="text-center py-12">
                  <p className="text-warm-gray/40 text-sm">
                    No booking found with reference{" "}
                    <span className="text-ivory font-mono">{searchVal}</span>
                  </p>
                  <p className="text-warm-gray/25 text-xs mt-2">
                    Please check the reference and try again
                  </p>
                </div>
              ) : (
                <div className="bg-[#111] border border-white/5 p-6">
                  {/* Status badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2">
                      <Hash className="w-4 h-4 text-gold/50" />
                      <span className="text-gold font-mono text-sm tracking-wider">
                        {booking.reference}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] tracking-wider uppercase px-2.5 py-1 ${
                        booking.status === "confirmed"
                          ? "bg-green-500/10 text-green-400 border border-green-500/20"
                          : booking.status === "cancelled"
                            ? "bg-red-500/10 text-red-400 border border-red-500/20"
                            : "bg-gold/10 text-gold border border-gold/20"
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <Scissors className="w-4 h-4 text-gold/50 shrink-0" />
                      <div>
                        <p className="text-[10px] text-warm-gray/30 tracking-wider uppercase">Service</p>
                        <p className="text-ivory text-sm">{service?.name ?? "Unknown"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-gold/50 shrink-0" />
                      <div>
                        <p className="text-[10px] text-warm-gray/30 tracking-wider uppercase">Barber</p>
                        <p className="text-ivory text-sm">{barber?.name ?? "Unknown"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-gold/50 shrink-0" />
                      <div>
                        <p className="text-[10px] text-warm-gray/30 tracking-wider uppercase">Date</p>
                        <p className="text-ivory text-sm">{formatDate(booking.date)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-gold/50 shrink-0" />
                      <div>
                        <p className="text-[10px] text-warm-gray/30 tracking-wider uppercase">Time</p>
                        <p className="text-ivory text-sm">
                          {formatTime(booking.startTime)} — {formatTime(booking.endTime)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Cancel button */}
                  {booking.status === "confirmed" && (
                    <div className="mt-6 pt-5 border-t border-white/5">
                      {!cancelConfirm ? (
                        <button
                          onClick={() => setCancelConfirm(true)}
                          className="flex items-center gap-2 text-[11px] text-red-400/60 hover:text-red-400 tracking-wider uppercase transition-colors"
                        >
                          <X className="w-3 h-3" />
                          Cancel Booking
                        </button>
                      ) : (
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-warm-gray/40">
                            Cancel this booking?
                          </span>
                          <button
                            onClick={handleCancel}
                            className="px-4 py-1.5 bg-red-500/10 border border-red-500/20 text-red-400 text-[11px] tracking-wider uppercase hover:bg-red-500/20 transition-colors"
                          >
                            Yes, Cancel
                          </button>
                          <button
                            onClick={() => setCancelConfirm(false)}
                            className="px-4 py-1.5 text-[11px] text-warm-gray/40 hover:text-ivory tracking-wider uppercase transition-colors"
                          >
                            No
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
