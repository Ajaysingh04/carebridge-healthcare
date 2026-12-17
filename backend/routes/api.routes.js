import { Router } from 'express';
import { isDatabaseReady } from '../config/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import Appointment from '../models/Appointment.js';
import DoctorAvailability from '../models/DoctorAvailability.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Session from '../models/Session.js';
import User from '../models/User.js';
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from '../utils/security.js';

const router = Router();
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const fail = (statusCode, code, message) => Object.assign(new Error(message), { statusCode, code });
const needsDatabase = (_req, _res, next) => isDatabaseReady() ? next() : next(fail(503, 'DATABASE_UNAVAILABLE', 'Database is unavailable; try again when MongoDB is connected'));
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;

router.use(needsDatabase);

async function issueSession(user) {
  const token = createSessionToken();
  const expiresAt = new Date(Date.now() + sessionLifetimeMs);
  await Session.create({ user: user._id, tokenHash: hashSessionToken(token), expiresAt });
  return { token, expiresAt };
}

router.post('/auth/register', asyncRoute(async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) throw fail(400, 'INVALID_NAME', 'Name must be between 2 and 100 characters');
  if (typeof email !== 'string' || !emailPattern.test(email.trim())) throw fail(400, 'INVALID_EMAIL', 'Enter a valid email address');
  if (typeof password !== 'string' || password.length < 10 || password.length > 128) throw fail(400, 'WEAK_PASSWORD', 'Password must be between 10 and 128 characters');

  const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), phone, passwordHash: await hashPassword(password), role: 'patient' });
  const session = await issueSession(user);
  res.status(201).json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, role: user.role }, ...session } });
}));

router.post('/auth/apply-doctor', asyncRoute(async (req, res) => {
  const { name, email, password, phone, specialty, qualifications = [], experienceYears = 0, consultationFee, clinicName, city } = req.body || {};
  if (typeof name !== 'string' || name.trim().length < 2 || !emailPattern.test(String(email || '').trim())) throw fail(400, 'INVALID_APPLICATION', 'Name and a valid email address are required');
  if (typeof password !== 'string' || password.length < 10 || password.length > 128) throw fail(400, 'WEAK_PASSWORD', 'Password must be between 10 and 128 characters');
  if (typeof specialty !== 'string' || specialty.trim().length < 2) throw fail(400, 'INVALID_SPECIALTY', 'Specialty is required');
  if (!Number.isFinite(Number(consultationFee)) || Number(consultationFee) < 0) throw fail(400, 'INVALID_FEE', 'A valid consultation fee is required');

  const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), phone, passwordHash: await hashPassword(password), role: 'doctor', accountStatus: 'pending' });
  try {
    await DoctorProfile.create({ user: user._id, specialty: specialty.trim(), qualifications: Array.isArray(qualifications) ? qualifications.slice(0, 10) : [], experienceYears: Number(experienceYears), consultationFee: Number(consultationFee), clinicName, city });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }
  res.status(202).json({ success: true, data: { applicationStatus: 'pending', message: 'Your profile is awaiting administrator review' } });
}));

router.post('/auth/login', asyncRoute(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = req.body?.password;
  if (!emailPattern.test(email) || typeof password !== 'string') throw fail(400, 'INVALID_CREDENTIALS', 'Enter your email and password');
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await verifyPassword(password, user.passwordHash))) throw fail(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  if (user.accountStatus === 'pending') throw fail(403, 'ACCOUNT_PENDING', 'Your account is waiting for administrator approval');
  if (user.accountStatus !== 'active') throw fail(403, 'ACCOUNT_DISABLED', 'This account is not active');
  const session = await issueSession(user);
  res.json({ success: true, data: { user: { id: user.id, name: user.name, email: user.email, role: user.role }, ...session } });
}));

router.get('/auth/me', authenticate, (req, res) => {
  res.json({ success: true, data: { id: req.user.id, name: req.user.name, email: req.user.email, phone: req.user.phone, role: req.user.role } });
});

