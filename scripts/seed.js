/**
 * Seed Script — Creates the initial Admin user
 * Run: node scripts/seed.js
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import { createRequire } from 'module';

dotenv.config({ path: '.env.local' });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not set in .env.local');
  process.exit(1);
}

// Inline User schema (avoid transpilation issues in scripts)
async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  const UserSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    role: String,
    phone: String,
    address: String,
    isActive: { type: Boolean, default: true },
  }, { timestamps: true });

  const User = mongoose.models.User || mongoose.model('User', UserSchema);

  const existing = await User.findOne({ email: 'admin@ApyzVenture.com' });
  if (existing) {
    console.log('ℹ️  Admin user already exists:', existing.email);
  } else {
    const hashed = await bcrypt.hash('Admin@123', 12);
    await User.create({
      name: 'Super Admin',
      email: 'admin@ApyzVenture.com',
      password: hashed,
      role: 'Admin',
    });
    console.log('✅ Admin user created!');
    console.log('   Email:    admin@ApyzVenture.com');
    console.log('   Password: Admin@123');
  }

  await mongoose.disconnect();
  console.log('✅ Done!');
}

main().catch(err => { console.error(err); process.exit(1); });
