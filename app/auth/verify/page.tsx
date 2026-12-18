'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { AuthLayout } from '@/components/auth/auth-layout';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

function VerifyEmailHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const token = searchParams.get('token');
        const type = searchParams.get('type');

        if (!token || type !== 'signup') {
          setStatus('error');
          setMessage('This link is invalid or expired.');
          return;
        }

        const { error } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: 'signup',
        });

        if (error) {
          setStatus('error');
          setMessage(error.message);
        } else {
          setStatus('success');
          setMessage('Email verified. Sign in to continue.');
        }
      } catch (error) {
        setStatus('error');
        setMessage('Verification failed. Try again.');
      }
    };

    verifyEmail();
  }, [searchParams]);

  const handleSignIn = () => {
    router.push('/auth/signin');
  };

  return (
    <div className="space-y-4">
      {status === 'loading' && (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/60 px-4 py-3.5 text-[0.9rem] text-zinc-300 sm:py-4 sm:text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
          <span>Verifying...</span>
        </div>
      )}

      {status === 'success' && (
        <Alert className="rounded-xl border border-emerald-900/55 bg-emerald-950/45 text-emerald-300 text-xs p-3">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {status === 'error' && (
        <Alert variant="destructive" className="rounded-xl border border-red-900/50 bg-red-950/35 text-[#e04848] text-xs p-3">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {status !== 'loading' && (
        <button
          type="button"
          onClick={handleSignIn}
          className="btn-primary h-10 w-full rounded-xl"
        >
          Sign in
        </button>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <AuthLayout
      title="Verify email"
      subtitle="Checking your link..."
      footerText=""
      footerLink=""
      footerLinkText=""
    >
      <Suspense fallback={<div className="flex items-center justify-center space-x-2"><Loader2 className="h-4 w-4 animate-spin" /><span>Verifying...</span></div>}>
        <VerifyEmailHandler />
      </Suspense>
    </AuthLayout>
  );
} 
