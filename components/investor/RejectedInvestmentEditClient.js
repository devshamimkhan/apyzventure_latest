'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Icon from '@/components/Icon';
import { uploadFile } from '@/lib/api/uploader-client';
import { resubmitRejectedInvestment } from '@/actions/investments';

function createEmptyNominee() {
  return {
    name: '',
    relation: '',
    nidOrPassport: '',
    phone: '',
    address: '',
    photoUrl: '',
    bankName: '',
    accountName: '',
    accountNumber: '',
    branch: '',
    routingNumber: '',
  };
}

function normalizeNomineesForForm(nominees) {
  const rows = Array.isArray(nominees) ? nominees : [];
  if (!rows.length) return [createEmptyNominee()];
  return rows.map((n) => ({
    name: String(n?.name || ''),
    relation: String(n?.relation || ''),
    nidOrPassport: String(n?.nidOrPassport || ''),
    phone: String(n?.phone || ''),
    address: String(n?.address || ''),
    photoUrl: String(n?.photoUrl || ''),
    bankName: String(n?.bankDetails?.bankName || n?.bankName || ''),
    accountName: String(n?.bankDetails?.accountName || n?.accountName || ''),
    accountNumber: String(n?.bankDetails?.accountNumber || n?.accountNumber || ''),
    branch: String(n?.bankDetails?.branch || n?.branch || ''),
    routingNumber: String(n?.bankDetails?.routingNumber || n?.routingNumber || ''),
  }));
}

