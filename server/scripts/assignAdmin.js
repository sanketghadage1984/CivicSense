#!/usr/bin/env node
/**
 * assignAdmin.js
 *
 * Promotes a registered user to the "admin" role by:
 *   1. Finding the user in Supabase Auth by email (using the Service Role key)
 *   2. Updating their `app_metadata` so that `role` is "admin"
 *   3. Syncing the same change to the corresponding MongoDB User document
 *
 * Usage:
 *   node scripts/assignAdmin.js user@example.com
 */

import 'dotenv/config';
import dns from 'dns';
import { createClient } from '@supabase/supabase-js';
import mongoose from 'mongoose';
import User from '../models/User.js';

const email = process.argv[2];
if (!email || !email.includes('@')) {
  console.error('❌  Usage: node scripts/assignAdmin.js user@example.com');
  process.exit(1);
}

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, MONGODB_URI } = process.env;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌  SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in server/.env');
  process.exit(1);
}
if (!MONGODB_URI) {
  console.error('❌  MONGODB_URI must be set in server/.env');
  process.exit(1);
}

const supabaseOrigin = new URL(SUPABASE_URL).origin;
const supabase = createClient(supabaseOrigin, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function main() {
  console.log(`\n🔍  Looking up Supabase user: ${email} …`);

  const { data: listData, error: listError } = await supabase.auth.admin.listUsers({
    perPage: 1000,
  });

  if (listError) {
    console.error('❌  Failed to list Supabase users:', listError.message);
    process.exit(1);
  }

  const supabaseUser = listData.users.find(
    (u) => u.email?.toLowerCase() === email.toLowerCase()
  );

  if (!supabaseUser) {
    console.error(
      `❌  No Supabase user found with email "${email}".\n` +
        '    Make sure the user has signed up before assigning a role.'
    );
    process.exit(1);
  }

  console.log(`✅  Found Supabase user — ID: ${supabaseUser.id}`);

  console.log("📝  Updating Supabase app_metadata → { role: 'admin' } …");
  const { error: updateError } = await supabase.auth.admin.updateUserById(supabaseUser.id, {
    app_metadata: {
      ...supabaseUser.app_metadata,
      role: 'admin',
    },
  });

  if (updateError) {
    console.error('❌  Failed to update Supabase app_metadata:', updateError.message);
    process.exit(1);
  }

  console.log('✅  Supabase app_metadata updated successfully.');

  console.log('🔗  Connecting to MongoDB …');
  if (MONGODB_URI.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
  await mongoose.connect(MONGODB_URI);
  console.log('✅  MongoDB connected.');

  console.log('📝  Updating MongoDB User document …');
  const result = await User.findOneAndUpdate(
    { supabaseUserId: supabaseUser.id },
    { $set: { role: 'admin' } },
    { new: true, runValidators: true }
  );

  if (!result) {
    console.warn(
      `⚠️   No MongoDB User document found for supabaseUserId "${supabaseUser.id}".\n` +
        '    The Supabase role was still updated, so the MongoDB record will become admin on next login.'
    );
  } else {
    console.log(`✅  MongoDB User updated → role: "${result.role}" (${result.email})`);
  }

  await mongoose.disconnect();
  console.log(
    `\n🎉  Done! "${email}" is now an admin.\n` +
      '    They will receive admin privileges on their next login / token refresh.\n'
  );
}

main().catch((err) => {
  console.error('❌  Unexpected error:', err);
  process.exit(1);
});
