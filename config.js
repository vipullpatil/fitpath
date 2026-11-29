/* FitPath settings for GitHub Pages (no server needed for saving).
   Fill these in after running supabase/schema.sql (see README → "Save data on GitHub Pages").
   The anon/publishable key is safe to publish: row-level security lets each person read and write only their own data.
   Leave them empty to keep data saved on each device only. */
window.FITPATH_CONFIG = {
  supabaseUrl: '',      // e.g. 'https://abcdefgh.supabase.co'
  supabaseAnonKey: '',  // the "anon public" or "publishable" key
  googleLogin: false    // true once Google is enabled in Supabase → Authentication → Providers
};
