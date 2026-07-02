# Welcome to your Lovable project

TODO: Document your project here

## Supabase Migration
The app has been migrated from Google Sheets to Supabase for 100% persistence.

### 1. Database Setup
1. Go to your [Supabase SQL Editor](https://supabase.com/dashboard/project/hbhhigwvisgxknhbhzuw/sql).
2. Copy the content of `supabase_schema.sql` (found in this project folder) and run it.
3. This will create the `profiles`, `metrics`, and `customers` tables.

### 2. Environment Variables
1. Create or update your `.env` file with your **Supabase Anon Key**.
2. For Netlify deployment, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to your [Netlify Environment Variables](https://app.netlify.com/sites/nimble-pithivier-939295/settings/env).
