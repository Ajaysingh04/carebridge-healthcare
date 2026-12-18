import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true, maxlength: 254 },
  phone: { type: String, unique: true, sparse: true, trim: true, maxlength: 20 },
  passwordHash: { type: String, select: false },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], required: true },
  accountStatus: { type: String, enum: ['active', 'pending', 'suspended'], default: 'active' },
  dob: { type: String, trim: true, maxlength: 20 },
  gender: { type: String, trim: true, maxlength: 20 },
  bloodGroup: { type: String, trim: true, maxlength: 10 },
  address: { type: String, trim: true, maxlength: 250 },
  city: { type: String, trim: true, maxlength: 80 },
  state: { type: String, trim: true, maxlength: 80 },
  pinCode: { type: String, trim: true, maxlength: 10 },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
