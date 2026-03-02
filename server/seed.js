// seed.js — Run this once to create an owner account
// Usage: node seed.js

import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const OWNER = {
  name: 'Dinesh',
  email: 'dinesh@gmail.com',
  password: 'dinesh@gmail.com',
  role: 'owner',
};

async function seed() {
  console.log('🌱 Seeding owner account...\n');

  // Check if already exists
  const { data: existing } = await supabase
    .from('users')
    .select('id, email')
    .eq('email', OWNER.email)
    .single();

  if (existing) {
    console.log(`✅ Owner already exists: ${existing.email}`);
    console.log('   Nothing to do. Use these credentials to login:\n');
    printCredentials();
    process.exit(0);
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(OWNER.password, 12);

  // Insert owner
  const { data, error } = await supabase
    .from('users')
    .insert({
      name: OWNER.name,
      email: OWNER.email,
      password: hashedPassword,
      role: OWNER.role,
    })
    .select('id, name, email, role')
    .single();

  if (error) {
    console.error('❌ Failed to create owner:', error.message);
    process.exit(1);
  }

  console.log('✅ Owner account created successfully!\n');
  console.log('   User ID:', data.id);
  printCredentials();
}

function printCredentials() {
  console.log('─────────────────────────────────');
  console.log('  Dashboard URL : http://localhost:5174');
  console.log(`  Email         : ${OWNER.email}`);
  console.log(`  Password      : ${OWNER.password}`);
  console.log('─────────────────────────────────\n');
}

seed();