import mongoose from 'mongoose';

const InvestmentDisbursementListSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  investmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Investment', required: true, index: true },
  investorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  projectType: { type: String, enum: ['Murabaha', 'Musharaka', 'Mudaraba'], required: true },
  cycleNumber: { type: Number, required: true, min: 1 },
  cycleStartDate: { type: Date, required: true },
  cycleEndDate: { type: Date, required: true, index: true },
  disbursementAmount: { type: Number, required: true },
  status: { type: String, enum: ['Pending', 'pending_admin_approval', 'PendingAdminApproval', 'Disbursed'], default: 'Pending', index: true },
  pendingFromStatus: { type: String, enum: ['Pending', null], default: null },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  markedAt: { type: Date, default: null },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt: { type: Date, default: null },
  rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  rejectedAt: { type: Date, default: null },
}, { timestamps: true, collection: 'InvestmentDisbursementList' });

InvestmentDisbursementListSchema.index({ investmentId: 1, cycleNumber: 1 }, { unique: true });
InvestmentDisbursementListSchema.index({ status: 1, cycleEndDate: 1 });
InvestmentDisbursementListSchema.index({ projectId: 1, investorId: 1, cycleEndDate: -1 });

const existingInvestmentDisbursementListModel = mongoose.models.InvestmentDisbursementList;
if (existingInvestmentDisbursementListModel) {
  const enumValues = existingInvestmentDisbursementListModel.schema?.path('status')?.enumValues || [];
  if (!enumValues.includes('pending_admin_approval')) {
    mongoose.deleteModel('InvestmentDisbursementList');
  }
}

export default mongoose.models.InvestmentDisbursementList
  || mongoose.model('InvestmentDisbursementList', InvestmentDisbursementListSchema);
