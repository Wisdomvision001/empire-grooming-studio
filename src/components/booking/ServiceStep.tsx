import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Scissors } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface ServiceStepProps {
  selectedId: Id<"services"> | null;
  onSelect: (id: Id<"services">) => void;
}

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(0)}`;
}

export default function ServiceStep({ selectedId, onSelect }: ServiceStepProps) {
  const services = useQuery(api.services.listActive);

  if (!services) {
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
          Choose Your Service
        </h2>
        <p className="text-sm text-warm-gray/50 mt-2">
          Select the grooming service you'd like
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {services.map((service) => {
          const isSelected = selectedId === service._id;
          return (
            <button
              key={service._id}
              onClick={() => onSelect(service._id)}
              className={`group text-left p-5 border transition-all duration-300 ${
                isSelected
                  ? "bg-gold/10 border-gold/40"
                  : "bg-[#111] border-white/5 hover:border-gold/15"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isSelected
                        ? "bg-gold/20 text-gold"
                        : "bg-white/5 text-warm-gray/40 group-hover:text-gold/60"
                    }`}
                  >
                    <Scissors className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="text-[13px] font-semibold tracking-[0.1em] uppercase text-ivory">
                    {service.name}
                  </h3>
                </div>
                <span className="text-gold font-display text-lg">
                  {formatPrice(service.price)}
                </span>
              </div>
              <p className="text-xs text-warm-gray/50 leading-relaxed mb-2 ml-11">
                {service.description}
              </p>
              <div className="ml-11">
                <span className="text-[10px] text-warm-gray/30 tracking-wider">
                  {service.durationMinutes} MIN
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
