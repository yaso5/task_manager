import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 60 },
    color: { type: String, default: '#2f80ed' },
    icon: { type: String, default: 'folder' },
    description: { type: String, default: '', maxlength: 280 },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

categorySchema.index({ owner: 1, name: 1 }, { unique: true });

export default mongoose.model('Category', categorySchema);
