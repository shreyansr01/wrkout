"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { AuthLayout } from '@/components/auth/auth-layout';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Loader2, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { validatePassword } from '@/lib/auth/auth-utils';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasResetSession, setHasResetSession] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;

    const checkSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!isMounted) return;

      if (!session) {
        setError("This link is invalid or expired. Request a new one.");
      } else {
        setHasResetSession(true);
      }

      setCheckingSession(false);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session) {
        setError("");
        setHasResetSession(true);
        setCheckingSession(false);
      }
    });

    checkSession();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const passwordRequirements = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One number', met: /[0-9]/.test(password) },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");

    // Validate passwords match
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    // Validate password strength
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
    } else {
      sessionStorage.setItem('intentional_logout', 'true');
      await supabase.auth.signOut();
      setSuccess(true);
      setMessage("Your password has been updated.");
      setTimeout(() => router.push("/auth/signin"), 2000);
    }
    setLoading(false);
  };

  if (success) {
    return (
      <AuthLayout
        title="Password updated"
        subtitle="Your password has been changed."
        footerText=""
        footerLink=""
        footerLinkText=""
      >
        <div className="space-y-6 text-center">
          <div className="space-y-3.5 sm:space-y-4">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-900/55 bg-emerald-950/45 text-emerald-400 shadow-sm">
              <CheckCircle2 className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold tracking-tight text-white">Password updated</h2>
              <p className="text-xs text-zinc-400">
                Taking you to sign in...
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push('/auth/signin')}
            className="btn-primary h-10 w-full rounded-xl"
          >
            Sign in
          </button>
        </div>
      </AuthLayout>
    );
  }

  if (checkingSession) {
    return (
      <AuthLayout
        title="New password"
        subtitle="Verifying your reset link."
        footerText="Remember your password?"
        footerLink="/auth/signin"
        footerLinkText="Sign in"
      >
        <div className="flex items-center justify-center gap-3 rounded-xl border border-zinc-800/80 bg-zinc-950/60 px-4 py-4 text-xs text-zinc-300">
          <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
          <span>Verifying link...</span>
        </div>
      </AuthLayout>
    );
  }

  if (!hasResetSession) {
    return (
      <AuthLayout
        title="Link expired"
        subtitle="This reset link is invalid or has expired."
        footerText="Remember your password?"
        footerLink="/auth/signin"
        footerLinkText="Sign in"
      >
        <div className="space-y-5 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl border border-red-900/50 bg-red-950/40 text-[#e04848] shadow-sm">
            <AlertTriangle className="h-5 w-5" strokeWidth={2} />
          </div>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-[260px] mx-auto">
            {error || "This link has expired. Request a new one."}
          </p>
          <Link
            href="/auth/forgot-password"
            className="btn-primary h-10 w-full rounded-xl"
          >
            Request new link
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="New password"
      subtitle="Choose your new password."
      footerText="Remember your password?"
      footerLink="/auth/signin"
      footerLinkText="Sign in"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="destructive" className="rounded-xl border border-red-900/50 bg-red-950/35 text-[#e04848] text-xs p-3">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="space-y-3.5">
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-xs font-semibold text-zinc-300">
              New password
            </Label>
            <PasswordInput
              id="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="••••••••"
              disabled={loading}
            />
            <div className="mt-2 grid grid-cols-1 xs:grid-cols-2 gap-x-3 gap-y-1.5">
              {passwordRequirements.map((req, index) => (
                <div
                  key={index}
                  className={cn(
                    "flex items-center text-[11px] font-medium transition-colors duration-200",
                    req.met ? "text-emerald-400" : "text-zinc-500"
                  )}
                >
                  <CheckCircle2
                    className={cn(
                      "mr-1.5 h-3.5 w-3.5 flex-shrink-0 transition-colors duration-200",
                      req.met ? "text-emerald-400" : "text-zinc-600"
                    )}
                  />
                  <span className="truncate">{req.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirm" className="text-xs font-semibold text-zinc-300">
              Confirm password
            </Label>
            <PasswordInput
              id="confirm"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="••••••••"
              hasError={Boolean(password !== confirm && confirm)}
              disabled={loading}
            />
            {password !== confirm && confirm && (
              <p className="text-xs text-[#e04848] mt-1">
                Passwords don&apos;t match.
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary h-10 w-full rounded-xl mt-3"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-zinc-200" />
              Updating password...
            </>
          ) : (
            'Update password'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
