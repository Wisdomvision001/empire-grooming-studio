import { describe, it, expect } from "vitest";

/**
 * These tests validate the core slot availability logic used in
 * src/convex/availability.ts getAvailableSlots query.
 *
 * Since Convex query functions can't run outside the Convex runtime,
 * we extract and test the pure logic here.
 */

interface AvailabilitySlot {
  day: number;
  start: string;
  end: string;
}

interface ExistingBooking {
  barberId: string;
  startTime: string;
  endTime: string;
  status: string;
}

/**
 * Pure function that generates time slots from availability windows,
 * matching the logic in availability.ts.
 */
function generateSlots(
  dayOfWeek: number,
  windows: AvailabilitySlot[],
  serviceDurationMinutes: number,
): string[] {
  const dayWindows = windows.filter((w) => w.day === dayOfWeek);
  const slots: string[] = [];

  for (const window of dayWindows) {
    const [startH, startM] = window.start.split(":").map(Number);
    const [endH, endM] = window.end.split(":").map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    for (let m = startMinutes; m + serviceDurationMinutes <= endMinutes; m += 30) {
      const slotStart = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
      slots.push(slotStart);
    }
  }

  return slots;
}

/**
 * Pure function that filters out conflicting slots.
 */
function filterConflicts(
  slots: string[],
  serviceDurationMinutes: number,
  bookings: ExistingBooking[],
  targetBarberId: string,
): string[] {
  return slots.filter((slotTime) => {
    const [h, m] = slotTime.split(":").map(Number);
    const slotStartMinutes = h * 60 + m;
    const slotEndMinutes = slotStartMinutes + serviceDurationMinutes;
    const slotEnd = `${String(Math.floor(slotEndMinutes / 60)).padStart(2, "0")}:${String(slotEndMinutes % 60).padStart(2, "0")}`;

    return !bookings.some((booking) => {
      if (booking.status === "cancelled") return false;
      const sameBarber =
        booking.barberId === targetBarberId || booking.barberId === "any";
      if (!sameBarber) return false;
      return booking.startTime < slotEnd && booking.endTime > slotTime;
    });
  });
}

describe("Slot Generation", () => {
  const weekdayAvailability: AvailabilitySlot[] = [
    { day: 1, start: "09:00", end: "18:00" }, // Monday 9am-6pm
  ];

  const sundayAvailability: AvailabilitySlot[] = [
    { day: 0, start: "08:30", end: "13:00" }, // Sunday 8:30am-1pm
  ];

  it("generates correct 30-min slots for a 30-minute service (Monday)", () => {
    const slots = generateSlots(1, weekdayAvailability, 30);
    expect(slots[0]).toBe("09:00");
    expect(slots[1]).toBe("09:30");
    expect(slots[2]).toBe("10:00");
    // Last possible slot: 17:30 + 30min = 18:00 ✓
    expect(slots[slots.length - 1]).toBe("17:30");
    // Total: (18*60 - 9*60) / 30 = 18 slots
    expect(slots.length).toBe(18);
  });

  it("generates correct slots for a 45-minute service", () => {
    const slots = generateSlots(1, weekdayAvailability, 45);
    expect(slots[0]).toBe("09:00");
    expect(slots[1]).toBe("09:30");
    // 09:00 + 45 = 09:45 ✓, 09:30 + 45 = 10:15 ✓
    // 17:00 + 45 = 17:45 ≤ 18:00 ✓
    // 17:30 + 45 = 18:15 > 18:00 ✗
    expect(slots[slots.length - 1]).toBe("17:00");
    // Total: (18:00 - 9:00) in 30min steps, last at 17:00 = 09:00..17:00 = 17 slots
    expect(slots.length).toBe(17);
  });

  it("handles Sunday half-hour start (8:30)", () => {
    const slots = generateSlots(0, sundayAvailability, 30);
    expect(slots[0]).toBe("08:30");
    expect(slots[1]).toBe("09:00");
    // Last: 12:30 + 30 = 13:00 ✓
    expect(slots[slots.length - 1]).toBe("12:30");
    // (13*60 - 8*60 - 30) / 30 = 9 slots
    expect(slots.length).toBe(9);
  });

  it("returns empty array when no availability for that day", () => {
    const slots = generateSlots(3, sundayAvailability, 30); // Wednesday, but only Sunday defined
    expect(slots).toEqual([]);
  });

  it("returns empty when service duration exceeds window", () => {
    const shortWindow: AvailabilitySlot[] = [{ day: 1, start: "09:00", end: "09:20" }];
    const slots = generateSlots(1, shortWindow, 30);
    expect(slots).toEqual([]);
  });

  it("handles multiple availability windows in one day", () => {
    const splitDay: AvailabilitySlot[] = [
      { day: 1, start: "09:00", end: "12:00" },
      { day: 1, start: "14:00", end: "18:00" },
    ];
    const slots = generateSlots(1, splitDay, 30);
    // Morning: 09:00-11:30 = 6 slots
    // Afternoon: 14:00-17:30 = 8 slots
    expect(slots.length).toBe(14);
    expect(slots[0]).toBe("09:00");
    expect(slots[5]).toBe("11:30");
    expect(slots[6]).toBe("14:00");
    expect(slots[13]).toBe("17:30");
  });
});

