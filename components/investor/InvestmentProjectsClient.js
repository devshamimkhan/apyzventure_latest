'use client';
import Icon from '@/components/Icon';
import { submitAdminInvestment, submitInvestorCheckout, updateAdminInvestment } from '@/actions/investments';
import { uploadFile } from '@/lib/api/uploader-client';
import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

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

  return rows.map((nominee) => ({
    name: String(nominee?.name || ''),
    relation: String(nominee?.relation || ''),
    nidOrPassport: String(nominee?.nidOrPassport || ''),
    phone: String(nominee?.phone || ''),
    address: String(nominee?.address || ''),
    photoUrl: String(nominee?.photoUrl || ''),
    bankName: String(nominee?.bankDetails?.bankName || nominee?.bankName || ''),
    accountName: String(nominee?.bankDetails?.accountName || nominee?.accountName || ''),
    accountNumber: String(nominee?.bankDetails?.accountNumber || nominee?.accountNumber || ''),
    branch: String(nominee?.bankDetails?.branch || nominee?.branch || ''),
    routingNumber: String(nominee?.bankDetails?.routingNumber || nominee?.routingNumber || ''),
  }));
}

function formatDateForInput(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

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
  investmentBy: 'Self',
  transactionId: '',
  senderAccountNumber: '',
  supportingDocumentUrl: '',
  supportingDocumentName: '',
  disclaimerAccepted: false,
  signatureImageUrl: '',
  investmentDate: '',
};

const BANGLADESH_BANKS = [
  'AB Bank',
  'Agrani Bank',
  'Al-Arafah Islami Bank',
  'Bangladesh Commerce Bank',
  'Bangladesh Development Bank',
  'Bangladesh Krishi Bank',
  'BASIC Bank',
  'Bank Alfalah',
  'Bank Asia',
  'Bengal Commercial Bank',
  'BRAC Bank',
  'Citibank N.A.',
  'Citizens Bank',
  'City Bank',
  'Commercial Bank of Ceylon',
  'Community Bank Bangladesh',
  'Dhaka Bank',
  'Dutch-Bangla Bank',
  'Eastern Bank',
  'EXIM Bank',
  'First Security Islami Bank',
  'Global Islami Bank',
  'Habib Bank',
  'HSBC',
  'ICB Islamic Bank',
  'IFIC Bank',
  'Islami Bank Bangladesh',
  'Jamuna Bank',
  'Janata Bank',
  'Meghna Bank',
  'Mercantile Bank',
  'Midland Bank',
  'Modhumoti Bank',
  'Mutual Trust Bank',
  'National Bank',
  'National Credit & Commerce Bank',
  'National Bank of Pakistan',
  'NRB Bank',
  'NRB Commercial Bank',
  'ONE Bank',
  'Padma Bank',
  'Premier Bank',
  'Prime Bank',
  'Probashi Kallyan Bank',
  'Pubali Bank',
  'Rajshahi Krishi Unnayan Bank',
  'Rupali Bank',
  'SBAC Bank',
  'Shahjalal Islami Bank',
  'Shimanto Bank',
  'Social Islami Bank',
  'Sonali Bank',
  'South Bangla Agriculture & Commerce Bank',
  'Southeast Bank',
  'Standard Bank',
  'Standard Chartered',
  'State Bank of India',
  'Trust Bank',
  'Union Bank',
  'United Commercial Bank',
  'Uttara Bank',
  'Woori Bank'
];

