'use client';
import { updateOwnInvestorProfile } from '@/actions/investors';
import { useTransition } from 'react';
import toast from 'react-hot-toast';
import Icon from '@/components/Icon';

export default function InvestorProfileClient({ investor, stats }) {
  const [isPending, startTransition] = useTransition();

  function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;

    startTransition(async () => {
      const result = await updateOwnInvestorProfile(new FormData(form));
      if (result?.success) {
        toast.success(result.message || 'Profile updated');
        form.reset();
        return;
      }
      toast.error(result?.error || 'Failed to update profile');
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#103456]">Profile Settings</h1>
        <p className="text-sm text-blue-400 mt-1">Manage your investor account information and password.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card">
          <p className="stat-label">Approved Investments</p>
          <p className="stat-value">{stats.approvedInvestments}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Total Invested</p>
          <p className="stat-value text-green-600">৳{stats.totalInvested.toLocaleString()}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Member Since</p>
          <p className="stat-value text-lg md:text-xl">{stats.memberSince}</p>
        </div>
      </div>

      <div className="card p-6">
        <form className="space-y-5" onSubmit={onSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="settings-label">Full Name</label>
              <input className="form-input" name="name" defaultValue={investor.name || ''} required />
            </div>
            <div>
              <label className="settings-label">Email</label>
              <input className="form-input bg-slate-50" defaultValue={investor.email || ''} disabled />
            </div>
            <div>
              <label className="settings-label">Phone</label>
              <input className="form-input" name="phone" defaultValue={investor.phone || ''} placeholder="+8801XXXXXXXXX" />
            </div>
            <div>
              <label className="settings-label">Address</label>
              <input className="form-input" name="address" defaultValue={investor.address || ''} placeholder="Enter your address" />
            </div>
          </div>

          <div className="border-t border-blue-100 pt-5">
            <p className="text-sm font-medium text-[#103456] mb-3">Change Password (optional)</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="settings-label">Current Password</label>
                <input className="form-input" name="currentPassword" type="password" placeholder="Current password" />
              </div>
              <div>
                <label className="settings-label">New Password</label>
                <input className="form-input" name="newPassword" type="password" placeholder="At least 6 characters" minLength={6} />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={isPending} className="btn-primary">
              <Icon className={`fas ${isPending ? 'fa-spinner fa-spin' : 'fa-save'}`}></Icon>
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

