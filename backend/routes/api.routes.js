import { randomInt } from 'node:crypto';
import { Router } from 'express';
import { isDatabaseReady } from '../config/database.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import Appointment from '../models/Appointment.js';
import DoctorAvailability from '../models/DoctorAvailability.js';
import DoctorProfile from '../models/DoctorProfile.js';
import OtpCode from '../models/OtpCode.js';
import Session from '../models/Session.js';
import User from '../models/User.js';
import { sendAppointmentEmail, sendOtpEmail } from '../utils/mailer.js';
import { createSessionToken, hashPassword, hashSessionToken, verifyPassword } from '../utils/security.js';

const router = Router();
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const fail = (statusCode, code, message) => Object.assign(new Error(message), { statusCode, code });
const needsDatabase = (_req, _res, next) => isDatabaseReady() ? next() : next(fail(503, 'DATABASE_UNAVAILABLE', 'Database is unavailable; try again when MongoDB is connected'));
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const indianPhonePattern = /^[6-9]\d{9}$/;
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const refreshLifetimeMs = 30 * 24 * 60 * 60 * 1000;

router.use(needsDatabase);

async function issueSession(user) {
  const token = createSessionToken();
  const refreshToken = createSessionToken();
  const expiresAt = new Date(Date.now() + sessionLifetimeMs);
  const refreshExpiresAt = new Date(Date.now() + refreshLifetimeMs);
  await Session.create({
    user: user._id,
    tokenHash: hashSessionToken(token),
    expiresAt,
    refreshTokenHash: hashSessionToken(refreshToken),
    refreshExpiresAt,
  });
  return { token, refreshToken, expiresAt };
}

function serializePatient(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    dob: user.dob || '',
    gender: user.gender || '',
    bloodGroup: user.bloodGroup || '',
    address: user.address || '',
    city: user.city || '',
    state: user.state || '',
    pinCode: user.pinCode || '',
  };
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

router.post('/auth/send-otp', asyncRoute(async (req, res) => {
  const phone = String(req.body?.phone || '').replace(/\D/g, '');
  if (!indianPhonePattern.test(phone)) {
    throw fail(400, 'INVALID_PHONE', 'Enter a valid 10-digit Indian mobile number');
  }

  const existing = await OtpCode.findOne({ phone }).sort({ createdAt: -1 });
  if (existing && existing.resendAfter > new Date()) {
    const waitSec = Math.ceil((existing.resendAfter.getTime() - Date.now()) / 1000);
    throw fail(429, 'OTP_COOLDOWN', `Please wait ${waitSec}s before requesting another OTP`);
  }

  const otp = String(randomInt(1000, 10000));
  const now = Date.now();
  await OtpCode.deleteMany({ phone });
  await OtpCode.create({
    phone,
    otpHash: hashSessionToken(`${phone}:${otp}`),
    attempts: 0,
    resendAfter: new Date(now + 30 * 1000),
    expiresAt: new Date(now + 5 * 60 * 1000),
  });

  if (process.env.MSG91_AUTH_KEY) {
    // Production SMS delivery via MSG91 when key is configured
    await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', authkey: process.env.MSG91_AUTH_KEY },
      body: JSON.stringify({ mobile: `91${phone}`, otp }),
    });
  } else {
    console.log(`[DEV OTP] +91${phone} -> ${otp}`);
  }

  const isProd = process.env.NODE_ENV === 'production';
  res.json({
    success: true,
    data: {
      phone,
      expiresInSeconds: 300,
      cooldownSeconds: 30,
      ...(isProd || process.env.MSG91_AUTH_KEY ? {} : { devOtp: otp }),
    },
  });
}));

router.post('/auth/verify-otp', asyncRoute(async (req, res) => {
  const phone = String(req.body?.phone || '').replace(/\D/g, '');
  const otp = String(req.body?.otp || '').trim();
  if (!indianPhonePattern.test(phone) || !/^\d{4,6}$/.test(otp)) {
    throw fail(400, 'INVALID_OTP_INPUT', 'Enter a valid mobile number and OTP');
  }

  const record = await OtpCode.findOne({ phone }).sort({ createdAt: -1 });
  if (!record || record.expiresAt <= new Date()) {
    throw fail(400, 'OTP_EXPIRED', 'OTP has expired. Please request a new one.');
  }
  if (record.attempts >= 5) {
    throw fail(429, 'OTP_ATTEMPTS_EXCEEDED', 'Too many incorrect attempts. Request a new OTP.');
  }

  const expectedHash = hashSessionToken(`${phone}:${otp}`);
  if (record.otpHash !== expectedHash) {
    record.attempts += 1;
    await record.save();
    throw fail(401, 'INVALID_OTP', 'Incorrect OTP. Please try again.');
  }

  await OtpCode.deleteMany({ phone });

  let user = await User.findOne({ phone });
  let isNewUser = false;
  if (!user) {
    isNewUser = true;
    user = await User.create({ name: 'HealCare Patient', phone, role: 'patient', accountStatus: 'active' });
  }
  if (user.accountStatus !== 'active') {
    throw fail(403, 'ACCOUNT_DISABLED', 'This account is not active');
  }

  const session = await issueSession(user);
  res.json({ success: true, data: { isNewUser, user: serializePatient(user), ...session } });
}));

