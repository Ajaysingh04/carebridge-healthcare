import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  dose: { type: String, trim: true },
  frequency: { type: String, trim: true },
  duration: { type: String, trim: true },
}, { _id: false });

const prescriptionSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
  diagnosis: { type: String, required: true, trim: true, maxlength: 500 },
  medicines: { type: [medicineSchema], default: [] },
  notes: { type: String, trim: true, maxlength: 1500 },
  followUpDate: { type: String, trim: true, maxlength: 30 },
}, { timestamps: true });

export default mongoose.model('Prescription', prescriptionSchema);

