/* FitPath UI */
{
const FP = window.FP;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const z = n => String(n).padStart(2, '0');
const keyOf = (d = new Date()) => d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const dayIdx = (d = new Date()) => (d.getDay() + 6) % 7;
const fmtDate = k => parseKey(k).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
const KEY = 'fitpath.v1';

const fresh = () => ({ v: 1, profile: null, logs: {}, swaps: {}, chat: [], reports: [], start: null, units: 'metric' });
let S = fresh();
const HOSTED = !!window.FPCloud;
let storeKey = KEY;
if (!HOSTED) { try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(fresh(), JSON.parse(r)); } catch (e) {} }
let cloudOn = false, cloudReady = !HOSTED, signMsg = '', dbRef = null, account = null, W = null, wStep = 0, dietDay = dayIdx(), editDate = keyOf(), sampleFn = null, busy = false;

// ---------- storage ----------
let saveT = null, chain = Promise.resolve();
function save() {
  try { localStorage.setItem(storeKey, JSON.stringify(S)); } catch (e) {}
  if (!dbRef) return;
  clearTimeout(saveT);
  saveT = setTimeout(() => {
    const snap = JSON.parse(JSON.stringify(S));
    chain = chain.then(() => dbRef && dbRef.set(snap)).catch(() => { dbRef = null; nav((location.hash || '#today').slice(1)); toast('Saved on this device'); });
  }, 700);
}
function unwrap(s) {
  if (!s) return null;
  if (typeof s.data === 'function') { if (s.exists === false) return null; return s.data(); }
  if (s.data && typeof s.data === 'object' && s.data.v) return s.data;
  return s.v ? s : null;
}
const CL = () => window.FPCloud;
const aiOn = () => !!sampleFn || (cloudOn && CL().ai && !!CL().user);
async function cloudUser() {
  const C = CL();
  dbRef = null; account = null;
  if (!C.user) { S = fresh(); storeKey = KEY; render(); return; }
  account = { name: C.user.email || '' };
  storeKey = KEY + ':' + C.user.id;
  try { const r = localStorage.getItem(storeKey); S = r ? Object.assign(fresh(), JSON.parse(r)) : fresh(); } catch (e) { S = fresh(); }
  render();
  try {
    const remote = await C.load();
    if (remote && remote.v) S = Object.assign(fresh(), remote);
    dbRef = { set: snap => C.save(snap) };
    if (!remote && S.profile) save();
    try { localStorage.setItem(storeKey, JSON.stringify(S)); } catch (e) {}
  } catch (e) { console.warn('Load failed', e); toast('Offline: showing data saved on this device'); }
  render();
}
async function connect() {
  if (HOSTED) {
    cloudOn = await CL().init();
    cloudReady = true;
    if (!cloudOn) { try { const r = localStorage.getItem(KEY); if (r) S = Object.assign(fresh(), JSON.parse(r)); } catch (e) {} render(); return; }
    CL().onChange = cloudUser;
    await cloudUser();
    return;
  }
  if (!window.claude || !window.claude.use) return;
  try {
    const [u, d] = await Promise.all([claude.use('user'), claude.use('db')]);
    claude.use('sample').then(f => { sampleFn = f || null; if (f && ['#health', '#setup'].includes(location.hash) && RP.stage === 'idle') rerender(); }).catch(() => {});
    if (!u || !d) return;
    const id = await u.id(); if (!id) return;
    const me = await u.me().catch(() => null);
    account = { name: (me && me.name) || '' };
    const ref = d.collection('data/users/' + id).doc('state');
    let timer;
    const snap = await Promise.race([ref.get(), new Promise((_, rej) => { timer = setTimeout(() => rej(new Error('timeout')), 10000); })]);
    clearTimeout(timer);
    const val = unwrap(snap);
    dbRef = ref;
    if (val && val.v) S = Object.assign(fresh(), val);
    else if (S.profile) save();
    render();
  } catch (e) { console.log('Sync unavailable', e); }
}

// ---------- helpers ----------
const imp = () => S.units === 'imperial';
const wFmt = kg => kg == null || isNaN(kg) ? '–' : imp() ? (kg * 2.20462).toFixed(1) + ' lb' : (+kg).toFixed(1) + ' kg';
const wIn = v => v === '' || v == null ? null : imp() ? +v / 2.20462 : +v;
const wOut = kg => kg == null ? '' : imp() ? (kg * 2.20462).toFixed(1) : (+kg).toFixed(1);
const n0 = n => Math.round(n).toLocaleString();
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 2200); }
function modal(html) { $('#modalBody').innerHTML = html; $('#modal').classList.add('on'); }
function closeModal() { $('#modal').classList.remove('on'); }
const plan = () => FP.calc(S.profile);
const weekNo = () => S.start ? Math.floor((Date.now() - parseKey(S.start)) / 6048e5) + 1 : 1;
const logOf = k => S.logs[k] || (S.logs[k] = {});
const latestW = () => { const ks = Object.keys(S.logs).filter(k => S.logs[k].w).sort(); return ks.length ? S.logs[ks.at(-1)].w : S.profile.weight; };
function streak() {
  let n = 0; const d = new Date();
  if (!hasLog(keyOf(d))) d.setDate(d.getDate() - 1);
  while (hasLog(keyOf(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function hasLog(k) { const l = S.logs[k]; return !!l && (l.w || l.water || l.steps || l.wo || Object.values(l.meals || {}).some(Boolean)); }

// ---------- nav ----------
const VIEWS = [['today', 'Today'], ['diet', 'Diet plan'], ['workout', 'Workout'], ['health', 'Health & coach'], ['progress', 'Progress'], ['me', 'Profile']];
function nav(view) {
  $('#nav').innerHTML = S.profile ? VIEWS.map(([id, t]) => `<a href="#${id}" ${id === view ? 'aria-current="page"' : ''}>${t}</a>`).join('') : '';
  $('#acct').textContent = account && account.name ? account.name : dbRef ? 'Signed in' : S.profile ? 'Saved on this device' : '';
}
function render() {
  if (!cloudReady) { $('#app').innerHTML = '<p class="mute">Loading your coach…</p>'; return; }
  if (cloudOn && !CL().user) { nav('signin'); $('#app').innerHTML = vSignIn(); return; }
  if (!cloudOn && sessionStorage.getItem('fp.out') && S.profile) { renderOut(); return; }
  let v = (location.hash || '').slice(1);
  if (!S.profile && v !== 'setup') v = 'welcome';
  if (S.profile && (!v || v === 'welcome')) v = 'today';
  if (!VIEWS.some(x => x[0] === v) && !['welcome', 'setup'].includes(v)) v = 'today';
  nav(v);
  const app = $('#app');
  try { app.innerHTML = ({ welcome: vWelcome, setup: vSetup, today: vToday, diet: vDiet, workout: vWorkout, health: vHealth, progress: vProgress, me: vMe })[v](); }
  catch (e) { console.error(e); app.innerHTML = `<div class="card"><h2>Something went wrong</h2><p>${esc(e.message)}</p></div>`; }
  if (v === 'progress') drawChart();
  if (v === 'health') { const c = $('#chat'); if (c) c.scrollTop = c.scrollHeight; }
}
window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });

// move var() colour attributes into style so every browser resolves them
const sv = str => str.replace(/<([a-z]+)([^>]*?)(\/?)>/gi, (m, tag, attrs, sl) => {
  const st = [];
  const rest = attrs.replace(/\s(fill|stroke|stop-color)="(var\([^"]+\))"/g, (_, k, v) => { st.push(k + ':' + v); return ''; });
  return st.length ? `<${tag}${rest} style="${st.join(';')}"${sl}>` : m;
});
// ---------- sign in (hosted) ----------
function vSignIn() {
  return `<section class="hero"><div>
    <h1>A dietitian’s meal plan and a trainer’s workout, built around you</h1>
    <p>Sign in to get your personal diet, workouts, daily tracker, medical-report reader and coach. Your data is private to your account and syncs across your devices.</p>
    <div class="card" style="margin-top:16px">
      ${signMsg ? `<div class="note blue" role="status">${esc(signMsg)}</div>` : `<form id="signf"><label class="f" for="semail" style="margin-top:0">Email</label>
      <div class="row"><input type="text" id="semail" inputmode="email" autocomplete="email" placeholder="you@example.com" style="flex:1"><button class="btn pri">Email me a sign-in link</button></div>
      <p class="err" id="serr" role="alert"></p></form>`}
      ${CL().google ? '<button class="btn" data-act="google" style="width:100%">Continue with Google</button>' : ''}
      <p class="mute" style="margin-top:10px">No password needed. By continuing you agree to the <a href="/privacy.html">privacy notice</a>.</p>
    </div>
  </div>${heroPic()}</section>
  <p class="foot">FitPath gives general wellness guidance, not medical advice. If you have a health condition, take medicines or are pregnant, check with your doctor before changing your diet or exercise.</p>`;
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'signf') return; e.preventDefault();
  const em = $('#semail').value.trim(), er = $('#serr');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) { er.textContent = 'Please enter a valid email address.'; return; }
  const btn = e.target.querySelector('button'); btn.disabled = true; er.textContent = '';
  try { await CL().sendLink(em); signMsg = `Check ${em} for a sign-in link. Open it on this device. It can take a minute; check spam too.`; render(); }
  catch (x) { er.textContent = x.message || 'Could not send the link. Try again.'; btn.disabled = false; }
});
document.addEventListener('click', async e => {
  if (!e.target.closest('[data-act="google"]')) return;
  try { await CL().signInGoogle(); } catch (x) { toast('Google sign-in is not available'); }
});