router.post('/auth/logout', authenticate, asyncRoute(async (req, res) => {
  await Session.deleteOne({ _id: req.session._id });
  res.json({ success: true, data: { message: 'Signed out' } });
}));

router.get('/doctors', asyncRoute(async (req, res) => {
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 50);
  const filter = { approvalStatus: 'approved', acceptingAppointments: true };
  if (req.query.specialty) filter.specialty = new RegExp(String(req.query.specialty).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  if (req.query.city) filter.city = new RegExp(String(req.query.city).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const profiles = await DoctorProfile.find(filter).sort({ createdAt: -1 }).limit(limit).populate('user', 'name');
  res.json({ success: true, data: profiles.map((profile) => ({ id: profile.id, userId: profile.user.id, name: profile.user.name, specialty: profile.specialty, qualifications: profile.qualifications, experienceYears: profile.experienceYears, consultationFee: profile.consultationFee, clinicName: profile.clinicName, city: profile.city, bio: profile.bio })) });
}));

router.get('/doctors/:id', asyncRoute(async (req, res) => {
  const profile = await DoctorProfile.findOne({ _id: req.params.id, approvalStatus: 'approved', acceptingAppointments: true }).populate('user', 'name');
  if (!profile) throw fail(404, 'DOCTOR_NOT_FOUND', 'Doctor was not found');
  res.json({ success: true, data: { id: profile.id, userId: profile.user.id, name: profile.user.name, specialty: profile.specialty, qualifications: profile.qualifications, experienceYears: profile.experienceYears, consultationFee: profile.consultationFee, clinicName: profile.clinicName, city: profile.city, bio: profile.bio } });
}));

router.get('/doctors/:id/availability', asyncRoute(async (req, res) => {
  const profile = await DoctorProfile.findOne({ _id: req.params.id, approvalStatus: 'approved', acceptingAppointments: true });
  if (!profile) throw fail(404, 'DOCTOR_NOT_FOUND', 'Doctor was not found');
  const from = req.query.from ? new Date(req.query.from) : new Date();
  const to = req.query.to ? new Date(req.query.to) : new Date(from.getTime() + 14 * 24 * 60 * 60 * 1000);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to <= from || to - from > 31 * 24 * 60 * 60 * 1000) throw fail(400, 'INVALID_DATE_RANGE', 'Use a valid date range of no more than 31 days');
  const slots = await DoctorAvailability.find({ doctor: profile.user, status: 'open', startsAt: { $gte: from, $lte: to } }).sort({ startsAt: 1 }).select('startsAt endsAt');
  res.json({ success: true, data: slots.map((slot) => ({ id: slot.id, startsAt: slot.startsAt, endsAt: slot.endsAt })) });
}));

router.post('/availability', authenticate, requireRole('doctor'), asyncRoute(async (req, res) => {
  const input = req.body?.slots;
  if (!Array.isArray(input) || input.length < 1 || input.length > 100) throw fail(400, 'INVALID_SLOTS', 'Provide between 1 and 100 time slots');
  const slots = input.map((value) => {
    const startsAt = new Date(value);
    if (Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) throw fail(400, 'INVALID_SLOT_TIME', 'All availability slots must be valid future times');
    return { doctor: req.user._id, startsAt, endsAt: new Date(startsAt.getTime() + 30 * 60 * 1000), status: 'open' };
  });
  const uniqueTimes = new Set(slots.map((slot) => slot.startsAt.toISOString()));
  if (uniqueTimes.size !== slots.length) throw fail(400, 'DUPLICATE_SLOTS', 'The request contains duplicate times');
  const created = await DoctorAvailability.insertMany(slots, { ordered: true });
  res.status(201).json({ success: true, data: created.map((slot) => ({ id: slot.id, startsAt: slot.startsAt, endsAt: slot.endsAt, status: slot.status })) });
}));

