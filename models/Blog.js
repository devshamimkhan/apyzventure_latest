import mongoose from 'mongoose';

const BlogSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  content: { type: String, required: true },
  featuredImage: { type: String },
  categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'BlogCategory', default: [] }],
  tags: [{ type: mongoose.Schema.Types.ObjectId, ref: 'BlogTag', default: [] }],
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  publishDate: { type: Date, default: null },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

BlogSchema.index({ publishDate: -1 });

export default mongoose.models.Blog || mongoose.model('Blog', BlogSchema);
