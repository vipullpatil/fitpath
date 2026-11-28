// POST /api/delete-account -> deletes the signed-in user; their rows are removed by ON DELETE CASCADE.
const { send, getUser, SB_URL, SB_SERVICE } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST', code: 'method' });
  if (!SB_URL || !SB_SERVICE) return send(res, 503, { error: 'Not configured', code: 'not_configured' });
  try {
    const user = await getUser(req);
    if (!user) return send(res, 401, { error: 'Please sign in again', code: 'auth' });
    const r = await fetch(SB_URL + '/auth/v1/admin/users/' + encodeURIComponent(user.id), {
      method: 'DELETE', headers: { apikey: SB_SERVICE, authorization: 'Bearer ' + SB_SERVICE }
    });
    if (!r.ok) throw new Error('delete failed: ' + r.status);
    return send(res, 200, { ok: true });
  } catch (e) {
    console.error('delete-account', e);
    return send(res, 500, { error: 'Could not delete account', code: 'server' });
  }
};
