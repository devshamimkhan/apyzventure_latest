import mongoose from 'mongoose';

const BankDetailSchema = new mongoose.Schema({
  bankName: { type: String, trim: true },
  accountName: { type: String, trim: true },
  accountNumber: { type: String, trim: true },
  branch: { type: String, trim: true },
  routingNumber: { type: String, trim: true },
}, { _id: false });

const NomineeSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  relation: { type: String, trim: true },
  nidOrPassport: { type: String, trim: true },
  phone: { type: String, trim: true },
  address: { type: String, trim: true },
  photoUrl: { type: String, trim: true },
  bankDetails: { type: BankDetailSchema, default: () => ({}) },
}, { _id: false });

const InvestmentDocumentSchema = new mongoose.Schema({
  fullName: { type: String, trim: true },
  nidOrPassport: { type: String, trim: true },
  address: { type: String, trim: true },
  phone: { type: String, trim: true },
  alternatePhone: { type: String, trim: true },
  applicantPhotoUrl: { type: String, trim: true },
  bankDetails: { type: BankDetailSchema, default: () => ({}) },
  nominees: { type: [NomineeSchema], default: [] },
  investmentBy: { type: String, trim: true, default: 'Self' },
  paymentMethod: { type: String, trim: true },
  transactionId: { type: String, trim: true },
  senderAccountNumber: { type: String, trim: true },
  supportingDocumentUrl: { type: String, trim: true },
  supportingDocumentName: { type: String, trim: true },
  disclaimerAccepted: { type: Boolean, default: false },
  signatureName: { type: String, trim: true },
  signatureImageUrl: { type: String, trim: true },
  signedAt: { type: Date },
}, { _id: false });

const InvestmentSchema = new mongoose.Schema({
  investor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  amount: { type: Number, required: true },
  investmentDate: { type: Date, default: Date.now, index: true },
  investmentDocument: { type: InvestmentDocumentSchema, default: () => ({}) },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  approvedAt: { type: Date },
  rejectedAt: { type: Date },
  rejectionReason: { type: String },
  notes: { type: String },
}, { timestamps: true });

InvestmentSchema.index({ investor: 1 });
InvestmentSchema.index({ project: 1 });
InvestmentSchema.index({ status: 1 });

export default mongoose.models.Investment || mongoose.model('Investment', InvestmentSchema);
