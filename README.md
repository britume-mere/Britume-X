# BRITUME X

BRITUME X is a worldwide social and everyday-services app foundation built with Expo, React Native and Supabase.

## Run locally
1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your Supabase project URL and publishable/anon key.
5. Run `npx expo start`.

## Supabase setup
Run the SQL files in this order in Supabase SQL Editor:
1. `supabase/001_initial_schema.sql`
2. `supabase/002_security_and_limits.sql`
3. `supabase/003_chat_and_moderation.sql`

Never put a Supabase `service_role` key in this app or GitHub. Only the publishable/anon key belongs in the client.

## Current status
This repository is a working foundation, not a release-certified product. The screens and database contracts must be connected to a real Supabase project and tested with separate user accounts before launch. Payments, push notifications, identity checks and production moderation workflows require provider setup and additional verification.
