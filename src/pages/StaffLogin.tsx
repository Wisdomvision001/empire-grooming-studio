import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Crown, Loader2, Mail, Lock } from "lucide-react";
import { useStaffAuth } from "@/hooks/use-staff-auth";

export default function StaffLoginPage() {
  const { login, isAuthenticated, isAdmin } = useStaffAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already logged in
  if (isAuthenticated) {
    navigate(isAdmin ? "/admin" : "/employee", { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsLoading(true);
    setError(null);
    try {
      const session = await login(email, password);
      navigate(session.role === "admin" ? "/admin" : "/employee");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080909] flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8 group">
          <Crown className="w-6 h-6 text-gold" strokeWidth={1.5} />
          <span className="font-display text-2xl font-semibold tracking-[0.15em] text-ivory">
            EMPIRE
          </span>
        </Link>

        {/* Card */}
        <div className="bg-[#111] border border-white/5 p-8">
          <h1 className="font-display text-xl text-ivory tracking-wide text-center mb-1">
            Staff Portal
          </h1>
          <p className="text-[12px] text-warm-gray/40 text-center mb-8 tracking-wider uppercase">
            Sign in to your account
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="text-[11px] text-warm-gray/50 tracking-wider uppercase block mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray/30" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@empirebarber.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0a0a0a] border border-white/5 text-ivory text-sm placeholder:text-warm-gray/20 focus:border-gold/40 focus:outline-none transition-colors"
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-[11px] text-warm-gray/50 tracking-wider uppercase block mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warm-gray/30" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-[#0a0a0a] border border-white/5 text-ivory text-sm placeholder:text-warm-gray/20 focus:border-gold/40 focus:outline-none transition-colors"
                  disabled={isLoading}
                  required
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || !email || !password}
              className={`w-full py-3 text-[12px] tracking-[0.15em] uppercase font-medium transition-all duration-300 ${
                !isLoading && email && password
                  ? "bg-gold text-[#080909] hover:bg-gold-light cursor-pointer"
                  : "bg-white/5 text-warm-gray/30 cursor-not-allowed"
              }`}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-white/5 text-center">
            <Link
              to="/"
              className="text-[11px] text-warm-gray/30 hover:text-gold tracking-wider uppercase transition-colors"
            >
              ← Back to Empire
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
