-- ==========================================
-- Supabase Schema for Performance App
-- Paste this into your Supabase SQL Editor
-- ==========================================

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT,
  team TEXT,
  username TEXT UNIQUE,
  password TEXT,
  type TEXT NOT NULL, -- 'Admin' or 'Agent'
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Accountability Metrics Table
CREATE TABLE IF NOT EXISTS metrics (
  id TEXT PRIMARY KEY,
  rep_id TEXT NOT NULL,
  date TEXT NOT NULL,
  type TEXT NOT NULL, -- 'Daily Accountability' or 'Client Activity'
  data JSONB NOT NULL,
  submitted_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Customers Table (Client Activity Logs)
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  rep_id TEXT NOT NULL,
  date TEXT NOT NULL,
  client_name TEXT,
  data JSONB NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Enable Row Level Security (RLS)
-- We will allow public access to make it work 100% like the current setup
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public All Profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public All Metrics" ON metrics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public All Customers" ON customers FOR ALL USING (true) WITH CHECK (true);
