import mongoose from 'mongoose';

const TransactionLogSchema = new mongoose.Schema({
  type: { type: String, enum: ['ProfitDisbursement', 'LossDisbursement', 'InvestmentDisbursement', 'InvestmentApproved', 'InvestmentRejected', 'InvestmentCreated'], required: true },
  referenceId: { type: mongoose.Schema.Types.ObjectId },
  investor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project' },
  amount: { type: Number },
  description: { type: String },
  performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

TransactionLogSchema.index({ investor: 1 });
TransactionLogSchema.index({ project: 1 });
TransactionLogSchema.index({ type: 1 });
TransactionLogSchema.index({ createdAt: -1 });

export default mongoose.models.TransactionLog || mongoose.model('TransactionLog', TransactionLogSchema);
