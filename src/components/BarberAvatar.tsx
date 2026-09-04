import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

/**
 * Displays a barber's profile photo from Convex file storage, with graceful
 * fallbacks: a legacy `avatarUrl` string if no stored photo exists, and an
 * initial-letter avatar if there is no photo at all.
 */
export function BarberAvatar({
  name,
  avatarUrl,
  avatarStorageId,
  className = "w-10 h-10",
  letterClassName = "text-sm",
}: {
  name: string;
  avatarUrl?: string | null;
  avatarStorageId?: Id<"_storage"> | null;
  className?: string;
  letterClassName?: string;
}) {
  const resolvedUrl = useQuery(
    api.barbers.getAvatarUrl,
    avatarStorageId ? { storageId: avatarStorageId } : "skip",
  );

  // Storage-backed photo wins; the legacy string URL is only used when no
  // stored photo exists. While the storage URL resolves, render an empty
  // circle to avoid flashing the fallback letter.
  const src = resolvedUrl ?? (avatarStorageId ? undefined : avatarUrl ?? undefined);
  const loadingPhoto = Boolean(avatarStorageId) && resolvedUrl === undefined;

  return (
    <div
      className={`${className} rounded-full bg-white/5 flex items-center justify-center shrink-0 overflow-hidden`}
    >
      {src ? (
        <img
          src={src}
          alt={`${name} profile photo`}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      ) : loadingPhoto ? null : (
        <span className={`font-display text-ivory/50 ${letterClassName}`}>
          {name.charAt(0)}
        </span>
      )}
    </div>
  );
}