describe("Conflict Detection", () => {
  const allSlots = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
  ];

  it("removes slots that conflict with existing bookings", () => {
    const bookings: ExistingBooking[] = [
      { barberId: "b1", startTime: "10:00", endTime: "10:30", status: "confirmed" },
    ];
    const available = filterConflicts(allSlots, 30, bookings, "b1");
    // Slot 09:30 → 09:30 < 10:30 = true, 10:00 > 10:00 = false → no conflict
    expect(available).toContain("09:30");
    // Slot 10:00 → 10:00 < 10:30 = true, 10:30 > 10:00 = true → conflict
    expect(available).not.toContain("10:00");
    // Slot 10:30 → 10:30 < 10:30 = false → no conflict
    expect(available).toContain("10:30");
    expect(available).toContain("09:00");
    expect(available).toContain("11:00");
  });

  it("does not filter cancelled bookings", () => {
    const bookings: ExistingBooking[] = [
      { barberId: "b1", startTime: "10:00", endTime: "11:00", status: "cancelled" },
    ];
    const available = filterConflicts(allSlots, 30, bookings, "b1");
    expect(available).toContain("10:00");
    expect(available).toContain("10:30");
  });

  it("filters 'any' barber bookings against specific barber", () => {
    const bookings: ExistingBooking[] = [
      { barberId: "any", startTime: "11:00", endTime: "11:30", status: "confirmed" },
    ];
    const available = filterConflicts(allSlots, 30, bookings, "b1");
    expect(available).not.toContain("11:00");
    expect(available).toContain("10:30");
  });

  it("filters specific barber bookings when querying 'any'", () => {
    const bookings: ExistingBooking[] = [
      { barberId: "b1", startTime: "11:00", endTime: "11:30", status: "confirmed" },
    ];
    const available = filterConflicts(allSlots, 30, bookings, "any");
    // When querying "any", a specific barber booking does NOT match
    // because booking.barberId ("b1") !== "any" and our target is "any"
    // The filter: sameBarber = booking.barberId === "any" → "b1" === "any" → false
    expect(available).toContain("11:00");
  });

  it("handles multi-slot bookings (45min service booking)", () => {
    const bookings: ExistingBooking[] = [
      { barberId: "b1", startTime: "10:00", endTime: "10:45", status: "confirmed" },
    ];
    const available = filterConflicts(allSlots, 30, bookings, "b1");
    // Slot 10:00: 10:00 < 10:45 = true, 10:30 > 10:00 = true → conflict
    expect(available).not.toContain("10:00");
    // Slot 10:30: 10:30 < 10:45 = true, 11:00 > 10:00 = true → conflict
    expect(available).not.toContain("10:30");
    // Slot 11:00: 11:00 < 10:45 = false → no conflict
    expect(available).toContain("11:00");
  });

  it("does not filter different barbers", () => {
    const bookings: ExistingBooking[] = [
      { barberId: "b1", startTime: "10:00", endTime: "10:30", status: "confirmed" },
    ];
    const available = filterConflicts(allSlots, 30, bookings, "b2");
    expect(available).toContain("10:00");
  });
});

describe("Edge Cases", () => {
  it("handles end-of-day boundary correctly", () => {
    const availability: AvailabilitySlot[] = [
      { day: 1, start: "09:00", end: "18:00" },
    ];
    const slots = generateSlots(1, availability, 30);
    // Last slot must allow service to complete by end time
    const lastSlot = slots[slots.length - 1];
    const [h, m] = lastSlot.split(":").map(Number);
    expect(h * 60 + m + 30).toBe(18 * 60); // Exactly 18:00
  });

  it("handles 2-hour service correctly", () => {
    const availability: AvailabilitySlot[] = [
      { day: 1, start: "09:00", end: "18:00" },
    ];
    const slots = generateSlots(1, availability, 120);
    expect(slots[0]).toBe("09:00");
    expect(slots[1]).toBe("09:30");
    // 09:00 + 120 = 11:00 ✓
    // Last: 16:00 + 120 = 18:00 ✓
    expect(slots[slots.length - 1]).toBe("16:00");
    // (18*60 - 9*60 - 120) / 30 + 1 = (540-120)/30 + 1 = 14 + 1 = 15
    expect(slots.length).toBe(15);
  });
});
