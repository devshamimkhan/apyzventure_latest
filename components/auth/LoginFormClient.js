'use client';

import { getSession, signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function LoginFormClient() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get('registered') === '1';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    const form = new FormData(event.target);
    const callbackUrl = searchParams.get('callbackUrl') || '';
    const result = await signIn('credentials', {
      identifier: form.get('identifier'),
      password: form.get('password'),
      redirect: false,
      callbackUrl: callbackUrl || undefined,
    });

    setLoading(false);
    if (result?.error) {
      setError('Invalid email/phone or password');
      return;
    }

    if (result?.url) {
      router.push(result.url);
      router.refresh();
      return;
    }

    const session = await getSession();
    const fallbackPath = session?.user?.role === 'Investor' ? '/investor/dashboard' : '/admin/dashboard';
    router.push(callbackUrl || fallbackPath);
    router.refresh();
  }

  return (
    <div className="card p-8">
      <h1 className="text-xl font-semibold text-[#103456] mb-1 text-center">Welcome back</h1>
      <p className="text-sm text-blue-400 mb-6 text-center">Sign in to your account</p>

      {registered ? (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
          Registration successful. Please sign in.
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">{error}</div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-blue-800 mb-1">Email or Phone</label>
          <input name="identifier" type="text" required className="form-input" placeholder="admin@example.com or +8801XXXXXXXXX" />
        </div>
        <div>
          <label className="block text-sm font-medium text-blue-800 mb-1">Password</label>
          <input name="password" type="password" required className="form-input" placeholder="********" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-2">
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <p className="text-center text-sm text-blue-500 mt-5">
        New investor?{' '}
        <Link href="/register" className="text-blue-700 font-medium hover:underline">Create account</Link>
      </p>
    </div>
  );
}
