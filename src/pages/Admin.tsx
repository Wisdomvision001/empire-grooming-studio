import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Link } from "react-router";
import { useStaffAuth } from "@/hooks/use-staff-auth";
import {
  Crown, Calendar, Clock, User, Scissors, Check, X, Loader2,
  Plus, Trash2, Save, Users, Settings, LogOut, ImagePlus, ImageOff,
} from "lucide-react";
import { BarberAvatar } from "@/components/BarberAvatar";
import type { Id } from "@/convex/_generated/dataModel";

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

type Tab = "today" | "upcoming" | "all" | "services" | "barbers" | "staff";

export default function AdminPage() {
  const { staff, logout } = useStaffAuth();
  const [tab, setTab] = useState<Tab>("today");

  const today = new Date().toISOString().split("T")[0];

  const todayBookings = useQuery(api.bookings.getToday);
  const upcomingBookings = useQuery(api.bookings.getUpcoming, { fromDate: today });
  const allBookings = useQuery(api.bookings.getAll);
  const allServices = useQuery(api.services.listAll);
  const allBarbers = useQuery(api.barbers.listAll);
  const allStaff = useQuery(api.staff.listAll);

  const updateStatus = useMutation(api.bookings.updateStatus);
  const cancelBooking = useMutation(api.bookings.cancelById);
  const updateService = useMutation(api.services.update);
  const createService = useMutation(api.services.create);
  const deleteService = useMutation(api.services.remove);
  const updateBarber = useMutation(api.barbers.update);
  const createBarber = useMutation(api.barbers.create);
  const deleteBarber = useMutation(api.barbers.remove);
  const createStaff = useMutation(api.staff.create);
  const updateStaff = useMutation(api.staff.update);
  const activateStaff = useMutation(api.staff.activate);
  const deactivateStaff = useMutation(api.staff.deactivate);
  const deleteStaff = useMutation(api.staff.remove);

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: "today", label: "Today", count: todayBookings?.filter((b) => b.status !== "cancelled").length },
    { key: "upcoming", label: "Upcoming", count: upcomingBookings?.length },
    { key: "all", label: "All Bookings", count: allBookings?.length },
    { key: "services", label: "Services", count: allServices?.length },
    { key: "barbers", label: "Barbers", count: allBarbers?.length },
    { key: "staff", label: "Staff", count: allStaff?.length },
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
          <div className="flex items-center gap-4">
            <span className="text-[11px] text-warm-gray/40 hidden sm:block">{staff?.name}</span>
            <Link
              to="/"
              className="text-[11px] text-warm-gray/40 hover:text-gold tracking-wider uppercase transition-colors"
            >
              View Site
            </Link>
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

      {/* Tabs */}
      <div className="border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto scrollbar-none">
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
        {tab === "all" && (
          <BookingsTable
            bookings={allBookings ?? []}
            barbers={allBarbers ?? []}
            services={allServices ?? []}
            onUpdateStatus={(id, status) => updateStatus({ id, status })}
            onCancel={(id) => cancelBooking({ id })}
            emptyMessage="No bookings yet"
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
        {tab === "staff" && (
          <StaffTable
            staffList={allStaff ?? []}
            barbers={allBarbers ?? []}
            onCreate={(fields) => createStaff(fields)}
            onUpdate={(staffId, fields) => updateStaff({ staffId, ...fields })}
            onActivate={(staffId) => activateStaff({ staffId })}
            onDeactivate={(staffId) => deactivateStaff({ staffId })}
            onDelete={(staffId) => deleteStaff({ staffId })}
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
          b.barberId === "any" && !b.assignedBarberId
            ? { name: "Any Barber" }
            : barbers.find((br) => br._id === (b.assignedBarberId ?? b.barberId)) ?? { name: "Unassigned" };

        return (
          <div
            key={b._id}
            className={`bg-[#111] border border-white/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4 ${
              b.status === "cancelled" ? "opacity-50" : ""
            }`}
          >
            <div className="flex items-center gap-3 sm:w-40 shrink-0">
              <Clock className="w-4 h-4 text-gold/50 shrink-0" />
              <div>
                <p className="text-ivory text-sm font-medium">
                  {formatTime(b.startTime)} — {formatTime(b.endTime)}
                </p>
                <p className="text-[10px] text-warm-gray/40">{formatDate(b.date)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 sm:w-48 shrink-0">
              <User className="w-4 h-4 text-gold/50 shrink-0" />
              <div className="min-w-0">
                <p className="text-ivory text-sm truncate">{b.customerName}</p>
                <p className="text-[10px] text-warm-gray/40 truncate">{b.customerPhone}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Scissors className="w-4 h-4 text-gold/50 shrink-0" />
              <div className="min-w-0">
                <p className="text-ivory text-sm truncate">{service?.name ?? "Unknown"}</p>
                <p className="text-[10px] text-warm-gray/40">{barber.name}</p>
              </div>
            </div>

            <span className="text-[10px] text-warm-gray/30 font-mono tracking-wider shrink-0 hidden md:block">
              {b.reference}
            </span>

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
  const [newPhoto, setNewPhoto] = useState<{ file: File; url: string } | null>(null);

  // In-row photo replacement state.
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [replacePreview, setReplacePreview] = useState<{ file: File; url: string } | null>(null);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const generateUploadUrl = useMutation(api.barbers.generateUploadUrl);
  const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

  const pickPhoto = (file: File | undefined, target: "new" | "replace") => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("Photo must be smaller than 5 MB.");
      return;
    }
    setPhotoError(null);
    if (target === "new") {
      if (newPhoto) URL.revokeObjectURL(newPhoto.url);
      setNewPhoto({ file, url: URL.createObjectURL(file) });
    } else {
      if (replacePreview) URL.revokeObjectURL(replacePreview.url);
      setReplacePreview({ file, url: URL.createObjectURL(file) });
    }
  };

  const uploadPhoto = async (file: File): Promise<Id<"_storage">> => {
    const postUrl = await generateUploadUrl();
    const res = await fetch(postUrl, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!res.ok) throw new Error("Photo upload failed");
    const { storageId } = await res.json();
    return storageId as Id<"_storage">;
  };

  const handleCreate = async () => {
    if (!newName || savingPhoto) return;
    setSavingPhoto(true);
    try {
      const avatarStorageId = newPhoto ? await uploadPhoto(newPhoto.file) : undefined;
      onCreate({
        name: newName,
        specialty: newSpecialty || "Grooming",
        active: true,
        sortOrder: barbers.length + 1,
        ...(avatarStorageId ? { avatarStorageId } : {}),
      });
      if (newPhoto) URL.revokeObjectURL(newPhoto.url);
      setNewPhoto(null);
      setNewName("");
      setNewSpecialty("");
      setAdding(false);
      setPhotoError(null);
    } catch {
      setPhotoError("Photo upload failed. Please try again.");
    } finally {
      setSavingPhoto(false);
    }
  };

  const saveReplace = async () => {
    if (!replacingId || !replacePreview || savingPhoto) return;
    setSavingPhoto(true);
    try {
      const avatarStorageId = await uploadPhoto(replacePreview.file);
      await onUpdate(replacingId, { avatarStorageId });
      URL.revokeObjectURL(replacePreview.url);
      setReplacePreview(null);
      setReplacingId(null);
      setPhotoError(null);
    } catch {
      setPhotoError("Photo upload failed. Please try again.");
    } finally {
      setSavingPhoto(false);
    }
  };

  const removePhoto = async (id: string) => {
    if (savingPhoto) return;
    setSavingPhoto(true);
    try {
      await onUpdate(id, { avatarStorageId: null });
    } finally {
      setSavingPhoto(false);
    }
  };

  return (
    <div className="space-y-3">
      {barbers.map((b) => (
        <div key={b._id} className="bg-[#111] border border-white/5 p-5 flex flex-col sm:flex-row sm:items-center gap-4">
          <BarberAvatar
            name={b.name}
            avatarUrl={b.avatarUrl}
            avatarStorageId={b.avatarStorageId}
            className="w-10 h-10"
          />
          <div className="flex-1 min-w-0">
            <p className="text-ivory text-sm font-medium">{b.name}</p>
            <p className="text-[11px] text-warm-gray/40 mt-0.5">{b.specialty}</p>
          </div>
          {replacingId === b._id && replacePreview ? (
            /* Photo replacement preview + save/cancel */
            <div className="flex items-center gap-2 shrink-0">
              <img
                src={replacePreview.url}
                alt={`New photo preview for ${b.name}`}
                className="w-10 h-10 rounded-full object-cover ring-1 ring-gold/40"
              />
              <button
                onClick={saveReplace}
                disabled={savingPhoto}
                className="flex items-center gap-1 text-[10px] text-gold hover:text-gold-light tracking-wider uppercase transition-colors px-2 py-1 disabled:opacity-50"
              >
                {savingPhoto ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                Save
              </button>
              <button
                onClick={() => {
                  URL.revokeObjectURL(replacePreview.url);
                  setReplacePreview(null);
                  setReplacingId(null);
                  setPhotoError(null);
                }}
                className="text-[10px] text-warm-gray/40 hover:text-ivory tracking-wider uppercase transition-colors px-2 py-1"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <span className={`text-[9px] tracking-wider uppercase px-2 py-0.5 shrink-0 ${b.active ? "text-green-400 bg-green-500/10" : "text-warm-gray/40 bg-white/5"}`}>
                {b.active ? "Active" : "Inactive"}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <label className="flex items-center gap-1 text-[10px] text-warm-gray/40 hover:text-gold tracking-wider uppercase transition-colors px-2 py-1 cursor-pointer">
                  <ImagePlus className="w-3 h-3" />
                  {b.avatarStorageId || b.avatarUrl ? "Replace Photo" : "Add Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        pickPhoto(f, "replace");
                        setReplacingId(b._id);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
                {(b.avatarStorageId || b.avatarUrl) && (
                  <button
                    onClick={() => removePhoto(b._id)}
                    disabled={savingPhoto}
                    className="flex items-center gap-1 text-[10px] text-warm-gray/40 hover:text-red-400 tracking-wider uppercase transition-colors px-2 py-1 disabled:opacity-50"
                  >
                    <ImageOff className="w-3 h-3" />
                    Remove
                  </button>
                )}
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
            </>
          )}
        </div>
      ))}

      {adding ? (
        <div className="bg-[#111] border border-gold/20 p-5 space-y-4">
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
          {/* Profile photo picker with preview */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center overflow-hidden ring-1 ring-white/10 shrink-0">
              {newPhoto ? (
                <img src={newPhoto.url} alt="Profile photo preview" className="w-full h-full object-cover" />
              ) : (
                <span className="font-display text-lg text-ivory/50">{newName.charAt(0) || "?"}</span>
              )}
            </div>
            <div className="flex flex-col gap-1">
              <div className="flex gap-2">
                <label className="flex items-center gap-1.5 text-[10px] text-warm-gray/40 hover:text-gold tracking-wider uppercase transition-colors border border-white/10 hover:border-gold/30 px-3 py-1.5 cursor-pointer">
                  <ImagePlus className="w-3 h-3" />
                  {newPhoto ? "Change Photo" : "Upload Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      pickPhoto(e.target.files?.[0], "new");
                      e.target.value = "";
                    }}
                  />
                </label>
                {newPhoto && (
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(newPhoto.url);
                      setNewPhoto(null);
                    }}
                    className="flex items-center gap-1.5 text-[10px] text-warm-gray/40 hover:text-red-400 tracking-wider uppercase transition-colors border border-white/10 px-3 py-1.5"
                  >
                    <ImageOff className="w-3 h-3" />
                    Remove
                  </button>
                )}
              </div>
              <p className="text-[10px] text-warm-gray/30">JPG, PNG or WebP · max 5 MB</p>
            </div>
          </div>
          {photoError && <p className="text-[11px] text-red-400">{photoError}</p>}
          <div className="flex gap-2">
            <button
              onClick={handleCreate}
              disabled={savingPhoto}
              className="flex items-center gap-1.5 px-4 py-2 bg-gold text-[#080909] text-[11px] font-medium tracking-wider uppercase hover:bg-gold-light transition-colors disabled:opacity-50"
            >
              {savingPhoto ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
            </button>
            <button
              onClick={() => {
                if (newPhoto) URL.revokeObjectURL(newPhoto.url);
                setNewPhoto(null);
                setAdding(false);
                setPhotoError(null);
              }}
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

// ── Staff Table ──

function StaffTable({
  staffList,
  barbers,
  onCreate,
  onUpdate,
  onActivate,
  onDeactivate,
  onDelete,
}: {
  staffList: any[];
  barbers: any[];
  onCreate: (fields: any) => void;
  onUpdate: (staffId: any, fields: any) => void;
  onActivate: (staffId: any) => void;
  onDeactivate: (staffId: any) => void;
  onDelete: (staffId: any) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "barber">("barber");
  const [newPassword, setNewPassword] = useState("");
  const [newBarberId, setNewBarberId] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState<Record<string, any>>({});

  const handleCreate = () => {
    if (!newName || !newEmail || !newPassword) return;
    onCreate({
      name: newName,
      email: newEmail,
      phone: newPhone || undefined,
      role: newRole,
      password: newPassword,
      barberId: newBarberId || undefined,
    });
    setNewName("");
    setNewEmail("");
    setNewPhone("");
    setNewRole("barber");
    setNewPassword("");
    setNewBarberId("");
    setAdding(false);
  };

  const startEdit = (s: any) => {
    setEditId(s._id);
    setEditFields({
      name: s.name,
      email: s.email,
      phone: s.phone ?? "",
      role: s.role,
      barberId: s.barberId ?? "",
      password: "",
    });
  };

  const saveEdit = () => {
    if (!editId) return;
    onUpdate(editId, {
      name: editFields.name,
      email: editFields.email,
      phone: editFields.phone || undefined,
      role: editFields.role,
      barberId: editFields.barberId || undefined,
      password: editFields.password || undefined,
    });
    setEditId(null);
    setEditFields({});
  };

  return (
    <div className="space-y-3">
      {staffList.map((s) => (
        <div key={s._id} className={`bg-[#111] border p-5 flex flex-col gap-4 ${s.active ? "border-white/5" : "border-white/5 opacity-50"}`}>
          {editId === s._id ? (
            /* Edit mode */
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-warm-gray/40 uppercase tracking-wider">Name</label>
                  <input
                    value={editFields.name}
                    onChange={(e) => setEditFields({ ...editFields, name: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-warm-gray/40 uppercase tracking-wider">Email</label>
                  <input
                    value={editFields.email}
                    onChange={(e) => setEditFields({ ...editFields, email: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-warm-gray/40 uppercase tracking-wider">Phone</label>
                  <input
                    value={editFields.phone}
                    onChange={(e) => setEditFields({ ...editFields, phone: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-warm-gray/40 uppercase tracking-wider">New Password (leave blank to keep)</label>
                  <input
                    type="password"
                    value={editFields.password}
                    onChange={(e) => setEditFields({ ...editFields, password: e.target.value })}
                    placeholder="••••••••"
                    className="w-full mt-1 px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-warm-gray/40 uppercase tracking-wider">Role</label>
                  <select
                    value={editFields.role}
                    onChange={(e) => setEditFields({ ...editFields, role: e.target.value })}
                    className="w-full mt-1 px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
                  >
                    <option value="barber">Barber</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                {editFields.role === "barber" && (
                  <div>
                    <label className="text-[10px] text-warm-gray/40 uppercase tracking-wider">Linked Barber</label>
                    <select
                      value={editFields.barberId}
                      onChange={(e) => setEditFields({ ...editFields, barberId: e.target.value })}
                      className="w-full mt-1 px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
                    >
                      <option value="">None</option>
                      {barbers.map((b) => (
                        <option key={b._id} value={b._id}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={saveEdit}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gold text-[#080909] text-[11px] font-medium tracking-wider uppercase hover:bg-gold-light transition-colors"
                >
                  <Save className="w-3 h-3" /> Save
                </button>
                <button
                  onClick={() => { setEditId(null); setEditFields({}); }}
                  className="px-4 py-2 text-[11px] text-warm-gray/40 hover:text-ivory tracking-wider uppercase transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            /* View mode */
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                <span className="font-display text-sm text-ivory/50">{s.name.charAt(0)}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-ivory text-sm font-medium">{s.name}</p>
                <p className="text-[11px] text-warm-gray/40">{s.email}</p>
                {s.barberName && (
                  <p className="text-[10px] text-gold/60 mt-0.5">Linked to: {s.barberName}</p>
                )}
              </div>
              <span className={`text-[9px] tracking-wider uppercase px-2 py-0.5 shrink-0 ${s.role === "admin" ? "text-gold bg-gold/10" : "text-blue-400 bg-blue-500/10"}`}>
                {s.role}
              </span>
              <span className={`text-[9px] tracking-wider uppercase px-2 py-0.5 shrink-0 ${s.active ? "text-green-400 bg-green-500/10" : "text-warm-gray/40 bg-white/5"}`}>
                {s.active ? "Active" : "Inactive"}
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => startEdit(s)}
                  className="text-[10px] text-warm-gray/40 hover:text-gold tracking-wider uppercase transition-colors px-2 py-1"
                >
                  Edit
                </button>
                <button
                  onClick={() => s.active ? onDeactivate(s._id) : onActivate(s._id)}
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
          )}
        </div>
      ))}

      {/* Add new staff */}
      {adding ? (
        <div className="bg-[#111] border border-gold/20 p-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Full name"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
            <input
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Email"
              type="email"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
            <input
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="Phone (optional)"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
            <input
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Password"
              type="password"
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as "admin" | "barber")}
              className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
            >
              <option value="barber">Barber</option>
              <option value="admin">Admin</option>
            </select>
            {newRole === "barber" && (
              <select
                value={newBarberId}
                onChange={(e) => setNewBarberId(e.target.value)}
                className="px-3 py-2 bg-[#0a0a0a] border border-white/5 text-ivory text-sm focus:border-gold/40 focus:outline-none"
              >
                <option value="">Link to barber profile (optional)</option>
                {barbers.map((b) => (
                  <option key={b._id} value={b._id}>{b.name}</option>
                ))}
              </select>
            )}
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
          Add Staff Member
        </button>
      )}
    </div>
  );
}
