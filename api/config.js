// GET /api/config -> public settings for the browser (the anon key is safe to expose; RLS protects data).
const { send, SB_URL, SB_ANON } = require('./_lib');

module.exports = (req, res) => send(res, 200, {
  supabaseUrl: SB_URL || null,
  supabaseAnonKey: SB_ANON || null,
  googleEnabled: process.env.GOOGLE_LOGIN === 'true',
  aiEnabled: !!(process.env.ANTHROPIC_API_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY)
});
