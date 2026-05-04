import mongoose from 'mongoose';

const CMSPageSchema = new mongoose.Schema({
  pageKey: { type: String, required: true, unique: true }, // about, contact, privacy, terms, or custom slug
  title: { type: String, required: true },
  content: { type: String },
  slug: { type: String },
  status: { type: String, enum: ['Draft', 'Published'], default: 'Published' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

export default mongoose.models.CMSPage || mongoose.model('CMSPage', CMSPageSchema);
