import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ChevronLeft, ChevronRight, Calendar, Clock } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface DateTimeStepProps {
  serviceId: Id<"services"> | null;
  barberId: Id<"barbers"> | "any" | null;
  selectedDate: string;
  selectedTime: string;
  onSelectDate: (date: string) => void;
  onSelectTime: (time: string, endTime: string) => void;
}

function formatMonth(date: Date) {
  return date.toLocaleString("en-US", { month: "long", year: "numeric" });
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function toDateStr(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export default function DateTimeStep({
  serviceId,
  barberId,
  selectedDate,
  selectedTime,
  onSelectDate,
  onSelectTime,
}: DateTimeStepProps) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());

  const services = useQuery(api.services.listActive);
  const service = services?.find((s) => s._id === serviceId);

  // Fetch available slots for the selected date
  const slots = useQuery(
    api.availability.getAvailableSlots,
    selectedDate && service
      ? {
          barberId: barberId ?? "any",
          date: selectedDate,
          serviceDurationMinutes: service.durationMinutes,
        }
      : "skip",
  );

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  const calendarDays = useMemo(() => {
    const days: Array<{ day: number; dateStr: string; isPast: boolean; isToday: boolean }> = [];
    // Empty slots before first day
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: 0, dateStr: "", isPast: true, isToday: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const ds = toDateStr(viewYear, viewMonth, d);
      days.push({
        day: d,
        dateStr: ds,
        isPast: ds < todayStr,
        isToday: ds === todayStr,
      });
    }
    return days;
  }, [viewYear, viewMonth, daysInMonth, firstDay, todayStr]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  // Group slots by hour for display
  const timeGroups = useMemo(() => {
    if (!slots) return [];
    const groups: { label: string; slots: typeof slots }[] = [];
    const seen = new Set<string>();
    for (const slot of slots) {
      const h = parseInt(slot.time.split(":")[0], 10);
      const label = h < 12 ? "Morning" : h < 17 ? "Afternoon" : "Evening";
      if (!seen.has(label)) {
        seen.add(label);
        groups.push({ label, slots: [] });
      }
      groups.find((g) => g.label === label)!.slots.push(slot);
    }
    return groups;
  }, [slots]);

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="font-display text-3xl sm:text-4xl font-light text-ivory tracking-wide">
          Pick a Date & Time
        </h2>
        <p className="text-sm text-warm-gray/50 mt-2">
          Select your preferred appointment date and time
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Calendar */}
        <div className="bg-[#111] border border-white/5 p-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={prevMonth}
              className="w-8 h-8 flex items-center justify-center text-warm-gray/40 hover:text-gold transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gold/50" />
              <span className="text-sm font-medium text-ivory tracking-wider">
                {formatMonth(new Date(viewYear, viewMonth))}
              </span>
            </div>
            <button
              onClick={nextMonth}
              className="w-8 h-8 flex items-center justify-center text-warm-gray/40 hover:text-gold transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <div key={d} className="text-center text-[10px] text-warm-gray/30 py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((cell, i) => {
              if (cell.day === 0) {
                return <div key={`empty-${i}`} />;
              }
              const isSelected = cell.dateStr === selectedDate;
              return (
                <button
                  key={cell.dateStr}
                  onClick={() => !cell.isPast && onSelectDate(cell.dateStr)}
                  disabled={cell.isPast}
                  className={`aspect-square flex items-center justify-center text-sm transition-all duration-200 ${
                    cell.isPast
                      ? "text-warm-gray/15 cursor-not-allowed"
                      : isSelected
                        ? "bg-gold text-[#080909] font-semibold"
                        : cell.isToday
                          ? "text-gold hover:bg-gold/10"
                          : "text-ivory/70 hover:bg-white/5"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots */}
        <div className="bg-[#111] border border-white/5 p-6">
          {!selectedDate ? (
            <div className="flex flex-col items-center justify-center h-full py-12 text-center">
              <Clock className="w-8 h-8 text-warm-gray/20 mb-3" />
              <p className="text-sm text-warm-gray/40">
                Select a date to see available times
              </p>
            </div>
          ) : !slots ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-5 h-5 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
            </div>
          ) : slots.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Clock className="w-8 h-8 text-warm-gray/20 mb-3" />
              <p className="text-sm text-warm-gray/40">
                No available slots for this date
              </p>
              <p className="text-xs text-warm-gray/25 mt-1">
                Try selecting a different date
              </p>
            </div>
          ) : (
            <div className="max-h-[400px] overflow-y-auto pr-1">
              {timeGroups.map((group) => (
                <div key={group.label} className="mb-5 last:mb-0">
                  <p className="text-[10px] text-warm-gray/30 tracking-[0.2em] uppercase mb-3">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {group.slots.map((slot) => {
                      const isSelected = selectedTime === slot.time;
                      // Calculate end time
                      const [h, m] = slot.time.split(":").map(Number);
                      const serviceMin = service?.durationMinutes ?? 30;
                      const endMin = h * 60 + m + serviceMin;
                      const endTime = `${String(Math.floor(endMin / 60)).padStart(2, "0")}:${String(endMin % 60).padStart(2, "0")}`;

                      return (
                        <button
                          key={`${slot.time}-${slot.barberId}`}
                          onClick={() => onSelectTime(slot.time, endTime)}
                          className={`py-2.5 text-xs font-medium tracking-wider transition-all duration-200 ${
                            isSelected
                              ? "bg-gold text-[#080909]"
                              : "bg-white/5 text-ivory/60 hover:bg-gold/10 hover:text-gold border border-white/5 hover:border-gold/20"
                          }`}
                        >
                          {slot.time}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
