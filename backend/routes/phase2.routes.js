import { createHmac, randomBytes } from 'node:crypto';
import { Router } from 'express';
import { isDatabaseReady } from '../config/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import Appointment from '../models/Appointment.js';
import DoctorAvailability from '../models/DoctorAvailability.js';
import DoctorProfile from '../models/DoctorProfile.js';
import FamilyMember from '../models/FamilyMember.js';
import Notification from '../models/Notification.js';
import Payment from '../models/Payment.js';
import Prescription from '../models/Prescription.js';
import Review from '../models/Review.js';
import Specialty from '../models/Specialty.js';
import { sendMail, sendSupportTicketEmail } from '../utils/mailer.js';

const router = Router();
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const fail = (statusCode, code, message) => Object.assign(new Error(message), { statusCode, code });
const needsDatabase = (_req, _res, next) => isDatabaseReady() ? next() : next(fail(503, 'DATABASE_UNAVAILABLE', 'Database is unavailable'));

router.use(needsDatabase);

// --- Specialties ---
router.get('/specialties', asyncRoute(async (_req, res) => {
  const list = await Specialty.find({ isActive: true }).sort({ name: 1 });
  res.json({ success: true, data: list.map((s) => ({ id: s.id, name: s.name, slug: s.slug, icon: s.icon, description: s.description })) });
}));

// --- Atomic Temporary Slot Lock (10 min) ---
router.post('/appointments/lock-slot', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const { doctorId, startsAt } = req.body || {};
  const start = new Date(startsAt);
  if (!doctorId || Number.isNaN(start.getTime()) || start <= new Date()) {
    throw fail(400, 'INVALID_SLOT', 'Provide a valid doctor and future time slot');
  }
  const profile = await DoctorProfile.findOne({ _id: doctorId, approvalStatus: 'approved', acceptingAppointments: true });
  if (!profile) throw fail(404, 'DOCTOR_NOT_FOUND', 'Doctor not available');

  const now = new Date();
  const lockUntil = new Date(now.getTime() + 10 * 60 * 1000);
  const slot = await DoctorAvailability.findOneAndUpdate(
    {
      doctor: profile.user,
      startsAt: start,
      $or: [
        { status: 'open' },
        { status: 'locked', lockedUntil: { $lt: now } },
        { status: 'locked', lockedBy: req.user._id },
      ],
    },
    { $set: { status: 'locked', lockedBy: req.user._id, lockedUntil: lockUntil } },
    { new: true }
  );
  if (!slot) throw fail(409, 'SLOT_UNAVAILABLE', 'This slot is currently locked or booked by another patient');
  res.json({ success: true, data: { slotId: slot.id, startsAt: slot.startsAt, lockedUntil: lockUntil } });
}));

// --- Family Members CRUD ---
router.get('/family-members', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const members = await FamilyMember.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: members.map((m) => ({ id: m.id, name: m.name, relation: m.relation, dob: m.dob, age: m.age, gender: m.gender, bloodGroup: m.bloodGroup })) });
}));

router.post('/family-members', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const { name, relation, dob, age, gender, bloodGroup } = req.body || {};
  if (!name?.trim() || !relation?.trim()) throw fail(400, 'INVALID_MEMBER', 'Name and relation are required');
  const member = await FamilyMember.create({ owner: req.user._id, name: name.trim(), relation: relation.trim(), dob, age, gender, bloodGroup });
  res.status(201).json({ success: true, data: { id: member.id, name: member.name, relation: member.relation, dob: member.dob, age: member.age, gender: member.gender, bloodGroup: member.bloodGroup } });
}));

router.put('/family-members/:id', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const member = await FamilyMember.findOne({ _id: req.params.id, owner: req.user._id });
  if (!member) throw fail(404, 'MEMBER_NOT_FOUND', 'Family member not found');
  ['name', 'relation', 'dob', 'age', 'gender', 'bloodGroup'].forEach((k) => {
    if (req.body?.[k] !== undefined) member[k] = req.body[k];
  });
  await member.save();
  res.json({ success: true, data: { id: member.id, name: member.name, relation: member.relation, dob: member.dob, age: member.age, gender: member.gender, bloodGroup: member.bloodGroup } });
}));

router.delete('/family-members/:id', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const removed = await FamilyMember.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!removed) throw fail(404, 'MEMBER_NOT_FOUND', 'Family member not found');
  res.json({ success: true, data: { id: removed.id, deleted: true } });
}));

// --- Prescriptions ---
router.get('/prescriptions/my', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const items = await Prescription.find({ patient: req.user._id }).sort({ createdAt: -1 }).populate('doctor', 'name');
  res.json({
    success: true,
    data: items.map((rx) => ({ id: rx.id, doctor: rx.doctor, diagnosis: rx.diagnosis, medicines: rx.medicines, notes: rx.notes, followUpDate: rx.followUpDate, createdAt: rx.createdAt })),
  });
}));

