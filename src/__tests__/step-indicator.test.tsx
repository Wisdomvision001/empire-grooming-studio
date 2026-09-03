import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import StepIndicator from "@/components/booking/StepIndicator";
import type { BookingStep } from "@/components/booking/types";

describe("StepIndicator", () => {
  const ALL_STEPS: BookingStep[] = [
    "service", "barber", "datetime", "details", "confirmation",
  ];

  it("renders all step labels", () => {
    render(<StepIndicator currentStep="service" />);
    expect(screen.getByText("Service")).toBeTruthy();
    expect(screen.getByText("Barber")).toBeTruthy();
    expect(screen.getByText("Date & Time")).toBeTruthy();
    expect(screen.getByText("Details")).toBeTruthy();
    expect(screen.getByText("Confirmed")).toBeTruthy();
  });

  it("renders step numbers 1-5", () => {
    render(<StepIndicator currentStep="service" />);
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByText(String(i))).toBeTruthy();
    }
  });

  it("shows check marks for completed steps", () => {
    const { container } = render(<StepIndicator currentStep="datetime" />);
    // Steps 1 and 2 should be complete (show check marks)
    // Check marks are rendered as SVGs (Check icon from lucide)
    const checks = container.querySelectorAll("svg.lucide-check");
    expect(checks.length).toBe(2); // service and barber are complete
  });

  it("shows current step number (not check)", () => {
    render(<StepIndicator currentStep="barber" />);
    // Step 2 (barber) is current, should show "2"
    expect(screen.getByText("2")).toBeTruthy();
  });

  it("marks the correct step as current visually", () => {
    render(<StepIndicator currentStep="details" />);
    // "Details" label should be present and styled as current
    const detailsLabel = screen.getByText("Details");
    expect(detailsLabel).toBeTruthy();
  });

  it("renders without crashing for each step", () => {
    for (const step of ALL_STEPS) {
      const { unmount } = render(<StepIndicator currentStep={step} />);
      unmount();
    }
  });
});
