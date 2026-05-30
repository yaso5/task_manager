import mongoose from 'mongoose';

const subtaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
    dueDate: Date,
    assignee: { type: String, default: '' }
  },
  { timestamps: true }
);

const commentSchema = new mongoose.Schema(
  {
    body: { type: String, required: true, trim: true },
    authorName: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

const attachmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    url: { type: String, required: true },
    type: { type: String, default: 'link' }
  },
  { _id: false }
);

const taskSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, default: '', maxlength: 4000 },
    status: {
      type: String,
      enum: ['todo', 'in_progress', 'blocked', 'review', 'done', 'cancelled'],
      default: 'todo',
      index: true
    },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium', index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
    tags: [{ type: String, trim: true, lowercase: true }],
    startDate: Date,
    dueDate: { type: Date, index: true },
    reminderAt: Date,
    completedAt: Date,
    estimatedMinutes: { type: Number, min: 0, default: 0 },
    actualMinutes: { type: Number, min: 0, default: 0 },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    location: { type: String, default: '' },
    energy: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    recurrence: {
      frequency: { type: String, enum: ['none', 'daily', 'weekly', 'monthly', 'yearly'], default: 'none' },
      interval: { type: Number, min: 1, default: 1 },
      endsAt: Date
    },
    subtasks: [subtaskSchema],
    comments: [commentSchema],
    attachments: [attachmentSchema],
    dependencyNotes: { type: String, default: '' },
    sharedWith: [{ type: String, lowercase: true, trim: true }],
    isPrivate: { type: Boolean, default: true },
    isPinned: { type: Boolean, default: false },
    isFavorite: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

taskSchema.index({ title: 'text', description: 'text', tags: 'text' });

taskSchema.pre('save', function setCompletedAt(next) {
  if (this.isModified('status')) {
    this.completedAt = this.status === 'done' ? this.completedAt || new Date() : undefined;
    if (this.status === 'done') this.progress = 100;
  }
  next();
});

export default mongoose.model('Task', taskSchema);
