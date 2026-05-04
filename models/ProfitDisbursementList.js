import mongoose from 'mongoose';

const ProfitDisbursementListSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  investmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Investment', required: true, index: true },
  investorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  projectType: { type: String, enum: ['Murabaha', 'Musharaka', 'Mudaraba'], required: true },
  cycleNumber: { type: Number, required: true, min: 1 },
  cycleStartDate: { type: Date, required: true },
  cycleEndDate: { type: Date, required: true, index: true },
  expectedProfit: { type: Number, default: null },
  actualProfitOrLoss: { type: Number, default: null },
  status: { type: String, enum: ['Pending', 'Calculated', 'pending_admin_approval', 'PendingAdminApproval', 'Disbursed'], default: 'Pending', index: true },
  pendingFromStatus: { type: String, enum: ['Pending', 'Calculated', null], default: null },
  markedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  markedAt: { type: Date, default: null },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt: { type: Date, default: null },
  rejectedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  rejectedAt: { type: Date, default: null },
}, { timestamps: true, collection: 'ProfitDisbursementList' });

// Idempotency guard: one cycle row per investment per cycle.
ProfitDisbursementListSchema.index({ investmentId: 1, cycleNumber: 1 }, { unique: true });
ProfitDisbursementListSchema.index({ status: 1, cycleEndDate: 1 });
ProfitDisbursementListSchema.index({ projectId: 1, investorId: 1, cycleEndDate: -1 });

const existingProfitDisbursementListModel = mongoose.models.ProfitDisbursementList;
if (existingProfitDisbursementListModel) {
  const enumValues = existingProfitDisbursementListModel.schema?.path('status')?.enumValues || [];
  if (!enumValues.includes('pending_admin_approval')) {
    mongoose.deleteModel('ProfitDisbursementList');
  }
}

export default mongoose.models.ProfitDisbursementList
  || mongoose.model('ProfitDisbursementList', ProfitDisbursementListSchema);
