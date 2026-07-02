const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const { createClient } = require('@supabase/supabase-js');

const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwPc4VCG7wzmvmAMFisnQe8HgV2qsBI-wdTOkVnotR_IVEMUDY3_SJvHupAKspwBxYP2g/exec';
const SUPABASE_URL = 'https://hbhhigwvisgxknhbhzuw.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhiaGhpZ3d2aXNneGtuaGJoenV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgwMDI1ODksImV4cCI6MjA5MzU3ODU4OX0.asyPL-nKMK97oR4jjwY7Sppi4XIu4hy_hVhMdp6ci5c';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function isValidDate(dateString) {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
}

async function migrate() {
  console.log('🚀 Re-running migration (Allowing Duplicate Usernames)...');

  // 1. Migrate Users
  console.log('Fetching users...');
  const usersRes = await fetch(`${WEB_APP_URL}?action=getUsers`);
  const users = await usersRes.json();
  
  for (const u of users) {
    const id = String(u.id || u.ID || '');
    if (!id) continue;
    
    const username = String(u.username || u.Username || '').toLowerCase().trim();
    const name = u.name || u.Name || 'Unknown';
    const password = String(u.password || u.Password || '');

    console.log(`User: ${name} (ID: ${id}) | Username: ${username} | Password: ${password}`);
    
    const { error } = await supabase.from('profiles').upsert({
      id,
      name,
      role: u.role || u.Role || 'Agent',
      team: u.team || u.Team || 'Sales',
      username,
      password,
      type: u.type || u.Type || 'Agent',
      avatar_url: u.avatar || u.Avatar || null
    });
    
    if (error) {
      if (error.code === '23505') {
        console.error(`❌ FAILED: Duplicate Username detected for ${name}. PLEASE RUN THE SQL FIX IN SUPABASE: 'ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_username_key;'`);
      } else {
        console.error(`❌ Error migrating user ${name}:`, error);
      }
    }
  }

  // 2. Migrate Metrics (just in case they updated something)
  console.log('Fetching metrics...');
  const metricsRes = await fetch(`${WEB_APP_URL}?action=getMetrics`);
  const metrics = await metricsRes.json();
  for (const m of metrics) {
    const repId = String(m.repId || m['Rep ID'] || '');
    const date = String(m.date || m.Date || '');
    const type = String(m.type || m.Type || '');
    if (!repId || !date || !type) continue;
    let submittedAt = m.submittedAt || m.Timestamp;
    if (!isValidDate(submittedAt)) submittedAt = new Date().toISOString();
    await supabase.from('metrics').upsert({
      id: `${repId}-${date}-${type}`,
      rep_id: repId,
      date,
      type,
      data: m,
      submitted_at: submittedAt
    });
  }

  console.log('✅ Migration finished!');
}

migrate().catch(console.error);
