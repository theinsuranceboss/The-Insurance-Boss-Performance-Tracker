const { createClient } = require('@supabase/supabase-js');
const supabase = createClient('https://hbhhigwvisgxknhbhzuw.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhiaGhpZ3d2aXNneGtuaGJoenV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgwMDI1ODksImV4cCI6MjA5MzU3ODU4OX0.asyPL-nKMK97oR4jjwY7Sppi4XIu4hy_hVhMdp6ci5c');
async function run() {
  await supabase.from('metrics').delete().eq('rep_id', 'rep-1782236001339');
  console.log('Done Andrid');
  await supabase.from('metrics').delete().eq('rep_id', 'rep-jayden');
}
run();
