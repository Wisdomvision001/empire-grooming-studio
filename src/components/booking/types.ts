import type { Id } from "@/convex/_generated/dataModel";

export type BookingStep = "service" | "barber" | "datetime" | "details" | "confirmation";

export interface BookingState {
  step: BookingStep;
  serviceId: Id<"services"> | null;
  barberId: Id<"barbers"> | "any" | null;
  date: string;        // "YYYY-MM-DD"
  startTime: string;   // "HH:MM"
  endTime: string;     // "HH:MM"
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  notes: string;
}

export const INITIAL_STATE: BookingState = {
  step: "service",
  serviceId: null,
  barberId: null,
  date: "",
  startTime: "",
  endTime: "",
  customerName: "",
  customerPhone: "",
  customerEmail: "",
  notes: "",
};

export const STEP_ORDER: BookingStep[] = [
  "service",
  "barber",
  "datetime",
  "details",
  "confirmation",
];