// ---------- welcome ----------
function heroSVG() {
  const pts = [[40, 70], [130, 95], [190, 150], [280, 165], [340, 220], [430, 240], [490, 290], [545, 300]];
  const d = 'M' + pts.map(p => p.join(',')).join(' L');
  return `<svg viewBox="0 0 600 380" role="img" aria-label="A route descending from a start marker to a finish flag, with weekly checkpoints">
    <defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--acc)" stop-opacity=".22"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>
    <rect x="0" y="0" width="600" height="380" rx="24" fill="var(--panel)" stroke="var(--line)"/>
    ${[100, 170, 240, 310].map(y => `<line x1="30" x2="570" y1="${y}" y2="${y}" stroke="var(--line)" stroke-dasharray="3 6"/>`).join('')}
    <path d="${d} L560,350 L40,350 Z" fill="url(#hg)"/>
    <path d="${d}" fill="none" stroke="var(--acc)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.slice(1, -1).map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="var(--panel)" stroke="var(--ink)" stroke-width="3"/><text x="${p[0]}" y="${p[1] - 18}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--mute)">W${(i + 1) * 2}</text>`).join('')}
    <circle cx="40" cy="70" r="13" fill="var(--ink)"/><text x="62" y="58" font-size="15" font-weight="800" fill="var(--ink)">Start</text>
    <line x1="545" y1="300" x2="545" y2="236" stroke="var(--ink)" stroke-width="4"/><path d="M545 236 l30 11 -30 11z" fill="var(--acc)"/>
    <text x="548" y="330" text-anchor="end" font-size="15" font-weight="800" fill="var(--ink)">Your target</text>
    <g transform="translate(70 250)"><rect width="190" height="74" rx="14" fill="var(--soft)"/><text x="16" y="30" font-size="13" fill="var(--mute)">Today</text><text x="16" y="56" font-size="22" font-weight="800" fill="var(--ink)">1,820 kcal · 125 g</text></g>
  </svg>`;
}
const heroPic = () => sv(heroSVG());
function vWelcome() {
  return `<section class="hero"><div>
    <h1>A dietitian’s meal plan and a trainer’s workout, built around you</h1>
    <p>Tell FitPath about your body, health conditions, food habits, country, budget and what exercise you can do. You get a daily diet, a weekly workout and a tracker that keeps you honest, plus a coach you can ask anything.</p>
    <div class="row" style="margin-top:14px"><a class="btn pri" href="#setup" style="text-decoration:none;display:inline-flex;align-items:center">${dbRef ? 'Continue with my account' : 'Sign up and start'}</a>
    <span class="mute">${dbRef ? 'You are signed in. Your plan and logs sync across your devices.' : 'Takes about 3 minutes.'}</span></div>
  </div>${heroPic()}</section>
  <div class="feat">
    <div><h3>Diet for your plate</h3><p class="mute">Vegetarian, Jain, vegan, eggetarian or non-veg; local dishes from your country; portions sized to your calorie target and budget.</p></div>
    <div><h3>Workouts you can actually do</h3><p class="mute">Weights, running, cycling, calisthenics or bodyweight. New to exercise? A guided foundations programme teaches you the basics.</p></div>
    <div><h3>Health-aware</h3><p class="mute">Diabetes, BP, thyroid, PCOS, joint pain and more adjust food choices, intensity and exercise swaps, with clear warning signs.</p></div>
    <div><h3>Daily tracking</h3><p class="mute">Log weight, water, steps, sleep, meals and workouts. See your trend and get weekly adjustments.</p></div>
  </div>
  <p class="foot">FitPath gives general wellness guidance, not medical advice. If you have a health condition, take medicines or are pregnant, check with your doctor before changing your diet or exercise.</p>`;
}

// ---------- setup wizard ----------
const STEP_T = ['About you', 'Health', 'Lifestyle & food', 'Exercise', 'Review'];
function draft() {
  if (!W) W = S.profile ? JSON.parse(JSON.stringify(S.profile)) : { name: account && account.name || '', age: '', sex: '', height: '', weight: '', target: '', pace: 'steady', conditions: [], otherHealth: '',
    country: 'India', area: '', areaType: 'town', activity: 'light', sleep: 7, diet: 'veg', allergies: [], meals: 4, foodBudget: 'mid',
    abilities: [], experience: 'beginner', access: ['outdoor'], days: 3, minutes: 30, fitBudget: 1, agree: false };
  return W;
}
const radio = (name, val, opts, big) => `<div class="chips">${opts.map(([v, t, s]) => `<label class="chip ${big ? 'big' : ''}"><input type="radio" name="${name}" value="${esc(v)}" ${String(val) === String(v) ? 'checked' : ''}><span>${t}</span>${s ? `<small class="mute">${s}</small>` : ''}</label>`).join('')}</div>`;
const checks = (name, vals, opts, big) => `<div class="chips">${opts.map(([v, t, s]) => `<label class="chip ${big ? 'big' : ''}"><input type="checkbox" name="${name}" value="${esc(v)}" ${vals.includes(v) ? 'checked' : ''}><span>${t}</span>${s ? `<small class="mute">${s}</small>` : ''}</label>`).join('')}</div>`;

function vSetup() {
  const d = draft(); const s = wStep; let body = '';
  if (s === 0) {
    const ft = d.height ? Math.floor(d.height / 30.48) : '', inch = d.height ? Math.round((d.height / 2.54) % 12) : '';
    body = `<label class="f" for="name">Your name</label><input type="text" id="name" value="${esc(d.name)}" autocomplete="given-name">
    <div class="grid" style="gap:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
      <div><label class="f" for="age">Age</label><input type="number" id="age" inputmode="numeric" min="13" max="100" value="${esc(d.age)}"></div>
      <div><label class="f">Units</label>${radio('units', S.units, [['metric', 'kg / cm'], ['imperial', 'lb / ft']])}</div>
    </div>
    <label class="f">Sex (for calorie maths)</label>${radio('sex', d.sex, [['f', 'Female'], ['m', 'Male'], ['o', 'Prefer not to say']])}
    <label class="f">Height</label>${imp() ? `<div class="row"><input type="number" id="hft" placeholder="ft" style="max-width:110px" value="${ft}"><input type="number" id="hin" placeholder="in" style="max-width:110px" value="${inch}"></div>` : `<input type="number" id="height" placeholder="cm" value="${esc(d.height)}">`}
    <div class="grid" style="gap:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
      <div><label class="f" for="weight">Current weight (${imp() ? 'lb' : 'kg'})</label><input type="number" step="0.1" id="weight" value="${wOut(d.weight || null)}"></div>
      <div><label class="f" for="target">Target weight (${imp() ? 'lb' : 'kg'})</label><input type="number" step="0.1" id="target" value="${wOut(d.target || null)}"></div>
    </div>
    <p class="mute" id="tgtHint">${d.height ? `A healthy weight for your height is about ${wFmt(FP.healthyRange(d.height)[0])} to ${wFmt(FP.healthyRange(d.height)[1])}. Enter a higher target to gain weight.` : 'Set a lower target to lose weight, higher to gain, or the same to stay where you are.'}</p>
    <label class="f">How fast?</label>${radio('pace', d.pace, [['gentle', 'Gentle', 'About 0.25–0.3 kg a week'], ['steady', 'Steady', 'About 0.5 kg a week (recommended)'], ['faster', 'Faster', 'Up to 0.75 kg a week']], true)}`;
  } else if (s === 1) {
    const n = d.conditions.length;
    body = `<p>Pick any that apply. Your food choices, exercise intensity and swaps change for each one.</p>
    <label class="f">Health conditions</label>
    <details class="dd" id="condDD"><summary><span id="condSum">${n ? n + ' selected' : 'None selected'}</span></summary><div class="ddl">
      ${FP.CONDITIONS.map(c => `<label><input type="checkbox" name="cond" value="${c.id}" ${d.conditions.includes(c.id) ? 'checked' : ''}>${esc(c.name)}</label>`).join('')}
    </div></details>
    <div class="row" id="condTags" style="margin-top:10px">${d.conditions.map(id => `<span class="tag acc">${esc(FP.CONDITIONS.find(c => c.id === id).name)}</span>`).join('')}</div>
    <label class="f" for="otherHealth">Anything else? Other conditions, injuries or medicines</label>
    <textarea id="otherHealth" placeholder="e.g. old shoulder injury, take metformin">${esc(d.otherHealth)}</textarea>
    <div class="note">If you have a heart condition, diabetes on insulin, kidney disease or are pregnant, get your doctor’s OK before starting.</div>`;
  } else if (s === 2) {
    body = `<div class="grid" style="gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
      <div><label class="f" for="country">Country</label><select id="country">${FP.COUNTRIES.map(c => `<option ${c[0] === d.country ? 'selected' : ''}>${esc(c[0])}</option>`).join('')}</select></div>
      <div><label class="f" for="area">City or area</label><input type="text" id="area" value="${esc(d.area)}" placeholder="e.g. Pune"></div>
    </div>
    <label class="f">Where do you live?</label>${radio('areaType', d.areaType, [['metro', 'Big city'], ['town', 'Town or suburb'], ['village', 'Village or rural']])}
    <label class="f">Daily activity outside workouts</label>${radio('activity', d.activity, [['sed', 'Mostly sitting', 'Desk job, little walking'], ['light', 'Lightly active', 'Some walking, chores'], ['mod', 'On my feet', 'Shop floor, teaching, nursing'], ['high', 'Physical work', 'Labour, farming, delivery']], true)}
    <div class="grid" style="gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
      <div><label class="f" for="diet">Diet preference</label><select id="diet">${FP.DIETS.map(([v, t]) => `<option value="${v}" ${v === d.diet ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div><label class="f" for="sleep">Usual sleep (hours)</label><input type="number" id="sleep" min="3" max="12" step="0.5" value="${esc(d.sleep)}"></div>
    </div>
    <label class="f">Allergies or foods you avoid</label>${checks('allergy', d.allergies, FP.ALLERGIES)}
    <label class="f">Meals a day</label>${radio('meals', d.meals, [[3, '3 meals'], [4, '3 meals + snack']])}
    <label class="f">Food budget</label>${radio('foodBudget', d.foodBudget, [['low', 'Tight', 'Basic staples only'], ['mid', 'Moderate', 'Some paneer, chicken, yogurt'], ['high', 'Flexible', 'Fish, berries, supplements OK']], true)}`;
  } else if (s === 3) {
    const nov = d.abilities.includes('novice');
    body = `<label class="f">Which of these can you do? Pick all that apply.</label>
    ${checks('ab', d.abilities, [['weights', 'Weight training'], ['run', 'Running'], ['cycle', 'Cycling'], ['calis', 'Calisthenics'], ['body', 'Bodyweight workout'], ['novice', 'I don’t know anything about workouts — guide me']])}
    ${nov ? '<div class="note blue">Great. You’ll start with a guided foundations programme: simple moves explained step by step, plus walking. It levels up automatically after 3 weeks.</div>' : `<label class="f">Experience</label>${radio('experience', d.experience, [['beginner', 'Beginner', 'Under 6 months, or returning'], ['intermediate', 'Intermediate', '6 months to 2 years regular'], ['advanced', 'Advanced', '2+ years, confident with form']], true)}`}
    <label class="f">What do you have access to?</label>
    ${checks('access', d.access, [['gym', 'Gym'], ['dumbbells', 'Dumbbells at home'], ['bands', 'Resistance bands'], ['pullbar', 'Pull-up bar'], ['bicycle', 'A bicycle'], ['outdoor', 'Safe place to walk or run'], ['none', 'Nothing yet']])}
    <div class="grid" style="gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
      <div><label class="f">Days a week you can train</label>${radio('days', d.days, [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']])}</div>
      <div><label class="f">Minutes per session</label>${radio('minutes', d.minutes, [[20, '20'], [30, '30'], [45, '45'], [60, '60']])}</div>
    </div>
    <label class="f">Monthly money for fitness</label>${radio('fitBudget', d.fitBudget, [[0, 'Nothing', 'Free options only'], [1, 'A little', 'Bands, mat, rope'], [2, 'Moderate', 'Dumbbells or basic gym'], [3, 'Comfortable', 'Gym + trainer']], true)}`;
  } else {
    const p = Object.assign({}, d); const c = FP.calc(p);
    const ab = d.abilities.map(a => ({ weights: 'Weight training', run: 'Running', cycle: 'Cycling', calis: 'Calisthenics', body: 'Bodyweight', novice: 'Guided beginner' })[a]).join(', ') || 'Guided beginner';
    body = `<div class="kpis">
      <div class="kpi"><b>${c.bmi.toFixed(1)}</b><span>BMI · ${c.bmiLabel}</span></div>
      ${c.ed ? '' : `<div class="kpi hot"><b>${n0(c.kcal)}</b><span>kcal a day</span></div>`}
      <div class="kpi"><b>${c.protein} g</b><span>protein a day</span></div>
      ${c.ed || !c.weeks ? '' : `<div class="kpi"><b>~${c.weeks} wk</b><span>to ${wFmt(d.target)}</span></div>`}
    </div>
    ${c.notes.map(n => `<div class="note">${esc(n)}</div>`).join('')}
    <table style="margin-top:14px"><tbody>
      <tr><th>Name</th><td>${esc(d.name)}, ${esc(d.age)}</td></tr>
      <tr><th>Body</th><td>${wFmt(d.weight)} now${c.ed ? '' : ' → ' + wFmt(d.target)}, ${Math.round(d.height)} cm</td></tr>
      <tr><th>Health</th><td>${d.conditions.map(id => esc(FP.CONDITIONS.find(x => x.id === id).name)).join(', ') || 'None listed'}</td></tr>
      <tr><th>Food</th><td>${esc(FP.DIETS.find(x => x[0] === d.diet)[1])}, ${esc(d.country)}${d.area ? ' (' + esc(d.area) + ')' : ''}</td></tr>
      <tr><th>Exercise</th><td>${esc(ab)} · ${d.days} days × ${d.minutes} min</td></tr>
    </tbody></table>
    <label class="check" style="margin-top:16px"><input type="checkbox" id="agree" ${d.agree ? 'checked' : ''}><span>I understand FitPath gives general guidance, not medical advice, and I’ll check with my doctor about any health condition.</span></label>`;
  }
  return `<div style="max-width:720px;margin:auto">
    <p class="mute">Step ${s + 1} of 5</p><div class="steps">${STEP_T.map((t, i) => `<i class="${i <= s ? 'on' : ''}"></i>`).join('')}</div>
    <h1>${STEP_T[s]}</h1>
    <form id="wiz" class="card" novalidate>${body}<p class="err" id="werr" role="alert"></p>
    <div class="row between" style="margin-top:16px">${s ? '<button type="button" class="btn ghost" data-act="back">Back</button>' : (S.profile ? '<a class="btn ghost" href="#me" style="text-decoration:none">Cancel</a>' : '<span></span>')}
    <button class="btn pri" type="submit">${s === 4 ? (S.profile ? 'Update my plan' : 'Create my plan') : 'Next'}</button></div></form>${s === 1 ? reportsHTML('wiz') : ''}</div>`;
}
function readStep() {
  const d = W, f = $('#wiz'); if (!f) return;
  const val = n => { const e = f.querySelector(`input[name="${n}"]:checked`); return e ? e.value : null; };
  const all = n => $$(`input[name="${n}"]:checked`, f).map(e => e.value);
  const num = id => { const e = $('#' + id); return e && e.value !== '' ? +e.value : null; };
  if (wStep === 0) {
    d.name = $('#name').value.trim(); d.age = num('age'); d.sex = val('sex') || ''; d.pace = val('pace') || 'steady';
    if (imp()) { const ft = num('hft'), inch = num('hin') || 0; d.height = ft ? Math.round((ft * 12 + inch) * 2.54) : null; }
    else d.height = num('height');
    d.weight = wIn($('#weight').value); d.target = wIn($('#target').value);
  } else if (wStep === 1) { d.conditions = all('cond'); d.otherHealth = $('#otherHealth').value.trim().slice(0, 500); }
  else if (wStep === 2) {
    d.country = $('#country').value; d.area = $('#area').value.trim().slice(0, 80); d.areaType = val('areaType') || 'town'; d.activity = val('activity') || 'light';
    d.diet = $('#diet').value; d.sleep = num('sleep') || 7; d.allergies = all('allergy'); d.meals = +(val('meals') || 4); d.foodBudget = val('foodBudget') || 'mid';
  } else if (wStep === 3) {
    d.abilities = all('ab'); const ex = val('experience'); if (ex) d.experience = ex;
    if (d.abilities.includes('novice')) d.experience = 'novice'; else if (d.experience === 'novice') d.experience = 'beginner';
    d.access = all('access'); d.days = +(val('days') || 3); d.minutes = +(val('minutes') || 30); d.fitBudget = +(val('fitBudget') ?? 1);
  } else { d.agree = $('#agree').checked; }
}
function stepError() {
  const d = W;
  if (wStep === 0) {
    if (!d.name) return 'Please enter your name.';
    if (!d.sex) return 'Please choose an option for sex.';
    if (!d.target) d.target = d.weight;
    const v = FP.validate(d).filter(x => x.err);
    if (v.length) return v[0].m;
  }
  if (wStep === 1 && d.conditions.includes('ed')) d.target = d.weight;
  if (wStep === 3 && !d.abilities.length) return 'Pick at least one option, or choose “guide me”.';
  if (wStep === 4 && !d.agree) return 'Please tick the box to confirm.';
  return '';
}
document.addEventListener('submit', e => {
  if (e.target.id !== 'wiz') return; e.preventDefault();
  readStep(); const er = stepError();
  if (er) { $('#werr').textContent = er; return; }
  if (wStep < 4) { wStep++; render(); window.scrollTo(0, 0); return; }
  const { agree, ...p } = W; p.agree = true;
  const changed = !S.profile || S.profile.weight !== p.weight;
  S.profile = p; if (!S.start) S.start = keyOf();
  if (changed) { logOf(keyOf()).w = p.weight; }
  W = null; wStep = 0; save(); toast('Your plan is ready'); location.hash = '#today'; render();
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.name === 'units') { readStep(); S.units = t.value; save(); render(); return; }
  if (t.name === 'cond') {
    const ids = $$('input[name="cond"]:checked').map(x => x.value);
    $('#condSum').textContent = ids.length ? ids.length + ' selected' : 'None selected';
    $('#condTags').innerHTML = ids.map(id => `<span class="tag acc">${esc(FP.CONDITIONS.find(c => c.id === id).name)}</span>`).join('');
  }
  if (t.name === 'ab' && t.value === 'novice') { readStep(); render(); }
  if (t.id === 'height' || t.id === 'hft' || t.id === 'hin') {
    readStep(); const h = W.height; const el = $('#tgtHint');
    if (h && el) el.textContent = `A healthy weight for your height is about ${wFmt(FP.healthyRange(h)[0])} to ${wFmt(FP.healthyRange(h)[1])}. Enter a higher target to gain weight.`;
  }
  // tracker
  if (t.dataset.meal) { const l = logOf(editDate); l.meals = l.meals || {}; l.meals[t.dataset.meal] = t.checked; save(); t.closest('.check').classList.toggle('done', t.checked); }
  if (t.id === 'woDone') { logOf(editDate).wo = t.checked; save(); render(); }
  if (t.id === 'editDate') { editDate = t.value || keyOf(); render(); }
  if (['lw', 'lsteps', 'lsleep', 'lnotes'].includes(t.id)) {
    const l = logOf(editDate);
    if (t.id === 'lw') l.w = wIn(t.value) ? +wIn(t.value).toFixed(2) : null;
    if (t.id === 'lsteps') l.steps = t.value ? Math.max(0, +t.value) : null;
    if (t.id === 'lsleep') l.sleep = t.value ? +t.value : null;
    if (t.id === 'lnotes') l.notes = t.value.slice(0, 300);
    save(); toast('Saved');
    if (t.id === 'lw') render();
  }
  if (t.name === 'energy') { logOf(editDate).energy = +t.value; save(); }
});

