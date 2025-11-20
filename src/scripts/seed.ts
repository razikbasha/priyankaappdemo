import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

async function run() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing in env');
    process.exit(1);
  }
  const supabase = createClient(url, key);

  // Create an admin user
  const admin = {
    mobile: '+8801700000001',
    full_name: 'Admin User',
    role: 'SUPER_ADMIN',
  };

  const tech = {
    mobile: '+8801700000002',
    full_name: 'Technician One',
    role: 'TECHNICIAN',
  };

  console.log('Seeding users...');
  const { data: ad, error: e1 } = await supabase.from('users').upsert(admin, { onConflict: 'mobile' }).select().limit(1).maybeSingle();
  if (e1) console.error('admin upsert error', e1);
  else console.log('Admin upserted:', ad);

  const { data: td, error: e2 } = await supabase.from('users').upsert(tech, { onConflict: 'mobile' }).select().limit(1).maybeSingle();
  if (e2) console.error('tech upsert error', e2);
  else console.log('Technician upserted:', td);

  // ensure farmer_profiles exist for admin/tech if needed
  console.log('Seeding complete.');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
