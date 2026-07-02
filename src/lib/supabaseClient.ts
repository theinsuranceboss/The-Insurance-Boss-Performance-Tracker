import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hbhhigwvisgxknhbhzuw.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhiaGhpZ3d2aXNneGtuaGJoenV3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgwMDI1ODksImV4cCI6MjA5MzU3ODU4OX0.asyPL-nKMK97oR4jjwY7Sppi4XIu4hy_hVhMdp6ci5c';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
