import { describe, it, expect } from "vitest";

/**
 * Reference generation logic from src/convex/bookings.ts
 */
function generateReference(date: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `EB-${date.replace(/-/g, "")}-${suffix}`;
}

/**
 * Date formatting from ConfirmationStep and MyBooking
 */
function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
}

/**
 * Price formatting from ServiceStep
 */
function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(0)}`;
}

describe("Reference Generation", () => {
  it("starts with EB- prefix", () => {
    const ref = generateReference("2026-09-03");
    expect(ref).toMatch(/^EB-/);
  });

  it("contains the date without dashes", () => {
    const ref = generateReference("2026-09-03");
    expect(ref).toContain("20260903");
  });

  it("has correct format: EB-YYYYMMDD-XXXX", () => {
    const ref = generateReference("2026-09-03");
    expect(ref).toMatch(/^EB-\d{8}-[A-Z0-9]{4}$/);
  });

  it("only uses valid characters (no I, O, 0, 1)", () => {
    // Run 50 times to get good coverage
    for (let i = 0; i < 50; i++) {
      const ref = generateReference("2026-09-03");
      const suffix = ref.split("-")[2];
      expect(suffix).not.toMatch(/[IO01]/);
    }
  });

  it("generates unique references", () => {
    const refs = new Set<string>();
    for (let i = 0; i < 100; i++) {
      refs.add(generateReference("2026-09-03"));
    }
    // With 4 chars from 29 possible, collisions are unlikely in 100
    expect(refs.size).toBeGreaterThan(90);
  });
});

describe("Date Formatting", () => {
  it("formats a date string correctly", () => {
    const result = formatDate("2026-09-03");
    expect(result).toContain("September");
    expect(result).toContain("3");
    expect(result).toContain("2026");
  });

  it("handles month boundaries", () => {
    const result = formatDate("2026-01-01");
    expect(result).toContain("January");
    expect(result).toContain("1");
  });

  it("handles December", () => {
    const result = formatDate("2026-12-25");
    expect(result).toContain("December");
    expect(result).toContain("25");
  });
});

describe("Time Formatting", () => {
  it("formats morning time", () => {
    expect(formatTime("09:00")).toBe("9:00 AM");
    expect(formatTime("08:30")).toBe("8:30 AM");
  });

  it("formats afternoon time", () => {
    expect(formatTime("13:00")).toBe("1:00 PM");
    expect(formatTime("17:30")).toBe("5:30 PM");
  });

  it("formats noon correctly", () => {
    expect(formatTime("12:00")).toBe("12:00 PM");
  });

  it("formats midnight as 12:00 AM", () => {
    expect(formatTime("00:00")).toBe("12:00 AM");
  });

  it("pads minutes with leading zero", () => {
    expect(formatTime("10:05")).toBe("10:05 AM");
    expect(formatTime("14:09")).toBe("2:09 PM");
  });
});

describe("Price Formatting", () => {
  it("formats cents to dollars", () => {
    expect(formatPrice(3000)).toBe("$30");
    expect(formatPrice(1500)).toBe("$15");
    expect(formatPrice(4000)).toBe("$40");
  });

  it("formats zero", () => {
    expect(formatPrice(0)).toBe("$0");
  });

  it("rounds correctly", () => {
    // toFixed(0) rounds 29.99 → "30"
    expect(formatPrice(2999)).toBe("$30");
    expect(formatPrice(3001)).toBe("$30");
    // 29.5.toFixed(0) = "30" (rounds up)
    expect(formatPrice(2950)).toBe("$30");
    expect(formatPrice(2949)).toBe("$29");
  });
});