router.delete('/availability/:id', authenticate, requireRole('doctor'), asyncRoute(async (req, res) => {
  const removed = await DoctorAvailability.findOneAndDelete({ _id: req.params.id, doctor: req.user._id, status: 'open', startsAt: { $gt: new Date() } });
  if (!removed) throw fail(404, 'OPEN_SLOT_NOT_FOUND', 'Open future slot was not found; booked slots cannot be removed');
  res.json({ success: true, data: { id: removed.id, status: 'removed' } });
}));

router.get('/admin/doctor-applications', authenticate, requireRole('admin'), asyncRoute(async (_req, res) => {
  const profiles = await DoctorProfile.find({ approvalStatus: 'pending' }).sort({ createdAt: 1 }).populate('user', 'name email phone createdAt');
  res.json({ success: true, data: profiles.map((profile) => ({ id: profile.id, user: profile.user, specialty: profile.specialty, qualifications: profile.qualifications, experienceYears: profile.experienceYears, consultationFee: profile.consultationFee, clinicName: profile.clinicName, city: profile.city })) });
}));

router.patch('/admin/doctor-applications/:id', authenticate, requireRole('admin'), asyncRoute(async (req, res) => {
  const decision = req.body?.decision;
  if (!['approve', 'reject'].includes(decision)) throw fail(400, 'INVALID_DECISION', 'Decision must be approve or reject');
  const profile = await DoctorProfile.findById(req.params.id);
  if (!profile) throw fail(404, 'APPLICATION_NOT_FOUND', 'Application was not found');
  if (profile.approvalStatus !== 'pending') throw fail(409, 'APPLICATION_ALREADY_REVIEWED', 'This application has already been reviewed');
  profile.approvalStatus = decision === 'approve' ? 'approved' : 'rejected';
  await profile.save();
  await User.updateOne({ _id: profile.user }, { accountStatus: decision === 'approve' ? 'active' : 'suspended' });
  res.json({ success: true, data: { applicationId: profile.id, status: profile.approvalStatus } });
}));

router.post('/appointments', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const { doctorId, startsAt, mode = 'in_person', reason = '' } = req.body || {};
  const start = new Date(startsAt);
  if (!doctorId || Number.isNaN(start.getTime()) || start <= new Date()) throw fail(400, 'INVALID_APPOINTMENT_TIME', 'Choose a valid future appointment time');
  if (!['in_person', 'video'].includes(mode)) throw fail(400, 'INVALID_APPOINTMENT_MODE', 'Mode must be in_person or video');
  const profile = await DoctorProfile.findOne({ _id: doctorId, approvalStatus: 'approved', acceptingAppointments: true });
  if (!profile) throw fail(404, 'DOCTOR_NOT_AVAILABLE', 'Doctor is unavailable for booking');
  const endsAt = new Date(start.getTime() + 30 * 60 * 1000);
  const slot = await DoctorAvailability.findOneAndUpdate(
    { doctor: profile.user, startsAt: start, status: 'open' },
    { $set: { status: 'booked' } },
    { new: true }
  );
  if (!slot) throw fail(409, 'SLOT_UNAVAILABLE', 'That appointment time is no longer available');
  let appointment;
  try {
    const activeSlotKey = `${profile.user}:${start.toISOString()}`;
    appointment = await Appointment.create({ patient: req.user._id, doctor: profile.user, startsAt: start, endsAt, mode, reason, feeAtBooking: profile.consultationFee, activeSlotKey });
    slot.appointment = appointment._id;
    await slot.save();
  } catch (error) {
    if (appointment?._id) await Appointment.deleteOne({ _id: appointment._id });
    await DoctorAvailability.updateOne({ _id: slot._id, status: 'booked' }, { $set: { status: 'open' }, $unset: { appointment: 1 } });
    throw error;
  }
  res.status(201).json({ success: true, data: { id: appointment.id, doctorId: appointment.doctor, startsAt: appointment.startsAt, endsAt: appointment.endsAt, status: appointment.status, paymentStatus: appointment.paymentStatus, fee: appointment.feeAtBooking } });
}));

