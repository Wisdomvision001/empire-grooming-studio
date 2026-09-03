import { describe, it, expect } from "vitest";
import { STEP_ORDER, INITIAL_STATE } from "@/components/booking/types";
import type { BookingState, BookingStep } from "@/components/booking/types";

/**
 * Tests the booking flow state machine logic.
 * This validates the step navigation and validation rules
 * used in Book.tsx.
 */

describe("Booking State", () => {
  it("starts at the service step", () => {
    expect(INITIAL_STATE.step).toBe("service");
  });

  it("has all null selections initially", () => {
    expect(INITIAL_STATE.serviceId).toBeNull();
    expect(INITIAL_STATE.barberId).toBeNull();
    expect(INITIAL_STATE.date).toBe("");
    expect(INITIAL_STATE.startTime).toBe("");
  });

  it("STEP_ORDER has exactly 5 steps", () => {
    expect(STEP_ORDER).toHaveLength(5);
  });

  it("STEP_ORDER is in correct order", () => {
    expect(STEP_ORDER[0]).toBe("service");
    expect(STEP_ORDER[1]).toBe("barber");
    expect(STEP_ORDER[2]).toBe("datetime");
    expect(STEP_ORDER[3]).toBe("details");
    expect(STEP_ORDER[4]).toBe("confirmation");
  });
});

describe("Step Validation Logic", () => {
  /**
   * Mirrors the canAdvance() logic from Book.tsx
   */
  function canAdvance(state: BookingState): boolean {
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
  }

  it("cannot advance from service without selection", () => {
    expect(canAdvance({ ...INITIAL_STATE, step: "service" })).toBe(false);
  });

  it("can advance from service with selection", () => {
    expect(canAdvance({ ...INITIAL_STATE, step: "service", serviceId: "abc" as any })).toBe(true);
  });

  it("cannot advance from barber without selection", () => {
    expect(canAdvance({ ...INITIAL_STATE, step: "barber" })).toBe(false);
  });

  it("can advance from barber with 'any' selection", () => {
    expect(canAdvance({ ...INITIAL_STATE, step: "barber", barberId: "any" as any })).toBe(true);
  });

  it("can advance from barber with specific selection", () => {
    expect(canAdvance({ ...INITIAL_STATE, step: "barber", barberId: "abc" as any })).toBe(true);
  });

  it("cannot advance from datetime without date", () => {
    expect(canAdvance({ ...INITIAL_STATE, step: "datetime", startTime: "10:00" })).toBe(false);
  });

  it("cannot advance from datetime without time", () => {
    expect(canAdvance({ ...INITIAL_STATE, step: "datetime", date: "2026-09-03" })).toBe(false);
  });

  it("can advance from datetime with both date and time", () => {
    expect(canAdvance({
      ...INITIAL_STATE,
      step: "datetime",
      date: "2026-09-03",
      startTime: "10:00",
    })).toBe(true);
  });

  it("cannot advance from details without name", () => {
    expect(canAdvance({
      ...INITIAL_STATE,
      step: "details",
      customerPhone: "555",
      customerEmail: "a@b.com",
    })).toBe(false);
  });

  it("cannot advance from details without phone", () => {
    expect(canAdvance({
      ...INITIAL_STATE,
      step: "details",
      customerName: "John",
      customerEmail: "a@b.com",
    })).toBe(false);
  });

  it("cannot advance from details without email", () => {
    expect(canAdvance({
      ...INITIAL_STATE,
      step: "details",
      customerName: "John",
      customerPhone: "555",
    })).toBe(false);
  });

  it("can advance from details with all required fields", () => {
    expect(canAdvance({
      ...INITIAL_STATE,
      step: "details",
      customerName: "John Smith",
      customerPhone: "(914) 555-0123",
      customerEmail: "john@example.com",
    })).toBe(true);
  });

  it("does not require notes to advance", () => {
    expect(canAdvance({
      ...INITIAL_STATE,
      step: "details",
      customerName: "John",
      customerPhone: "555",
      customerEmail: "a@b.com",
      notes: "",
    })).toBe(true);
  });

  it("cannot advance from confirmation (end of flow)", () => {
    expect(canAdvance({ ...INITIAL_STATE, step: "confirmation" })).toBe(false);
  });

  it("trims whitespace when validating details", () => {
    expect(canAdvance({
      ...INITIAL_STATE,
      step: "details",
      customerName: "  ",
      customerPhone: "555",
      customerEmail: "a@b.com",
    })).toBe(false);
  });
});

describe("Step Navigation", () => {
  function getNextStep(current: BookingStep): BookingStep | null {
    const idx = STEP_ORDER.indexOf(current);
    if (idx < STEP_ORDER.length - 1) return STEP_ORDER[idx + 1];
    return null;
  }

  function getPrevStep(current: BookingStep): BookingStep | null {
    const idx = STEP_ORDER.indexOf(current);
    if (idx > 0) return STEP_ORDER[idx - 1];
    return null;
  }

  it("navigates forward through all steps", () => {
    expect(getNextStep("service")).toBe("barber");
    expect(getNextStep("barber")).toBe("datetime");
    expect(getNextStep("datetime")).toBe("details");
    expect(getNextStep("details")).toBe("confirmation");
    expect(getNextStep("confirmation")).toBeNull();
  });

  it("navigates backward through all steps", () => {
    expect(getPrevStep("confirmation")).toBe("details");
    expect(getPrevStep("details")).toBe("datetime");
    expect(getPrevStep("datetime")).toBe("barber");
    expect(getPrevStep("barber")).toBe("service");
    expect(getPrevStep("service")).toBeNull();
  });
});
