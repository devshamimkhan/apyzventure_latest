'use client';

import { useState, useTransition } from 'react';
import toast from 'react-hot-toast';

import { subscribeToNewsletter } from '@/actions/newsletter-subscribers';

export default function NewsletterSection({ newsletter }) {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubscribe() {
    if (!email.trim()) {
      toast.error('Enter your email address');
      return;
    }

    startTransition(async () => {
      const result = await subscribeToNewsletter(email);
      if (!result?.ok) {
        toast.error(result?.error || 'Subscription failed');
        return;
      }

      toast.success(result?.message || 'Subscribed');
      setDone(true);
      setEmail('');
    });
  }

  return (
    <section className="relative overflow-hidden bg-linear-to-r from-blue-800 to-indigo-600 px-6 py-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.06),transparent_50%)]" />

      <div className="relative mx-auto max-w-3xl text-center">
        <h2 className="mb-3 text-balance text-4xl font-semibold tracking-tight text-white"
          dangerouslySetInnerHTML={{ __html: newsletter.title }}
        />
        <p className="mb-9 text-base leading-7 text-white/70 sm:text-lg"
          dangerouslySetInnerHTML={{ __html: newsletter.description }}
        />

        {done ? (
          <div className="rounded-2xl bg-white/15 px-7 py-5 text-base font-bold text-white"
            dangerouslySetInnerHTML={{ __html: newsletter.successMessage }}
          />
        ) : (
          <form
            suppressHydrationWarning
            onSubmit={(event) => {
              event.preventDefault();
              handleSubscribe();
            }}
            className="mx-auto flex w-full max-w-2xl items-center gap-3"
          >
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={newsletter.placeholder}
              autoComplete="off"
              data-lpignore="true"
              data-form-type="other"
              data-1p-ignore="true"
              className="min-w-0 flex-1 rounded-full border-0 bg-white px-5 py-3.5 text-sm text-slate-950 outline-none"
            />
            <button
              type="submit"
              disabled={isPending}
              className="shrink-0 rounded-full bg-white px-5 py-3.5 text-sm font-extrabold text-blue-600 transition-transform duration-200 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-80 sm:px-8"
            >
              {isPending ? 'Subscribing...' : newsletter.buttonLabel}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
