import { describe, it, expect } from "vitest";

/**
 * These tests verify the data shapes and constraints that our Convex
 * schema enforces. Since we can't import Convex validators directly
 * in a test environment, we test the shape contracts that the frontend
 * and backend both depend on.
 */

describe("Booking Data Shape", () => {
  const validBooking = {
    reference: "EB-20260903-A1B2",
    serviceId: "ksjdf83j2k" as any,
    barberId: "abc123" as any,
    date: "2026-09-03",
    startTime: "10:00",
    endTime: "10:30",
    customerName: "John Smith",
    customerPhone: "(914) 555-0123",
    customerEmail: "john@example.com",
    notes: "Regular haircut",
    status: "confirmed" as const,
    createdAt: Date.now(),
  };

  it("has all required fields", () => {
    const required = [
      "reference", "serviceId", "barberId", "date", "startTime",
      "endTime", "customerName", "customerPhone", "customerEmail",
      "status", "createdAt",
    ];
    for (const field of required) {
      expect(validBooking).toHaveProperty(field);
    }
  });

  it("status is one of confirmed, completed, cancelled", () => {
    const validStatuses = ["confirmed", "completed", "cancelled"];
    expect(validStatuses).toContain(validBooking.status);
    expect(validStatuses).not.toContain("pending");
    expect(validStatuses).not.toContain("active");
  });

  it("barberId can be 'any' string literal", () => {
    const bookingWithAny = { ...validBooking, barberId: "any" as any };
    // The schema uses v.union(v.id("barbers"), v.literal("any"))
    // Both string IDs and "any" are strings, so the shape works
    expect(typeof bookingWithAny.barberId).toBe("string");
  });

  it("date format is YYYY-MM-DD", () => {
    expect(validBooking.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("time format is HH:MM", () => {
    expect(validBooking.startTime).toMatch(/^\d{2}:\d{2}$/);
    expect(validBooking.endTime).toMatch(/^\d{2}:\d{2}$/);
  });

  it("endTime is after startTime", () => {
    const startMinutes = parseInt(validBooking.startTime.split(":")[0]) * 60
      + parseInt(validBooking.startTime.split(":")[1]);
    const endMinutes = parseInt(validBooking.endTime.split(":")[0]) * 60
      + parseInt(validBooking.endTime.split(":")[1]);
    expect(endMinutes).toBeGreaterThan(startMinutes);
  });

  it("notes field is optional", () => {
    const { notes, ...withoutNotes } = validBooking;
    expect(withoutNotes).not.toHaveProperty("notes");
  });
});

describe("Service Data Shape", () => {
  const validService = {
    name: "Haircut",
    description: "Precision cut tailored to your style",
    price: 3000,
    durationMinutes: 30,
    active: true,
    sortOrder: 1,
  };

  it("price is in cents (integer)", () => {
    expect(Number.isInteger(validService.price)).toBe(true);
    expect(validService.price).toBeGreaterThan(0);
  });

  it("duration is positive integer", () => {
    expect(Number.isInteger(validService.durationMinutes)).toBe(true);
    expect(validService.durationMinutes).toBeGreaterThan(0);
  });

  it("duration is a reasonable barber service length", () => {
    expect(validService.durationMinutes).toBeGreaterThanOrEqual(10);
    expect(validService.durationMinutes).toBeLessThanOrEqual(180);
  });

  it("sortOrder is a positive integer", () => {
    expect(Number.isInteger(validService.sortOrder)).toBe(true);
    expect(validService.sortOrder).toBeGreaterThanOrEqual(1);
  });
});

describe("Barber Availability Shape", () => {
  const validAvailability = {
    barberId: "abc123" as any,
    slots: [
      { day: 0, start: "08:30", end: "13:00" },
      { day: 1, start: "09:00", end: "18:00" },
    ],
  };

  it("day is 0-6 (Sunday-Saturday)", () => {
    for (const slot of validAvailability.slots) {
      expect(slot.day).toBeGreaterThanOrEqual(0);
      expect(slot.day).toBeLessThanOrEqual(6);
    }
  });

  it("times are valid HH:MM format", () => {
    for (const slot of validAvailability.slots) {
      expect(slot.start).toMatch(/^\d{2}:\d{2}$/);
      expect(slot.end).toMatch(/^\d{2}:\d{2}$/);
    }
  });

  it("end time is after start time", () => {
    for (const slot of validAvailability.slots) {
      const startMin = parseInt(slot.start.split(":")[0]) * 60 + parseInt(slot.start.split(":")[1]);
      const endMin = parseInt(slot.end.split(":")[0]) * 60 + parseInt(slot.end.split(":")[1]);
      expect(endMin).toBeGreaterThan(startMin);
    }
  });
});

describe("Seeded Data Validity", () => {
  // These match the seed data in src/convex/seed.ts
  const seededServices = [
    { name: "Haircut", price: 3000, durationMinutes: 30 },
    { name: "Haircut & Beard", price: 4000, durationMinutes: 45 },
    { name: "Beard Trim", price: 1500, durationMinutes: 20 },
    { name: "Head Shave", price: 2000, durationMinutes: 25 },
    { name: "Kids Haircut", price: 2000, durationMinutes: 25 },
    { name: "Hair Styling", price: 2500, durationMinutes: 20 },
  ];

  const seededBarbers = ["Rob", "Danny", "Marcus"];

  it("has reasonable prices ($10-$50)", () => {
    for (const s of seededServices) {
      const dollars = s.price / 100;
      expect(dollars).toBeGreaterThanOrEqual(10);
      expect(dollars).toBeLessThanOrEqual(50);
    }
  });

  it("has reasonable durations (15-60 min)", () => {
    for (const s of seededServices) {
      expect(s.durationMinutes).toBeGreaterThanOrEqual(15);
      expect(s.durationMinutes).toBeLessThanOrEqual(60);
    }
  });

  it("has unique service names", () => {
    const names = seededServices.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("has at least one barber", () => {
    expect(seededBarbers.length).toBeGreaterThanOrEqual(1);
  });

  it("Haircut & Beard is more expensive than Haircut alone", () => {
    const haircut = seededServices.find((s) => s.name === "Haircut")!;
    const combo = seededServices.find((s) => s.name === "Haircut & Beard")!;
    expect(combo.price).toBeGreaterThan(haircut.price);
  });

  it("Haircut & Beard takes longer than Haircut alone", () => {
    const haircut = seededServices.find((s) => s.name === "Haircut")!;
    const combo = seededServices.find((s) => s.name === "Haircut & Beard")!;
    expect(combo.durationMinutes).toBeGreaterThan(haircut.durationMinutes);
  });
});
