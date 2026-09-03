import { Check } from "lucide-react";
import type { BookingStep } from "./types";
import { STEP_ORDER } from "./types";

const LABELS: Record<BookingStep, string> = {
  service: "Service",
  barber: "Barber",
  datetime: "Date & Time",
  details: "Details",
  confirmation: "Confirmed",
};

interface StepIndicatorProps {
  currentStep: BookingStep;
}

export default function StepIndicator({ currentStep }: StepIndicatorProps) {
  const currentIdx = STEP_ORDER.indexOf(currentStep);

  return (
    <div className="flex items-center justify-center gap-0 w-full max-w-xl mx-auto mb-10">
      {STEP_ORDER.map((step, i) => {
        const isComplete = i < currentIdx;
        const isCurrent = i === currentIdx;
        const isLast = i === STEP_ORDER.length - 1;

        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            {/* Step circle */}
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-semibold tracking-wider transition-all duration-300 ${
                  isComplete
                    ? "bg-gold text-[#080909]"
                    : isCurrent
                      ? "bg-gold/20 border border-gold text-gold"
                      : "bg-white/5 border border-white/10 text-warm-gray/40"
                }`}
              >
                {isComplete ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  i + 1
                )}
              </div>
              <span
                className={`text-[9px] mt-1.5 tracking-wider uppercase whitespace-nowrap ${
                  isCurrent ? "text-gold" : isComplete ? "text-ivory/60" : "text-warm-gray/30"
                }`}
              >
                {LABELS[step]}
              </span>
            </div>
            {/* Connector line */}
            {!isLast && (
              <div
                className={`h-px flex-1 mx-2 mb-4 transition-colors duration-300 ${
                  isComplete ? "bg-gold/40" : "bg-white/5"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