// ---------- clicks ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'back') { readStep(); wStep = Math.max(0, wStep - 1); render(); }
  if (a === 'water') { const l = logOf(editDate); l.water = Math.max(0, (l.water || 0) + +b.dataset.d); save(); render(); }
  if (a === 'day') { dietDay = +b.dataset.d; render(); }
  if (a === 'swap') { const k = dietDay + b.dataset.s; S.swaps[k] = (S.swaps[k] || 0) + 1; save(); render(); }
  if (a === 'edit') { W = null; wStep = +(b.dataset.step || 0); location.hash = '#setup'; render(); }
  if (a === 'units') { S.units = imp() ? 'metric' : 'imperial'; save(); render(); }
  if (a === 'logday') { editDate = b.dataset.k; location.hash = '#today'; }
  if (a === 'dellog') { delete S.logs[b.dataset.k]; save(); render(); toast('Entry deleted'); }
  if (a === 'signout') {
    if (cloudOn) { try { localStorage.removeItem(storeKey); } catch (er) {} signMsg = ''; CL().signOut().then(() => { location.hash = ''; }); return; }
    try { sessionStorage.setItem('fp.out', '1'); } catch (er) {} renderOut();
  }
  if (a === 'reset') modal(`<h2>Delete everything?</h2><p>This removes your profile, plan, reports and every log${cloudOn ? ', and deletes your account' : dbRef ? ' from all your devices' : ' on this device'}. It can’t be undone.</p><div class="row between"><button class="btn" data-act="close">Keep my data</button><button class="btn pri" data-act="doreset">Delete</button></div>`);
  if (a === 'close') closeModal();
  if (a === 'doreset') {
    if (cloudOn) {
      b.disabled = true;
      CL().deleteAccount().then(() => { try { localStorage.removeItem(storeKey); } catch (er) {} closeModal(); dbRef = null; signMsg = ''; return CL().signOut(); })
        .then(() => { location.hash = ''; toast('Your account and data were deleted'); })
        .catch(() => { b.disabled = false; toast('Could not delete. Please try again.'); });
      return;
    }
    S = fresh(); save(); closeModal(); W = null; wStep = 0; location.hash = '#welcome'; render();
  }
  if (a === 'ask') ask(b.dataset.q);
  if (a === 'clearchat') { S.chat = []; save(); render(); }
});
function renderOut() {
  $('#nav').innerHTML = ''; $('#acct').textContent = '';
  $('#app').innerHTML = `<div class="card" style="max-width:520px;margin:40px auto;text-align:center"><h2>You’re signed out</h2><p class="mute">Your plan and logs are kept${dbRef ? ' with your account' : ' on this device'}.</p><button class="btn pri" data-act="signin">Sign in again</button></div>`;
}
document.addEventListener('click', e => { if (e.target.closest('[data-act="signin"]')) { sessionStorage.removeItem('fp.out'); location.hash = '#today'; render(); } });