router.get('/appointments', authenticate, asyncRoute(async (req, res) => {
  const filter = req.user.role === 'patient' ? { patient: req.user._id } : req.user.role === 'doctor' ? { doctor: req.user._id } : {};
  if (req.user.role === 'admin') throw fail(403, 'FORBIDDEN', 'Use admin reporting endpoints for platform-wide appointment data');
  const appointments = await Appointment.find(filter).sort({ startsAt: -1 }).limit(100).populate('patient', 'name').populate('doctor', 'name');
  res.json({ success: true, data: appointments.map((item) => ({ id: item.id, patient: item.patient, doctor: item.doctor, startsAt: item.startsAt, endsAt: item.endsAt, mode: item.mode, reason: item.reason, status: item.status, paymentStatus: item.paymentStatus, fee: item.feeAtBooking })) });
}));

router.patch('/appointments/:id/cancel', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const appointment = await Appointment.findOne({ _id: req.params.id, patient: req.user._id });
  if (!appointment) throw fail(404, 'APPOINTMENT_NOT_FOUND', 'Appointment was not found');
  if (appointment.status === 'cancelled') {
    await DoctorAvailability.updateOne({ appointment: appointment._id, status: 'booked', startsAt: { $gt: new Date() } }, { $set: { status: 'open' }, $unset: { appointment: 1 } });
    return res.json({ success: true, data: { id: appointment.id, status: appointment.status } });
  }
  if (!['requested', 'confirmed'].includes(appointment.status)) throw fail(409, 'INVALID_APPOINTMENT_STATE', 'This appointment can no longer be cancelled');
  appointment.status = 'cancelled';
  appointment.activeSlotKey = undefined;
  await appointment.save();
  await DoctorAvailability.updateOne({ appointment: appointment._id, status: 'booked', startsAt: { $gt: new Date() } }, { $set: { status: 'open' }, $unset: { appointment: 1 } });
  res.json({ success: true, data: { id: appointment.id, status: appointment.status } });
}));

router.patch('/appointments/:id/status', authenticate, requireRole('doctor'), asyncRoute(async (req, res) => {
  const nextStatus = req.body?.status;
  if (!['confirmed', 'rejected', 'completed'].includes(nextStatus)) throw fail(400, 'INVALID_STATUS', 'Status must be confirmed, rejected, or completed');
  const appointment = await Appointment.findOne({ _id: req.params.id, doctor: req.user._id });
  if (!appointment) throw fail(404, 'APPOINTMENT_NOT_FOUND', 'Appointment was not found');
  if (appointment.status === 'rejected' && nextStatus === 'rejected') {
    await DoctorAvailability.updateOne({ appointment: appointment._id, status: 'booked', startsAt: { $gt: new Date() } }, { $set: { status: 'open' }, $unset: { appointment: 1 } });
    return res.json({ success: true, data: { id: appointment.id, status: appointment.status } });
  }
  const allowed = appointment.status === 'requested' ? ['confirmed', 'rejected'] : appointment.status === 'confirmed' ? ['completed'] : [];
  if (!allowed.includes(nextStatus)) throw fail(409, 'INVALID_APPOINTMENT_STATE', `Cannot change ${appointment.status} to ${nextStatus}`);
  appointment.status = nextStatus;
  if (['rejected', 'completed'].includes(nextStatus)) appointment.activeSlotKey = undefined;
  await appointment.save();
  if (nextStatus === 'rejected') await DoctorAvailability.updateOne({ appointment: appointment._id, status: 'booked', startsAt: { $gt: new Date() } }, { $set: { status: 'open' }, $unset: { appointment: 1 } });
  res.json({ success: true, data: { id: appointment.id, status: appointment.status } });
}));

export default router;
