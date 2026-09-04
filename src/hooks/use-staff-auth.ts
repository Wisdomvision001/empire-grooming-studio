import { useState, useCallback, useEffect } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

interface StaffSession {
  staffId: Id<"staff">;
  name: string;
  email: string;
  role: "admin" | "barber";
  barberId?: Id<"barbers">;
}

const STORAGE_KEY = "empire_staff_session";

export function useStaffAuth() {
  const [staff, setStaff] = useState<StaffSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const loginMutation = useMutation(api.staff.login);

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as StaffSession;
        setStaff(parsed);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const result = await loginMutation({ email, password });
      const session: StaffSession = {
        staffId: result.staffId,
        name: result.name,
        email: result.email,
        role: result.role,
        barberId: result.barberId,
      };
      setStaff(session);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      return session;
    },
    [loginMutation],
  );

  const logout = useCallback(() => {
    setStaff(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return {
    staff,
    isLoading,
    isAuthenticated: staff !== null,
    isAdmin: staff?.role === "admin",
    isBarber: staff?.role === "barber",
    login,
    logout,
  };
}