router.post('/auth/send-email-otp', asyncRoute(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!emailPattern.test(email)) {
    throw fail(400, 'INVALID_EMAIL', 'Enter a valid email address');
  }

  const existing = await OtpCode.findOne({ email }).sort({ createdAt: -1 });
  if (existing && existing.resendAfter > new Date()) {
    const waitSec = Math.ceil((existing.resendAfter.getTime() - Date.now()) / 1000);
    throw fail(429, 'OTP_COOLDOWN', `Please wait ${waitSec}s before requesting another OTP`);
  }

  const otp = String(randomInt(1000, 10000));
  const now = Date.now();
  await OtpCode.deleteMany({ email });
  await OtpCode.create({
    email,
    otpHash: hashSessionToken(`${email}:${otp}`),
    attempts: 0,
    resendAfter: new Date(now + 30 * 1000),
    expiresAt: new Date(now + 5 * 60 * 1000),
  });

  let emailSent = false;
  let mailError = null;
  try {
    const mailRes = await sendOtpEmail({ to: email, otp });
    emailSent = Boolean(mailRes?.sent);
    if (!emailSent) mailError = mailRes?.reason || 'SMTP_NOT_CONFIGURED';
  } catch (err) {
    mailError = err?.message || 'EMAIL_SEND_FAILED';
    console.warn(`[EMAIL OTP FALLBACK] ${email} -> ${otp} (${mailError})`);
  }

  const isProd = process.env.NODE_ENV === 'production';
  res.json({
    success: true,
    data: {
      email,
      emailSent,
      expiresInSeconds: 300,
      cooldownSeconds: 30,
      ...(!emailSent && !isProd ? { devOtp: otp, mailNote: mailError } : {}),
    },
  });
}));

router.post('/auth/verify-email-otp', asyncRoute(async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const otp = String(req.body?.otp || '').trim();
  if (!emailPattern.test(email) || !/^\d{4,6}$/.test(otp)) {
    throw fail(400, 'INVALID_OTP_INPUT', 'Enter a valid email address and OTP');
  }

  const record = await OtpCode.findOne({ email }).sort({ createdAt: -1 });
  if (!record || record.expiresAt <= new Date()) {
    throw fail(400, 'OTP_EXPIRED', 'OTP has expired. Please request a new one.');
  }
  if (record.attempts >= 5) {
    throw fail(429, 'OTP_ATTEMPTS_EXCEEDED', 'Too many incorrect attempts. Request a new OTP.');
  }

  const expectedHash = hashSessionToken(`${email}:${otp}`);
  if (record.otpHash !== expectedHash) {
    record.attempts += 1;
    await record.save();
    throw fail(401, 'INVALID_OTP', 'Incorrect OTP. Please try again.');
  }

  await OtpCode.deleteMany({ email });

  let user = await User.findOne({ email });
  let isNewUser = false;
  if (!user) {
    isNewUser = true;
    user = await User.create({ name: email.split('@')[0], email, role: 'patient', accountStatus: 'active' });
  }
  if (user.accountStatus !== 'active') {
    throw fail(403, 'ACCOUNT_DISABLED', 'This account is not active');
  }

  const session = await issueSession(user);
  res.json({ success: true, data: { isNewUser, user: serializePatient(user), ...session } });
}));

