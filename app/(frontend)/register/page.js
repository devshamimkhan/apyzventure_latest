import RegisterFormClient from '@/components/auth/RegisterFormClient';

export default async function RegisterPage() {

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f9ff] px-4 py-24">
      <div className="w-full max-w-lg">
        <RegisterFormClient />
      </div>
    </div>
  );
}
