import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    avatarUrl: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    preferences: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
      defaultView: { type: String, enum: ['list', 'board', 'calendar'], default: 'list' },
      weekStartsOn: { type: String, enum: ['sunday', 'monday'], default: 'monday' }
    }
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.statics.createWithPassword = async function createWithPassword(data) {
  const passwordHash = await bcrypt.hash(data.password, 12);
  return this.create({ name: data.name, email: data.email, passwordHash });
};

export default mongoose.model('User', userSchema);