router.get('/prescriptions/:id', authenticate, asyncRoute(async (req, res) => {
  const rx = await Prescription.findById(req.params.id).populate('doctor', 'name').populate('patient', 'name');
  if (!rx) throw fail(404, 'PRESCRIPTION_NOT_FOUND', 'Prescription not found');
  if (req.user.role === 'patient' && String(rx.patient._id) !== req.user.id) throw fail(403, 'FORBIDDEN', 'Access denied');
  if (req.user.role === 'doctor' && String(rx.doctor._id) !== req.user.id) throw fail(403, 'FORBIDDEN', 'Access denied');
  res.json({ success: true, data: { id: rx.id, patient: rx.patient, doctor: rx.doctor, diagnosis: rx.diagnosis, medicines: rx.medicines, notes: rx.notes, followUpDate: rx.followUpDate, createdAt: rx.createdAt } });
}));

router.post('/prescriptions', authenticate, requireRole('doctor'), asyncRoute(async (req, res) => {
  const { patientId, appointmentId, diagnosis, medicines = [], notes = '', followUpDate = '' } = req.body || {};
  if (!patientId || !diagnosis?.trim()) throw fail(400, 'INVALID_PRESCRIPTION', 'Patient ID and diagnosis are required');
  const rx = await Prescription.create({ patient: patientId, doctor: req.user._id, appointment: appointmentId, diagnosis: diagnosis.trim(), medicines, notes, followUpDate });
  await Notification.create({ user: patientId, title: 'Prescription Ready', body: `Dr. ${req.user.name} issued your digital prescription.`, type: 'prescription' });
  res.status(201).json({ success: true, data: { id: rx.id, diagnosis: rx.diagnosis, createdAt: rx.createdAt } });
}));

// --- Payments (Razorpay Ready) ---
router.get('/payments/my', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const items = await Payment.find({ patient: req.user._id }).sort({ createdAt: -1 }).populate('doctor', 'name');
  res.json({
    success: true,
    data: items.map((p) => ({ id: p.id, orderId: p.orderId, paymentId: p.paymentId, doctor: p.doctor, appointmentId: p.appointment, amount: p.amount, method: p.method, status: p.status, createdAt: p.createdAt })),
  });
}));

router.post('/payments/create-order', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const { doctorId, appointmentId } = req.body || {};
  const profile = await DoctorProfile.findOne({ _id: doctorId, approvalStatus: 'approved' });
  if (!profile) throw fail(404, 'DOCTOR_NOT_FOUND', 'Doctor not found');
  const amount = profile.consultationFee;

  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw fail(503, 'RAZORPAY_NOT_CONFIGURED', 'Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env to enable live payments');
  }

  const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
  const rzRes = await fetch('https://api.razorpay.com/v1/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Basic ${auth}` },
    body: JSON.stringify({ amount: Math.round(amount * 100), currency: 'INR', receipt: `hc_${randomBytes(6).toString('hex')}` }),
  });
  const order = await rzRes.json();
  if (!rzRes.ok || !order?.id) throw fail(502, 'RAZORPAY_ERROR', 'Failed to create payment order');

  await Payment.create({ patient: req.user._id, doctor: profile.user, appointment: appointmentId, orderId: order.id, amount, status: 'created' });
  res.status(201).json({ success: true, data: { orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID } });
}));

