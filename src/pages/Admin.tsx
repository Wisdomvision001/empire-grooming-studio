import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Link, useNavigate } from "react-router";
import {
  Crown, Calendar, Clock, User, Scissors, Check, X, Loader2,
  Plus, Trash2, Save,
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

type Tab = "today" | "upcoming" | "services" | "barbers";

export default function AdminPage() {
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("today");

  const today = new Date().toISOString().split("T")[0];

  const todayBookings = useQuery(api.bookings.getToday);
  const upcomingBookings = useQuery(api.bookings.getUpcoming, { fromDate: today });
  const allServices = useQuery(api.services.listAll);
  const allBarbers = useQuery(api.barbers.listAll);

  const updateStatus = useMutation(api.bookings.updateStatus);
  const cancelBooking = useMutation(api.bookings.cancelById);
  const updateService = useMutation(api.services.update);
  const createService = useMutation(api.services.create);
  const deleteService = useMutation(api.services.remove);
  const updateBarber = useMutation(api.barbers.update);
  const createBarber = useMutation(api.barbers.create);
  const deleteBarber = useMutation(api.barbers.remove);

  if (authLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080909]">
        <Loader2 className="w-6 h-6 animate-spin text-gold/40" />
      </main>
    );
  }

  if (!isAuthenticated) {
    navigate("/auth?returnTo=/admin");
    return null;
  }

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "today", label: "Today", count: todayBookings?.filter((b) => b.status !== "cancelled").length },
    { key: "upcoming", label: "Upcoming", count: upcomingBookings?.length },
    { key: "services", label: "Services", count: allServices?.length },
    { key: "barbers", label: "Barbers", count: allBarbers?.length },
  ];

  return (
    <div className="min-h-screen bg-[#080909]">
      {/* Header */}
      <header className="border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 group">
              <Crown className="w-5 h-5 text-gold" strokeWidth={1.5} />
              <span className="font-display text-xl font-semibold tracking-[0.15em] text-ivory">
                EMPIRE
              </span>
            </Link>
            <span className="text-warm-gray/20">|</span>
            <span className="text-[11px] tracking-[0.15em] uppercase text-warm-gray/40">
              Admin Dashboard
            </span>
          </div>
          <Link
            to="/"
            className="text-[11px] text-warm-gray/40 hover:text-gold tracking-wider uppercase transition-colors"
          >
            View Site
          </Link>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto">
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
      <main className="max-w-6xl mx-auto px-6 py-8">
        {tab === "today" && (
          <BookingsTable
            bookings={todayBookings ?? []}
            barbers={allBarbers ?? []}
            services={allServices ?? []}
            onUpdateStatus={(id, status) => updateStatus({ id, status })}
            onCancel={(id) => cancelBooking({ id })}
            emptyMessage="No appointments today"
          />
        )}
        {tab === "upcoming" && (
          <BookingsTable
            bookings={upcomingBookings ?? []}
            barbers={allBarbers ?? []}
            services={allServices ?? []}
            onUpdateStatus={(id, status) => updateStatus({ id, status })}
            onCancel={(id) => cancelBooking({ id })}
            emptyMessage="No upcoming appointments"
          />
        )}
        {tab === "services" && (
          <ServicesTable
            services={allServices ?? []}
            onUpdate={(id, fields) => updateService({ id, ...fields })}
            onCreate={(fields) => createService(fields)}
            onDelete={(id) => deleteService({ id })}
          />
        )}
        {tab === "barbers" && (
          <BarbersTable
            barbers={allBarbers ?? []}
            onUpdate={(id, fields) => updateBarber({ id, ...fields })}
            onCreate={(fields) => createBarber(fields)}
            onDelete={(id) => deleteBarber({ id })}
          />
        )}
      </main>
    </div>
  );
}

// ── Bookings Table ──