// ---------- today ----------
function mealsHTML(p, c, day, k) {
  const l = S.logs[k] || {}; const done = l.meals || {};
  return FP.dayMeals(p, c, day, S.swaps).map(m => `<li><label class="check ${done[m.slot] ? 'done' : ''}"><input type="checkbox" data-meal="${m.slot}" ${done[m.slot] ? 'checked' : ''}>
    <span><span class="tag">${FP.SLOT_NAME[m.slot]}</span><br><span class="t"><b>${esc(m.item.name)}</b></span><br><small>${m.mult !== 1 ? m.mult + '× serving' : '1 serving'}${c.ed ? '' : ' · about ' + m.kcal + ' kcal'}</small></span></label></li>`).join('');
}
function sessionHTML(s, open) {
  if (s.rest) return `<p><b>${s.title}</b><br>${s.desc}</p>`;
  if (s.type === 'cardio') return `<p><b>${esc(s.title)}</b> <span class="tag blue">${s.mode}</span></p><p>${esc(s.desc)}</p>${s.notes.map(n => `<div class="note blue">${esc(n)}</div>`).join('')}<p class="mute">Warm-up: ${s.warm}. Cool-down: ${s.cool}.</p>`;
  return `<p><b>${esc(s.title)}</b>${s.rounds ? ` <span class="tag acc">${s.rounds} rounds</span>` : ''}</p><p class="mute">Warm-up: ${s.warm}</p>
    ${s.items.map(x => `<div class="ex"><div class="row between"><b>${esc(x.name)}</b><span class="tag">${esc(x.dose)}</span></div><small>${esc(x.how)}</small></div>`).join('')}
    ${s.finisher ? `<p>${s.finisher}</p>` : ''}${s.tips.map(t => `<div class="note blue">${esc(t)}</div>`).join('')}<p class="mute">Cool-down: ${s.cool}</p>`;
}
function vToday() {
  const p = S.profile, c = plan(), k = editDate, isToday = k === keyOf();
  const l = S.logs[k] || {}, di = dayIdx(parseKey(k));
  const wk = FP.week(p, weekNo()), sess = wk.days[di];
  const cur = latestW(), start = p.weight;
  const pct = c.mode === 'keep' || start === p.target ? null : Math.max(0, Math.min(100, (start - cur) / (start - p.target) * 100));
  const glasses = c.water ? Math.ceil(c.water / 0.25) : 8, wat = l.water || 0;
  const hour = new Date().getHours(), hi = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const st = streak();
  return `<div class="row between"><div><h1>${isToday ? hi : 'Logging'}, ${esc(p.name)}</h1><p class="mute">${fmtDate(k)} · Week ${weekNo()} · ${st ? st + '-day streak' : 'Log something today to start a streak'}</p></div>
    <div><label class="mute" for="editDate">Log for</label><input type="date" id="editDate" value="${k}" max="${keyOf()}" style="max-width:190px"></div></div>
  <div class="g2" style="margin-top:10px">
    <div class="card"><h2>Today’s targets</h2>
      <div class="kpis">
        ${c.ed ? '<div class="kpi hot"><b>3–4</b><span>regular meals</span></div>' : `<div class="kpi hot"><b>${n0(c.kcal)}</b><span>kcal</span></div>`}
        <div class="kpi"><b>${c.protein} g</b><span>protein</span></div>
        <div class="kpi"><b>${c.water ? c.water.toFixed(1) + ' L' : 'As advised'}</b><span>water</span></div>
        <div class="kpi"><b>${n0(c.steps)}</b><span>steps</span></div>
      </div>
      ${c.ed ? '' : `<div style="margin-top:18px"><div class="row between"><b>${wFmt(start)} → ${wFmt(p.target)}</b><span class="mute">Now ${wFmt(cur)}</span></div>
      ${pct == null ? '<p class="mute">Goal: keep a steady weight while getting fitter.</p>' : `<div class="track" style="margin-top:8px"><i style="width:${pct.toFixed(0)}%"></i></div><p class="mute">${pct.toFixed(0)}% of the way${c.weeks ? ` · about ${c.weeks} weeks at your current pace` : ''}</p>`}</div>`}
      ${c.notes.map(n => `<div class="note">${esc(n)}</div>`).join('')}
    </div>
    <div class="card"><h2>Daily log</h2>
      <div class="grid" style="gap:12px;grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">
        <div><label class="f" for="lw">Weight (${imp() ? 'lb' : 'kg'})</label><input type="number" step="0.1" id="lw" value="${wOut(l.w)}" placeholder="optional"></div>
        <div><label class="f" for="lsteps">Steps</label><input type="number" id="lsteps" value="${l.steps ?? ''}" placeholder="${c.steps}"></div>
        <div><label class="f" for="lsleep">Sleep (h)</label><input type="number" step="0.5" id="lsleep" value="${l.sleep ?? ''}" placeholder="7.5"></div>
      </div>
      <label class="f">Water</label>
      <div class="row between"><div class="stepper"><button class="btn sm" data-act="water" data-d="-1" aria-label="One glass less">−</button><b>${wat}</b><button class="btn sm" data-act="water" data-d="1" aria-label="One glass more">+</button><span class="mute">of ${glasses} glasses</span></div></div>
      <div class="glasses" aria-hidden="true">${Array.from({ length: glasses }, (_, i) => `<i class="${i < wat ? 'on' : ''}"></i>`).join('')}</div>
      <label class="f">Energy today</label>${radio('energy', l.energy || '', [[1, 'Very low'], [2, 'Low'], [3, 'OK'], [4, 'Good'], [5, 'Great']])}
      <label class="f" for="lnotes">Notes</label><input type="text" id="lnotes" value="${esc(l.notes || '')}" placeholder="Cravings, pain, how the workout felt">
    </div>
  </div>
  <div class="g2" style="margin-top:18px">
    <div class="card"><div class="row between"><h2>Meals</h2><a href="#diet" class="mute">Full week</a></div><ul class="list">${mealsHTML(p, c, di, k)}</ul></div>
    <div class="card"><div class="row between"><h2>Workout</h2><a href="#workout" class="mute">Full week</a></div>
      ${sessionHTML(sess)}
      <label class="check" style="margin-top:10px"><input type="checkbox" id="woDone" ${l.wo ? 'checked' : ''}><span><b>${sess.rest ? 'I did my recovery walk' : 'Workout done'}</b></span></label>
    </div>
  </div>`;
}

