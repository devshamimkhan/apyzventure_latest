import mongoose from 'mongoose';

const InvestmentDisbursementSchema = new mongoose.Schema({
  investment: { type: mongoose.Schema.Types.ObjectId, ref: 'Investment', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  investor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  cycleNumber: { type: Number, default: 1 },
  dueDate: { type: Date },
  status: { type: String, enum: ['Pending', 'Paid'], default: 'Pending' },
  paidAt: { type: Date },
}, { timestamps: true });

InvestmentDisbursementSchema.index({ project: 1 });
InvestmentDisbursementSchema.index({ investor: 1 });
InvestmentDisbursementSchema.index({ status: 1 });

export default mongoose.models.InvestmentDisbursement || mongoose.model('InvestmentDisbursement', InvestmentDisbursementSchema);