export default function RejectedInvestmentEditClient({ investment, project, bankAccounts = [] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const doc = investment?.investmentDocument || {};

  const [quantity, setQuantity] = useState(() => {
    const sharePrice = Number(project?.minInvestment || 0) || 1;
    const q = Math.round(Number(investment?.amount || 0) / sharePrice);
    return Number.isFinite(q) && q >= 1 ? q : 1;
  });

  const [selectedPaymentAccountId, setSelectedPaymentAccountId] = useState(() => {
    const paymentMethod = String(doc.paymentMethod || '').toLowerCase();
    const matched = bankAccounts.find((acc) => {
      const name = String(acc.bankName || '').toLowerCase();
      const account = String(acc.bankAccount || '').toLowerCase();
      return (name && paymentMethod.includes(name)) || (account && paymentMethod.includes(account));
    });
    return matched?._id || bankAccounts[0]?._id || '';
  });
  const selectedPaymentAccount = useMemo(
    () => bankAccounts.find((acc) => String(acc._id) === String(selectedPaymentAccountId)) || null,
    [bankAccounts, selectedPaymentAccountId]
  );

  const [uploadingField, setUploadingField] = useState('');
  const [nominees, setNominees] = useState(() => normalizeNomineesForForm(doc.nominees));
  const [form, setForm] = useState(() => ({
    fullName: String(doc.fullName || ''),
    nidOrPassport: String(doc.nidOrPassport || ''),
    address: String(doc.address || ''),
    phone: String(doc.phone || ''),
    alternatePhone: String(doc.alternatePhone || ''),
    applicantPhotoUrl: String(doc.applicantPhotoUrl || ''),
    bankName: String(doc.bankDetails?.bankName || ''),
    accountName: String(doc.bankDetails?.accountName || ''),
    accountNumber: String(doc.bankDetails?.accountNumber || ''),
    branch: String(doc.bankDetails?.branch || ''),
    routingNumber: String(doc.bankDetails?.routingNumber || ''),
    investmentBy: String(doc.investmentBy || 'Self'),
    transactionId: String(doc.transactionId || ''),
    senderAccountNumber: String(doc.senderAccountNumber || ''),
    disclaimerAccepted: Boolean(doc.disclaimerAccepted),
    signatureImageUrl: String(doc.signatureImageUrl || ''),
  }));

  const sharePrice = Number(project?.minInvestment || 0);
  const safeQuantity = Number.isFinite(Number(quantity)) && Number(quantity) >= 1 ? Math.floor(Number(quantity)) : 1;
  const totalAmount = sharePrice * safeQuantity;

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function setNomineeField(index, field, value) {
    setNominees((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  }

  function addNominee() {
    setNominees((prev) => [...prev, createEmptyNominee()]);
  }

  function removeNominee(index) {
    setNominees((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  }

  function validateNominees() {
    for (let i = 0; i < nominees.length; i += 1) {
      const n = nominees[i];
      const required = [
        n.name,
        n.relation,
        n.nidOrPassport,
        n.phone,
        n.address,
        n.photoUrl,
        n.bankName,
        n.accountName,
        n.accountNumber,
      ];
      if (required.some((v) => !String(v || '').trim())) {
        return `Please complete all required fields for nominee ${i + 1}`;
      }
    }
    return null;
  }

  async function handleImageUpload(fieldName, file, nomineeIndex = null) {
    if (!file) return;
    setUploadingField(fieldName);
    try {
      const res = await uploadFile(file);
      if (res?.error || !res?.url) throw new Error(res?.error || 'Upload failed');

      if (nomineeIndex !== null) {
        setNomineeField(nomineeIndex, fieldName, res.url);
      } else {
        setField(fieldName, res.url);
      }
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploadingField('');
    }
  }

  function onSubmit(event) {
    event.preventDefault();

    if (!project?._id) return toast.error('Project not found');
    if (!selectedPaymentAccount) return toast.error('Please select a payment account');
    if (!form.disclaimerAccepted) return toast.error('Please accept the disclaimer');
    if (!form.applicantPhotoUrl) return toast.error('Please upload applicant photo');
    if (!form.transactionId.trim()) return toast.error('Transaction ID is required');
    if (!form.senderAccountNumber.trim()) return toast.error('Sender account number is required');
    if (uploadingField) return toast.error('Please wait for image upload to finish');

    const nomineeErr = validateNominees();
    if (nomineeErr) return toast.error(nomineeErr);

    startTransition(async () => {
      const payload = {
        investmentId: investment._id,
        quantity: safeQuantity,
        documentData: {
          fullName: form.fullName,
          nidOrPassport: form.nidOrPassport,
          address: form.address,
          phone: form.phone,
          alternatePhone: form.alternatePhone,
          applicantPhotoUrl: form.applicantPhotoUrl,
          bankName: form.bankName,
          accountName: form.accountName,
          accountNumber: form.accountNumber,
          branch: form.branch,
          routingNumber: form.routingNumber,
          nominees,
          investmentBy: form.investmentBy,
          paymentMethod: `${selectedPaymentAccount.bankName} (${selectedPaymentAccount.bankAccount})`,
          transactionId: form.transactionId,
          senderAccountNumber: form.senderAccountNumber,
          disclaimerAccepted: form.disclaimerAccepted,
          signatureImageUrl: form.signatureImageUrl,
        },
      };

      const result = await resubmitRejectedInvestment(payload);
      if (!result?.success) {
        toast.error(result?.error || 'Failed to resubmit application');
        return;
      }

      toast.success('Application resubmitted');
      router.push('/investor/dashboard');
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#103456]">Edit Rejected Application</h1>
          <p className="text-sm text-blue-400 mt-1">
            Update your information and resubmit for admin review.
          </p>
        </div>
        <button type="button" className="btn-outline" onClick={() => router.push('/investor/dashboard')}>
          <Icon className="fas fa-arrow-left"></Icon> Back
        </button>
      </div>

      {investment?.rejectionReason ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p className="font-semibold mb-1">Admin Comment</p>
          <p>{investment.rejectionReason}</p>
        </div>
      ) : null}

      <div className="card p-6">
        <h3 className="font-semibold text-[#1a304c] mb-3">Selected Investment</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <div className="rounded-xl border border-blue-100 p-3">
            <p className="text-xs text-blue-500">Project</p>
            <p className="font-semibold text-[#103456]">{project?.title || '-'}</p>
            <p className="text-xs text-blue-500 mt-1">{project?.projectType || '-'}</p>
          </div>
          <div className="rounded-xl border border-blue-100 p-3">
            <p className="text-xs text-blue-500">Quantity</p>
            <div className="mt-1 flex items-center gap-2">
              <input
                className="form-input max-w-[140px]"
                type="number"
                min={1}
                value={safeQuantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
              <span className="text-xs text-blue-500">x ৳{Number(sharePrice || 0).toLocaleString()}</span>
            </div>
          </div>
          <div className="rounded-xl border border-blue-100 p-3">
            <p className="text-xs text-blue-500">Total Amount</p>
            <p className="text-xl font-semibold text-[#103456]">৳{Number(totalAmount || 0).toLocaleString()}</p>
          </div>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-5">
        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-[#1a304c]">1. Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="settings-label">Full Name *</label>
              <input className="form-input" required value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} />
            </div>
            <div>
              <label className="settings-label">NID / Passport *</label>
              <input className="form-input" required value={form.nidOrPassport} onChange={(e) => setField('nidOrPassport', e.target.value)} />
            </div>
            <div>
              <label className="settings-label">Phone *</label>
              <input className="form-input" required value={form.phone} onChange={(e) => setField('phone', e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="settings-label">Address *</label>
              <input className="form-input" required value={form.address} onChange={(e) => setField('address', e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="settings-label">Alternate Phone</label>
              <input className="form-input" value={form.alternatePhone} onChange={(e) => setField('alternatePhone', e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="settings-label">Applicant Photo *</label>
              <input type="file" accept="image/*" className="form-input" onChange={(e) => handleImageUpload('applicantPhotoUrl', e.target.files?.[0])} />
              {uploadingField === 'applicantPhotoUrl' ? <p className="text-xs text-blue-500 mt-1">Uploading image...</p> : null}
              {form.applicantPhotoUrl ? (
                <div className="mt-2 flex items-center gap-2">
                  <img src={form.applicantPhotoUrl} alt="Applicant" className="h-14 w-14 rounded-lg object-cover border border-blue-100 bg-white" />
                  <button type="button" className="text-xs text-red-500 hover:underline" onClick={() => setField('applicantPhotoUrl', '')}>Remove</button>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-[#1a304c]">2. Bank Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="settings-label">Bank Name *</label>
              <input className="form-input" required value={form.bankName} onChange={(e) => setField('bankName', e.target.value)} />
            </div>
            <div>
              <label className="settings-label">Account Name *</label>
              <input className="form-input" required value={form.accountName} onChange={(e) => setField('accountName', e.target.value)} />
            </div>
            <div>
              <label className="settings-label">Account Number *</label>
              <input className="form-input" required value={form.accountNumber} onChange={(e) => setField('accountNumber', e.target.value)} />
            </div>
            <div>
              <label className="settings-label">Branch</label>
              <input className="form-input" value={form.branch} onChange={(e) => setField('branch', e.target.value)} />
            </div>
            <div>
              <label className="settings-label">Routing Number</label>
              <input className="form-input" value={form.routingNumber} onChange={(e) => setField('routingNumber', e.target.value)} />
            </div>
            <div>
              <label className="settings-label">Investment By</label>
              <select className="form-input" value={form.investmentBy} onChange={(e) => setField('investmentBy', e.target.value)}>
                <option value="Self">Self</option>
                <option value="Guardian">Guardian</option>
                <option value="Company">Company</option>
              </select>
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold text-[#1a304c]">3. Nominee Information</h3>
            <button type="button" className="btn-outline text-sm" onClick={addNominee}>
              <Icon className="fas fa-plus-circle"></Icon> Add Nominee
            </button>
          </div>

          <div className="space-y-4">
            {nominees.map((nominee, index) => (
              <div key={index} className="rounded-xl border border-blue-100 p-4 bg-white">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <p className="font-semibold text-[#103456]">Nominee {index + 1}</p>
                  {nominees.length > 1 ? (
                    <button type="button" className="text-sm text-red-500 hover:underline" onClick={() => removeNominee(index)}>
                      Remove
                    </button>
                  ) : null}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="settings-label">Name *</label>
                    <input className="form-input" required value={nominee.name} onChange={(e) => setNomineeField(index, 'name', e.target.value)} />
                  </div>
                  <div>
                    <label className="settings-label">Relation *</label>
                    <input className="form-input" required value={nominee.relation} onChange={(e) => setNomineeField(index, 'relation', e.target.value)} />
                  </div>
                  <div>
                    <label className="settings-label">NID / Passport *</label>
                    <input className="form-input" required value={nominee.nidOrPassport} onChange={(e) => setNomineeField(index, 'nidOrPassport', e.target.value)} />
                  </div>
                  <div>
                    <label className="settings-label">Phone *</label>
                    <input className="form-input" required value={nominee.phone} onChange={(e) => setNomineeField(index, 'phone', e.target.value)} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="settings-label">Address *</label>
                    <input className="form-input" required value={nominee.address} onChange={(e) => setNomineeField(index, 'address', e.target.value)} />
                  </div>
                  <div className="md:col-span-2">
                    <label className="settings-label">Nominee Photo *</label>
                    <input type="file" accept="image/*" className="form-input" onChange={(e) => handleImageUpload('photoUrl', e.target.files?.[0], index)} />
                    {uploadingField === 'photoUrl' ? <p className="text-xs text-blue-500 mt-1">Uploading image...</p> : null}
                    {nominee.photoUrl ? (
                      <div className="mt-2 flex items-center gap-2">
                        <img src={nominee.photoUrl} alt="Nominee" className="h-14 w-14 rounded-lg object-cover border border-blue-100 bg-white" />
                        <button type="button" className="text-xs text-red-500 hover:underline" onClick={() => setNomineeField(index, 'photoUrl', '')}>Remove</button>
                      </div>
                    ) : null}
                  </div>

                  <div>
                    <label className="settings-label">Nominee Bank Name *</label>
                    <input className="form-input" required value={nominee.bankName} onChange={(e) => setNomineeField(index, 'bankName', e.target.value)} />
                  </div>
                  <div>
                    <label className="settings-label">Nominee Account Name *</label>
                    <input className="form-input" required value={nominee.accountName} onChange={(e) => setNomineeField(index, 'accountName', e.target.value)} />
                  </div>
                  <div>
                    <label className="settings-label">Nominee Account Number *</label>
                    <input className="form-input" required value={nominee.accountNumber} onChange={(e) => setNomineeField(index, 'accountNumber', e.target.value)} />
                  </div>
                  <div>
                    <label className="settings-label">Nominee Branch</label>
                    <input className="form-input" value={nominee.branch} onChange={(e) => setNomineeField(index, 'branch', e.target.value)} />
                  </div>
                  <div>
                    <label className="settings-label">Nominee Routing Number</label>
                    <input className="form-input" value={nominee.routingNumber} onChange={(e) => setNomineeField(index, 'routingNumber', e.target.value)} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-[#1a304c] mb-1">4. Investment Details & Payment</h3>

          {bankAccounts.length === 0 ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
              No payment accounts are available right now. Please contact support.
            </div>
          ) : (
            <div className="space-y-3">
              {bankAccounts.map((acc) => {
                const selected = String(selectedPaymentAccountId) === String(acc._id);
                return (
                  <label key={acc._id} className={`block rounded-xl border cursor-pointer transition ${selected ? 'border-blue-500 shadow-sm' : 'border-blue-100 hover:border-blue-300'}`}>
                    <div className="p-4 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          name="paymentAccount"
                          checked={selected}
                          onChange={() => setSelectedPaymentAccountId(acc._id)}
                        />
                        <div>
                          <p className="font-semibold text-[#103456]">{acc.bankName}</p>
                          <p className="text-sm text-blue-500">{acc.bankType === 'escrow' ? 'Escrow Account' : 'Bank Account'}</p>
                        </div>
                      </div>
                      <Icon className="fas fa-university text-blue-400"></Icon>
                    </div>

                    {selected ? (
                      <div className="border-t border-blue-100 p-4 bg-blue-50/40 space-y-2 text-sm">
                        <p className="text-[#103456]">
                          Send payment to <strong>{acc.bankAccount}</strong> ({acc.bankHolder}) and provide your Transaction ID below.
                        </p>
                        <p className="text-blue-600">
                          Branch: {acc.bankBranch} | Routing: {acc.bankRoutingNumber}
                        </p>
                        <div>
                          <label className="settings-label">Transaction ID *</label>
                          <input
                            className="form-input"
                            required
                            value={form.transactionId}
                            onChange={(e) => setField('transactionId', e.target.value)}
                            placeholder={`${acc.bankName} Transaction ID`}
                          />
                        </div>
                        <div>
                          <label className="settings-label">Sender Account Number *</label>
                          <input
                            className="form-input"
                            required
                            value={form.senderAccountNumber}
                            onChange={(e) => setField('senderAccountNumber', e.target.value)}
                            placeholder="Enter sender account number"
                          />
                        </div>
                      </div>
                    ) : null}
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-[#1a304c]">5. Disclaimer & Signature</h3>
          <label className="flex items-start gap-3 text-sm text-[#103456]">
            <input type="checkbox" checked={form.disclaimerAccepted} onChange={(e) => setField('disclaimerAccepted', e.target.checked)} />
            I confirm that the above information is true.
          </label>
          <div className="max-w-md">
            <label className="settings-label">Applicant Signature Image (Optional)</label>
            <input
              type="file"
              accept="image/*"
              className="form-input"
              onChange={(e) => handleImageUpload('signatureImageUrl', e.target.files?.[0])}
            />
            {uploadingField === 'signatureImageUrl' ? <p className="text-xs text-blue-500 mt-1">Uploading image...</p> : null}
            {form.signatureImageUrl ? (
              <div className="mt-2 flex items-center gap-2">
                <img src={form.signatureImageUrl} alt="Signature" className="h-12 w-28 rounded-lg object-cover border border-blue-100 bg-white" />
                <button type="button" className="text-xs text-red-500 hover:underline" onClick={() => setField('signatureImageUrl', '')}>Remove</button>
              </div>
            ) : null}
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={isPending || Boolean(uploadingField) || !bankAccounts.length} className="btn-primary">
              <Icon className={`fas ${isPending ? 'fa-spinner fa-spin' : 'fa-save'}`}></Icon>
              {isPending ? 'Submitting...' : 'Update & Reapply'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