// ---------- diet ----------
function vDiet() {
  const p = S.profile, c = plan(), meals = FP.dayMeals(p, c, dietDay, S.swaps);
  const total = meals.reduce((a, m) => a + m.kcal, 0);
  const cu = FP.cuisineOf(p.country), bud = { low: 1, mid: 2, high: 3 }[p.foodBudget];
  const staples = [1, 2, 3].filter(i => i <= bud).map(i => FP.STAPLES[cu][i]).join(', ');
  const rules = [
    c.ed ? 'Eat at regular times, every 3–4 hours. Don’t skip meals.' : `Eat about ${n0(c.kcal)} kcal a day: roughly ${c.protein} g protein, ${c.carbs} g carbohydrate, ${c.fat} g fat and ${c.fibre} g fibre.`,
    'Fill half your plate with vegetables or salad, a quarter with protein (dal, paneer, eggs, chicken, fish, tofu), a quarter with whole grains.',
    'Include a protein food at every meal; it keeps you full and protects muscle.',
    'Cook with 3–4 teaspoons of oil a day in total; grill, steam or roast instead of deep-frying.',
    'Drink water, buttermilk, unsweetened tea or coffee; skip sugary drinks and packaged juices.',
    p.diet === 'jain' ? 'Jain: prepare dishes without onion, garlic or root vegetables; use hing, ginger powder and tomatoes for flavour.' : null,
    p.diet === 'vegan' ? 'Vegan: take a vitamin B12 supplement and include soy, legumes and seeds daily.' : null,
    c.mode === 'gain' ? 'To gain weight, add a calorie-dense snack (milk with banana, peanut chikki, nuts) and train with weights to build muscle, not fat.' : null
  ].filter(Boolean);
  rules.push(...FP.labAdvice(FP.latestLabs(S.reports), p.sex));
  const condDiet = c.conds.filter(x => x.diet && x.id !== 'ed');
  return `<h1>Your diet plan</h1><p class="mute">${esc(FP.CUISINE_NAME[cu])} dishes · ${esc(FP.DIETS.find(x => x[0] === p.diet)[1])}${p.allergies.length ? ' · no ' + p.allergies.map(a => FP.ALLERGIES.find(x => x[0] === a)[1].toLowerCase()).join(', ') : ''}</p>
  <div class="days" role="group" aria-label="Day">${FP.WEEKDAYS.map((d, i) => `<button class="btn sm" data-act="day" data-d="${i}" aria-pressed="${i === dietDay}">${d}</button>`).join('')}</div>
  <div class="g2" style="margin-top:14px">
    <div class="card"><div class="row between"><h2>${FP.WEEKDAYS[dietDay]}${dietDay === dayIdx() ? ' (today)' : ''}</h2>${c.ed ? '' : `<span class="tag acc">${n0(total)} of ${n0(c.kcal)} kcal</span>`}</div>
      <ul class="list">${meals.map(m => `<li><div style="flex:1"><span class="tag">${FP.SLOT_NAME[m.slot]}</span><br><b>${esc(m.item.name)}</b><br><small>${m.mult !== 1 ? m.mult + '× serving' : '1 serving'}${c.ed ? '' : ' · about ' + m.kcal + ' kcal'}</small></div>
        ${m.poolSize > 1 ? `<button class="btn sm" data-act="swap" data-s="${m.slot}">Swap</button>` : ''}</li>`).join('')}</ul>
      ${!c.ed && total < c.kcal * 0.9 ? `<div class="note">Add an extra snack of about ${n0(c.kcal - total)} kcal (for example milk with a banana, or a handful of nuts) to reach your target.</div>` : ''}
      <p class="mute">Portions are sized to your target. A “serving” is a normal home portion: 1 katori (150 ml bowl) of dal or sabzi, 1 medium roti, 1 cup cooked rice.</p>
    </div>
    <div class="card"><h2>Your dietitian’s rules</h2><ul class="list">${rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
  </div>
  ${condDiet.length ? `<h2 style="margin-top:26px">Because of your health conditions</h2><div class="grid">${condDiet.map(x => `<div class="card"><h3>${esc(x.name)}</h3><ul class="list">${x.diet.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('')}</div>` : ''}
  <div class="grid" style="margin-top:18px">
    <div class="card"><h3>Budget-smart shopping list</h3><p>${esc(staples)}.</p><p class="mute">Buy seasonal produce from local markets; it’s cheaper and fresher.</p></div>
    <div class="card"><h3>Tips for where you live</h3><ul class="list">${FP.AREA_TIPS[p.areaType].map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
  </div>`;
}

// ---------- workout ----------
function vWorkout() {
  const p = S.profile, wk = FP.week(p, weekNo()), B = FP.blocked(p), today = dayIdx();
  const c = plan();
  const lvlName = { novice: 'Foundations (new to exercise)', beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }[wk.lvl];
  const gear = [0, 1, 2, 3].filter(i => i <= p.fitBudget).flatMap(i => FP.GEAR[i]);
  const safety = c.conds.flatMap(x => x.exercise || []);
  const done = (() => { const m = new Date(); m.setDate(m.getDate() - today); let n = 0; for (let i = 0; i < 7; i++) { const d = new Date(m); d.setDate(m.getDate() + i); if ((S.logs[keyOf(d)] || {}).wo && !wk.days[i].rest) n++; } return n; })();
  return `<h1>Your workout week</h1><p class="mute">${lvlName} · ${p.days} sessions × ${p.minutes} min · Week ${weekNo()} · ${done} of ${p.days} done this week</p>
  ${wk.notes.map(n => `<div class="note">${esc(n)}</div>`).join('')}
  ${wk.novice ? `<div class="note blue">New to working out? Each move below has a how-to line. Start slow, stop if anything hurts sharply, and aim for consistency over intensity. ${weekNo() >= 4 ? 'You’ve moved up to a beginner bodyweight circuit.' : 'From week 4 the plan steps up automatically.'}</div>` : ''}
  <div style="margin-top:14px">${wk.days.map((s, i) => `<details class="sess" ${i === today ? 'open' : ''}><summary><span class="dname">${FP.WEEKDAYS[i]}</span><span style="flex:1"><b>${esc(s.title)}</b>${i === today ? ' <span class="tag acc">today</span>' : ''}</span><span class="tag ${s.rest ? '' : s.type === 'cardio' ? 'blue' : 'acc'}">${s.rest ? 'rest' : s.type}</span></summary><div style="padding-bottom:14px">${sessionHTML(s)}</div></details>`).join('')}</div>
  <div class="grid" style="margin-top:20px">
    <div class="card"><h3>How to progress</h3><ul class="list">
      <li>Strength: when you hit the top of the rep range on every set, add a little weight or a harder variation.</li>
      <li>Cardio: add no more than about 10% extra time each week.</li>
      <li>Walk to your step target every day; it matters as much as the workouts.</li>
      <li>Sleep 7–9 hours. Poor sleep raises hunger and slows recovery.</li></ul></div>
    <div class="card"><h3>Gear for your budget</h3><ul class="list">${gear.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>
    ${safety.length || B.size ? `<div class="card"><h3>Safety for your health</h3><ul class="list">${safety.map(g => `<li>${esc(g)}</li>`).join('')}</ul></div>` : ''}
  </div>`;
}

// ---------- health & coach ----------
function md(t) {
  const lines = esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split('\n');
  let out = '', inList = false;
  for (const ln of lines) {
    const m = ln.match(/^\s*[-•*]\s+(.*)/);
    if (m) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${m[1]}</li>`; }
    else { if (inList) { out += '</ul>'; inList = false; } out += ln + '\n'; }
  }
  return out + (inList ? '</ul>' : '');
}
function vHealth() {
  const p = S.profile, c = plan();
  const conds = c.conds;
  const chat = S.chat || [];
  const sugg = ['What can I eat when I get late-night cravings?', 'My knees hurt after workouts. What should I change?', 'Give me a cheap high-protein vegetarian dinner idea', 'I’ve stopped losing weight for 2 weeks. What now?'];
  return `<h1>Health & consultation</h1>
  <div class="g2">
    <div class="card"><h2>Your numbers</h2><div class="kpis">
      <div class="kpi"><b>${c.bmi.toFixed(1)}</b><span>BMI · ${c.bmiLabel}</span></div>
      <div class="kpi"><b>${wFmt(c.lo).replace(/ .*/, '')}–${wFmt(c.hi).replace(/ .*/, '')}</b><span>healthy weight (${imp() ? 'lb' : 'kg'})</span></div>
      ${c.ed ? '' : `<div class="kpi"><b>${n0(c.tdee)}</b><span>kcal you burn a day (est.)</span></div>`}
    </div>
    <p class="mute" style="margin-top:12px">BMI is a rough guide; waist size matters too. Aim for a waist under half your height.</p>
    ${conds.length ? '' : '<p>No health conditions listed. You can add them any time in your profile.</p>'}
    <div class="note">See a doctor before starting if you have chest pain on exertion, fainting, uncontrolled blood pressure or blood sugar, or are pregnant.</div></div>
    <div class="card"><h2>Ask your coach</h2>
      ${aiOn() ? `<div class="chat" id="chat">${chat.length ? chat.map(m => `<div class="msg ${m.r}">${m.r === 'a' ? md(m.t) : esc(m.t)}</div>`).join('') : `<p class="mute">Ask about food, workouts, cravings, plateaus or your conditions. Your coach knows your plan.</p><div class="row">${sugg.map(q => `<button class="btn sm" data-act="ask" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>`}</div>
      <form id="askf" class="row" style="margin-top:12px"><input type="text" id="q" placeholder="Type your question" style="flex:1" maxlength="500"><button class="btn pri" ${busy ? 'disabled' : ''}>Ask</button></form>
      ${chat.length ? '<button class="btn ghost sm" data-act="clearchat" style="margin-top:8px">Clear chat</button>' : ''}
      <p class="mute">Your coach gives general guidance, not a diagnosis. For medicines or symptoms, talk to your doctor.</p>`
      : `<p class="mute">${HOSTED ? 'The coach isn’t switched on for this site yet.' : 'The AI coach is available when you open FitPath while signed in to Claude.'} Meanwhile, your condition-specific guidance is below.</p>`}
    </div>
  </div>
  <div style="margin-top:18px">${reportsHTML('health')}</div>
  ${conds.length ? `<h2 style="margin-top:26px">Guidance for your conditions</h2><div class="grid">${conds.map(x => `<div class="card"><h3>${esc(x.name)}</h3>
    <p><b>Food</b></p><ul class="list">${(x.diet || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <p style="margin-top:10px"><b>Exercise</b></p><ul class="list">${(x.exercise || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <div class="note">Get help if: ${esc((x.flags || []).join('; '))}.</div><p class="mute">Who to see: ${esc(x.who)}</p></div>`).join('')}</div>` : ''}`;
}
function coachContext() {
  const p = S.profile, c = plan(), wk = FP.week(p, weekNo());
  const recent = Object.keys(S.logs).sort().slice(-14).map(k => { const l = S.logs[k]; return `${k}: ${l.w ? 'weight ' + l.w.toFixed(1) + 'kg ' : ''}${l.steps ? 'steps ' + l.steps + ' ' : ''}${l.wo ? 'workout done ' : ''}${l.notes ? 'note "' + l.notes + '"' : ''}`; }).join('\n');
  return `You are FitPath's coach: a friendly expert combining a registered dietitian and a certified personal trainer. Answer in under 180 words, plain language, practical, specific to this person's country, cuisine, diet, budget and equipment. Use short bullet points where helpful.
Safety rules: you are not a doctor; never advise changing or stopping medicines; for red-flag symptoms (chest pain, fainting, severe breathlessness, very high or low blood sugar, signs of an eating disorder) tell them to seek medical care promptly. Never suggest eating below 1200 kcal (women) or 1500 kcal (men), fasting for days, laxatives, diuretics or losing more than 1% body weight a week. ${c.ed ? 'This person has a history of an eating disorder: never mention calories, weight targets or restriction; focus on regular meals, wellbeing and professional support.' : ''} ${c.minor ? 'This person is under 18: no calorie deficits; involve parents and doctor.' : ''}
Profile: ${p.name}, age ${p.age}, sex ${p.sex}, ${p.height} cm, ${p.weight} kg, target ${p.target} kg, goal ${c.mode}. Conditions: ${c.conds.map(x => x.name).join(', ') || 'none'}. Other health notes: ${p.otherHealth || 'none'}. Country ${p.country}, area ${p.area || 'n/a'} (${p.areaType}). Diet ${p.diet}; allergies ${p.allergies.join(', ') || 'none'}; food budget ${p.foodBudget}. Activity ${p.activity}. Exercise abilities ${p.abilities.join(', ')}, level ${wk.lvl}, access ${p.access.join(', ')}, ${p.days} days x ${p.minutes} min, fitness budget tier ${p.fitBudget}/3.
Latest lab results: ${(() => { const L = FP.latestLabs(S.reports); return Object.keys(L).map(k => { const l = FP.LABS.find(x => x[0] === k); const s = FP.labStatus(k, L[k].v, p.sex); return `${l[1]} ${L[k].v} ${l[2]} (${s ? s[1] : ''}, ${L[k].date})`; }).join('; ') || 'none'; })()}.
Plan: ${c.ed ? '' : c.kcal + ' kcal, '}protein ${c.protein} g, steps ${c.steps}. Week ${weekNo()}.
Recent logs:\n${recent || 'none yet'}`;
}
async function ask(q) {
  q = (q || '').trim(); if (!q || busy || !aiOn()) return;
  busy = true; S.chat = (S.chat || []).concat({ r: 'u', t: q }, { r: 'a', t: 'Thinking…' }).slice(-30); render();
  const hist = S.chat.slice(0, -1).slice(-9).map(m => (m.r === 'u' ? 'User: ' : 'Coach: ') + m.t).join('\n');
  const last = S.chat[S.chat.length - 1];
  const paint = () => { const els = $$('#chat .msg.a'); const el = els[els.length - 1]; if (el) { el.innerHTML = md(last.t); const c = $('#chat'); c.scrollTop = c.scrollHeight; } };
  try {
    if (!sampleFn) { last.t = await CL().coach(coachContext(), hist, q); }
    else {
      const r = await sampleFn(coachContext() + '\n\nConversation so far:\n' + hist + '\n\nReply as Coach to the last user message.', { cache: false, onText: ({ text }) => { last.t = text; paint(); } });
      last.t = r.text || last.t;
    }
  } catch (e) {
    last.t = e && e.code === 'daily_limit' ? 'You’ve reached today’s limit for coach questions. It resets tomorrow.' : e && e.code === 'rate_limited' ? 'The coach is busy right now. Please try again in a minute.' : e && e.code === 'not_granted' ? 'The coach needs your permission to answer. Please allow it when asked.' : 'Sorry, I couldn’t answer just now. Please try again.';
  }
  busy = false; save(); render();
}
document.addEventListener('submit', e => { if (e.target.id !== 'askf') return; e.preventDefault(); const v = $('#q').value; ask(v); });


// ---------- medical reports ----------
let RP = { stage: 'idle', draft: null, err: '', names: [] };
const LAB = id => FP.LABS.find(l => l[0] === id);
const sexNow = () => ((location.hash === '#setup' && W) ? W.sex : S.profile && S.profile.sex);
const condsNow = () => ((location.hash === '#setup' && W) ? W.conditions : S.profile ? S.profile.conditions : []) || [];
const ST_TAG = { ok: '', border: 'acc', high: 'acc', low: 'blue' };
const chip = st => st ? `<span class="tag ${ST_TAG[st[0]]}">${esc(st[1])}</span>` : '';
function rerender() { if (location.hash === '#setup') readStep(); render(); }

function reportsHTML(ctx) {
  const reps = S.reports || [];
  const L = FP.latestLabs(reps), sex = sexNow(), have = condsNow();
  const sugg = FP.labSuggest(L, sex).filter(([id]) => !have.includes(id));
  const adv = FP.labAdvice(L, sex);
  let body = '';
  if (RP.stage === 'reading') {
    body = `<div class="note blue" role="status"><b>Reading ${esc(RP.names.join(', '))}…</b><br>This can take up to a minute.</div>`;
  } else if (RP.stage === 'review') {
    const d = RP.draft, groups = [...new Set(FP.LABS.map(l => l[4]))];
    body = `<form id="rpForm">
      ${d.summary ? `<div class="note blue"><b>What the report says</b><br>${esc(d.summary)}</div>` : ''}
      <p><b>Check every number against your report before saving.</b> Leave a box empty if the test isn’t on it.</p>
      <div class="grid" style="gap:12px;grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">
        <div><label class="f" for="rpDate">Report date</label><input type="date" id="rpDate" value="${esc(d.date || keyOf())}" max="${keyOf()}"></div>
        <div><label class="f" for="rpName">Name (optional)</label><input type="text" id="rpName" maxlength="60" value="${esc(d.name || '')}" placeholder="e.g. Annual blood test"></div>
      </div>
      <div class="scroll" style="margin-top:12px"><table><thead><tr><th>Test</th><th class="n">Value</th><th>Unit</th><th>Result</th></tr></thead><tbody>
      ${groups.map(g => `<tr><th colspan="4" style="padding-top:16px">${g}</th></tr>` + FP.LABS.filter(l => l[4] === g).map(([id, nm, unit, step]) =>
        `<tr><td><label for="lab_${id}">${nm}</label></td><td class="n"><input type="number" id="lab_${id}" data-lab="${id}" step="${step}" value="${d.values[id] ?? ''}" style="width:110px;text-align:right"></td><td><small>${unit}</small></td><td id="st_${id}">${chip(FP.labStatus(id, d.values[id], sex))}</td></tr>`).join('')).join('')}
      </tbody></table></div>
      ${d.other && d.other.length ? `<p style="margin-top:12px"><b>Other results found</b></p><ul class="list">${d.other.map(o => `<li><span style="flex:1">${esc(o.name)}</span><span>${esc(o.value)} ${esc(o.unit)}</span>${o.flag ? `<span class="tag acc">${esc(o.flag)}</span>` : ''}</li>`).join('')}</ul>` : ''}
      <div class="row between" style="margin-top:14px"><button type="button" class="btn ghost" data-act="rpCancel">Cancel</button><button class="btn pri">Save results</button></div>
    </form>`;
  } else {
    body = `<div class="row">
      ${aiOn() ? `<label class="btn pri" style="position:relative;display:inline-flex;align-items:center;cursor:pointer">Upload report<input type="file" id="rpFile" accept="image/*,application/pdf" multiple style="position:absolute;inset:0;opacity:0;cursor:pointer" aria-label="Upload medical report: photo, scan or PDF"></label>` : ''}
      <button type="button" class="btn" data-act="rpManual">Enter values myself</button></div>
      <p class="mute">${aiOn() ? 'Photo, screenshot or PDF of a blood test, up to 4 pages. Your coach reads the key numbers and you confirm them. FitPath keeps only the values you save, not the file.' : (HOSTED ? 'Automatic reading isn’t switched on for this site yet.' : 'Automatic reading works when you open FitPath signed in to Claude.') + ' You can always type the values from your report.'}</p>`;
  }
  const latest = Object.keys(L).length ? `<h3 style="margin-top:18px">Latest results</h3><div class="scroll"><table class="stack"><thead><tr><th>Test</th><th class="n">Value</th><th>Result</th><th>Date</th></tr></thead><tbody>
    ${FP.LABS.filter(l => L[l[0]]).map(([id, nm, unit]) => `<tr><td>${nm}</td><td class="n">${L[id].v} ${unit}</td><td>${chip(FP.labStatus(id, L[id].v, sex))}</td><td>${L[id].date ? fmtDate(L[id].date) : ''}</td></tr>`).join('')}
    </tbody></table></div>` : '';
  const sug = sugg.length ? `<h3 style="margin-top:18px">Your results point to</h3><ul class="list">${sugg.map(([id, why]) => `<li><span style="flex:1"><b>${esc(FP.CONDITIONS.find(c => c.id === id).name)}</b><br><small>${esc(why)}. Ask your doctor to confirm.</small></span><button type="button" class="btn sm" data-act="rpAdd" data-id="${id}">Add to my health profile</button></li>`).join('')}</ul>` : '';
  const advH = adv.length ? `<h3 style="margin-top:18px">What to do about it</h3><ul class="list">${adv.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
  const list = reps.length ? `<h3 style="margin-top:18px">Saved reports</h3><ul class="list">${[...reps].sort((x, y) => (y.date || '').localeCompare(x.date || '')).map(r => { const n = Object.keys(r.values).length, fl = Object.entries(r.values).filter(([k, v]) => { const s = FP.labStatus(k, v, sex); return s && s[0] !== 'ok'; }).length; return `<li><span style="flex:1"><b>${esc(r.name || 'Medical report')}</b><br><small>${r.date ? fmtDate(r.date) : ''} · ${n} result${n === 1 ? '' : 's'}${fl ? ` · ${fl} outside normal` : ''}</small></span><button type="button" class="btn sm ghost" data-act="rpDel" data-id="${r.id}">Delete</button></li>`; }).join('')}</ul>` : '';
  return `<div class="card" id="reports" ${ctx === 'wiz' ? 'style="margin-top:16px;background:var(--soft)"' : ''}><h${ctx === 'wiz' ? 3 : 2}>Medical reports</h${ctx === 'wiz' ? 3 : 2}>
    ${ctx === 'wiz' ? '<p class="mute">Optional. Add a recent blood test and FitPath will flag results and suggest conditions to add.</p>' : '<p class="mute">Add blood tests and check-ups. Results outside the normal range adjust your guidance and are shared with your coach.</p>'}
    ${RP.err ? `<p class="err" role="alert">${esc(RP.err)}</p>` : ''}${body}${RP.stage === 'idle' ? latest + sug + advH + list : ''}
    <p class="mute" style="margin-top:12px">Ranges are general adult guides; your lab’s own range and your doctor’s reading come first.</p></div>`;
}

function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('pdflib')); document.head.appendChild(s); }); }
async function pdfLib() {
  if (window.pdfjsLib) return window.pdfjsLib;
  const B = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  await loadScript(B + 'pdf.worker.min.js'); // runs the PDF engine on the page (workers from other sites are blocked)
  await loadScript(B + 'pdf.min.js');
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = B + 'pdf.worker.min.js';
  return window.pdfjsLib;
}
const toBlob = c => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('img')), 'image/jpeg', 0.85));
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('img')); i.src = url; });
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    return await toBlob(c);
  } finally { URL.revokeObjectURL(url); }
}
async function pdfToImages(file, max) {
  const lib = await pdfLib();
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  const out = [];
  for (let i = 1; i <= Math.min(doc.numPages, max); i++) {
    const page = await doc.getPage(i);
    const v1 = page.getViewport({ scale: 1 }), vp = page.getViewport({ scale: Math.min(2.2, 1500 / v1.width) });
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: g, viewport: vp }).promise;
    out.push(await toBlob(c));
  }
  return out;
}
function rpPrompt() {
  const ids = FP.LABS.map(([id, nm, unit]) => `"${id}": ${nm} in ${unit}`).join('; ');
  return `You are reading a patient's medical lab report from the attached image(s). Extract results exactly as printed. Never guess or invent a value; use null when a test is not on the report.
Return ONLY a JSON object, no other text, in this shape:
{"date":"YYYY-MM-DD or null (sample/report date)","name":"short report name, e.g. lab name + test panel, or null","values":{${FP.LABS.map(l => `"${l[0]}":number|null`).join(',')}},"other":[{"name":"test","value":"as printed","unit":"unit","flag":"High/Low or empty"}],"summary":"2-3 plain-language sentences on which results are outside the printed reference range. No diagnosis, no medicine advice."}
Keys: ${ids}.
Convert units where needed: glucose mmol/L ×18; cholesterol (total, LDL, HDL) mmol/L ×38.67; triglycerides mmol/L ×88.57; creatinine µmol/L ÷88.4; uric acid µmol/L ÷59.48; haemoglobin g/L ÷10; vitamin D nmol/L ÷2.5; B12 pmol/L ×1.355. Use "hba1c" in % (if only mmol/mol given: % = mmol/mol × 0.0915 + 2.15).
Blood pressure goes in sbp/dbp only if printed. Put up to 12 other notable results in "other" (skip ones already in values). If the image is not a medical report, return {"error":"not a report"}.`;
}
const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = () => rej(new Error('nofile')); r.readAsDataURL(blob); });
function parseJSON(t) { const m = String(t || '').match(/\{[\s\S]*\}/); if (!m) throw new Error('parse'); return JSON.parse(m[0]); }
function cleanDraft(d) {
  if (!d || d.error) throw new Error('notreport');
  const values = {};
  FP.LABS.forEach(([id]) => { const v = d.values && d.values[id]; if (v != null && v !== '' && isFinite(+v) && +v > 0) values[id] = +(+v).toFixed(2); });
  const other = Array.isArray(d.other) ? d.other.slice(0, 12).map(o => ({ name: String(o.name || '').slice(0, 60), value: String(o.value ?? '').slice(0, 20), unit: String(o.unit || '').slice(0, 15), flag: String(o.flag || '').slice(0, 12) })).filter(o => o.name) : [];
  if (!Object.keys(values).length && !other.length) throw new Error('empty');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(d.date || '') && d.date <= keyOf() ? d.date : keyOf();
  return { date, name: String(d.name || '').slice(0, 60), values, other, summary: String(d.summary || '').slice(0, 600) };
}
async function readReport(files) {
  if (!aiOn() || !files.length) return;
  RP = { stage: 'reading', draft: null, err: '', names: files.map(f => f.name) }; rerender();
  try {
    if (!sampleFn) { // hosted: send images (shrunk) and PDFs as they are to the server
      const out = []; let total = 0;
      for (const f of files.slice(0, 4)) {
        const pdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
        if (!pdf && !(f.type || '').startsWith('image/')) continue;
        if (pdf && f.size > 3e6) throw new Error('bigpdf');
        const blob = pdf ? f : await shrink(f);
        total += blob.size; if (total > 3.2e6) throw new Error('big');
        out.push({ type: pdf ? 'application/pdf' : 'image/jpeg', data: await b64(blob) });
      }
      if (!out.length) throw new Error('nofile');
      RP = { stage: 'review', draft: cleanDraft(await CL().readReport(out)), err: '', names: [] };
      rerender(); const r0 = $('#reports'); if (r0) r0.scrollIntoView({ block: 'start' });
      return;
    }
    const lim = sampleFn.limits ? await sampleFn.limits().catch(() => null) : null;
    if (!lim || !lim.images) throw new Error('noimg');
    let imgs = [];
    for (const f of files) {
      if (imgs.length >= 4) break;
      if (f.size > 25e6) throw new Error('big');
      if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) imgs = imgs.concat(await pdfToImages(f, 4 - imgs.length));
      else if ((f.type || '').startsWith('image/')) imgs.push(await shrink(f));
    }
    if (!imgs.length) throw new Error('nofile');
    const res = await sampleFn(rpPrompt(), { images: imgs, cache: false, modelTier: 'default' });
    RP = { stage: 'review', draft: cleanDraft(parseJSON(res.text)), err: '', names: [] };
  } catch (e) {
    const m = { noimg: 'Reading images isn’t available right now. Please enter the values yourself.', pdflib: 'Couldn’t open the PDF here. Upload a photo or screenshot of the report instead, or enter the values yourself.',
      nofile: 'Please choose a photo, screenshot or PDF.', bigpdf: 'That PDF is over 3 MB. Upload photos or screenshots of the pages instead.', big: 'That file is too large. Try a photo or a smaller PDF.', notreport: 'That doesn’t look like a medical report. Try a clearer photo.',
      empty: 'No test results could be read. Try a clearer, well-lit photo, or enter the values yourself.', parse: 'Couldn’t read the results. Try again or enter the values yourself.' };
    RP = { stage: 'idle', draft: null, err: m[e && e.message] || (e && e.code === 'daily_limit' ? 'You’ve reached today’s limit for reading reports. Try again tomorrow, or enter the values yourself.' : e && e.code === 'rate_limited' ? 'The coach is busy. Please try again in a minute.' : e && e.code === 'not_granted' ? 'Please allow FitPath to use Claude to read your report.' : 'Couldn’t read the report. Try again, or enter the values yourself.'), names: [] };
  }
  rerender();
  const r = $('#reports'); if (r) r.scrollIntoView({ block: 'start' });
}
document.addEventListener('submit', e => {
  if (e.target.id !== 'rpForm') return; e.preventDefault();
  const values = {};
  $$('[data-lab]').forEach(i => { if (i.value !== '' && +i.value > 0) values[i.dataset.lab] = +i.value; });
  if (!Object.keys(values).length) { RP.err = 'Enter at least one result.'; rerender(); return; }
  const date = $('#rpDate').value && $('#rpDate').value <= keyOf() ? $('#rpDate').value : keyOf();
  S.reports = (S.reports || []).concat({ id: Date.now().toString(36), date, name: $('#rpName').value.trim().slice(0, 60), values, summary: RP.draft.summary || '' });
  RP = { stage: 'idle', draft: null, err: '', names: [] }; save(); rerender(); toast('Results saved');
});
document.addEventListener('input', e => {
  const id = e.target.dataset && e.target.dataset.lab; if (!id) return;
  const c = $('#st_' + id); if (c) c.innerHTML = chip(FP.labStatus(id, e.target.value === '' ? null : +e.target.value, sexNow()));
});
document.addEventListener('change', e => { if (e.target.id === 'rpFile') { const f = [...e.target.files]; e.target.value = ''; readReport(f); } });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'rpManual') { RP = { stage: 'review', draft: { date: keyOf(), name: '', values: {}, other: [], summary: '' }, err: '', names: [] }; rerender(); }
  if (a === 'rpCancel') { RP = { stage: 'idle', draft: null, err: '', names: [] }; rerender(); }
  if (a === 'rpDel') { S.reports = (S.reports || []).filter(r => r.id !== b.dataset.id); save(); rerender(); toast('Report deleted'); }
  if (a === 'rpAdd') {
    const id = b.dataset.id;
    if (location.hash === '#setup' && W) { readStep(); if (!W.conditions.includes(id)) W.conditions.push(id); render(); }
    else if (S.profile) { if (!S.profile.conditions.includes(id)) S.profile.conditions.push(id); save(); render(); toast('Added. Your plan has been updated.'); }
  }
});

