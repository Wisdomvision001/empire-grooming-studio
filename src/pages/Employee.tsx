import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { useStaffAuth } from "@/hooks/use-staff-auth";
import {
  Crown, Calendar, Clock, User, Scissors, Check, X, Loader2,
  LogOut, FileText,
} from "lucide-react";

function formatTime(time: string) {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, "0")} ${ampm}`;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", weekday: "short" });
}

type Tab = "today" | "upcoming";

export default function EmployeePage() {
  const { staff, logout } = useStaffAuth();
  const [tab, setTab] = useState<Tab>("today");

  const today = new Date().toISOString().split("T")[0];

  // Only fetch bookings if we know the barberId
  const todayBookings = useQuery(
    api.bookings.getTodayForBarber,
    staff?.barberId ? { barberId: staff.barberId } : "skip",
  );
  const upcomingBookings = useQuery(
    api.bookings.getUpcomingForBarber,
    staff?.barberId ? { barberId: staff.barberId, fromDate: today } : "skip",
  );
  const allServices = useQuery(api.services.listAll);
  const allBarbers = useQuery(api.barbers.listAll);

  const updateStatus = useMutation(api.bookings.updateStatus);
  const cancelBooking = useMutation(api.bookings.cancelById);

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "today", label: "Today", count: todayBookings?.filter((b) => b.status !== "cancelled").length },
    { key: "upcoming", label: "Upcoming", count: upcomingBookings?.length },
  ];

  return (
    <div className="min-h-screen bg-[#080909]">
      {/* Header */}
      <header className="border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 group">
              <Crown className="w-5 h-5 text-gold" strokeWidth={1.5} />
              <span className="font-display text-xl font-semibold tracking-[0.15em] text-ivory">
                EMPIRE
              </span>
            </Link>
            <span className="text-warm-gray/20">|</span>
            <span className="text-[11px] tracking-[0.15em] uppercase text-warm-gray/40">
              My Schedule
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[11px] text-warm-gray/40 hidden sm:block">{staff?.name}</span>
            <button
              onClick={logout}
              className="text-[11px] text-warm-gray/40 hover:text-red-400 tracking-wider uppercase transition-colors flex items-center gap-1"
            >
              <LogOut className="w-3 h-3" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* No barber linked warning */}
      {!staff?.barberId && (
        <div className="max-w-5xl mx-auto px-6 mt-8">
          <div className="bg-gold/5 border border-gold/20 p-6 text-center">
            <p className="text-gold text-sm">
              Your account is not linked to a barber profile.
            </p>
            <p className="text-warm-gray/40 text-xs mt-1">
              Ask the admin to link your account to a barber profile so you can see your bookings.
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-white/5">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex gap-1">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`px-5 py-3 text-[12px] tracking-[0.1em] uppercase whitespace-nowrap transition-all duration-200 border-b-2 ${
                  tab === t.key
                    ? "text-gold border-gold"
                    : "text-warm-gray/40 border-transparent hover:text-ivory"
                }`}
              >
                {t.label}
                {t.count !== undefined && (
                  <span className="ml-2 text-[10px] text-warm-gray/30">({t.count})</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        {tab === "today" && (
          <BookingsList
            bookings={todayBookings ?? []}
            barbers={allBarbers ?? []}
            services={allServices ?? []}
            onUpdateStatus={(id, status) => updateStatus({ id, status })}
            onCancel={(id) => cancelBooking({ id })}
            emptyMessage="No appointments today"
          />
        )}
        {tab === "upcoming" && (
          <BookingsList
            bookings={upcomingBookings ?? []}
            barbers={allBarbers ?? []}
            services={allServices ?? []}
            onUpdateStatus={(id, status) => updateStatus({ id, status })}
            onCancel={(id) => cancelBooking({ id })}
            emptyMessage="No upcoming appointments"
          />
        )}
      </main>
    </div>
  );
}

function BookingsList({
  bookings,
  barbers,
  services,
  onUpdateStatus,
  onCancel,
  emptyMessage,
}: {
  bookings: any[];
  barbers: any[];
  services: any[];
  onUpdateStatus: (id: any, status: "confirmed" | "completed" | "cancelled") => void;
  onCancel: (id: any) => void;
  emptyMessage: string;
}) {
  if (bookings.length === 0) {
    return (
      <div className="text-center py-16">
        <Calendar className="w-8 h-8 text-warm-gray/20 mx-auto mb-3" />
        <p className="text-sm text-warm-gray/40">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {bookings.map((b) => {
        const service = services.find((s) => s._id === b.serviceId);
        return (
          <div
            key={b._id}
            className={`bg-[#111] border border-white/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${
              b.status === "cancelled" ? "opacity-50" : ""
            }`}
          >
            {/* Time */}
            <div className="flex items-center gap-3 sm:w-40 shrink-0">
              <Clock className="w-4 h-4 text-gold/50 shrink-0" />
              <div>
                <p className="text-ivory text-sm font-medium">
                  {formatTime(b.startTime)} — {formatTime(b.endTime)}
                </p>
                <p className="text-[10px] text-warm-gray/40">{formatDate(b.date)}</p>
              </div>
            </div>

            {/* Customer */}
            <div className="flex items-center gap-3 sm:w-48 shrink-0">
              <User className="w-4 h-4 text-gold/50 shrink-0" />
              <div className="min-w-0">
                <p className="text-ivory text-sm truncate">{b.customerName}</p>
                <p className="text-[10px] text-warm-gray/40 truncate">{b.customerPhone}</p>
              </div>
            </div>

            {/* Service */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Scissors className="w-4 h-4 text-gold/50 shrink-0" />
              <div className="min-w-0">
                <p className="text-ivory text-sm truncate">{service?.name ?? "Unknown"}</p>
                {b.notes && (
                  <div className="flex items-center gap-1 mt-0.5">
                    <FileText className="w-3 h-3 text-warm-gray/30" />
                    <p className="text-[10px] text-warm-gray/40 truncate">{b.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Status & Actions */}
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-[9px] tracking-wider uppercase px-2 py-0.5 ${
                  b.status === "confirmed"
                    ? "text-green-400 bg-green-500/10"
                    : b.status === "cancelled"
                      ? "text-red-400 bg-red-500/10"
                      : "text-gold bg-gold/10"
                }`}
              >
                {b.status}
              </span>
              {b.status === "confirmed" && (
                <>
                  <button
                    onClick={() => onUpdateStatus(b._id, "completed")}
                    className="w-7 h-7 flex items-center justify-center text-green-400/50 hover:text-green-400 hover:bg-green-500/10 transition-all"
                    title="Mark completed"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onCancel(b._id)}
                    className="w-7 h-7 flex items-center justify-center text-red-400/50 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    title="Cancel"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
