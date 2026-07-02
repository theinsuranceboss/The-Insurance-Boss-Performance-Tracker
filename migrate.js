const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const { createClient } = require('@supabase/supabase-js');

const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwPc4VCG7wzmvmAMFisnQe8HgV2qsBI-wdTOkVnotR_IVEMUDY3_SJvHupAKspwBxYP2g/exec';
const SUPABASE_URL = 'https://hbhhigwvisgxknhbhzuw.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhiaGhpZ3d2aXNneGtuaGJoenV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgwMDI1ODksImV4cCI6MjA5MzU3ODU4OX0.asyPL-nKMK97oR4jjwY7Sppi4XIu4hy_hVhMdp6ci5c';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function migrate() {
  console.log('🚀 Starting migration from Google Sheets to Supabase...');

  // 1. Migrate Users
  console.log('Fetching users from Google Sheets...');
  const usersRes = await fetch(`${WEB_APP_URL}?action=getUsers`);
  const users = await usersRes.json();
  console.log(`Found ${users.length} users.`);

  for (const u of users) {
    console.log(`Migrating user: ${u.name}`);
    const { error } = await supabase.from('profiles').upsert({
      id: u.id || u.ID,
      name: u.name || u.Name,
      role: u.role || u.Role,
      team: u.team || u.Team,
      username: u.username || u.Username,
      password: u.password || u.Password,
      type: u.type || u.Type || 'Agent',
      avatar_url: u.avatar || u.Avatar
    });
    if (error) console.error(`Error migrating user ${u.name}:`, error);
  }

  // 2. Migrate Metrics
  console.log('Fetching metrics from Google Sheets...');
  const metricsRes = await fetch(`${WEB_APP_URL}?action=getMetrics`);
  const metrics = await metricsRes.json();
  console.log(`Found ${metrics.length} metric rows.`);

  for (const m of metrics) {
    const repId = m['Rep ID'] || m.repId;
    const date = m.Date || m.date;
    const type = m.Type || m.type;
    if (!repId || !date || !type) continue;

    const { error } = await supabase.from('metrics').upsert({
      id: `${repId}-${date}-${type}`,
      rep_id: String(repId),
      date: String(date),
      type: String(type),
      data: m,
      submitted_at: m.Timestamp || new Date().toISOString()
    });
    if (error) console.error(`Error migrating metric for ${repId} on ${date}:`, error);
  }

  // 3. Migrate Customers
  console.log('Fetching customers from Google Sheets...');
  const customersRes = await fetch(`${WEB_APP_URL}?action=getCustomers`);
  const customers = await customersRes.json();
  console.log(`Found ${customers.length} customer records.`);

  for (const c of customers) {
    const id = c.id || c.ID;
    const repId = c['Rep ID'] || c.repId;
    if (!id || !repId) continue;

    const { error } = await supabase.from('customers').upsert({
      id: String(id),
      rep_id: String(repId),
      date: String(c.date || c.Date || ''),
      client_name: String(c.clientName || c.client_name || ''),
      data: c,
      timestamp: c.Timestamp || new Date().toISOString()
    });
    if (error) console.error(`Error migrating customer ${id}:`, error);
  }

  console.log('✅ Migration complete!');
}

migrate().catch(console.error);
