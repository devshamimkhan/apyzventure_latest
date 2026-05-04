import mongoose from 'mongoose';

const SiteSettingsSchema = new mongoose.Schema(
  {
    singleton: { type: Boolean, default: true, unique: true },
    siteName: { type: String, default: 'ApyzVenture' },
    logo: { type: String },
    contactEmail: { type: String },
    currency: { type: String, default: 'BDT' },
    currencySymbol: { type: String, default: '৳' },
    defaultProfitPercent: { type: Number, default: 10 },
    resendApiKey: { type: String },
    resendFrom: { type: String },
    smtpHost: { type: String },
    smtpPort: { type: Number },
    smtpUser: { type: String },
    smtpPass: { type: String },
    bankName: { type: String },
    bankAccount: { type: String },
    bankRoutingNumber: { type: String },
    bankBranch: { type: String },
    bankHolder: { type: String },
    bankType: { type: String },
    bankAccounts: [
      {
        bankName: { type: String },
        bankAccount: { type: String },
        bankRoutingNumber: { type: String },
        bankBranch: { type: String },
        bankHolder: { type: String },
        bankType: { type: String },
      },
    ],
  },
  { timestamps: true }
);

const existingModel = mongoose.models.SiteSettings;
if (existingModel) {
  const hasExpectedFields = Boolean(
    existingModel.schema?.path('siteName') &&
    existingModel.schema?.path('contactEmail') &&
    existingModel.schema?.path('resendApiKey') &&
    existingModel.schema?.path('resendFrom')
  );

  if (!hasExpectedFields) {
    mongoose.deleteModel('SiteSettings');
  }
}

export default mongoose.models.SiteSettings || mongoose.model('SiteSettings', SiteSettingsSchema);
