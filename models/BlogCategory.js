import mongoose from 'mongoose';

const BlogCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    normalizedName: { type: String, required: true, trim: true, lowercase: true, unique: true },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
  },
  { timestamps: true }
);

BlogCategorySchema.index({ name: 1 });

BlogCategorySchema.pre('validate', function normalizeBeforeValidate() {
  this.name = String(this.name || '').trim();
  this.normalizedName = this.name.toLowerCase();
  this.slug = String(this.slug || '').trim().toLowerCase();
});

const existingBlogCategoryModel = mongoose.models.BlogCategory;
if (existingBlogCategoryModel) {
  const hasExpectedFields = Boolean(
    existingBlogCategoryModel.schema?.path('name') &&
    existingBlogCategoryModel.schema?.path('normalizedName') &&
    existingBlogCategoryModel.schema?.path('slug')
  );

  const normalizedNameIsUnique = Boolean(
    existingBlogCategoryModel.schema?.path('normalizedName')?.options?.unique
  );

  const slugIsUnique = Boolean(
    existingBlogCategoryModel.schema?.path('slug')?.options?.unique
  );

  if (!hasExpectedFields || !normalizedNameIsUnique || !slugIsUnique) {
    mongoose.deleteModel('BlogCategory');
  }
}

export default mongoose.models.BlogCategory || mongoose.model('BlogCategory', BlogCategorySchema);
