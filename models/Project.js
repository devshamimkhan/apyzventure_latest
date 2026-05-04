import mongoose from 'mongoose';

const FAQSchema = new mongoose.Schema({
  question: String,
  answer: String,
});

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String },
  longDescription: { type: String },
  projectType: { type: String, enum: ['Murabaha', 'Mudaraba', 'Musharaka'], required: true },
  duration: { type: Number, required: true }, // in months
  profitPercent: {
    type: Number,
    default: null,
    validate: {
      validator(value) {
        if (this.projectType === 'Murabaha') return Number.isFinite(value) && value > 0;
        return value === null || value === undefined || Number.isFinite(value);
      },
      message: 'Profit % is required for Murabaha projects',
    },
  },
  profitDisbursementCycle: { type: String, enum: ['Monthly', 'Quarterly', 'Bi-annually', 'Annually', 'At maturity'], default: 'Monthly' },
  investmentDisbursementCycle: { type: String, enum: ['Monthly', 'Quarterly', 'Bi-annually', 'Annually', 'At maturity'], default: 'At maturity' },
  targetAmount: { type: Number, required: true },
  minInvestment: { type: Number, required: true },
  collectedAmount: { type: Number, default: 0 },
  thumbnail: { type: String },
  gallery: [{ type: String }],
  videoUrl: { type: String },
  pdf: { type: String },
  faq: [FAQSchema],
  status: { type: String, enum: ['Draft', 'Active', 'Completed', 'Suspended'], default: 'Draft' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

ProjectSchema.index({ status: 1 });
ProjectSchema.index({ projectType: 1 });

export default mongoose.models.Project || mongoose.model('Project', ProjectSchema);
