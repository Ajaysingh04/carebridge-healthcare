import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  orderId: { type: String, required: true, unique: true },
  paymentId: { type: String, sparse: true },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'INR' },
  method: { type: String, default: 'Razorpay' },
  status: { type: String, enum: ['created', 'paid', 'failed', 'refunded'], default: 'created' },
}, { timestamps: true });

export default mongoose.model('Payment', paymentSchema);