// ---------- progress ----------
function weeklyInsight(c) {
  if (c.ed) return 'Keep logging meals, sleep, energy and movement. Notice how regular meals change your energy.';
  const pts = Object.keys(S.logs).filter(k => S.logs[k].w).sort().map(k => [parseKey(k), S.logs[k].w]);
  if (pts.length < 4) return 'Log your weight 3–4 mornings a week (after the bathroom, before food) for a reliable trend. Daily numbers jump around with water and salt; the weekly average is what counts.';
  const now = Date.now(), avg = (a, b) => { const s = pts.filter(([d]) => now - d >= a * 864e5 && now - d < b * 864e5).map(x => x[1]); return s.length ? s.reduce((x, y) => x + y, 0) / s.length : null; };
  const w1 = avg(0, 7), w2 = avg(7, 14), w3 = avg(14, 21);
  if (w1 == null || w2 == null) return 'Keep logging. Once you have two weeks of weigh-ins you’ll see a weekly trend and advice here.';
  const ch = w2 - w1, pct = ch / w2 * 100;
  if (c.mode === 'lose') {
    if (pct > 1.1) return `You lost ${wFmt(ch)} this week, faster than the safe ~1% a week. Add about 150 kcal a day (an extra roti or a glass of milk) to protect muscle and energy.`;
    if (w3 != null && Math.abs(w3 - w1) < 0.2) return 'Your weight has been flat for about 3 weeks. Either trim 100–150 kcal a day (smaller rice or roti portion, less oil) or add 2,000 steps a day. Check portions and weekend eating first.';
    if (ch > 0.1) return `Nice work: down ${wFmt(ch)} on last week’s average. Keep doing what you’re doing.`;
    return 'Roughly steady this week. One flat week is normal; stick to the plan and re-check next week.';
  }
  if (c.mode === 'gain') {
    if (ch < -0.1 || (w3 != null && Math.abs(w3 - w1) < 0.15)) return 'Weight isn’t moving up. Add about 200 kcal a day: milk with banana, peanut butter, an extra egg or paneer portion.';
    if (-pct > 0.6) return 'You’re gaining a little fast. Trim about 150 kcal a day so more of the gain is muscle.';
    return `Good: up ${wFmt(-ch)} on last week. Keep training hard on strength days.`;
  }
  return Math.abs(ch) < 0.3 ? 'Weight is steady. Great maintenance.' : 'Your weight moved more than 0.3 kg this week; check portions and activity.';
}
function vProgress() {
  const p = S.profile, c = plan();
  const ks = Object.keys(S.logs).filter(hasLog).sort().reverse();
  const ws = Object.keys(S.logs).filter(k => S.logs[k].w).sort();
  const first = ws.length ? S.logs[ws[0]].w : p.weight, last = latestW();
  const avg = f => { const v = ks.slice(0, 7).map(k => S.logs[k][f]).filter(x => x); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const wos = ks.slice(0, 14).filter(k => S.logs[k].wo).length;
  return `<h1>Progress</h1>
  <div class="kpis">
    ${c.ed ? '' : `<div class="kpi hot"><b>${first - last >= 0 ? '−' : '+'}${wFmt(Math.abs(first - last))}</b><span>since you started</span></div>`}
    <div class="kpi"><b>${streak()}</b><span>day streak</span></div>
    <div class="kpi"><b>${wos}</b><span>workouts, last 14 days</span></div>
    <div class="kpi"><b>${avg('steps') ? n0(avg('steps')) : '–'}</b><span>avg steps (7 logs)</span></div>
    <div class="kpi"><b>${avg('sleep') ? avg('sleep').toFixed(1) + ' h' : '–'}</b><span>avg sleep</span></div>
  </div>
  <div class="g2" style="margin-top:18px">
    ${c.ed ? '' : `<div class="card"><h2>Weight trend</h2><div class="fig" id="wfig"><svg id="wchart" role="img" aria-label="Weight over time"></svg></div></div>`}
    <div class="card"><h2>This week’s coaching</h2><p>${esc(weeklyInsight(c))}</p></div>
  </div>
  <div class="card" style="margin-top:18px"><h2>History</h2>
  ${ks.length ? `<div class="scroll"><table class="stack"><thead><tr><th>Date</th>${c.ed ? '' : '<th class="n">Weight</th>'}<th class="n">Water</th><th class="n">Steps</th><th class="n">Sleep</th><th>Meals</th><th>Workout</th><th></th></tr></thead><tbody>
  ${ks.map(k => { const l = S.logs[k]; const ml = Object.values(l.meals || {}).filter(Boolean).length; return `<tr><td>${fmtDate(k)}</td>${c.ed ? '' : `<td class="n">${l.w ? wFmt(l.w) : ''}</td>`}<td class="n">${l.water || ''}</td><td class="n">${l.steps ? n0(l.steps) : ''}</td><td class="n">${l.sleep || ''}</td><td>${ml ? ml + ' followed' : ''}</td><td>${l.wo ? 'Done' : ''}</td><td class="n"><button class="btn sm ghost" data-act="logday" data-k="${k}">Edit</button> <button class="btn sm ghost" data-act="dellog" data-k="${k}" aria-label="Delete ${fmtDate(k)}">Delete</button></td></tr>`; }).join('')}
  </tbody></table></div>` : '<p class="mute">No entries yet. Head to Today and log your first day.</p>'}</div>`;
}
let chartRO = null;
function drawChart() {
  const s = $('#wchart'); if (!s) return;
  const p = S.profile;
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight; if (!W) return;
    const pts = Object.keys(S.logs).filter(k => S.logs[k].w).sort().map(k => [parseKey(k).getTime(), S.logs[k].w]);
    if (pts.length < 2) { s.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" style="fill:var(--mute)" font-size="15">Log your weight on two or more days to see the trend</text>`; return; }
    const cv = v => imp() ? v * 2.20462 : v;
    const ys = pts.map(x => cv(x[1])).concat(cv(p.target));
    const st = Math.max(1, Math.ceil((Math.max(...ys) - Math.min(...ys) + 2) / 4));
    let y0 = Math.floor(Math.min(...ys) - 1), y1 = y0 + st * 4;
    const x0 = pts[0][0], x1 = Math.max(pts.at(-1)[0], x0 + 864e5);
    const L = 44, R = 14, T = 14, Bm = 28;
    const X = t => L + (t - x0) / (x1 - x0) * (W - L - R), Y = v => T + (y1 - v) / (y1 - y0) * (H - T - Bm);
    const ticks = 4, narrow = W < 520;
    let g = '';
    for (let i = 0; i <= ticks; i++) { const v = y0 + (y1 - y0) * i / ticks; g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="var(--mute)">${v.toFixed(0)}</text>`; }
    const fmt = t => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    g += `<text x="${L}" y="${H - 6}" font-size="12" fill="var(--mute)">${fmt(x0)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end" font-size="12" fill="var(--mute)">${fmt(x1)}</text>`;
    const ty = Y(cv(p.target));
    g += `<line x1="${L}" x2="${W - R}" y1="${ty}" y2="${ty}" stroke="var(--acc)" stroke-dasharray="6 5" stroke-width="2"/><text x="${W - R}" y="${ty - 6}" text-anchor="end" font-size="12" font-weight="600" fill="var(--acc2)">Target ${cv(p.target).toFixed(1)}</text>`;
    // 7-point moving average
    const ma = pts.map((pt, i) => { const w = pts.slice(Math.max(0, i - 6), i + 1); return [pt[0], w.reduce((a, b) => a + b[1], 0) / w.length]; });
    g += `<polyline fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round" points="${ma.map(([t, v]) => X(t) + ',' + Y(cv(v))).join(' ')}"/>`;
    if (!narrow || pts.length < 40) g += pts.map(([t, v]) => `<circle cx="${X(t)}" cy="${Y(cv(v))}" r="3.5" fill="var(--acc)"><title>${fmt(t)}: ${wFmt(v)}</title></circle>`).join('');
    s.innerHTML = sv(g);
  };
  if (chartRO) chartRO.disconnect();
  chartRO = new ResizeObserver(draw); chartRO.observe(s); draw();
}

// ---------- profile ----------
function vMe() {
  const p = S.profile, c = plan();
  const rows = [
    ['About you', `${esc(p.name)}, ${p.age}, ${{ f: 'female', m: 'male', o: 'not stated' }[p.sex]}; ${Math.round(p.height)} cm; ${wFmt(p.weight)}${c.ed ? '' : ' → ' + wFmt(p.target) + ' (' + p.pace + ')'}`, 0],
    ['Health', esc(p.conditions.map(id => FP.CONDITIONS.find(x => x.id === id).name).join(', ') || 'None') + (p.otherHealth ? '; ' + esc(p.otherHealth) : ''), 1],
    ['Lifestyle & food', `${esc(p.country)}${p.area ? ', ' + esc(p.area) : ''}; ${esc(FP.DIETS.find(x => x[0] === p.diet)[1])}; ${p.meals} meals; ${p.foodBudget} food budget`, 2],
    ['Exercise', `${esc(p.abilities.join(', '))}; ${p.days} × ${p.minutes} min; access: ${esc(p.access.join(', ') || 'none')}`, 3]
  ];
  return `<h1>Profile</h1>
  <div class="card"><table class="stack"><thead><tr><th>Section</th><th>Details</th><th></th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td class="n"><button class="btn sm" data-act="edit" data-step="${r[2]}">Edit</button></td></tr>`).join('')}</tbody></table>
  <p class="mute">Changing any detail rebuilds your diet and workout plan. Your logs are kept.</p></div>
  <div class="grid" style="margin-top:18px">
    <div class="card"><h3>Account</h3><p>${cloudOn ? `Signed in as <b>${esc(account && account.name)}</b>. Your data syncs across your devices.` : dbRef ? 'Signed in with your Claude account. Your data syncs across devices.' : 'Saved in this browser on this device.'}</p>
      <div class="row"><button class="btn" data-act="units">Use ${imp() ? 'kg / cm' : 'lb / ft'}</button><button class="btn" data-act="signout">Sign out</button></div></div>
    <div class="card"><h3>${cloudOn ? 'Delete account' : 'Start over'}</h3><p class="mute">${cloudOn ? 'Permanently delete your account, profile, reports and logs.' : 'Delete your profile and all logs.'}</p><button class="btn" data-act="reset">Delete my data</button></div>
  </div>`;
}

// ---------- boot ----------
if (!HOSTED) render(); else $('#app').innerHTML = '<p class="mute">Loading your coach…</p>';
connect();
}
