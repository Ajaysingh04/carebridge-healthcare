import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  startsAt: { type: Date, required: true },
  endsAt: { type: Date, required: true },
  mode: { type: String, enum: ['in_person', 'video'], default: 'in_person' },
  reason: { type: String, trim: true, maxlength: 500 },
  status: { type: String, enum: ['requested', 'confirmed', 'rejected', 'cancelled', 'completed'], default: 'requested' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid', 'refunded'], default: 'unpaid' },
  feeAtBooking: { type: Number, required: true },
  activeSlotKey: { type: String, select: false }
}, { timestamps: true });

// The sparse unique key prevents two active bookings for the same doctor and slot.
// It is removed when a booking is rejected or cancelled, freeing that slot.
appointmentSchema.index({ activeSlotKey: 1 }, { unique: true, sparse: true });
appointmentSchema.index({ patient: 1, startsAt: -1 });
appointmentSchema.index({ doctor: 1, startsAt: 1 });

export default mongoose.model('Appointment', appointmentSchema);
