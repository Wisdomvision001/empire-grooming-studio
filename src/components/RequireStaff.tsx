import { Loader2, Lock } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useStaffAuth } from "@/hooks/use-staff-auth";

export function RequireStaff({
  children,
  adminOnly = false,
}: {
  children: ReactNode;
  adminOnly?: boolean;
}) {
  const { staff, isLoading, isAdmin } = useStaffAuth();

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080909]">
        <Loader2 className="w-6 h-6 animate-spin text-gold/40" />
      </main>
    );
  }

  if (!staff) {
    return <Navigate to="/staff-login" replace />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/employee" replace />;
  }

  return <>{children}</>;
}
