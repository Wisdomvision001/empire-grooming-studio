import { useState, useCallback } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Crown, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import StepIndicator from "@/components/booking/StepIndicator";
import ServiceStep from "@/components/booking/ServiceStep";
import BarberStep from "@/components/booking/BarberStep";
import DateTimeStep from "@/components/booking/DateTimeStep";
import DetailsStep from "@/components/booking/DetailsStep";
import ConfirmationStep from "@/components/booking/ConfirmationStep";
import type { BookingStep } from "@/components/booking/types";
import { STEP_ORDER, INITIAL_STATE } from "@/components/booking/types";

export default function BookPage() {
  const [state, setState] = useState(INITIAL_STATE);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState<string | null>(null);
  const [confirmationData, setConfirmationData] = useState<{
    serviceName: string;
    barberName: string;
  } | null>(null);

  const createBooking = useMutation(api.bookings.create);
  const services = useQuery(api.services.listActive);
  const barbers = useQuery(api.barbers.listActive);

  const currentIdx = STEP_ORDER.indexOf(state.step);
  const isFirst = currentIdx === 0;
  const isLast = currentIdx === STEP_ORDER.length - 1;

  const canAdvance = useCallback((): boolean => {
    switch (state.step) {
      case "service":
        return state.serviceId !== null;
      case "barber":
        return state.barberId !== null;
      case "datetime":
        return state.date !== "" && state.startTime !== "";
      case "details":
        return (
          state.customerName.trim() !== "" &&
          state.customerPhone.trim() !== "" &&
          state.customerEmail.trim() !== ""
        );
      default:
        return false;
    }
  }, [state]);

  const goNext = () => {
    if (!canAdvance()) return;
    if (state.step === "details") {
      handleSubmit();
      return;
    }
    const nextIdx = currentIdx + 1;
    if (nextIdx < STEP_ORDER.length) {
      setState({ ...state, step: STEP_ORDER[nextIdx] });
    }
  };

  const goBack = () => {
    if (isFirst) return;
    const prevIdx = currentIdx - 1;
    setState({ ...state, step: STEP_ORDER[prevIdx] });
    setError(null);
  };

  const handleSubmit = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await createBooking({
        serviceId: state.serviceId!,
        barberId: state.barberId!,
        date: state.date,
        startTime: state.startTime,
        endTime: state.endTime,
        customerName: state.customerName.trim(),
        customerPhone: state.customerPhone.trim(),
        customerEmail: state.customerEmail.trim(),
        notes: state.notes || undefined,
      });

      setBookingRef(result.reference);
      setConfirmationData({
        serviceName: services?.find((s) => s._id === state.serviceId)?.name ?? "",
        barberName:
          state.barberId === "any"
            ? "Next Available"
            : barbers?.find((b) => b._id === state.barberId)?.name ?? "",
      });
      setState({ ...state, step: "confirmation" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Booking failed. Please try again.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateField = (fields: Record<string, unknown>) => {
    setState((prev) => ({ ...prev, ...fields }));
  };

  return (
    <div className="min-h-screen bg-[#080909]">
      {/* Minimal header */}
      <header className="border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <Crown className="w-5 h-5 text-gold transition-colors group-hover:text-gold-light" strokeWidth={1.5} />
            <span className="font-display text-xl font-semibold tracking-[0.15em] text-ivory">
              EMPIRE
            </span>
          </Link>
          <span className="text-[11px] tracking-[0.15em] uppercase text-warm-gray/40">
            Book Appointment
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Step indicator */}
        <StepIndicator currentStep={state.step} />

        {/* Error message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-lg mx-auto mb-6 px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={state.step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
          >
            {state.step === "service" && (
              <ServiceStep
                selectedId={state.serviceId}
                onSelect={(id) => updateField({ serviceId: id })}
              />
            )}
            {state.step === "barber" && (
              <BarberStep
                selectedId={state.barberId}
                onSelect={(id) => updateField({ barberId: id })}
              />
            )}
            {state.step === "datetime" && (
              <DateTimeStep
                serviceId={state.serviceId}
                barberId={state.barberId}
                selectedDate={state.date}
                selectedTime={state.startTime}
                onSelectDate={(date) => updateField({ date, startTime: "", endTime: "" })}
                onSelectTime={(time, endTime) => updateField({ startTime: time, endTime })}
              />
            )}
            {state.step === "details" && (
              <DetailsStep
                name={state.customerName}
                phone={state.customerPhone}
                email={state.customerEmail}
                notes={state.notes}
                onUpdate={updateField}
              />
            )}
            {state.step === "confirmation" && bookingRef && confirmationData && (
              <ConfirmationStep
                reference={bookingRef}
                customerName={state.customerName}
                serviceName={confirmationData.serviceName}
                barberName={confirmationData.barberName}
                date={state.date}
                startTime={state.startTime}
                endTime={state.endTime}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons (hidden on confirmation) */}
        {state.step !== "confirmation" && (
          <div className="flex items-center justify-between mt-10 max-w-lg mx-auto">
            <button
              onClick={goBack}
              disabled={isFirst}
              className={`flex items-center gap-2 px-5 py-2.5 text-[12px] tracking-wider uppercase transition-all duration-300 ${
                isFirst
                  ? "text-warm-gray/20 cursor-not-allowed"
                  : "text-warm-gray/50 hover:text-ivory border border-white/10 hover:border-white/20"
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>

            <button
              onClick={goNext}
              disabled={!canAdvance() || isSubmitting}
              className={`flex items-center gap-2 px-6 py-2.5 text-[12px] tracking-wider uppercase font-medium transition-all duration-300 ${
                canAdvance() && !isSubmitting
                  ? "bg-gold text-[#080909] hover:bg-gold-light"
                  : "bg-white/5 text-warm-gray/30 cursor-not-allowed"
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Booking...
                </>
              ) : state.step === "details" ? (
                <>
                  Confirm Booking
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
