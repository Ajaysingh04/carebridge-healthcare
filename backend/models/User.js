import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  phone: { type: String, trim: true, maxlength: 20 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], required: true },
  accountStatus: { type: String, enum: ['active', 'pending', 'suspended'], default: 'active' }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