export default function InvestmentProjectsClient({
  investor = null,
  investors = [],
  isAdmin = false,
  initialInvestmentId = '',
  initialInvestment = null,
  activeProjects,
  bankAccounts = [],
  initialSelectedProjectId = '',
  initialSelectedInvestorId = '',
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const resolvedInvestmentId = String(initialInvestmentId || initialInvestment?._id || initialInvestment?.id || '');
  const isEditMode = Boolean(isAdmin && resolvedInvestmentId);
  const initialDocument = initialInvestment?.investmentDocument || {};
  const initialPaymentMethod = String(initialDocument?.paymentMethod || '').toLowerCase();
  const initialProjectIdFromInvestment = String(initialInvestment?.project?._id || initialInvestment?.project || '');
  const initialInvestorIdFromInvestment = String(initialInvestment?.investor?._id || initialInvestment?.investor || '');
  const initialInvestor = isAdmin
    ? (investors.find((item) => String(item._id) === String(initialSelectedInvestorId)) || investors[0] || null)
    : investor;
  const [selectedProjectId, setSelectedProjectId] = useState(() => {
    const requested = String(initialSelectedProjectId || initialProjectIdFromInvestment || '');
    const matched = activeProjects.find((project) => String(project._id) === requested);
    return matched?._id || activeProjects[0]?._id || '';
  });
  const [selectedInvestorId, setSelectedInvestorId] = useState(() => {
    if (!isAdmin) return String(investor?._id || investor?.id || '');
    const requested = String(initialSelectedInvestorId || initialInvestorIdFromInvestment || '');
    const matched = investors.find((item) => String(item._id) === requested);
    return matched?._id || investors[0]?._id || '';
  });
  const [investmentAmount, setInvestmentAmount] = useState(() => {
    if (isEditMode) {
      return String(Number(initialInvestment?.amount || 0));
    }
    const requested = String(initialSelectedProjectId || initialProjectIdFromInvestment || '');
    const matched = activeProjects.find((project) => String(project._id) === requested);
    const initialProject = matched || activeProjects[0];
    return initialProject ? String(Number(initialProject.minInvestment || 0)) : '';
  });
  const [projectSearch, setProjectSearch] = useState('');
  const [step, setStep] = useState(isEditMode ? 'form' : 'select');
  const [uploadingField, setUploadingField] = useState('');
  const [selectedPaymentAccountId, setSelectedPaymentAccountId] = useState(() => {
    const matched = bankAccounts.find((acc) => {
      const name = String(acc.bankName || '').toLowerCase();
      const account = String(acc.bankAccount || '').toLowerCase();
      return (name && initialPaymentMethod.includes(name)) || (account && initialPaymentMethod.includes(account));
    });
    return matched?._id || bankAccounts[0]?._id || '';
  });
  const [nominees, setNominees] = useState(() => normalizeNomineesForForm(initialDocument?.nominees));
  const [form, setForm] = useState(() => ({
    ...initialForm,
    fullName: String(initialDocument?.fullName || initialInvestor?.name || ''),
    nidOrPassport: String(initialDocument?.nidOrPassport || ''),
    address: String(initialDocument?.address || initialInvestor?.address || ''),
    phone: String(initialDocument?.phone || initialInvestor?.phone || ''),
    alternatePhone: String(initialDocument?.alternatePhone || ''),
    applicantPhotoUrl: String(initialDocument?.applicantPhotoUrl || ''),
    bankName: String(initialDocument?.bankDetails?.bankName || ''),
    accountName: String(initialDocument?.bankDetails?.accountName || initialInvestor?.name || ''),
    accountNumber: String(initialDocument?.bankDetails?.accountNumber || ''),
    branch: String(initialDocument?.bankDetails?.branch || ''),
    routingNumber: String(initialDocument?.bankDetails?.routingNumber || ''),
    investmentBy: String(initialDocument?.investmentBy || 'Self'),
    transactionId: String(initialDocument?.transactionId || ''),
    senderAccountNumber: String(initialDocument?.senderAccountNumber || ''),
    supportingDocumentUrl: String(initialDocument?.supportingDocumentUrl || ''),
    supportingDocumentName: String(initialDocument?.supportingDocumentName || ''),
    disclaimerAccepted: Boolean(initialDocument?.disclaimerAccepted),
    signatureImageUrl: String(initialDocument?.signatureImageUrl || ''),
    investmentDate: isAdmin
      ? formatDateForInput(initialInvestment?.investmentDate || new Date())
      : '',
  }));
  const hasHydratedAmountRef = useRef(false);
  const initialInvestorIdRef = useRef(String(initialSelectedInvestorId || initialInvestorIdFromInvestment || ''));

  const selectedProject = useMemo(
    () => activeProjects.find((project) => String(project._id) === String(selectedProjectId)),
    [activeProjects, selectedProjectId]
  );
  const selectedInvestor = useMemo(() => {
    if (!isAdmin) return investor;
    return investors.find((item) => String(item._id) === String(selectedInvestorId)) || null;
  }, [isAdmin, investor, investors, selectedInvestorId]);

  useEffect(() => {
    const requested = String(initialSelectedProjectId || '');
    if (!requested) return;

    const matched = activeProjects.find((project) => String(project._id) === requested);
    if (matched && String(selectedProjectId) !== String(matched._id)) {
      setSelectedProjectId(matched._id);
    }
  }, [activeProjects, initialSelectedProjectId, selectedProjectId]);

  useEffect(() => {
    if (!selectedProject) return;
    if (isEditMode && !hasHydratedAmountRef.current) {
      hasHydratedAmountRef.current = true;
      return;
    }
    setInvestmentAmount(String(Number(selectedProject.minInvestment || 0)));
  }, [selectedProjectId, selectedProject, isEditMode]);

  useEffect(() => {
    if (!isAdmin || !selectedInvestor) return;
    if (isEditMode && String(selectedInvestorId) === initialInvestorIdRef.current) return;
    setForm((prev) => ({
      ...prev,
      fullName: selectedInvestor?.name || '',
      address: selectedInvestor?.address || '',
      phone: selectedInvestor?.phone || '',
      accountName: selectedInvestor?.name || '',
    }));
  }, [isAdmin, selectedInvestorId, selectedInvestor, isEditMode]);

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return activeProjects;
    return activeProjects.filter((project) => {
      const title = String(project.title || '').toLowerCase();
      const type = String(project.projectType || '').toLowerCase();
      return title.includes(q) || type.includes(q);
    });
  }, [activeProjects, projectSearch]);

  const visibleProjects = useMemo(() => filteredProjects, [filteredProjects]);

  const selectedPaymentAccount = useMemo(
    () => bankAccounts.find((acc) => String(acc._id) === String(selectedPaymentAccountId)) || null,
    [bankAccounts, selectedPaymentAccountId]
  );

  const sharePrice = Number(selectedProject?.minInvestment || 0);
  const safeAmount = Number.isFinite(Number(String(investmentAmount).replace(/,/g, '')))
    ? Number(String(investmentAmount).replace(/,/g, ''))
    : 0;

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

  async function handleImageUpload(fieldName, file, nomineeIndex = null) {
    if (!file) return;
    if (!String(file.type || '').startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    const key = nomineeIndex === null ? fieldName : `${fieldName}-${nomineeIndex}`;
    setUploadingField(key);
    try {
      const uploaded = await uploadFile(file);
      if (!uploaded?.url) throw new Error('Upload failed');

      if (nomineeIndex === null) {
        setField(fieldName, uploaded.url);
      } else {
        setNomineeField(nomineeIndex, 'photoUrl', uploaded.url);
      }
      toast.success('Image uploaded');
    } catch (error) {
      toast.error(error.message || 'Image upload failed');
    } finally {
      setUploadingField('');
    }
  }

  async function handleSupportingDocumentUpload(file) {
    if (!file) return;
    const lowerName = String(file.name || '').toLowerCase();
    const isPdf = lowerName.endsWith('.pdf') || String(file.type || '') === 'application/pdf';
    const isDocx = lowerName.endsWith('.docx')
      || String(file.type || '') === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    const isDoc = lowerName.endsWith('.doc') || String(file.type || '') === 'application/msword';
    if (!isPdf && !isDocx && !isDoc) {
      toast.error('Please select a PDF or DOCX/DOC file');
      return;
    }

    setUploadingField('supportingDocumentUrl');
    try {
      const uploaded = await uploadFile(file);
      if (!uploaded?.url) throw new Error('Upload failed');
      setForm((prev) => ({
        ...prev,
        supportingDocumentUrl: uploaded.url,
        supportingDocumentName: file.name || uploaded.url.split('/').pop() || 'document',
      }));
      toast.success('Document uploaded');
    } catch (error) {
      toast.error(error.message || 'Document upload failed');
    } finally {
      setUploadingField('');
    }
  }

  function onProceed() {
    if (isAdmin && !selectedInvestor) {
      toast.error('Please select an investor');
      return;
    }
    if (!selectedProject) {
      toast.error('Please select a project');
      return;
    }
    if (!Number.isFinite(safeAmount) || safeAmount < sharePrice || safeAmount <= 0) {
      toast.error(`Amount must be at least ৳${Number(sharePrice || 0).toLocaleString()}`);
      return;
    }
    setStep('form');
  }

  function validateNominees() {
    if (!nominees.length) return 'At least one nominee is required';
    for (let i = 0; i < nominees.length; i++) {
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
        n.branch,
        n.routingNumber,
      ];
      if (required.some((v) => !String(v || '').trim())) {
        return `Please complete all required fields for nominee ${i + 1}`;
      }
    }
    return null;
  }

  function onSubmit(event) {
    event.preventDefault();

    if (isAdmin && !selectedInvestor) return toast.error('Please select an investor');
    if (!selectedProject) return toast.error('Please select a project');
    if (!Number.isFinite(safeAmount) || safeAmount < sharePrice || safeAmount <= 0) {
      return toast.error(`Amount must be at least ৳${Number(sharePrice || 0).toLocaleString()}`);
    }
    if (!selectedPaymentAccount) return toast.error('Please select a payment account');
    if (isAdmin && !String(form.investmentDate || '').trim()) return toast.error('Investment date is required');
    if (!form.disclaimerAccepted) return toast.error('Please accept the disclaimer');
    if (!form.applicantPhotoUrl) return toast.error('Please upload applicant photo');
    if (!form.transactionId.trim()) return toast.error('Transaction ID is required');
    if (!form.senderAccountNumber.trim()) return toast.error('Sender account number is required');
    if (uploadingField) return toast.error('Please wait for image upload to finish');

    const nomineeErr = validateNominees();
    if (nomineeErr) return toast.error(nomineeErr);

    startTransition(async () => {
      const payload = {
        investorId: isAdmin ? selectedInvestor?._id : undefined,
        cartItems: [
          {
            projectId: selectedProject._id,
            amount: safeAmount,
          },
        ],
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
          supportingDocumentUrl: form.supportingDocumentUrl,
          supportingDocumentName: form.supportingDocumentName,
          disclaimerAccepted: form.disclaimerAccepted,
          signatureImageUrl: form.signatureImageUrl,
          investmentDate: form.investmentDate,
        },
      };

      const result = isAdmin
        ? (
          isEditMode
            ? await updateAdminInvestment({ ...payload, investmentId: resolvedInvestmentId })
            : await submitAdminInvestment(payload)
        )
        : await submitInvestorCheckout(payload);
      if (!result?.success) {
        toast.error(result?.error || 'Failed to submit investment');
        return;
      }
      toast.success(isEditMode ? 'Investment updated' : 'Investment request submitted');
      router.push(isAdmin ? '/admin/investments' : '/investor/dashboard');
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#103456]">{isEditMode ? 'Edit Investment' : 'Add New Investment'}</h1>
        <p className="text-sm text-blue-400 mt-1">
          {isEditMode
            ? 'Update project, investor, and application details.'
            : 'Select a project, click Proceed to Invest, then complete the application form.'}
        </p>
      </div>

      {step === 'select' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="order-2 card p-6 xl:order-1 xl:col-span-2">
            {isAdmin && (
              <div className="mb-5">
                <label className="settings-label">Select Investor *</label>
                <select
                  className="form-input"
                  value={selectedInvestorId}
                  onChange={(event) => setSelectedInvestorId(event.target.value)}
                >
                  <option value="">Select an investor</option>
                  {investors.map((inv) => (
                    <option key={inv._id} value={inv._id}>
                      {inv.name}{inv.email ? ` (${inv.email})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <h3 className="font-semibold text-[#1a304c] mb-1">Select Project</h3>
            <p className="text-sm text-blue-500 mb-4">Choose one project to continue with your investment application.</p>
            <div className="relative mb-4">
              <input
                type="text"
                className="form-input pl-9"
                placeholder="Search project by name or type..."
                value={projectSearch}
                onChange={(event) => setProjectSearch(event.target.value)}
              />
            </div>

            {activeProjects.length === 0 ? (
              <div className="rounded-xl border border-blue-100 bg-blue-50 py-10 text-center text-gray-500">
                No active projects available now
              </div>
            ) : (
              <div className="space-y-3 max-h-[58vh] overflow-y-auto pr-1">
                {filteredProjects.length === 0 && (
                  <div className="rounded-xl border border-blue-100 bg-blue-50 py-8 text-center text-gray-500">
                    No projects matched your search.
                  </div>
                )}
                {visibleProjects.map((project) => {
                  const isSelected = String(selectedProjectId) === String(project._id);
                  return (
                    <button
                      key={project._id}
                      type="button"
                      onClick={() => setSelectedProjectId(project._id)}
                      className={`w-full rounded-xl border text-left p-4 transition ${
                        isSelected ? 'border-blue-500 bg-blue-50 shadow-sm' : 'border-blue-100 hover:border-blue-300 bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#103456] text-base">{project.title}</p>
                          <p className="text-xs text-blue-500 mt-1">{project.projectType}</p>
                        </div>
                        <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${
                          isSelected ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700'
                        }`}>
                          <Icon className={`fas ${isSelected ? 'fa-check-circle' : 'fa-circle'}`}></Icon>
                          {isSelected ? 'Selected' : 'Select'}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                        <div className="rounded-lg bg-white/70 border border-blue-100 px-3 py-2">
                          <p className="text-xs text-blue-500">Profit</p>
                          <p className="font-medium text-[#103456]">
                            {project.projectType === 'Murabaha' ? `${Number(project.profitPercent || 0)}%` : 'At Maturity'}
                          </p>
                        </div>
                        <div className="rounded-lg bg-white/70 border border-blue-100 px-3 py-2">
                          <p className="text-xs text-blue-500">Duration</p>
                          <p className="font-medium text-[#103456]">{Number(project.duration || 0)} months</p>
                        </div>
                        <div className="rounded-lg bg-white/70 border border-blue-100 px-3 py-2">
                          <p className="text-xs text-blue-500">Recommended Amount</p>
                          <p className="font-medium text-[#103456]">৳{Number(project.minInvestment || 0).toLocaleString()}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="order-1 card h-fit p-6 xl:order-2 xl:sticky xl:top-20">
            <h3 className="font-semibold text-[#1a304c] mb-4">Investment Details</h3>
            <div className="space-y-4">
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                <p className="text-sm text-blue-500">Selected Project</p>
                <p className="font-medium text-[#103456]">{selectedProject?.title || '-'}</p>
              </div>

              <div>
                <label className="settings-label">Total Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-500 text-sm">৳</span>
                  <input
                    type="number"
                    min={Math.max(1, sharePrice || 0)}
                    step="1"
                    className="form-input !pl-6"
                    value={investmentAmount}
                    onChange={(event) => setInvestmentAmount(event.target.value)}
                    placeholder={sharePrice ? String(sharePrice) : 'Enter amount'}
                    aria-label="Investment amount"
                  />
                </div>
                {sharePrice > 0 && (
                  <p className="text-xs text-blue-500 mt-2">
                    Recommended minimum: ৳{Number(sharePrice).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-5">
              <button
                type="button"
                className="btn-primary w-full justify-center"
                onClick={onProceed}
                disabled={!selectedProject || (isAdmin && !selectedInvestor)}
              >
                <Icon className="fas fa-check-circle"></Icon> Proceed to Invest
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'form' && (
        <form className="space-y-6" onSubmit={onSubmit}>
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-[#1a304c]">Selected Investment</h3>
                <p className="text-sm text-blue-500 mt-1">
                  {selectedProject?.title} • {selectedProject?.projectType}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-500">Total</p>
                <p className="text-xl font-semibold text-[#103456]">৳{Number(safeAmount || 0).toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-4">
              <button type="button" className="btn-outline" onClick={() => setStep('select')}>
                <Icon className="fas fa-arrow-left"></Icon> Change Project
              </button>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-[#1a304c] mb-4">1. Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div><label className="settings-label">Full Name *</label><input className="form-input" required value={form.fullName} onChange={(e) => setField('fullName', e.target.value)} /></div>
              <div><label className="settings-label">NID / Passport *</label><input className="form-input" required value={form.nidOrPassport} onChange={(e) => setField('nidOrPassport', e.target.value)} /></div>
              <div><label className="settings-label">Address *</label><input className="form-input" required value={form.address} onChange={(e) => setField('address', e.target.value)} /></div>
              <div><label className="settings-label">Phone *</label><input className="form-input" required value={form.phone} onChange={(e) => setField('phone', e.target.value)} /></div>
              <div><label className="settings-label">Alternate Phone</label><input className="form-input" value={form.alternatePhone} onChange={(e) => setField('alternatePhone', e.target.value)} /></div>
              <div>
                <label className="settings-label">Applicant Photo *</label>
                <input type="file" accept="image/*" className="form-input" onChange={(e) => handleImageUpload('applicantPhotoUrl', e.target.files?.[0])} />
                {uploadingField === 'applicantPhotoUrl' && <p className="text-xs text-blue-500 mt-1">Uploading image...</p>}
                {form.applicantPhotoUrl && (
                  <div className="mt-2 flex items-center gap-2">
                    <img src={form.applicantPhotoUrl} alt="Applicant" className="h-12 w-12 rounded-lg object-cover border border-blue-100" />
                    <button type="button" className="text-xs text-red-500 hover:underline" onClick={() => setField('applicantPhotoUrl', '')}>Remove</button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-[#1a304c] mb-4">2. Bank Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="settings-label">Bank Name *</label>
                <select className="form-input" required value={form.bankName} onChange={(e) => setField('bankName', e.target.value)}>
                  <option value="">Select a bank</option>
                  {BANGLADESH_BANKS.map((bank) => <option key={bank} value={bank}>{bank}</option>)}
                </select>
              </div>
              <div><label className="settings-label">Account Name *</label><input className="form-input" required value={form.accountName} onChange={(e) => setField('accountName', e.target.value)} /></div>
              <div><label className="settings-label">Account Number *</label><input className="form-input" required value={form.accountNumber} onChange={(e) => setField('accountNumber', e.target.value)} /></div>
              <div><label className="settings-label">Branch *</label><input className="form-input" required value={form.branch} onChange={(e) => setField('branch', e.target.value)} /></div>
              <div><label className="settings-label">Routing Number *</label><input className="form-input" required value={form.routingNumber} onChange={(e) => setField('routingNumber', e.target.value)} /></div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="font-semibold text-[#1a304c]">3. Nominee Information</h3>
              <button type="button" className="btn-outline" onClick={addNominee}>
                <Icon className="fas fa-plus"></Icon> Add Nominee
              </button>
            </div>

            <div className="space-y-6">
              {nominees.map((nominee, index) => (
                <div key={index} className="rounded-xl border border-blue-100 p-4 bg-blue-50/30">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-medium text-[#103456]">Nominee {index + 1}</p>
                    {nominees.length > 1 && (
                      <button type="button" className="action-btn action-delete" onClick={() => removeNominee(index)}>
                        <Icon className="fas fa-trash"></Icon> Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="settings-label">Nominee Name *</label><input className="form-input" required value={nominee.name} onChange={(e) => setNomineeField(index, 'name', e.target.value)} /></div>
                    <div><label className="settings-label">Relation *</label><input className="form-input" required value={nominee.relation} onChange={(e) => setNomineeField(index, 'relation', e.target.value)} /></div>
                    <div><label className="settings-label">NID / Passport *</label><input className="form-input" required value={nominee.nidOrPassport} onChange={(e) => setNomineeField(index, 'nidOrPassport', e.target.value)} /></div>
                    <div><label className="settings-label">Phone *</label><input className="form-input" required value={nominee.phone} onChange={(e) => setNomineeField(index, 'phone', e.target.value)} /></div>
                    <div><label className="settings-label">Address *</label><input className="form-input" required value={nominee.address} onChange={(e) => setNomineeField(index, 'address', e.target.value)} /></div>
                    <div>
                      <label className="settings-label">Nominee Photo *</label>
                      <input type="file" accept="image/*" className="form-input" onChange={(e) => handleImageUpload('nomineePhotoUrl', e.target.files?.[0], index)} />
                      {uploadingField === `nomineePhotoUrl-${index}` && <p className="text-xs text-blue-500 mt-1">Uploading image...</p>}
                      {nominee.photoUrl && (
                        <div className="mt-2 flex items-center gap-2">
                          <img src={nominee.photoUrl} alt={`Nominee ${index + 1}`} className="h-12 w-12 rounded-lg object-cover border border-blue-100" />
                          <button type="button" className="text-xs text-red-500 hover:underline" onClick={() => setNomineeField(index, 'photoUrl', '')}>Remove</button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-blue-100 pt-4">
                    <p className="text-sm font-medium text-[#103456] mb-3">Nominee Bank Details</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="settings-label">Bank Name *</label>
                        <select className="form-input" required value={nominee.bankName} onChange={(e) => setNomineeField(index, 'bankName', e.target.value)}>
                          <option value="">Select a bank</option>
                          {BANGLADESH_BANKS.map((bank) => <option key={bank} value={bank}>{bank}</option>)}
                        </select>
                      </div>
                      <div><label className="settings-label">Account Name *</label><input className="form-input" required value={nominee.accountName} onChange={(e) => setNomineeField(index, 'accountName', e.target.value)} /></div>
                      <div><label className="settings-label">Account Number *</label><input className="form-input" required value={nominee.accountNumber} onChange={(e) => setNomineeField(index, 'accountNumber', e.target.value)} /></div>
                      <div><label className="settings-label">Branch *</label><input className="form-input" required value={nominee.branch} onChange={(e) => setNomineeField(index, 'branch', e.target.value)} /></div>
                      <div><label className="settings-label">Routing Number *</label><input className="form-input" required value={nominee.routingNumber} onChange={(e) => setNomineeField(index, 'routingNumber', e.target.value)} /></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold text-[#1a304c] mb-4">4. Payment Gateway</h3>
            {bankAccounts.length === 0 ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-600 text-sm">
                No payment bank account found. Please ask admin to add bank information in Settings.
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

                      {selected && (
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
                      )}
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          {isAdmin ? (
            <div className="card p-6 space-y-4">
              <h3 className="font-semibold text-[#1a304c]">5. Investment Date</h3>
              <div className="max-w-sm">
                <label className="settings-label">Investment Date *</label>
                <input
                  type="date"
                  className="form-input"
                  required
                  value={form.investmentDate}
                  onChange={(e) => setField('investmentDate', e.target.value)}
                />
              </div>
            </div>
          ) : null}

          <div className="card p-6 space-y-4">
            <h3 className="font-semibold text-[#1a304c]">{isAdmin ? '6. Supporting Document' : '5. Supporting Document'}</h3>
            <p className="text-sm text-blue-500">Attach a PDF or DOCX/DOC file (optional).</p>
            <div className="max-w-md">
              <label className="settings-label">Attach PDF or DOCX</label>
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="form-input"
                onChange={(e) => handleSupportingDocumentUpload(e.target.files?.[0])}
              />
              {uploadingField === 'supportingDocumentUrl' && <p className="text-xs text-blue-500 mt-1">Uploading document...</p>}
              {form.supportingDocumentUrl && (
                <div className="mt-2 flex items-center gap-2">
                  <a
                    href={form.supportingDocumentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {form.supportingDocumentName || 'View attached document'}
                  </a>
                  <button
                    type="button"
                    className="text-xs text-red-500 hover:underline"
                    onClick={() => setForm((prev) => ({ ...prev, supportingDocumentUrl: '', supportingDocumentName: '' }))}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h3 className="font-semibold text-[#1a304c]">{isAdmin ? '7. Disclaimer & Signature' : '6. Disclaimer & Signature'}</h3>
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
              {uploadingField === 'signatureImageUrl' && <p className="text-xs text-blue-500 mt-1">Uploading image...</p>}
              {form.signatureImageUrl && (
                <div className="mt-2 flex items-center gap-2">
                  <img src={form.signatureImageUrl} alt="Signature" className="h-12 w-28 rounded-lg object-cover border border-blue-100 bg-white" />
                  <button type="button" className="text-xs text-red-500 hover:underline" onClick={() => setField('signatureImageUrl', '')}>Remove</button>
                </div>
              )}
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={isPending || Boolean(uploadingField) || !bankAccounts.length} className="btn-primary">
                <Icon className={`fas ${isPending ? 'fa-spinner fa-spin' : 'fa-save'}`}></Icon>
                {isPending ? (isEditMode ? 'Updating...' : 'Submitting...') : (isEditMode ? 'Update Investment' : 'Submit Investment')}
              </button>
            </div>
          </div>
        </form>
      )}

    </div>
  );
}