'use client';
import Icon from '@/components/Icon';

import { useMemo, useRef, useState, useTransition } from 'react';
import { createAdminUser, deleteAdminUser, saveSettings, updateAdminUser } from '@/actions/settings';
import { createBankAccount, deleteBankAccount, updateBankAccount } from '@/actions/bankAccounts';
import MediaPickerModal from '@/components/media/MediaPickerModal';
import toast from 'react-hot-toast';

function Modal({ open, title, onClose, children, boxClassName = '' }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal-box !max-w-[500px] ${boxClassName}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-[#103456]">{title}</h3>
          <button className="text-gray-400 hover:text-gray-600" onClick={onClose}>
            <Icon className="fas fa-times text-xl"></Icon>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export default function SettingsClient({ settings, users, bankAccounts: initialBankAccounts = [] }) {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef(null);

  const [showLogoLibrary, setShowLogoLibrary] = useState(false);
  const [showCreateUserModal, setShowCreateUserModal] = useState(false);
  const [showEditUserModal, setShowEditUserModal] = useState(false);
  const [showDeleteUserModal, setShowDeleteUserModal] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [managedUsers, setManagedUsers] = useState(users || []);

  const [logoUrl, setLogoUrl] = useState(settings.logo || '');
  const [bankAccounts, setBankAccounts] = useState(initialBankAccounts);
  const [editingBankId, setEditingBankId] = useState(null);

  const recentUsers = useMemo(() => managedUsers.slice(0, 5), [managedUsers]);

  function onReset() {
    window.location.reload();
  }

  function onSaveAll(e) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveSettings(new FormData(formRef.current));
      if (res.success) toast.success('Settings saved');
      else toast.error(res.error || 'Failed to save settings');
    });
  }

  function onCreateUser(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    startTransition(async () => {
      const res = await createAdminUser(new FormData(formEl));
      if (res.success) {
        toast.success('User created');
        setShowCreateUserModal(false);
        formEl.reset();
        if (res.user) {
          setManagedUsers((prev) => [res.user, ...prev]);
        }
      } else {
        toast.error(res.error || 'Failed to create user');
      }
    });
  }

  function onAddBank(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    startTransition(async () => {
      const form = new FormData(formEl);
      const res = editingBankId
        ? await updateBankAccount(editingBankId, form)
        : await createBankAccount(form);

      if (!res.success) {
        toast.error(res.error || 'Failed to save bank account');
        return;
      }

      if (res.account) {
        setBankAccounts((prev) => {
          if (!editingBankId) return [res.account, ...prev];
          return prev.map((item) => (item._id === res.account._id ? res.account : item));
        });
      }

      setShowBankModal(false);
      setEditingBankId(null);
      toast.success(editingBankId ? 'Bank account updated' : 'Bank account added');
    });
  }

  function onEditBank(id) {
    setEditingBankId(id);
    setShowBankModal(true);
  }

  function onDeleteBank(id) {
    startTransition(async () => {
      const res = await deleteBankAccount(id);
      if (!res.success) {
        toast.error(res.error || 'Failed to delete bank account');
        return;
      }
      setBankAccounts((prev) => prev.filter((item) => item._id !== (res.accountId || id)));
      toast.success('Bank account deleted');
    });
  }

  function openEditUser(user) {
    setSelectedUser(user);
    setShowEditUserModal(true);
  }

  function openDeleteUser(user) {
    setSelectedUser(user);
    setShowDeleteUserModal(true);
  }

  function onEditUser(e) {
    e.preventDefault();
    const formEl = e.currentTarget;
    if (!selectedUser?._id) return;
    startTransition(async () => {
      const res = await updateAdminUser(selectedUser._id, new FormData(formEl));
      if (res.success) {
        toast.success('User updated');
        setShowEditUserModal(false);
        setSelectedUser(null);
        if (res.user) {
          setManagedUsers((prev) => prev.map((u) => (u._id === res.user._id ? res.user : u)));
        }
      } else {
        toast.error(res.error || 'Failed to update user');
      }
    });
  }

  function onDeleteUser() {
    if (!selectedUser?._id) return;
    const deletingUserId = selectedUser._id;
    startTransition(async () => {
      const res = await deleteAdminUser(deletingUserId);
      if (res.success) {
        toast.success('User deleted');
        setShowDeleteUserModal(false);
        setSelectedUser(null);
        setManagedUsers((prev) => prev.filter((u) => u._id !== (res.userId || deletingUserId)));
      } else {
        toast.error(res.error || 'Failed to delete user');
      }
    });
  }

  return (
    <div>
      <form ref={formRef} onSubmit={onSaveAll} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold text-[#103456] tracking-tight">Admin Settings</h1>
            <p className="text-sm text-blue-500 mt-1 flex items-center gap-2">
              <Icon className="fas fa-shield-alt"></Icon> System configuration
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReset}
              className="bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm transition"
            >
              <Icon className="fas fa-undo-alt"></Icon> Reset
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm transition"
            >
              <Icon className="fas fa-save"></Icon> {isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>

        <div className="space-y-6">
          <section className="bg-white rounded-2xl border border-[#d4e2fc] p-6">
            <h3 className="flex items-center text-[1.1rem] font-semibold text-[#1a304c] mb-5 pb-3 border-b border-[#d4e2fc]">
              <Icon className="fas fa-globe text-blue-500 mr-2"></Icon> Site Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="settings-label">Site Name</label>
                <input name="siteName" defaultValue={settings.siteName || 'ApyzVenture'} className="form-input" placeholder="Enter site name" />
              </div>
              <div>
                <label className="settings-label">Site Logo</label>
                <input type="hidden" name="logo" value={logoUrl} readOnly />
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-600 to-blue-400 text-white flex items-center justify-center shadow-sm overflow-hidden">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Site logo" className="h-full w-full object-cover" />
                    ) : (
                      <Icon className="fas fa-chart-pie"></Icon>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLogoLibrary(true)}
                    className="flex items-center bg-white border border-blue-200 hover:bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-sm font-medium transition"
                  >
                    <Icon className="fas fa-upload mr-2"></Icon> Upload Logo
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-2">Recommended size: 200x200px. Max file size: 2MB</p>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-[#d4e2fc] p-6">
            <h3 className="flex items-center text-[1.1rem] font-semibold text-[#1a304c] mb-5 pb-3 border-b border-[#d4e2fc]">
              <Icon className="fas fa-envelope text-blue-500 mr-2"></Icon> Email Settings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="settings-label">Contact Form Recipient Email</label>
                <input
                  name="contactEmail"
                  type="email"
                  defaultValue={settings.contactEmail || ''}
                  className="form-input"
                  placeholder="messages@example.com"
                />
                <p className="text-xs text-gray-400 mt-2">Contact form submissions will be delivered to this address.</p>
              </div>
              <div className="md:col-span-2">
                <label className="settings-label">Resend API Key</label>
                <input
                  name="resendApiKey"
                  type="password"
                  defaultValue={settings.resendApiKey || ''}
                  className="form-input"
                  placeholder="re_..."
                />
              </div>
              <div className="md:col-span-2">
                <label className="settings-label">Sender Email / From Address</label>
                <input
                  name="resendFrom"
                  defaultValue={settings.resendFrom || ''}
                  className="form-input"
                  placeholder="Your Site <onboarding@resend.dev>"
                />
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-4">Admin Settings values are used first. Environment variables remain supported as fallback.</p>
          </section>

          <section className="bg-white rounded-2xl border border-[#d4e2fc] p-6">
            <h3 className="flex items-center text-[1.1rem] font-semibold text-[#1a304c] mb-5 pb-3 border-b border-[#d4e2fc]">
              <Icon className="fas fa-user-plus text-blue-500 mr-2"></Icon> User Management
            </h3>
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setShowCreateUserModal(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition"
              >
                <Icon className="fas fa-plus-circle"></Icon> Create New Admin User
              </button>

              <div className="border-t border-blue-100 pt-4">
                <p className="text-xs text-blue-500 mb-2">Recent Admin Users</p>
                <div className="space-y-2">
                  {recentUsers.length === 0 && (
                    <div className="p-2 bg-blue-50 rounded-lg text-sm text-blue-500">No admin users found</div>
                  )}
                  {recentUsers.map((u) => (
                    <div key={u._id} className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                      <div>
                        <span className="font-medium">{u.name}</span>
                        <span className="text-xs text-blue-500 ml-2">{u.role}</span>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => openEditUser(u)} className="text-blue-600 hover:bg-blue-100 p-1 rounded"><Icon className="fas fa-edit"></Icon></button>
                        <button type="button" onClick={() => openDeleteUser(u)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Icon className="fas fa-trash"></Icon></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-[#d4e2fc] p-6">
            <h3 className="flex items-center text-[1.1rem] font-semibold text-[#1a304c] mb-5 pb-3 border-b border-[#d4e2fc]">
              <Icon className="fas fa-university text-blue-500 mr-2"></Icon> Payment Gateway &amp; Bank Accounts
            </h3>
            <div className="space-y-4">
              {bankAccounts.length === 0 && (
                <div className="p-3 rounded-xl bg-blue-50 text-sm text-blue-600 border border-blue-100">
                  No bank accounts added yet.
                </div>
              )}

              {bankAccounts.map((bank, idx) => (
                <div key={bank._id || `${bank.bankName}-${idx}`} className="bg-[#f8fcff] rounded-2xl p-4 border border-[#d4e2fc]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">{bank.bankType === 'escrow' ? 'Investment Escrow Account' : idx === 0 ? 'Primary Business Account' : `Bank Account ${idx + 1}`}</span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => onEditBank(bank._id)} className="text-blue-600 hover:bg-blue-100 p-1 rounded"><Icon className="fas fa-edit"></Icon></button>
                      <button type="button" onClick={() => onDeleteBank(bank._id)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Icon className="fas fa-trash"></Icon></button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    <div><span className="text-blue-500">Bank:</span> {bank.bankName || '-'}</div>
                    <div><span className="text-blue-500">Account Name:</span> {bank.bankHolder || '-'}</div>
                    <div><span className="text-blue-500">Account No:</span> {bank.bankAccount || '-'}</div>
                    <div><span className="text-blue-500">Branch:</span> {bank.bankBranch || '-'}</div>
                    <div><span className="text-blue-500">Routing:</span> {bank.bankRoutingNumber || '-'}</div>
                  </div>
                </div>
              ))}

                <button
                  type="button"
                  onClick={() => {
                  setEditingBankId(null);
                  setShowBankModal(true);
                }}
                className="w-full border border-blue-200 hover:bg-blue-50 text-blue-700 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition"
              >
                <Icon className="fas fa-plus-circle"></Icon> Add New Bank Account
              </button>
            </div>
          </section>
        </div>
      </form>



      <Modal
        open={showCreateUserModal}
        onClose={() => setShowCreateUserModal(false)}
        title="Create New Admin User"
        boxClassName="!max-w-[840px]"
      >
        <form onSubmit={onCreateUser}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="settings-label">Full Name</label>
              <input type="text" name="name" className="form-input" placeholder="Enter full name" required />
            </div>
            <div>
              <label className="settings-label">Email Address</label>
              <input type="email" name="email" className="form-input" placeholder="Enter email address" required />
            </div>
            <div>
              <label className="settings-label">Phone Number</label>
              <input type="tel" name="phone" className="form-input" placeholder="Enter phone number" required />
            </div>
            <div>
              <label className="settings-label">Password</label>
              <input type="password" name="password" className="form-input" placeholder="Enter password" required />
            </div>
            <div>
              <label className="settings-label">Role</label>
              <select name="role" className="form-input">
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Author">Editor</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 mt-5">
            <button type="submit" disabled={isPending} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-medium">
              {isPending ? 'Creating...' : 'Create User'}
            </button>
            <button type="button" className="flex-1 border border-blue-300 hover:bg-blue-50 py-2.5 rounded-xl font-medium" onClick={() => setShowCreateUserModal(false)}>
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={showEditUserModal}
        onClose={() => {
          setShowEditUserModal(false);
          setSelectedUser(null);
        }}
        title="Edit Admin User"
        boxClassName="!max-w-[840px]"
      >
        <form onSubmit={onEditUser}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="settings-label">Full Name</label>
              <input type="text" name="name" defaultValue={selectedUser?.name || ''} className="form-input" placeholder="Enter full name" required />
            </div>
            <div>
              <label className="settings-label">Email Address</label>
              <input type="email" name="email" defaultValue={selectedUser?.email || ''} className="form-input" placeholder="Enter email address" required />
            </div>
            <div>
              <label className="settings-label">Phone Number</label>
              <input type="tel" name="phone" defaultValue={selectedUser?.phone || ''} className="form-input" placeholder="Enter phone number" />
            </div>
            <div>
              <label className="settings-label">New Password (Optional)</label>
              <input type="password" name="password" className="form-input" placeholder="Leave blank to keep existing password" />
            </div>
            <div>
              <label className="settings-label">Role</label>
              <select name="role" className="form-input" defaultValue={selectedUser?.role || 'Manager'}>
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="Author">Editor</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-5">
            <button type="submit" disabled={isPending} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-medium">
              {isPending ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              className="flex-1 border border-blue-300 hover:bg-blue-50 py-2.5 rounded-xl font-medium"
              onClick={() => {
                setShowEditUserModal(false);
                setSelectedUser(null);
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={showDeleteUserModal}
        onClose={() => {
          setShowDeleteUserModal(false);
          setSelectedUser(null);
        }}
        title="Delete Admin User"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete <strong>{selectedUser?.name}</strong>?
          </p>
          <div className="flex gap-3">
            <button type="button" disabled={isPending} onClick={onDeleteUser} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-medium">
              {isPending ? 'Deleting...' : 'Delete'}
            </button>
            <button
              type="button"
              className="flex-1 border border-blue-300 hover:bg-blue-50 py-2.5 rounded-xl font-medium"
              onClick={() => {
                setShowDeleteUserModal(false);
                setSelectedUser(null);
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={showBankModal}
        onClose={() => {
          setShowBankModal(false);
          setEditingBankId(null);
        }}
        title={editingBankId === null ? 'Add New Bank Account' : 'Edit Bank Account'}
        boxClassName="!max-w-[920px]"
      >
        <form key={`bank-form-${editingBankId ?? 'new'}`} onSubmit={onAddBank}>
          {(() => {
            const editingBank = editingBankId ? bankAccounts.find((item) => item._id === editingBankId) : null;
            return (
              <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="settings-label">Bank Name</label>
              <select className="form-input" name="newBankName" required defaultValue={editingBank?.bankName || ''}>
                <option value="">Select a bank</option>
                <option value="AB Bank">AB Bank</option>
                <option value="Agrani Bank">Agrani Bank</option>
                <option value="Al-Arafah Islami Bank">Al-Arafah Islami Bank</option>
                <option value="Bangladesh Commerce Bank">Bangladesh Commerce Bank</option>
                <option value="Bangladesh Development Bank">Bangladesh Development Bank</option>
                <option value="Bangladesh Krishi Bank">Bangladesh Krishi Bank</option>
                <option value="BASIC Bank">BASIC Bank</option>
                <option value="Bank Alfalah">Bank Alfalah</option>
                <option value="Bank Asia">Bank Asia</option>
                <option value="Bengal Commercial Bank">Bengal Commercial Bank</option>
                <option value="BRAC Bank">BRAC Bank</option>
                <option value="Citibank N.A.">Citibank N.A.</option>
                <option value="Citizens Bank">Citizens Bank</option>
                <option value="City Bank">City Bank</option>
                <option value="Commercial Bank of Ceylon">Commercial Bank of Ceylon</option>
                <option value="Community Bank Bangladesh">Community Bank Bangladesh</option>
                <option value="Dhaka Bank">Dhaka Bank</option>
                <option value="Dutch-Bangla Bank">Dutch-Bangla Bank</option>
                <option value="Eastern Bank">Eastern Bank</option>
                <option value="EXIM Bank">EXIM Bank</option>
                <option value="First Security Islami Bank">First Security Islami Bank</option>
                <option value="Global Islami Bank">Global Islami Bank</option>
                <option value="Habib Bank">Habib Bank</option>
                <option value="HSBC">HSBC</option>
                <option value="ICB Islamic Bank">ICB Islamic Bank</option>
                <option value="IFIC Bank">IFIC Bank</option>
                <option value="Islami Bank Bangladesh">Islami Bank Bangladesh</option>
                <option value="Jamuna Bank">Jamuna Bank</option>
                <option value="Janata Bank">Janata Bank</option>
                <option value="Meghna Bank">Meghna Bank</option>
                <option value="Mercantile Bank">Mercantile Bank</option>
                <option value="Midland Bank">Midland Bank</option>
                <option value="Modhumoti Bank">Modhumoti Bank</option>
                <option value="Mutual Trust Bank">Mutual Trust Bank</option>
                <option value="National Bank">National Bank</option>
                <option value="National Credit & Commerce Bank">National Credit & Commerce Bank</option>
                <option value="National Bank of Pakistan">National Bank of Pakistan</option>
                <option value="NRB Bank">NRB Bank</option>
                <option value="NRB Commercial Bank">NRB Commercial Bank</option>
                <option value="ONE Bank">ONE Bank</option>
                <option value="Padma Bank">Padma Bank</option>
                <option value="Premier Bank">Premier Bank</option>
                <option value="Prime Bank">Prime Bank</option>
                <option value="Probashi Kallyan Bank">Probashi Kallyan Bank</option>
                <option value="Pubali Bank">Pubali Bank</option>
                <option value="Rajshahi Krishi Unnayan Bank">Rajshahi Krishi Unnayan Bank</option>
                <option value="Rupali Bank">Rupali Bank</option>
                <option value="SBAC Bank">SBAC Bank</option>
                <option value="Shahjalal Islami Bank">Shahjalal Islami Bank</option>
                <option value="Shimanto Bank">Shimanto Bank</option>
                <option value="Social Islami Bank">Social Islami Bank</option>
                <option value="Sonali Bank">Sonali Bank</option>
                <option value="South Bangla Agriculture & Commerce Bank">South Bangla Agriculture & Commerce Bank</option>
                <option value="Southeast Bank">Southeast Bank</option>
                <option value="Standard Bank">Standard Bank</option>
                <option value="Standard Chartered">Standard Chartered</option>
                <option value="State Bank of India">State Bank of India</option>
                <option value="Trust Bank">Trust Bank</option>
                <option value="Union Bank">Union Bank</option>
                <option value="United Commercial Bank">United Commercial Bank</option>
                <option value="Uttara Bank">Uttara Bank</option>
                <option value="Woori Bank">Woori Bank</option>
              </select>
              <p className="text-xs text-blue-400 mt-1">All Bangladeshi banks included</p>
            </div>
            <div>
              <label className="settings-label">Account Number</label>
              <input type="text" className="form-input" name="newBankAccount" placeholder="Enter account number" required defaultValue={editingBank?.bankAccount || ''} />
            </div>
            <div>
              <label className="settings-label">Account Holder Name</label>
              <input type="text" className="form-input" name="newBankHolder" placeholder="Enter account holder name" required defaultValue={editingBank?.bankHolder || ''} />
            </div>
            <div>
              <label className="settings-label">Branch</label>
              <input type="text" className="form-input" name="newBankBranch" placeholder="Enter branch name" required defaultValue={editingBank?.bankBranch || ''} />
            </div>
            <div>
              <label className="settings-label">Routing Number</label>
              <input type="text" className="form-input" name="newBankRouting" placeholder="Enter routing number" required defaultValue={editingBank?.bankRoutingNumber || ''} />
            </div>
            <div>
              <label className="settings-label">Account Type</label>
              <select className="form-input" name="newBankType" defaultValue={editingBank?.bankType || 'business'}>
                <option value="savings">Savings</option>
                <option value="current">Current</option>
                <option value="business">Business</option>
                <option value="escrow">Escrow</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button type="submit" disabled={isPending} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-medium">
              {isPending ? 'Saving...' : editingBankId === null ? 'Add Bank Account' : 'Save Bank Changes'}
            </button>
            <button
              type="button"
              className="flex-1 border border-blue-300 hover:bg-blue-50 py-2.5 rounded-xl font-medium"
              onClick={() => {
                setShowBankModal(false);
                setEditingBankId(null);
              }}
            >
              Cancel
            </button>
          </div>
              </>
            );
          })()}
        </form>
      </Modal>

      <MediaPickerModal
        open={showLogoLibrary}
        mediaType="image"
        currentUrl={logoUrl}
        onClose={() => setShowLogoLibrary(false)}
        onSelect={(item) => {
          setLogoUrl(item.url);
          toast.success('Logo selected. Click "Save Changes" to persist.');
        }}
      />

      <style jsx>{`
        .settings-label {
          display: block;
          font-size: 0.8rem;
          font-weight: 500;
          color: #3b82f6;
          margin-bottom: 0.25rem;
          text-transform: uppercase;
          letter-spacing: 0.02em;
        }
      `}</style>
    </div>
  );
}