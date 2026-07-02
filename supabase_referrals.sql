-- 5. Referrals Table
CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY,
  rep_id TEXT NOT NULL,
  rep_name TEXT,
  date TEXT NOT NULL,
  client_name TEXT,
  referred_to_agent_id TEXT,
  referred_to_agent_name TEXT,
  status TEXT,
  notes TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public All Referrals" ON referrals FOR ALL USING (true) WITH CHECK (true);
ALTER TABLE referrals DISABLE ROW LEVEL SECURITY;
