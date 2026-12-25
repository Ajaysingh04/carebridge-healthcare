import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  status: { type: String, enum: ['open', 'locked', 'booked', 'blocked'], default: 'open' },
  lockedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lockedUntil: { type: Date },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
}, { timestamps: true });

availabilitySchema.index({ doctor: 1, startsAt: 1 }, { unique: true });
availabilitySchema.index({ doctor: 1, status: 1, startsAt: 1 });

export default mongoose.model('DoctorAvailability', availabilitySchema);
