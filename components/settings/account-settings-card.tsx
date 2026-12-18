"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { useAuth } from "@/lib/auth/auth-context";
import { cn } from "@/lib/utils";

export interface AccountSettingsCardProps {
  isDemoMode?: boolean;
  onExitDemo?: () => void;
  onViewGuide: () => void;
  onSignOutClick: () => void;
  onHaptic: (type: "light" | "medium" | "heavy" | "warning") => void;
}

export function AccountSettingsCard({
  isDemoMode = false,
  onExitDemo,
  onViewGuide,
  onSignOutClick,
  onHaptic,
}: AccountSettingsCardProps) {
  const { user, username } = useAuth();
  const [supabase] = useState(() => createClientComponentClient());
  const [isAccountExpanded, setIsAccountExpanded] = useState(false);
  const [recoveryEmailState, setRecoveryEmailState] = useState(user?.user_metadata?.recovery_email || "");
  const [updatingEmail, setUpdatingEmail] = useState(false);
  const [emailMessage, setEmailMessage] = useState("");
  const [emailError, setEmailError] = useState("");

  const currentRecoveryEmail = user?.user_metadata?.recovery_email;
  const displayUsername = username || (user?.email ? user.email.replace(/@wrkout\.app$/, "") : "");

  useEffect(() => {
    if (currentRecoveryEmail) {
      setRecoveryEmailState(currentRecoveryEmail);
    }
  }, [currentRecoveryEmail]);

  const handleUpdateRecoveryEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailMessage("");
    setEmailError("");
    setUpdatingEmail(true);

    try {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!recoveryEmailState) {
        setEmailError("Enter a recovery email.");
        return;
      }
      if (!emailRegex.test(recoveryEmailState)) {
        setEmailError("Enter a valid email.");
        return;
      }

      const { error } = await supabase.auth.updateUser({
        data: { recovery_email: recoveryEmailState.trim().toLowerCase() },
      });

      if (error) {
        setEmailError(error.message);
      } else {
        setEmailMessage("Recovery email saved.");
      }
    } catch {
      setEmailError("Couldn't save email. Try again.");
    } finally {
      setUpdatingEmail(false);
    }
  };

  return (
    <div className="surface-card overflow-hidden transition-all duration-200" style={{ overflowAnchor: "none" }}>
      <div
        className="flex items-center justify-between gap-2 py-3 px-3.5 cursor-pointer select-none hover:bg-white/[0.025] transition-colors duration-150"
        onClick={() => {
          onHaptic("light");
          setIsAccountExpanded((prev) => !prev);
        }}
      >
        <span className="font-semibold text-zinc-100 text-[14px] tracking-[-0.01em] truncate min-w-0 flex-1">
          {isDemoMode && !user
            ? "Demo mode"
            : displayUsername
              ? `@${displayUsername}`
              : user?.email || "Account"}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-zinc-400 transition-transform duration-200 flex-shrink-0",
            isAccountExpanded && "rotate-180"
          )}
        />
      </div>

      <AnimatePresence initial={false}>
        {isAccountExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              height: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
              opacity: { duration: 0.22, ease: "easeInOut" },
            }}
            style={{ overflowAnchor: "none" }}
            className="overflow-hidden"
          >
            <div className="border-t border-zinc-800/80 p-3.5 space-y-4">
              {isDemoMode && !user ? (
                <div className="space-y-3">
                  <p className="text-[13px] text-zinc-400 leading-relaxed">
                    Sign in to save routines and sync across devices.
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/auth/signin"
                      className="btn-primary h-9 rounded-xl"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/auth/signup"
                      className="btn-secondary h-9 rounded-xl"
                    >
                      Create account
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <h3 className="section-label">Recovery email</h3>

                  <form onSubmit={handleUpdateRecoveryEmail} className="space-y-3 pt-0.5">
                    {emailMessage && (
                      <p className="text-xs text-emerald-400 font-medium bg-emerald-950/40 border border-emerald-900/50 px-3 py-2 rounded-xl animate-in fade-in duration-300">
                        {emailMessage}
                      </p>
                    )}
                    {emailError && (
                      <p className="text-xs text-[#e04848] font-medium bg-red-950/35 border border-red-900/45 px-3 py-2 rounded-xl animate-in fade-in duration-300">
                        {emailError}
                      </p>
                    )}

                    <div className="flex flex-row items-center gap-2">
                      <Input
                        id="settings-recovery-email"
                        type="email"
                        value={recoveryEmailState}
                        onChange={(e) => setRecoveryEmailState(e.target.value)}
                        placeholder="you@example.com"
                        required
                        className="h-9 min-w-0 rounded-xl border-zinc-800 bg-zinc-950/70 text-[13px] text-zinc-100 placeholder-zinc-500 focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600/50 flex-1 px-3 transition-colors"
                      />
                      <button
                        type="submit"
                        disabled={updatingEmail || recoveryEmailState === (currentRecoveryEmail || "")}
                        className="btn-secondary h-9 rounded-xl px-3.5 flex-shrink-0"
                      >
                        {updatingEmail ? "Saving..." : "Save"}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="space-y-2 pt-0.5">
                <h3 className="section-label">Actions</h3>
                <div className="grid grid-cols-2 gap-2.5 w-full">
                  <button
                    type="button"
                    className="btn-secondary w-full h-9 px-3 rounded-xl font-medium"
                    onClick={() => {
                      onHaptic("light");
                      onViewGuide();
                    }}
                  >
                    View guide
                  </button>
                  {isDemoMode && !user ? (
                    <button
                      type="button"
                      className="btn-secondary w-full h-9 px-3 rounded-xl font-medium text-zinc-300"
                      onClick={() => {
                        onHaptic("light");
                        onExitDemo?.();
                      }}
                    >
                      Exit demo
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="w-full h-9 px-3 rounded-xl bg-zinc-900/75 hover:bg-red-950/40 text-[#e04848] hover:text-[#f05252] transition-all duration-150 text-xs font-medium border border-zinc-800/90 hover:border-red-900/45 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset] active:scale-[0.98] cursor-pointer flex items-center justify-center"
                      onClick={() => {
                        onHaptic("warning");
                        onSignOutClick();
                      }}
                    >
                      Sign out
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
