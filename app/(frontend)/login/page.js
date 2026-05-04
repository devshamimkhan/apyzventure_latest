import LoginFormClient from '@/components/auth/LoginFormClient';

export default async function LoginPage() {

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f9ff] px-4 py-24">
      <div className="w-full max-w-sm">
        <LoginFormClient /> 
      </div>
    </div>
  );
}