function BookingsTable({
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
        const barber =
          b.barberId === "any"
            ? { name: "Any Barber" }
            : barbers.find((br) => br._id === b.barberId) ?? { name: "Unknown" };

        return (
          <div
            key={b._id}
            className={`bg-[#111] border border-white/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${
              b.status === "cancelled" ? "opacity-50" : ""
            }`}
          >
            {/* Time & Date */}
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

            {/* Service & Barber */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Scissors className="w-4 h-4 text-gold/50 shrink-0" />
              <div className="min-w-0">
                <p className="text-ivory text-sm truncate">{service?.name ?? "Unknown"}</p>
                <p className="text-[10px] text-warm-gray/40">{barber.name}</p>
              </div>
            </div>

            {/* Reference */}
            <span className="text-[10px] text-warm-gray/30 font-mono tracking-wider shrink-0">
              {b.reference}
            </span>

            {/* Actions */}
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

// ── Services Table ──

function ServicesTable({
  services,
  onUpdate,
  onCreate,
  onDelete,
}: {
  services: any[];
  onUpdate: (id: any, fields: any) => void;
  onCreate: (fields: any) => void;
  onDelete: (id: any) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newDuration, setNewDuration] = useState("");

  const handleCreate = () => {
    if (!newName || !newPrice || !newDuration) return;
    onCreate({
      name: newName,
      description: newDesc || newName,
      price: Math.round(parseFloat(newPrice) * 100),
      durationMinutes: parseInt(newDuration),
      active: true,
      sortOrder: services.length + 1,
    });
    setNewName("");
    setNewDesc("");
    setNewPrice("");
    setNewDuration("");
    setAdding(false);
  };

  return (
    <div className="space-y-3">
      {services.map((s) => (
        <div key={s._id} className="bg-[#111] border border-white/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-ivory text-sm font-medium">{s.name}</p>
            <p className="text-[11px] text-warm-gray/40 mt-0.5">{s.description}</p>
          </div>
          <div className="flex items-center gap-6 text-sm shrink-0">
            <span className="text-gold">${(s.price / 100).toFixed(0)}</span>
            <span className="text-warm-gray/40 text-xs">{s.durationMinutes}min</span>
            <span className={`text-[9px] tracking-wider uppercase px-2 py-0.5 ${s.active ? "text-green-400 bg-green-500/10" : "text-warm-gray/40 bg-white/5"}`}>
              {s.active ? "Active" : "Inactive"}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onUpdate(s._id, { active: !s.active })}
              className="text-[10px] text-warm-gray/40 hover:text-gold tracking-wider uppercase transition-colors px-2 py-1"
            >
              {s.active ? "Deactivate" : "Activate"}
            </button>
            <button
              onClick={() => onDelete(s._id)}
              className="w-7 h-7 flex items-center justify-center text-warm-gray/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}

      {/* Add new */}
      {adding ? (
        <div className="bg-[#111] border border-gold/20 p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Service name"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Description"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
            <input
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              placeholder="Price (e.g. 30)"
              type="number"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
            <input
              value={newDuration}
              onChange={(e) => setNewDuration(e.target.value)}
              placeholder="Duration (min)"
              type="number"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCreate}
              className="flex items-center gap-1.5 px-4 py-2 bg-gold text-[#080909] text-[11px] font-medium tracking-wider uppercase hover:bg-gold-light transition-colors"
            >
              <Save className="w-3 h-3" /> Save
            </button>
            <button
              onClick={() => setAdding(false)}
              className="px-4 py-2 text-[11px] text-warm-gray/40 hover:text-ivory tracking-wider uppercase transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-2 px-5 py-3 border border-dashed border-white/10 text-warm-gray/40 text-[12px] tracking-wider uppercase hover:border-gold/30 hover:text-gold transition-all w-full justify-center"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Service
        </button>
      )}
    </div>
  );
}

// ── Barbers Table ──

function BarbersTable({
  barbers,
  onUpdate,
  onCreate,
  onDelete,
}: {
  barbers: any[];
  onUpdate: (id: any, fields: any) => void;
  onCreate: (fields: any) => void;
  onDelete: (id: any) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSpecialty, setNewSpecialty] = useState("");

  const handleCreate = () => {
    if (!newName) return;
    onCreate({
      name: newName,
      specialty: newSpecialty || "Grooming",
      active: true,
      sortOrder: barbers.length + 1,
    });
    setNewName("");
    setNewSpecialty("");
    setAdding(false);
  };

  return (
    <div className="space-y-3">
      {barbers.map((b) => (
        <div key={b._id} className="bg-[#111] border border-white/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0 overflow-hidden">
            {b.avatarUrl ? (
              <img src={b.avatarUrl} alt={b.name} className="w-full h-full object-cover" />
            ) : (
              <span className="font-display text-sm text-ivory/50">{b.name.charAt(0)}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-ivory text-sm font-medium">{b.name}</p>
            <p className="text-[11px] text-warm-gray/40 mt-0.5">{b.specialty}</p>
          </div>
          <span className={`text-[9px] tracking-wider uppercase px-2 py-0.5 shrink-0 ${b.active ? "text-green-400 bg-green-500/10" : "text-warm-gray/40 bg-white/5"}`}>
            {b.active ? "Active" : "Inactive"}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => onUpdate(b._id, { active: !b.active })}
              className="text-[10px] text-warm-gray/40 hover:text-gold tracking-wider uppercase transition-colors px-2 py-1"
            >
              {b.active ? "Deactivate" : "Activate"}
            </button>
            <button
              onClick={() => onDelete(b._id)}
              className="w-7 h-7 flex items-center justify-center text-warm-gray/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}

      {adding ? (
        <div className="bg-[#111] border border-gold/20 p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Barber name"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
            <input
              value={newSpecialty}
              onChange={(e) => setNewSpecialty(e.target.value)}
              placeholder="Specialty"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCreate}
              className="flex items-center gap-1.5 px-4 py-2 bg-gold text-[#080909] text-[11px] font-medium tracking-wider uppercase hover:bg-gold-light transition-colors"
            >
              <Save className="w-3 h-3" /> Save
            </button>
            <button
              onClick={() => setAdding(false)}
              className="px-4 py-2 text-[11px] text-warm-gray/40 hover:text-ivory tracking-wider uppercase transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setAdding(true)}
          className="flex items-center gap-2 px-5 py-3 border border-dashed border-white/10 text-warm-gray/40 text-[12px] tracking-wider uppercase hover:border-gold/30 hover:text-gold transition-all w-full justify-center"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Barber
        </button>
      )}
    </div>
  );
}
