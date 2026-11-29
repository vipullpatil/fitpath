/* FitPath cloud adapter: Supabase sign-in + storage, and calls to the server's AI endpoints.
   Loaded only on the hosted site. app.js falls back to on-device mode if this fails to start. */
(function () {
  const C = window.FPCloud = { enabled: false, user: null, client: null, google: false, ai: false, onChange: null };

  C.init = async () => {
    try {
      // Vercel deployments serve /api/config; GitHub Pages uses config.js (no AI features there).
      let cfg = null;
      try { const r = await fetch('api/config', { cache: 'no-store' }); if (r.ok && /json/.test(r.headers.get('content-type') || '')) cfg = await r.json(); } catch (e) {}
      const local = window.FITPATH_CONFIG || {};
      if (!(cfg && cfg.supabaseUrl) && local.supabaseUrl && local.supabaseAnonKey) cfg = { supabaseUrl: local.supabaseUrl, supabaseAnonKey: local.supabaseAnonKey, googleEnabled: !!local.googleLogin, aiEnabled: false };
      if (!cfg || !cfg.supabaseUrl || !cfg.supabaseAnonKey || !window.supabase) return false;
      C.client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      C.google = !!cfg.googleEnabled;
      C.ai = !!cfg.aiEnabled;
      const { data } = await C.client.auth.getSession();
      C.user = (data.session && data.session.user) || null;
      C.client.auth.onAuthStateChange((_ev, s) => {
        const before = C.user && C.user.id;
        C.user = (s && s.user) || null;
        if ((C.user && C.user.id) !== before && C.onChange) C.onChange();
      });
      // remove auth tokens from the address bar after sign-in
      if (/access_token=|error_description=/.test(location.hash)) history.replaceState(null, '', location.pathname + '#today');
      C.enabled = true;
      return true;
    } catch (e) {
      console.warn('Cloud unavailable', e);
      return false;
    }
  };

  C.sendLink = async email => {
    const { error } = await C.client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } });
    if (error) throw error;
  };
  C.signInGoogle = async () => {
    const { error } = await C.client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
    if (error) throw error;
  };
  C.signOut = () => C.client.auth.signOut();

  C.load = async () => {
    const { data, error } = await C.client.from('user_state').select('data').eq('user_id', C.user.id).maybeSingle();
    if (error) throw error;
    return data ? data.data : null;
  };
  C.save = async state => {
    const { error } = await C.client.from('user_state').upsert({ user_id: C.user.id, data: state, updated_at: new Date().toISOString() });
    if (error) throw error;
  };

  async function api(path, body) {
    const { data } = await C.client.auth.getSession();
    const token = data.session && data.session.access_token;
    if (!token) { const e = new Error('Please sign in again.'); e.code = 'auth'; throw e; }
    const r = await fetch(path.replace(/^\//, ''), { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(j.error || 'Request failed'); e.code = j.code || 'http_' + r.status; throw e; }
    return j;
  }
  C.coach = (context, history, question) => api('/api/coach', { context, history, question }).then(j => j.text);
  C.readReport = files => api('/api/read-report', { files }).then(j => j.result);
  // With a server, delete the whole account; on GitHub Pages delete the person's data row (RLS allows only their own).
  C.deleteAccount = () => api('/api/delete-account', {}).catch(async e => {
    if (!/^http_(404|405)$/.test(e.code || '') && e.code !== 'not_configured') throw e;
    const { error } = await C.client.from('user_state').delete().eq('user_id', C.user.id);
    if (error) throw error;
    return { ok: true, dataOnly: true };
  });
  C.foodPhoto = (file, country) => api('/api/food-photo', { file, country }).then(j => j.result);
})();
