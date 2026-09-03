import { User, Phone, Mail, FileText } from "lucide-react";

interface DetailsStepProps {
  name: string;
  phone: string;
  email: string;
  notes: string;
  onUpdate: (fields: { customerName?: string; customerPhone?: string; customerEmail?: string; notes?: string }) => void;
}

export default function DetailsStep({
  name,
  phone,
  email,
  notes,
  onUpdate,
}: DetailsStepProps) {
  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="font-display text-3xl sm:text-4xl font-light text-ivory tracking-wide">
          Your Details
        </h2>
        <p className="text-sm text-warm-gray/50 mt-2">
          Tell us a bit about yourself so we can confirm your booking
        </p>
      </div>

      <div className="max-w-lg mx-auto space-y-4">
        {/* Name */}
        <div>
          <label className="flex items-center gap-2 text-[11px] text-warm-gray/40 tracking-[0.15em] uppercase mb-2">
            <User className="w-3 h-3" />
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => onUpdate({ customerName: e.target.value })}
            placeholder="John Smith"
            className="w-full px-4 py-3 bg-[#111] border border-white/5 text-ivory text-sm placeholder:text-warm-gray/25 focus:border-gold/40 focus:outline-none transition-colors"
          />
        </div>

        {/* Phone */}
        <div>
          <label className="flex items-center gap-2 text-[11px] text-warm-gray/40 tracking-[0.15em] uppercase mb-2">
            <Phone className="w-3 h-3" />
            Phone Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => onUpdate({ customerPhone: e.target.value })}
            placeholder="(914) 555-0123"
            className="w-full px-4 py-3 bg-[#111] border border-white/5 text-ivory text-sm placeholder:text-warm-gray/25 focus:border-gold/40 focus:outline-none transition-colors"
          />
        </div>

        {/* Email */}
        <div>
          <label className="flex items-center gap-2 text-[11px] text-warm-gray/40 tracking-[0.15em] uppercase mb-2">
            <Mail className="w-3 h-3" />
            Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => onUpdate({ customerEmail: e.target.value })}
            placeholder="john@example.com"
            className="w-full px-4 py-3 bg-[#111] border border-white/5 text-ivory text-sm placeholder:text-warm-gray/25 focus:border-gold/40 focus:outline-none transition-colors"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="flex items-center gap-2 text-[11px] text-warm-gray/40 tracking-[0.15em] uppercase mb-2">
            <FileText className="w-3 h-3" />
            Notes (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => onUpdate({ notes: e.target.value })}
            placeholder="Any special requests or preferences..."
            rows={3}
            className="w-full px-4 py-3 bg-[#111] border border-white/5 text-ivory text-sm placeholder:text-warm-gray/25 focus:border-gold/40 focus:outline-none transition-colors resize-none"
          />
        </div>
      </div>
    </div>
  );
}
