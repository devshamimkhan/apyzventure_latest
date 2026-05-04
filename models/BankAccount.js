import mongoose from 'mongoose';

const BankAccountSchema = new mongoose.Schema(
  {
    bankName: { type: String, required: true, trim: true },
    bankAccount: { type: String, required: true, trim: true },
    bankRoutingNumber: { type: String, required: true, trim: true },
    bankBranch: { type: String, required: true, trim: true },
    bankHolder: { type: String, required: true, trim: true },
    bankType: { type: String, default: 'business', trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.BankAccount || mongoose.model('BankAccount', BankAccountSchema);
