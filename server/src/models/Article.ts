import mongoose from 'mongoose';

const ArticleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 200 },
    content: { type: String, required: true },
    excerpt: { type: String, maxlength: 300 },
    author: { type: String, default: 'Admin' },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);
ArticleSchema.index({ title: 'text', content: 'text' });
export default mongoose.model('Article', ArticleSchema);
