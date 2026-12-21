# Current status

This is an implementation foundation, not a finished production app. The first working flows are account access, feed retrieval, post publishing with a database-enforced six-post daily limit, and listing creation/read. Chat database tables and guarded conversation creation are included, but the chat interface is not finished.

Supabase SQL files must be run in order. Then configure `.env` with the project's URL and publishable/anon key. Never use the service-role key in the app or repository.
