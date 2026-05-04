'use client';

import { registerInvestor } from '@/actions/investors';
import Icon from '@/components/Icon';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import toast from 'react-hot-toast';

export default function RegisterFormClient() {
  const [isPending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get('password') || '');
    const confirmPassword = String(formData.get('confirmPassword') || '');

    if (password !== confirmPassword) {
      toast.error('Password and confirm password do not match');
      return;
    }

    startTransition(async () => {
      const result = await registerInvestor(formData);
      if (result?.error) {
        toast.error(result.error);
        return;
      }

      router.replace('/login?registered=1');
    });
  }

  return (
    <div className="card p-8">
      <h1 className="text-xl font-semibold text-[#103456] mb-1 text-center">Investor Registration</h1>
      <p className="text-sm text-blue-400 mb-6 text-center">Create your investor account</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-blue-800 mb-1">Full Name *</label>
            <input name="name" required className="form-input" placeholder="Enter your full name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-800 mb-1">Phone *</label>
            <input name="phone" required className="form-input" placeholder="+8801XXXXXXXXX" />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-800 mb-1">Email *</label>
            <input name="email" type="email" required className="form-input" placeholder="you@example.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-800 mb-1">Password *</label>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                className="form-input pr-10"
                placeholder="Minimum 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-400 hover:text-blue-600"
              >
                <Icon className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-blue-800 mb-1">Confirm Password *</label>
            <div className="relative">
              <input
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                required
                minLength={6}
                className="form-input pr-10"
                placeholder="Re-enter password"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-400 hover:text-blue-600"
              >
                <Icon className={`fas ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
              </button>
            </div>
          </div>
        </div>

        <button type="submit" disabled={isPending} className="btn-primary w-full justify-center py-2.5 mt-2">
          {isPending ? 'Creating Account...' : 'Register as Investor'}
        </button>
      </form>

      <p className="text-center text-sm text-blue-500 mt-5">
        Already have an account?{' '}
        <Link href="/login" className="text-blue-700 font-medium hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
