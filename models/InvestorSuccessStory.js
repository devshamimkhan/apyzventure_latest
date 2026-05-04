import mongoose from 'mongoose';

const InvestorSuccessStorySchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true },
    authorName: { type: String, required: true, trim: true },
    designation: { type: String, default: '', trim: true },
    imageUrl: { type: String, default: '', trim: true },
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    sortOrder: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

InvestorSuccessStorySchema.index({ status: 1, sortOrder: 1, createdAt: -1 });

const existingModel = mongoose.models.InvestorSuccessStory;
if (existingModel) {
  const hasExpectedStatusEnum = ['draft', 'published'].every((value) =>
    existingModel.schema?.path('status')?.enumValues?.includes(value)
  );
  const hasExpectedFields = Boolean(
    existingModel.schema?.path('content') &&
    existingModel.schema?.path('authorName') &&
    existingModel.schema?.path('designation') &&
    existingModel.schema?.path('imageUrl') &&
    existingModel.schema?.path('sortOrder')
  );

  if (!hasExpectedStatusEnum || !hasExpectedFields) {
    mongoose.deleteModel('InvestorSuccessStory');
  }
}

export default mongoose.models.InvestorSuccessStory || mongoose.model('InvestorSuccessStory', InvestorSuccessStorySchema);
