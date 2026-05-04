'use client';

import { submitContactForm } from '@/actions/contact-form';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import toast from 'react-hot-toast';
import { FaPaperPlane } from 'react-icons/fa6';

export default function ContactFormClient({ form }) {
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">
        {form.successMessage}
      </div>
    );
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(event) => {
        event.preventDefault();
        const htmlForm = event.currentTarget;
        const formData = new FormData(htmlForm);

        startTransition(async () => {
          const result = await submitContactForm({
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            subject: formData.get('subject'),
            message: formData.get('message'),
          });

          if (!result.ok) {
            toast.error(result.error || 'Failed to send message');
            return;
          }

          setSubmitted(true);
          htmlForm.reset();
          toast.success(form.successMessage);
        });
      }}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label className="mb-2 block font-medium text-gray-700">{form.firstNameLabel}</label>
          <input name="firstName" required className="form-input !rounded-2xl !px-5 !py-3" placeholder={form.firstNamePlaceholder} />
        </div>
        <div>
          <label className="mb-2 block font-medium text-gray-700">{form.lastNameLabel}</label>
          <input name="lastName" required className="form-input !rounded-2xl !px-5 !py-3" placeholder={form.lastNamePlaceholder} />
        </div>
      </div>

      <div>
        <label className="mb-2 block font-medium text-gray-700">{form.emailLabel}</label>
        <input name="email" type="email" required className="form-input !rounded-2xl !px-5 !py-3" placeholder={form.emailPlaceholder} />
      </div>

      <div>
        <label className="mb-2 block font-medium text-gray-700">{form.phoneLabel}</label>
        <input name="phone" type="tel" className="form-input !rounded-2xl !px-5 !py-3" placeholder={form.phonePlaceholder} />
      </div>

      <div>
        <label className="mb-2 block font-medium text-gray-700">{form.subjectLabel}</label>
        <select name="subject" required className="form-input !rounded-2xl !px-5 !py-3">
          <option value="">Select a subject</option>
          {form.subjectOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 block font-medium text-gray-700">{form.messageLabel}</label>
        <textarea name="message" required rows={6} className="form-input resize-none !rounded-2xl !px-5 !py-3" placeholder={form.messagePlaceholder} />
      </div>

      <div className="flex items-start">
        <input type="checkbox" required className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
        <label className="ml-3 text-sm text-gray-600">
          {form.termsPrefix}{' '}
          <Link href={form.termsHref} className="text-blue-600 hover:underline">{form.termsLabel}</Link>{' '}
          {form.privacyConnector}{' '}
          <Link href={form.privacyHref} className="text-blue-600 hover:underline">{form.privacyLabel}</Link>
        </label>
      </div>

      <button type="submit" disabled={isPending} className="btn-primary w-full justify-center !rounded-full !py-4 text-base disabled:cursor-not-allowed disabled:opacity-70">
        <FaPaperPlane />
        {isPending ? 'Sending...' : form.buttonLabel}
      </button>
    </form>
  );
}
