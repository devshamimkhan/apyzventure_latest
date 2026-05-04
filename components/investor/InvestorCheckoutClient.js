'use client';
import Icon from '@/components/Icon';
import { submitInvestorCheckout } from '@/actions/investments';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useTransition } from 'react';
import toast from 'react-hot-toast';
import useInvestorCartStore from '@/store/useInvestorCartStore';

const initialForm = {
  fullName: '',
  nidOrPassport: '',
  address: '',
  phone: '',
  alternatePhone: '',
  applicantPhotoUrl: '',
  bankName: '',
  accountName: '',
  accountNumber: '',
  branch: '',
  routingNumber: '',
  nomineeName: '',
  nomineeRelation: '',
  nomineeNidOrPassport: '',
  nomineePhone: '',
  nomineeAddress: '',
  nomineePhotoUrl: '',
  nomineeBankName: '',
  nomineeAccountName: '',
  nomineeAccountNumber: '',
  nomineeBranch: '',
  nomineeRoutingNumber: '',
  investmentBy: 'Self',
  paymentMethod: 'DBB',
  transactionId: '',
  disclaimerAccepted: false,
  signatureName: '',
};

export default function InvestorCheckoutClient({ investor }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const items = useInvestorCartStore((state) => state.items);
  const clearCart = useInvestorCartStore((state) => state.clearCart);
  const [form, setForm] = useState(() => ({
    ...initialForm,
    fullName: investor?.name || '',
    address: investor?.address || '',
    phone: investor?.phone || '',
    accountName: investor?.name || '',
    signatureName: investor?.name || '',
  }));

  const normalizedItems = useMemo(
    () => items.map((item) => {
      const sharePrice = Number(item.minInvestment || 0);
      const quantity = Math.max(1, Math.floor(Number(item.quantity || (Number(item.amount || 0) / Math.max(1, sharePrice)) || 1)));
      return {
        ...item,
        sharePrice,
        quantity,
        amount: sharePrice * quantity,
      };
    }),
    [items]
  );

  const totalAmount = useMemo(
    () => normalizedItems.reduce((sum, item) => sum + Number(item.amount || 0), 0),
    [normalizedItems]
  );

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function onSubmit(event) {
    event.preventDefault();
    if (!normalizedItems.length) {
      toast.error('Project cart is empty');
      return;
    }
    if (!form.disclaimerAccepted) {
      toast.error('Please accept the disclaimer');
      return;
    }

    startTransition(async () => {
      const payload = {
        cartItems: normalizedItems.map((item) => ({
          projectId: item.projectId,
          quantity: Number(item.quantity || 1),
        })),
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
          nominee: {
            name: form.nomineeName,
            relation: form.nomineeRelation,
            nidOrPassport: form.nomineeNidOrPassport,
            phone: form.nomineePhone,
            address: form.nomineeAddress,
            photoUrl: form.nomineePhotoUrl,
            bankName: form.nomineeBankName,
            accountName: form.nomineeAccountName,
            accountNumber: form.nomineeAccountNumber,
            branch: form.nomineeBranch,
            routingNumber: form.nomineeRoutingNumber,
          },
          investmentBy: form.investmentBy,
          paymentMethod: form.paymentMethod,
          transactionId: form.transactionId,
          disclaimerAccepted: form.disclaimerAccepted,
          signatureName: form.signatureName,
        },
      };

      const result = await submitInvestorCheckout(payload);
      if (!result?.success) {
        toast.error(result?.error || 'Checkout failed');
        return;
      }

      clearCart();
      toast.success(`${result.count} investment request(s) submitted`);
      router.push('/investor/dashboard');
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[#103456]">Investment Checkout</h1>
          <p className="text-sm text-blue-400 mt-1">Complete the investment document and submit your request.</p>
        </div>
        <Link href="/investor/project-cart" className="btn-outline">
          <Icon className="fas fa-arrow-left"></Icon> Back to Cart
        </Link>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-[#1a304c] mb-4">Selected Projects ({normalizedItems.length})</h3>
        {normalizedItems.length === 0 ? (
          <p className="text-sm text-red-500">Your cart is empty. Add projects first.</p>
        ) : (
          <div className="space-y-2">
            {normalizedItems.map((item) => (
              <div key={item.projectId} className="flex flex-wrap items-center justify-between gap-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                <div>
                  <p className="font-medium text-[#103456]">{item.title}</p>
                  <p className="text-xs text-blue-500">
                    {item.projectType} • {item.duration} months • {item.projectType === 'Murabaha' ? `${Number(item.profitPercent || 0)}%` : 'At Maturity'}
                  </p>
                  <p className="text-xs text-blue-500">Shares: {item.quantity} × ৳{item.sharePrice.toLocaleString()}</p>
                </div>
                <p className="font-semibold text-blue-700">৳{Number(item.amount || 0).toLocaleString()}</p>
              </div>
            ))}
            <p className="text-right text-lg font-semibold text-[#103456] mt-2">Total: ৳{totalAmount.toLocaleString()}</p>
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="card p-6">
          <h3 className="font-semibold text-[#1a304c] mb-4">1. Personal Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="settings-label">Full Name *</label>
              <input className="form-input" required value={form.fullName} onChange={(event) => setField('fullName', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">NID / Passport *</label>
              <input className="form-input" required value={form.nidOrPassport} onChange={(event) => setField('nidOrPassport', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Address *</label>
              <input className="form-input" required value={form.address} onChange={(event) => setField('address', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Phone *</label>
              <input className="form-input" required value={form.phone} onChange={(event) => setField('phone', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Alternate Phone</label>
              <input className="form-input" value={form.alternatePhone} onChange={(event) => setField('alternatePhone', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Photo URL *</label>
              <input className="form-input" required placeholder="https://..." value={form.applicantPhotoUrl} onChange={(event) => setField('applicantPhotoUrl', event.target.value)} />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-[#1a304c] mb-4">2. Bank Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="settings-label">Bank Name *</label>
              <input className="form-input" required value={form.bankName} onChange={(event) => setField('bankName', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Account Name *</label>
              <input className="form-input" required value={form.accountName} onChange={(event) => setField('accountName', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Account Number *</label>
              <input className="form-input" required value={form.accountNumber} onChange={(event) => setField('accountNumber', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Branch *</label>
              <input className="form-input" required value={form.branch} onChange={(event) => setField('branch', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Routing Number *</label>
              <input className="form-input" required value={form.routingNumber} onChange={(event) => setField('routingNumber', event.target.value)} />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-[#1a304c] mb-4">3. Nominee Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="settings-label">Nominee Name *</label>
              <input className="form-input" required value={form.nomineeName} onChange={(event) => setField('nomineeName', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Relation *</label>
              <input className="form-input" required value={form.nomineeRelation} onChange={(event) => setField('nomineeRelation', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">NID / Passport *</label>
              <input className="form-input" required value={form.nomineeNidOrPassport} onChange={(event) => setField('nomineeNidOrPassport', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Phone *</label>
              <input className="form-input" required value={form.nomineePhone} onChange={(event) => setField('nomineePhone', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Address *</label>
              <input className="form-input" required value={form.nomineeAddress} onChange={(event) => setField('nomineeAddress', event.target.value)} />
            </div>
            <div>
              <label className="settings-label">Photo URL *</label>
              <input className="form-input" required placeholder="https://..." value={form.nomineePhotoUrl} onChange={(event) => setField('nomineePhotoUrl', event.target.value)} />
            </div>
          </div>

          <div className="mt-5 border-t border-blue-100 pt-5">
            <p className="text-sm font-medium text-[#103456] mb-3">Nominee Bank Details</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="settings-label">Bank Name *</label>
                <input className="form-input" required value={form.nomineeBankName} onChange={(event) => setField('nomineeBankName', event.target.value)} />
              </div>
              <div>
                <label className="settings-label">Account Name *</label>
                <input className="form-input" required value={form.nomineeAccountName} onChange={(event) => setField('nomineeAccountName', event.target.value)} />
              </div>
              <div>
                <label className="settings-label">Account Number *</label>
                <input className="form-input" required value={form.nomineeAccountNumber} onChange={(event) => setField('nomineeAccountNumber', event.target.value)} />
              </div>
              <div>
                <label className="settings-label">Branch *</label>
                <input className="form-input" required value={form.nomineeBranch} onChange={(event) => setField('nomineeBranch', event.target.value)} />
              </div>
              <div>
                <label className="settings-label">Routing Number *</label>
                <input className="form-input" required value={form.nomineeRoutingNumber} onChange={(event) => setField('nomineeRoutingNumber', event.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-[#1a304c] mb-4">4. Investment Details & Payment</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="settings-label">Investment By</label>
              <select className="form-input" value={form.investmentBy} onChange={(event) => setField('investmentBy', event.target.value)}>
                <option value="Self">Self</option>
                <option value="Guardian">Guardian</option>
                <option value="Company">Company</option>
              </select>
            </div>
            <div>
              <label className="settings-label">Payment Method *</label>
              <select className="form-input" required value={form.paymentMethod} onChange={(event) => setField('paymentMethod', event.target.value)}>
                <option value="DBB">DBB</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Mobile Banking">Mobile Banking</option>
              </select>
            </div>
            <div>
              <label className="settings-label">Transaction ID *</label>
              <input className="form-input" required value={form.transactionId} onChange={(event) => setField('transactionId', event.target.value)} />
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h3 className="font-semibold text-[#1a304c]">5. Disclaimer & Signature</h3>
          <label className="flex items-start gap-3 text-sm text-[#103456]">
            <input
              type="checkbox"
              checked={form.disclaimerAccepted}
              onChange={(event) => setField('disclaimerAccepted', event.target.checked)}
            />
            I confirm that the above information is true.
          </label>
          <div className="max-w-md">
            <label className="settings-label">Applicant Signature Name *</label>
            <input className="form-input" required value={form.signatureName} onChange={(event) => setField('signatureName', event.target.value)} />
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={isPending || !normalizedItems.length} className="btn-primary">
              <Icon className={`fas ${isPending ? 'fa-spinner fa-spin' : 'fa-save'}`}></Icon>
              {isPending ? 'Submitting...' : 'Submit Investment Request'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
