Security notes (read before pushing)

1. Rotate any leaked keys immediately in Supabase dashboard.
2. Add the new SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY as repository secrets.
3. DO NOT commit .env with real secrets.
4. Use SUPABASE_ANON_KEY only for client/mobile code — never expose SUPABASE_SERVICE_ROLE_KEY to clients.
5. Consider enabling Row Level Security (RLS) and policies if you use Supabase Auth for client access.