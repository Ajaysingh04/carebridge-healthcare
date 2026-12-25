import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import DoctorAvailability from '../models/DoctorAvailability.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Specialty from '../models/Specialty.js';
import User from '../models/User.js';
import { hashPassword } from '../utils/security.js';

const SPECIALTIES = [
  { name: 'General Physician', slug: 'general-physician', icon: '🩺', description: 'Primary care, fever, diabetes & routine checkups' },
  { name: 'Cardiologist', slug: 'cardiologist', icon: '❤️', description: 'Heart health, blood pressure & ECG care' },
  { name: 'Dermatologist', slug: 'dermatologist', icon: '✨', description: 'Skin, hair, acne & allergy treatments' },
  { name: 'Pediatrician', slug: 'pediatrician', icon: '👶', description: 'Child care, growth & vaccinations' },
  { name: 'Dentist', slug: 'dentist', icon: '🦷', description: 'Dental checkups, implants & oral care' },
  { name: 'Orthopedic', slug: 'orthopedic', icon: '🦴', description: 'Bone, joint, knee & spine specialists' },
  { name: 'Neurologist', slug: 'neurologist', icon: '🧠', description: 'Brain, nerve, migraine & sleep care' },
  { name: 'Gynecologist', slug: 'gynecologist', icon: '🌸', description: 'Women’s health & maternity care' },
];

const DOCTORS = [
  {
    name: 'Dr. Rajesh Kumar',
    email: 'rajesh.kumar@healcare.in',
    specialty: 'Cardiologist',
    qualifications: ['MBBS', 'MD', 'DM (Cardiology)'],
    experienceYears: 15,
    consultationFee: 800,
    clinicName: 'HeartFirst Centre',
    city: 'New Delhi',
    bio: 'Senior interventional cardiologist specializing in preventive heart care and hypertension management.',
  },
  {
    name: 'Dr. Priya Sharma',
    email: 'priya.sharma@healcare.in',
    specialty: 'General Physician',
    qualifications: ['MBBS', 'MD (Internal Medicine)'],
    experienceYears: 11,
    consultationFee: 600,
    clinicName: 'HealCare Family Clinic',
    city: 'New Delhi',
    bio: 'Primary care specialist focused on diabetes, thyroid, seasonal fevers, and preventive health.',
  },
  {
    name: 'Dr. Meera Iyer',
    email: 'meera.iyer@healcare.in',
    specialty: 'Dermatologist',
    qualifications: ['MBBS', 'MD (DVL)'],
    experienceYears: 9,
    consultationFee: 750,
    clinicName: 'ClearSkin Studio',
    city: 'New Delhi',
    bio: 'Clinical and aesthetic dermatologist treating acne, eczema, hair loss, and skin allergies.',
  },
  {
    name: 'Dr. Arjun Kapoor',
    email: 'arjun.kapoor@healcare.in',
    specialty: 'Pediatrician',
    qualifications: ['MBBS', 'DCH', 'MD (Pediatrics)'],
    experienceYears: 13,
    consultationFee: 650,
    clinicName: 'Little Steps Child Care',
    city: 'New Delhi',
    bio: 'Trusted child specialist for newborn care, vaccinations, and pediatric respiratory care.',
  },
];

await connectDatabase();

for (const spec of SPECIALTIES) {
  await Specialty.updateOne({ slug: spec.slug }, { $set: spec }, { upsert: true });
}

const pwdHash = await hashPassword('DoctorDemoPass2026');
const now = new Date();

for (const doc of DOCTORS) {
  let user = await User.findOne({ email: doc.email });
  if (!user) {
    user = await User.create({ name: doc.name, email: doc.email, passwordHash: pwdHash, role: 'doctor', accountStatus: 'active' });
  }
  await DoctorProfile.updateOne(
    { user: user._id },
    {
      $set: {
        user: user._id,
        specialty: doc.specialty,
        qualifications: doc.qualifications,
        experienceYears: doc.experienceYears,
        consultationFee: doc.consultationFee,
        clinicName: doc.clinicName,
        city: doc.city,
        bio: doc.bio,
        approvalStatus: 'approved',
        acceptingAppointments: true,
      },
    },
    { upsert: true }
  );

  // Seed future open slots for the next 5 days (10:00 AM, 11:00 AM, 2:00 PM, 4:00 PM IST approx)
  for (let d = 1; d <= 5; d += 1) {
    for (const hour of [10, 11, 14, 16]) {
      const startsAt = new Date(now);
      startsAt.setDate(startsAt.getDate() + d);
      startsAt.setHours(hour, 0, 0, 0);
      const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1000);
      await DoctorAvailability.updateOne(
        { doctor: user._id, startsAt },
        { $setOnInsert: { doctor: user._id, startsAt, endsAt, status: 'open' } },
        { upsert: true }
      );
    }
  }
}

console.log(`Seeded ${SPECIALTIES.length} specialties, ${DOCTORS.length} approved doctors, and open slots.`);
await mongoose.disconnect();

