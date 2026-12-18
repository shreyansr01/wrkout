'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth/auth-context';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2, User, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';
import { createWorkoutWithDefaults } from '@/lib/supabase-data';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { createPseudoEmail, normalizeUsername, validatePassword, validateUsername } from '@/lib/auth/auth-utils';

export function SignUpForm() {
  const [username, setUsername] = useState('');
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { signUp, signIn } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate username
    const usernameError = validateUsername(username);
    if (usernameError) {
      setError(usernameError);
      return;
    }

    // Validate recovery email (optional)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const trimmedRecoveryEmail = recoveryEmail.trim().toLowerCase();
    if (trimmedRecoveryEmail && !emailRegex.test(trimmedRecoveryEmail)) {
      setError('Enter a valid recovery email.');
      return;
    }

    // Validate passwords match
    if (password !== confirmPassword) {
      setError("Passwords don't match.");
      return;
    }

    // Validate password strength
    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setIsLoading(true);

    try {
      const normalizedUsername = normalizeUsername(username);
      const pseudoEmail = createPseudoEmail(normalizedUsername);
      
      const { error } = await signUp(
        pseudoEmail,
        password,
        normalizedUsername,
        trimmedRecoveryEmail || undefined
      );
      if (error) {
        setError(error.message);
        return;
      }
      
      const { error: signInError, data: signInData } = await signIn(pseudoEmail, password);
      if (signInError) {
        setError(signInError.message);
        return;
      }
      
      if (signInData && signInData.user) {
        try {
          const supabase = createClientComponentClient();
          await createWorkoutWithDefaults(supabase, signInData.user.id, 'PPL Split');
          localStorage.setItem(`default-routine-seeded-${signInData.user.id}`, 'true');
        } catch (seedError) {
          console.error('Default routine creation on sign-up failed:', seedError);
        }
      }
      
      router.push('/');
    } catch (err) {
      setError("Couldn't create account. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const passwordRequirements = [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One number', met: /[0-9]/.test(password) },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-[18px] sm:space-y-5">
      {error && (
        <Alert variant="destructive" className="rounded-xl border border-red-900/50 bg-red-950/35 text-[#e04848] text-xs p-3">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-3.5">
        <div className="space-y-1.5">
          <Label htmlFor="username" className="text-xs font-semibold text-zinc-300">
            Username <span className="text-red-400">*</span>
          </Label>
          <div className="relative w-full group">
            <Input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoComplete="username"
              placeholder="Username"
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-900/80 pl-9 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600/50 transition-all"
              disabled={isLoading}
            />
            <div className="absolute left-0 top-0 h-full flex items-center pointer-events-none">
              <User className="h-4 w-4 ml-3 text-zinc-500 group-focus-within:text-zinc-300 transition-colors duration-200" />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="recoveryEmail" className="text-xs font-semibold text-zinc-300">
            Recovery email
          </Label>
          <div className="relative w-full group">
            <Input
              id="recoveryEmail"
              type="email"
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
              autoComplete="email"
              placeholder="you@example.com"
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-900/80 pl-9 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600/50 transition-all"
              disabled={isLoading}
            />
            <div className="absolute left-0 top-0 h-full flex items-center pointer-events-none">
              <Mail className="h-4 w-4 ml-3 text-zinc-500 group-focus-within:text-zinc-300 transition-colors duration-200" />
            </div>
          </div>
          <p className="text-[11px] text-zinc-500 leading-4">
            Optional, for password resets.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs font-semibold text-zinc-300">
            Password <span className="text-red-400">*</span>
          </Label>
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            placeholder="••••••••"
            disabled={isLoading}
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
          <Label htmlFor="confirmPassword" className="text-xs font-semibold text-zinc-300">
            Confirm password <span className="text-red-400">*</span>
          </Label>
          <PasswordInput
            id="confirmPassword"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            placeholder="••••••••"
            hasError={Boolean(password !== confirmPassword && confirmPassword)}
            disabled={isLoading}
          />
          {password !== confirmPassword && confirmPassword && (
            <p className="text-xs text-[#e04848] mt-1">
              Passwords don&apos;t match.
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="btn-primary h-10 w-full rounded-xl mt-3"
        disabled={isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-zinc-200" />
            Creating account...
          </>
        ) : (
          'Create account'
        )}
      </button>
    </form>
  );
}
