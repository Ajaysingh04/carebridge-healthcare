import mongoose from 'mongoose';

const doctorProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  specialty: { type: String, required: true, trim: true, maxlength: 80 },
  qualifications: [{ type: String, trim: true, maxlength: 100 }],
  experienceYears: { type: Number, min: 0, max: 70, default: 0 },
  consultationFee: { type: Number, required: true, min: 0, max: 100000 },
  clinicName: { type: String, trim: true, maxlength: 120 },
  city: { type: String, trim: true, maxlength: 80 },
  bio: { type: String, trim: true, maxlength: 1500 },
  approvalStatus: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  acceptingAppointments: { type: Boolean, default: true }
}, { timestamps: true });

doctorProfileSchema.index({ approvalStatus: 1, specialty: 1, city: 1 });

export default mongoose.model('DoctorProfile', doctorProfileSchema);
