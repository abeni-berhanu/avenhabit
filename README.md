# AVEN HABITS

React (Vite) and Supabase.

## Setup
1. Create a new Supabase project and run `supabase/schema.sql` once in SQL Editor.
2. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` (never the secret key).
3. `npm install`, then `npm run dev`, or deploy on Vercel.

Make an admin in SQL Editor:

    update profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');

## Structure
- `pages/` screens, `components/` shared UI, `hooks/` React state
- `services/` all database calls, `lib/` Supabase client, `supabase/` database schema

## Status
Stage 1: accounts, challenges, joining, challenge creation. Next: check-ins and uploads, review, results and payouts.
Payments are not connected. Keep paid entry off until approved. Check data residency rules before real users sign up.
