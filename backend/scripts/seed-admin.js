import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import User from '../models/User.js';
import { hashPassword } from '../utils/security.js';

const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || '';

if (!email || password.length < 16 || password === 'change-this-to-a-long-random-password') {
  console.error('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 16 characters in backend/.env first.');
  process.exitCode = 1;
} else {
  try {
    await connectDatabase();
    const existing = await User.findOne({ email });
    if (existing && existing.role !== 'admin') throw new Error('That email already belongs to a non-admin account; choose a separate ADMIN_EMAIL.');
    const passwordHash = await hashPassword(password);
    if (existing) {
      existing.passwordHash = passwordHash;
      existing.accountStatus = 'active';
      await existing.save();
    } else {
      await User.create({ name: 'Platform Administrator', email, passwordHash, role: 'admin', accountStatus: 'active' });
    }
    console.info(`Admin account ready for ${email}`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
