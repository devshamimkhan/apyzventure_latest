import mongoose from 'mongoose';

const NewsletterSubscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    normalizedEmail: { type: String, required: true, trim: true, lowercase: true, unique: true },
    source: { type: String, default: 'home-newsletter', trim: true },
    subscribedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

NewsletterSubscriberSchema.index({ subscribedAt: -1 });

const existingModel = mongoose.models.NewsletterSubscriber;
if (existingModel) {
  const hasExpectedFields = Boolean(
    existingModel.schema?.path('email') &&
    existingModel.schema?.path('normalizedEmail') &&
    existingModel.schema?.path('source') &&
    existingModel.schema?.path('subscribedAt')
  );

  if (!hasExpectedFields) {
    mongoose.deleteModel('NewsletterSubscriber');
  }
}

export default mongoose.models.NewsletterSubscriber || mongoose.model('NewsletterSubscriber', NewsletterSubscriberSchema);
