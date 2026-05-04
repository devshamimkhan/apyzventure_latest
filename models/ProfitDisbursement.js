import mongoose from 'mongoose';

const ProfitDisbursementSchema = new mongoose.Schema({
  investment: { type: mongoose.Schema.Types.ObjectId, ref: 'Investment', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  investor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  profitAmount: { type: Number, required: true }, // positive = profit, negative = loss
  profitPercent: { type: Number },
  cycleNumber: { type: Number, default: 1 },
  disbursementType: { type: String, enum: ['Profit', 'Loss'], default: 'Profit' },
  status: { type: String, enum: ['Pending', 'Paid', 'Loss'], default: 'Pending' },
  paidAt: { type: Date },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  notes: { type: String },
}, { timestamps: true });

ProfitDisbursementSchema.index({ project: 1 });
ProfitDisbursementSchema.index({ investor: 1 });
ProfitDisbursementSchema.index({ status: 1 });

export default mongoose.models.ProfitDisbursement || mongoose.model('ProfitDisbursement', ProfitDisbursementSchema);
