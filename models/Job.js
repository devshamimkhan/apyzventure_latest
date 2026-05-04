import mongoose from 'mongoose';

const JobDocumentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    size: { type: Number, default: 0, min: 0 },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, default: '' },
  location: { type: String, trim: true, default: '' },
  employmentType: { type: String, trim: true, default: '' },
  experience: { type: String, trim: true, default: '' },
  applicationDeadline: { type: Date, default: null },
  applicationFormUrl: { type: String, trim: true, default: '' },
  documents: { type: [JobDocumentSchema], default: [] },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  publishDate: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

JobSchema.index({ publishDate: -1 });

const existingJobModel = mongoose.models.Job;
if (existingJobModel) {
  const hasExpectedStatusEnum = ['draft', 'published'].every((v) =>
    existingJobModel.schema?.path('status')?.enumValues?.includes(v)
  );
  const hasExpectedFields = Boolean(
    existingJobModel.schema?.path('slug') &&
    existingJobModel.schema?.path('documents') &&
    existingJobModel.schema?.path('applicationFormUrl') &&
    existingJobModel.schema?.path('location') &&
    existingJobModel.schema?.path('employmentType') &&
    existingJobModel.schema?.path('experience') &&
    existingJobModel.schema?.path('applicationDeadline')
  );

  if (!hasExpectedStatusEnum || !hasExpectedFields) {
    mongoose.deleteModel('Job');
  }
}

export default mongoose.models.Job || mongoose.model('Job', JobSchema);
