# Resource Drop

A Next.js app for sharing useful links with your team.

## Tech Stack
- Next.js 15 (App Router, TypeScript)
- Tailwind CSS v4
- Supabase (database)

## Setup

1. Add Supabase credentials to `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
   ```

2. Create the `resources` table in Supabase SQL Editor:
   ```sql
   create table resources (
     id uuid default gen_random_uuid() primary key,
     title text not null,
     url text not null,
     tag text not null,
     submitted_by text not null,
     created_at timestamptz default now()
   );
   ```

3. Install and run:
   ```bash
   npm install
   npm run dev
   ```

## Project Structure
- `src/app/page.tsx` — Main page with submit form and resource feed
- `src/lib/supabase.ts` — Supabase client and `Resource` type
- `src/app/layout.tsx` — Root layout with dark theme
- `src/app/globals.css` — Tailwind import

## Features
- Submit form: title, URL, tag dropdown (design/product/tech/career/general), name
- Feed: cards sorted newest-first with clickable title, colored tag badge, submitter name, relative time
- No authentication required
- Dark theme with color-coded tag badges
