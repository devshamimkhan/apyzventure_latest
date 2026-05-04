import mongoose from 'mongoose';

const BlogTagSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: { type: String, required: true, trim: true, lowercase: true, unique: true },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
  },
  { timestamps: true }
);

BlogTagSchema.index({ name: 1 });

BlogTagSchema.pre('validate', function normalizeBeforeValidate() {
  this.name = String(this.name || '').trim();
  this.normalizedName = this.name.toLowerCase();
  this.slug = String(this.slug || '').trim().toLowerCase();
});

const existingBlogTagModel = mongoose.models.BlogTag;
if (existingBlogTagModel) {
  const hasExpectedFields = Boolean(
    existingBlogTagModel.schema?.path('name') &&
    existingBlogTagModel.schema?.path('normalizedName') &&
    existingBlogTagModel.schema?.path('slug')
  );

  const normalizedNameIsUnique = Boolean(
    existingBlogTagModel.schema?.path('normalizedName')?.options?.unique
  );

  const slugIsUnique = Boolean(
    existingBlogTagModel.schema?.path('slug')?.options?.unique
  );

  if (!hasExpectedFields || !normalizedNameIsUnique || !slugIsUnique) {
    mongoose.deleteModel('BlogTag');
  }
}

export default mongoose.models.BlogTag || mongoose.model('BlogTag', BlogTagSchema);
