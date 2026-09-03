import { Check, Calendar, Clock, User, Scissors, Hash, ArrowRight } from "lucide-react";

interface ConfirmationStepProps {
  reference: string;
  customerName: string;
  serviceName: string;
  barberName: string;
  date: string;
  startTime: string;
  endTime: string;
}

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

export default function ConfirmationStep({
  reference,
  customerName,
  serviceName,
  barberName,
  date,
  startTime,
  endTime,
}: ConfirmationStepProps) {
  return (
    <div className="max-w-lg mx-auto text-center">
      {/* Success icon */}
      <div className="w-16 h-16 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-6">
        <Check className="w-8 h-8 text-gold" />
      </div>

      <h2 className="font-display text-3xl sm:text-4xl font-light text-ivory tracking-wide mb-2">
        Booking Confirmed
      </h2>
      <p className="text-sm text-warm-gray/50 mb-8">
        {customerName}, your appointment is set
      </p>

      {/* Booking card */}
      <div className="bg-[#111] border border-gold/20 p-6 text-left mb-8">
        {/* Reference */}
        <div className="flex items-center gap-3 pb-4 border-b border-white/5 mb-4">
          <Hash className="w-4 h-4 text-gold/50" />
          <div>
            <p className="text-[10px] text-warm-gray/30 tracking-wider uppercase">
              Booking Reference
            </p>
            <p className="text-gold font-mono text-sm tracking-wider mt-0.5">
              {reference}
            </p>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Scissors className="w-4 h-4 text-gold/50 shrink-0" />
            <div>
              <p className="text-[10px] text-warm-gray/30 tracking-wider uppercase">Service</p>
              <p className="text-ivory text-sm">{serviceName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <User className="w-4 h-4 text-gold/50 shrink-0" />
            <div>
              <p className="text-[10px] text-warm-gray/30 tracking-wider uppercase">Barber</p>
              <p className="text-ivory text-sm">{barberName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="w-4 h-4 text-gold/50 shrink-0" />
            <div>
              <p className="text-[10px] text-warm-gray/30 tracking-wider uppercase">Date</p>
              <p className="text-ivory text-sm">{formatDate(date)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="w-4 h-4 text-gold/50 shrink-0" />
            <div>
              <p className="text-[10px] text-warm-gray/30 tracking-wider uppercase">Time</p>
              <p className="text-ivory text-sm">
                {formatTime(startTime)} — {formatTime(endTime)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-warm-gray/40 mb-6">
        A confirmation will be sent to your email. Please save your reference number.
      </p>

      <a
        href="/"
        className="inline-flex items-center gap-2 px-6 py-3 bg-gold/10 border border-gold/30 text-gold text-[12px] font-medium tracking-[0.1em] uppercase hover:bg-gold/20 transition-all duration-300"
      >
        Back to Home
        <ArrowRight className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}