router.post('/auth/firebase-login', asyncRoute(async (req, res) => {
  const idToken = String(req.body?.idToken || '').trim();
  const webApiKey = process.env.FIREBASE_WEB_API_KEY;
  if (!idToken) throw fail(400, 'MISSING_ID_TOKEN', 'Firebase ID token is required');
  if (!webApiKey) throw fail(503, 'FIREBASE_NOT_CONFIGURED', 'Firebase Web API key is not configured on server');

  const fbRes = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${webApiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
  const fbData = await fbRes.json();
  const fbUser = fbData?.users?.[0];
  if (!fbRes.ok || !fbUser?.phoneNumber) {
    throw fail(401, 'INVALID_FIREBASE_TOKEN', 'Could not verify Firebase phone authentication');
  }

  const phone = String(fbUser.phoneNumber).replace(/\D/g, '').slice(-10);
  if (!indianPhonePattern.test(phone)) {
    throw fail(400, 'INVALID_PHONE', 'Only valid 10-digit Indian mobile numbers are supported');
  }

  let user = await User.findOne({ phone });
  let isNewUser = false;
  if (!user) {
    isNewUser = true;
    user = await User.create({ name: 'HealCare Patient', phone, role: 'patient', accountStatus: 'active' });
  }
  if (user.accountStatus !== 'active') {
    throw fail(403, 'ACCOUNT_DISABLED', 'This account is not active');
  }

  const session = await issueSession(user);
  res.json({ success: true, data: { isNewUser, user: serializePatient(user), ...session } });
}));

router.post('/auth/refresh', asyncRoute(async (req, res) => {
  const refreshToken = String(req.body?.refreshToken || '').trim();
  if (!refreshToken) throw fail(400, 'MISSING_REFRESH_TOKEN', 'Refresh token is required');

  const session = await Session.findOne({
    refreshTokenHash: hashSessionToken(refreshToken),
    refreshExpiresAt: { $gt: new Date() },
  }).populate('user');

  if (!session || !session.user || session.user.accountStatus !== 'active') {
    throw fail(401, 'INVALID_REFRESH_TOKEN', 'Session expired. Please sign in again.');
  }

  const nextToken = createSessionToken();
  const nextRefresh = createSessionToken();
  session.tokenHash = hashSessionToken(nextToken);
  session.expiresAt = new Date(Date.now() + sessionLifetimeMs);
  session.refreshTokenHash = hashSessionToken(nextRefresh);
  session.refreshExpiresAt = new Date(Date.now() + refreshLifetimeMs);
  await session.save();

  res.json({
    success: true,
    data: { token: nextToken, refreshToken: nextRefresh, expiresAt: session.expiresAt },
  });
}));

router.get('/auth/me', authenticate, (req, res) => {
  res.json({ success: true, data: serializePatient(req.user) });
});

router.put('/patients/profile', authenticate, requireRole('patient'), asyncRoute(async (req, res) => {
  const allowed = ['name', 'email', 'dob', 'gender', 'bloodGroup', 'address', 'city', 'state', 'pinCode'];
  for (const key of allowed) {
    if (req.body?.[key] !== undefined) {
      const val = String(req.body[key]).trim();
      if (key === 'name' && val.length < 2) throw fail(400, 'INVALID_NAME', 'Name must be at least 2 characters');
      if (key === 'email' && val && !emailPattern.test(val)) throw fail(400, 'INVALID_EMAIL', 'Enter a valid email address');
      req.user[key] = key === 'email' && !val ? undefined : val;
    }
  }
  await req.user.save();
  res.json({ success: true, data: serializePatient(req.user) });
}));

router.post('/auth/logout', authenticate, asyncRoute(async (req, res) => {
  await Session.deleteOne({ _id: req.session._id });
  res.json({ success: true, data: { message: 'Signed out' } });
}));

router.get('/doctors', asyncRoute(async (req, res) => {
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 50);
  const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
  const skip = (page - 1) * limit;

  const filter = { approvalStatus: 'approved', acceptingAppointments: true };
  if (req.query.specialty && req.query.specialty !== 'All') {
    filter.specialty = new RegExp(String(req.query.specialty).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
  if (req.query.city) {
    filter.city = new RegExp(String(req.query.city).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
  if (req.query.minFee !== undefined || req.query.maxFee !== undefined) {
    filter.consultationFee = {};
    if (Number.isFinite(Number(req.query.minFee))) filter.consultationFee.$gte = Number(req.query.minFee);
    if (Number.isFinite(Number(req.query.maxFee))) filter.consultationFee.$lte = Number(req.query.maxFee);
  }
  if (req.query.search) {
    const rx = new RegExp(String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ specialty: rx }, { clinicName: rx }, { city: rx }, { bio: rx }];
  }

  let sortObj = { createdAt: -1 };
  if (req.query.sort === 'fee_asc') sortObj = { consultationFee: 1 };
  else if (req.query.sort === 'fee_desc') sortObj = { consultationFee: -1 };
  else if (req.query.sort === 'exp_desc') sortObj = { experienceYears: -1 };

  const [total, profiles] = await Promise.all([
    DoctorProfile.countDocuments(filter),
    DoctorProfile.find(filter).sort(sortObj).skip(skip).limit(limit).populate('user', 'name'),
  ]);

  res.json({
    success: true,
    data: profiles.map((profile) => ({
      id: profile.id,
      userId: profile.user.id,
      name: profile.user.name,
      specialty: profile.specialty,
      qualifications: profile.qualifications,
      experienceYears: profile.experienceYears,
      consultationFee: profile.consultationFee,
      clinicName: profile.clinicName,
      city: profile.city,
      bio: profile.bio,
      verified: true,
    })),
    pagination: { total, page, limit, pages: Math.ceil(total / limit) || 1 },
  });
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
  if (req.user.email) {
    const docUser = await User.findById(profile.user).select('name');
    sendAppointmentEmail({
      to: req.user.email,
      patientName: req.user.name,
      doctorName: docUser?.name || 'Doctor',
      startsAt: appointment.startsAt,
      fee: appointment.feeAtBooking,
    }).catch(() => {});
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
