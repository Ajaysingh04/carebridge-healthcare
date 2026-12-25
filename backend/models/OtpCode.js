import mongoose from 'mongoose';

const otpCodeSchema = new mongoose.Schema({
  phone: { type: String, required: true, index: true, trim: true },
  otpHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  resendAfter: { type: Date, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
}, { timestamps: true });

export default mongoose.model('OtpCode', otpCodeSchema);

