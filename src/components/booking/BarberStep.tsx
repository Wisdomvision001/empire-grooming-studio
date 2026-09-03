import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { User } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface BarberStepProps {
  selectedId: Id<"barbers"> | "any" | null;
  onSelect: (id: Id<"barbers"> | "any") => void;
}

export default function BarberStep({ selectedId, onSelect }: BarberStepProps) {
  const barbers = useQuery(api.barbers.listActive);

  if (!barbers) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-5 h-5 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="font-display text-3xl sm:text-4xl font-light text-ivory tracking-wide">
          Choose Your Barber
        </h2>
        <p className="text-sm text-warm-gray/50 mt-2">
          Pick a preferred barber or let us assign the next available
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Any Barber option */}
        <button
          onClick={() => onSelect("any")}
          className={`group text-center p-6 border transition-all duration-300 ${
            selectedId === "any"
              ? "bg-gold/10 border-gold/40"
              : "bg-[#111] border-white/5 hover:border-gold/15"
          }`}
        >
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors ${
              selectedId === "any"
                ? "bg-gold/20 text-gold"
                : "bg-white/5 text-warm-gray/30 group-hover:text-gold/50"
            }`}
          >
            <User className="w-7 h-7" />
          </div>
          <h3 className="text-[13px] font-semibold tracking-[0.1em] uppercase text-ivory mb-1">
            Any Barber
          </h3>
          <p className="text-[10px] text-warm-gray/40 tracking-wider">
            NEXT AVAILABLE
          </p>
        </button>

        {/* Individual barbers */}
        {barbers.map((barber) => {
          const isSelected = selectedId === barber._id;
          return (
            <button
              key={barber._id}
              onClick={() => onSelect(barber._id)}
              className={`group text-center p-6 border transition-all duration-300 ${
                isSelected
                  ? "bg-gold/10 border-gold/40"
                  : "bg-[#111] border-white/5 hover:border-gold/15"
              }`}
            >
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors overflow-hidden ${
                  isSelected
                    ? "ring-2 ring-gold/40"
                    : "ring-1 ring-white/10"
                }`}
              >
                {barber.avatarUrl ? (
                  <img
                    src={barber.avatarUrl}
                    alt={barber.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-display text-xl text-ivory/60">
                    {barber.name.charAt(0)}
                  </span>
                )}
              </div>
              <h3 className="text-[13px] font-semibold tracking-[0.1em] uppercase text-ivory mb-1">
                {barber.name}
              </h3>
              <p className="text-[10px] text-warm-gray/40 tracking-wider">
                {barber.specialty.toUpperCase()}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