router.post('/payments/verify', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body || {};
  if (!orderId || !paymentId || !signature) throw fail(400, 'INVALID_PAYMENT_PAYLOAD', 'Order ID, payment ID, and signature are required');
  if (!process.env.RAZORPAY_KEY_SECRET) throw fail(503, 'RAZORPAY_NOT_CONFIGURED', 'Razorpay secret is missing');

  const expected = createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${orderId}|${paymentId}`).digest('hex');
  if (expected !== signature) throw fail(400, 'SIGNATURE_MISMATCH', 'Payment signature verification failed');

  const payment = await Payment.findOneAndUpdate(
    { orderId, patient: req.user._id },
    { $set: { paymentId, status: 'paid' } },
    { new: true }
  );
  if (!payment) throw fail(404, 'PAYMENT_NOT_FOUND', 'Order not found');
  if (payment.appointment) {
    await Appointment.updateOne({ _id: payment.appointment }, { $set: { paymentStatus: 'paid', status: 'confirmed' } });
  }
  await Notification.create({ user: req.user._id, title: 'Payment Successful', body: `₹${payment.amount} received (${paymentId}).`, type: 'payment' });
  res.json({ success: true, data: { orderId, paymentId, status: 'paid' } });
}));

// --- Reviews ---
router.get('/doctors/:id/reviews', asyncRoute(async (req, res) => {
  const profile = await DoctorProfile.findById(req.params.id);
  if (!profile) throw fail(404, 'DOCTOR_NOT_FOUND', 'Doctor not found');
  const reviews = await Review.find({ doctor: profile.user, status: 'approved' }).sort({ createdAt: -1 }).populate('patient', 'name');
  res.json({ success: true, data: reviews.map((r) => ({ id: r.id, author: r.patient?.name || 'Patient', rating: r.rating, comment: r.comment, createdAt: r.createdAt })) });
}));

router.post('/reviews', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const { appointmentId, rating, comment = '' } = req.body || {};
  const apt = await Appointment.findOne({ _id: appointmentId, patient: req.user._id, status: 'completed' });
  if (!apt) throw fail(404, 'ELIGIBLE_APPOINTMENT_NOT_FOUND', 'Only completed appointments can be reviewed');
  const review = await Review.create({ patient: req.user._id, doctor: apt.doctor, appointment: apt._id, rating: Number(rating), comment });
  res.status(201).json({ success: true, data: { id: review.id, rating: review.rating, comment: review.comment } });
}));

// --- Notifications ---
router.get('/notifications', authenticate, asyncRoute(async (req, res) => {
  const list = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, data: list.map((n) => ({ id: n.id, title: n.title, body: n.body, type: n.type, read: n.read, createdAt: n.createdAt })) });
}));

router.put('/notifications/:id/read', authenticate, asyncRoute(async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, user: req.user._id }, { $set: { read: true } });
  res.json({ success: true, data: { read: true } });
}));

router.put('/notifications/read-all', authenticate, asyncRoute(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { $set: { read: true } });
  res.json({ success: true, data: { allRead: true } });
}));

// --- AI Health Assistant (Safe general guidance) ---
router.post('/ai/chat', authenticate, asyncRoute(async (req, res) => {
  const message = String(req.body?.message || '').trim();
  if (!message) throw fail(400, 'EMPTY_MESSAGE', 'Please enter a health question');
  const lower = message.toLowerCase();
  let reply = 'For general symptoms or wellness questions, booking a General Physician consultation is a safe first step. Note: I provide general health education only and cannot diagnose or prescribe medicines.';
  if (lower.includes('heart') || lower.includes('chest') || lower.includes('bp')) {
    reply = 'For blood pressure or heart-related questions, please consult a Cardiologist. If you experience severe chest pain or shortness of breath, seek emergency medical care immediately.';
  } else if (lower.includes('skin') || lower.includes('rash') || lower.includes('acne')) {
    reply = 'Skin concerns such as rashes, eczema, or acne are best evaluated by a Dermatologist. You can browse verified Dermatologists in Find Doctors.';
  } else if (lower.includes('child') || lower.includes('baby') || lower.includes('vaccine')) {
    reply = 'For children’s health and vaccinations, a Pediatrician is the right specialist.';
  }
  res.json({ success: true, data: { reply, disclaimer: 'General health education only — not a medical diagnosis.' } });
}));

// --- Support Tickets ---
router.post('/support/tickets', authenticate, asyncRoute(async (req, res) => {
  const message = String(req.body?.message || '').trim();
  const category = String(req.body?.category || 'general').trim();
  if (message.length < 5) throw fail(400, 'INVALID_MESSAGE', 'Please describe your issue in a few words');
  const ticketId = `SUP-${randomBytes(3).toString('hex').toUpperCase()}`;
  await Notification.create({
    user: req.user._id,
    title: `Support Ticket ${ticketId}`,
    body: `Received your ${category} request: "${message.slice(0, 120)}"`,
    type: 'support',
  });
  sendSupportTicketEmail({ to: req.user.email, ticketId, category, message }).catch(() => {});
  res.status(201).json({ success: true, data: { ticketId, status: 'open' } });
}));

// --- Test Email (Admin / Authenticated) ---
router.post('/email/test', authenticate, asyncRoute(async (req, res) => {
  const to = String(req.body?.to || req.user.email || '').trim();
  if (!to) throw fail(400, 'MISSING_EMAIL', 'Provide a recipient email address');
  const result = await sendMail({
    to,
    subject: 'HealCare Nodemailer Test',
    text: 'Your HealCare backend email integration is working properly!',
    html: '<p>Your <b>HealCare</b> backend Nodemailer integration is working properly!</p>',
  });
  res.json({ success: true, data: result });
}));

// --- Account Deletion Request (soft suspend + revoke sessions) ---
router.delete('/patients/account', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const Session = (await import('../models/Session.js')).default;
  req.user.accountStatus = 'suspended';
  await req.user.save();
  await Session.deleteMany({ user: req.user._id });
  res.json({ success: true, data: { deleted: true, message: 'Account deactivated and sessions cleared' } });
}));

export default router;

