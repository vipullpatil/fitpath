/* FitPath plan engine: numbers, meals, workouts. Pure functions so they can be tested. */
(function (G) {
  const FP = G.FP;
  const round = (n, s = 1) => Number((Math.round(n / s) * s).toFixed(2));
  const condMap = () => Object.fromEntries(FP.CONDITIONS.map(c => [c.id, c]));

  FP.cuisineOf = country => (FP.COUNTRIES.find(c => c[0] === country) || [0, 'WE'])[1];

  FP.healthyRange = cm => { const h = cm / 100; return [round(18.5 * h * h, 0.5), round(24.9 * h * h, 0.5)]; };
  FP.bmi = (kg, cm) => kg / ((cm / 100) ** 2);
  FP.bmiLabel = b => b < 18.5 ? 'Underweight' : b < 25 ? 'Healthy range' : b < 30 ? 'Overweight' : 'Obesity range';

  // Validate the intake. Returns list of messages; error ones block plan creation.
  FP.validate = p => {
    const out = [];
    if (!(p.age >= 13 && p.age <= 100)) out.push({ err: 1, f: 'age', m: 'FitPath is for people aged 13 and over.' });
    if (!(p.height >= 120 && p.height <= 230)) out.push({ err: 1, f: 'height', m: 'Enter a height between 120 and 230 cm.' });
    if (!(p.weight >= 30 && p.weight <= 300)) out.push({ err: 1, f: 'weight', m: 'Enter a weight between 30 and 300 kg.' });
    if (p.height >= 120 && p.target) {
      const [lo] = FP.healthyRange(p.height);
      if (p.target < lo && p.target < p.weight) out.push({ err: 1, f: 'target', m: `That target is below a healthy weight for your height. The lowest healthy target is about ${lo} kg.` });
    }
    return out;
  };

  FP.calc = p => {
    const C = condMap();
    const conds = (p.conditions || []).map(id => C[id]).filter(Boolean);
    const has = id => (p.conditions || []).includes(id);
    const policies = new Set(conds.map(c => c.policy).filter(Boolean));
    const ed = policies.has('ed');
    const minor = p.age < 18;
    const bmi = FP.bmi(p.weight, p.height);
    const [lo, hi] = FP.healthyRange(p.height);
    let goal = p.target < p.weight - 0.4 ? 'lose' : p.target > p.weight + 0.4 ? 'gain' : 'keep';
    const notes = [];

    const sexAdj = p.sex === 'm' ? 5 : p.sex === 'f' ? -161 : -78;
    const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + sexAdj;
    const act = { sed: 1.2, light: 1.375, mod: 1.55, high: 1.725 }[p.activity] || 1.375;
    const trainKcal = (p.days || 0) * (p.minutes || 0) * 5 / 7;
    const tdee = bmr * act + trainKcal;

    let kcal = tdee, mode = goal;
    const noDeficit = minor || ed || policies.has('nodeficit') || (goal === 'lose' && bmi < 18.5);
    if (ed) { mode = 'keep'; goal = 'keep'; }
    else if (goal === 'lose' && noDeficit) {
      mode = 'keep';
      if (minor) notes.push('Under 18 you are still growing, so the plan keeps calories at maintenance and focuses on activity, sleep and food quality. Involve a parent and your doctor in any weight goal.');
      if (has('preg')) notes.push('During pregnancy the plan uses maintenance calories, not a deficit.');
      if (has('hyper')) notes.push('With an overactive thyroid, weight loss is paused until your doctor confirms levels are stable.');
      if (bmi < 18.5) notes.push('Your BMI is already below the healthy range, so the plan does not create a calorie deficit.');
    }
    const paceIdx = { gentle: 0, steady: 1, faster: 2 }[p.pace] ?? 1;
    const floor = has('bf') ? 1800 : p.sex === 'm' ? 1500 : 1200;
    if (mode === 'lose') {
      let def = [300, 500, 750][paceIdx];
      if (policies.has('gentle') && def > 500) { def = 500; notes.push('Pace capped at a gentle rate because of your health profile.'); }
      def = Math.min(def, tdee * 0.25);
      kcal = Math.max(floor, tdee - def);
      if (tdee - def < floor) notes.push(`Calories are held at a safe minimum of ${floor} kcal; adding steps and workouts will do the rest.`);
    } else if (mode === 'gain') {
      kcal = tdee + [200, 300, 450][paceIdx];
    }
    if (has('preg')) kcal = Math.max(kcal, tdee);
    kcal = round(kcal, 10);

    const weekly = (tdee - kcal) * 7 / 7700; // kg per week, + = loss
    const diff = Math.abs(p.weight - p.target);
    const weeks = mode !== 'keep' && Math.abs(weekly) > 0.05 ? Math.ceil(diff / Math.abs(weekly)) : null;

    // Macros
    const refW = Math.min(p.weight, Math.max(p.target || p.weight, 25 * (p.height / 100) ** 2));
    let pk = mode === 'keep' ? 1.2 : 1.6;
    if (minor) pk = 1.0;
    if (policies.has('lowprotein')) { pk = 0.8; notes.push('Protein is kept moderate (0.8 g per kg) for kidney health. Your renal dietitian may set a different figure.'); }
    const protein = Math.min(round(pk * refW, 5), 200);
    const lowCarb = conds.some(c => c.carb === 'low');
    let carbs, fat;
    if (lowCarb) { carbs = 0.40 * kcal / 4; fat = (kcal - protein * 4 - carbs * 4) / 9; }
    else { fat = 0.28 * kcal / 9; carbs = (kcal - protein * 4 - fat * 9) / 4; }
    const fibre = round(14 * kcal / 1000);
    const water = has('ckd') ? null : Math.min(3.5, round(0.033 * p.weight + (p.days >= 3 ? 0.4 : 0), 0.1));
    const level = FP.levelOf(p);
    let steps = { novice: 6000, beginner: 7000, intermediate: 9000, advanced: 10000 }[level];
    if (has('knee') || has('heart')) steps = Math.min(steps, 7000);

    return { bmi, bmiLabel: FP.bmiLabel(bmi), lo, hi, bmr: round(bmr, 10), tdee: round(tdee, 10), kcal, goal, mode, weekly, weeks, protein,
      carbs: round(carbs, 5), fat: round(fat, 5), fibre, water, steps, notes, ed, minor, conds, lowCarb, level };
  };

  FP.levelOf = p => (p.abilities || []).includes('novice') || p.experience === 'novice' ? 'novice' : (p.experience || 'beginner');

  // ---------- Meals ----------
  const DIET_OK = { vegan: ['vg'], veg: ['vg', 'v'], jain: ['vg', 'v'], egg: ['vg', 'v', 'e'], pesc: ['vg', 'v', 'e', 'f'], nonveg: ['vg', 'v', 'e', 'f', 'n'] };
  FP.slotsFor = p => (p.meals === 3 ? ['b', 'l', 'd'] : ['b', 'l', 's', 'd']);
  FP.SLOT_NAME = { b: 'Breakfast', l: 'Lunch', s: 'Snack', d: 'Dinner' };
  const SHARE = { 3: { b: .30, l: .38, d: .32 }, 4: { b: .25, l: .33, s: .12, d: .30 } };

  FP.pool = (p, slot) => {
    const cu = FP.cuisineOf(p.country);
    const C = condMap();
    const exTags = new Set((p.conditions || []).flatMap(id => (C[id] && C[id].ex) || []));
    const okCls = DIET_OK[p.diet] || DIET_OK.veg;
    const al = p.allergies || [];
    const budget = { low: 1, mid: 2, high: 3 }[p.foodBudget] || 2;
    const base = FP.FOODS.filter(f => f[1] === slot && (f[0] === cu || f[0] === 'ALL')).map(f => ({ cu: f[0], slot: f[1], name: f[2], kcal: f[3], cls: f[4], tags: f[5].split(' ').filter(Boolean), cost: f[6] }));
    const hard = f => okCls.includes(f.cls) && !(p.diet === 'jain' && f.tags.includes('root'))
      && !al.some(a => a === 'egg' ? f.cls === 'e' : a === 'seafood' ? f.cls === 'f' : f.tags.includes(a));
    const soft = f => !f.tags.some(t => exTags.has(t));
    let list = base.filter(f => hard(f) && soft(f) && f.cost <= budget && f.cu !== 'ALL');
    if (list.length < 3) list = base.filter(f => hard(f) && soft(f) && f.cu !== 'ALL');
    if (list.length < 2) list = list.concat(base.filter(f => hard(f) && soft(f) && f.cu === 'ALL'));
    if (!list.length) list = base.filter(hard);
    // non-veg eaters: favour protein-rich options first
    return list.sort((a, b) => (b.tags.includes('hp') - a.tags.includes('hp')) || a.cost - b.cost);
  };

  FP.dayMeals = (p, plan, day, swaps = {}) => {
    const slots = FP.slotsFor(p);
    const share = SHARE[slots.length];
    return slots.map((s, i) => {
      const pool = FP.pool(p, s);
      const off = swaps[day + s] || 0;
      const item = pool[(day + i + off) % pool.length];
      const goalK = plan.kcal * share[s];
      const mult = Math.min(2, Math.max(0.5, round(goalK / item.kcal, 0.25)));
      return { slot: s, item, mult, kcal: round(item.kcal * mult, 10), poolSize: pool.length };
    });
  };

  // ---------- Workouts ----------
  const DAYS = { 1: [3], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
  FP.WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  FP.blocked = p => {
    const C = condMap();
    return new Set((p.conditions || []).flatMap(id => (C[id] && C[id].block) || []));
  };

  const dose = (lvl, kind) => ({
    strength: { novice: '2 × 10', beginner: '2–3 × 10–12', intermediate: '3 × 8–12', advanced: '4 × 6–10' },
    core: { novice: '2 × 20 s', beginner: '3 × 20–30 s', intermediate: '3 × 30–45 s', advanced: '3 × 45–60 s' }
  })[kind][lvl];

  function pickEx(ids, p, B) {
    const eq = new Set(['none', 'chair', ...(p.access || []).flatMap(a => a === 'gym' ? ['gym', 'db', 'bar', 'band'] : a === 'dumbbells' ? ['db'] : a === 'bands' ? ['band'] : a === 'pullbar' ? ['bar'] : [])]);
    const out = [];
    for (let id of ids) {
      let guard = 0;
      while (id && guard++ < 4) {
        const e = FP.EX[id];
        if (!e) { id = null; break; }
        const bad = e[3].some(f => B.has(f));
        if (!bad && eq.has(e[2])) break;
        id = bad ? FP.SWAP[id] : ({ legpress: 'gobsquat', latpd: 'dbrow', cablerow: 'dbrow', gobsquat: 'bwsquat', dbrow: 'invrow', dbbench: 'pushup', ohp: 'pike', latraise: null, pullup: 'invrow', negpull: 'invrow', bandrow: 'invrow', bandpress: 'pushup', rdl: 'bridge' })[id];
      }
      if (id && FP.EX[id] && !out.includes(id)) out.push(id);
    }
    return out;
  }

  function strengthSession(kind, p, lvl, B, variant) {
    const gym = (p.access || []).includes('gym');
    let ids, title;
    if (kind === 'weights') {
      title = variant ? 'Strength B · full body' : 'Strength A · full body';
      ids = variant ? ['stepup', 'dbbench', gym ? 'cablerow' : 'dbrow', 'hipthrust', 'latraise', 'deadbug', 'sidepl']
        : [gym ? 'legpress' : 'gobsquat', 'dbbench', gym ? 'latpd' : 'dbrow', 'rdl', 'ohp', 'plank'];
      if (lvl === 'advanced' && gym && !variant) ids[0] = 'bbsquat';
    } else if (kind === 'calis') {
      title = 'Calisthenics skills & strength';
      ids = { novice: ['wallpush', 'sitstand', 'invrow', 'bridge', 'plank'], beginner: ['inclpush', 'invrow', 'bwsquat', 'lunge', 'hollow', 'bridge'],
        intermediate: ['pushup', 'negpull', 'splitsq', 'pike', 'dips', 'hollow'], advanced: ['pullup', 'dips', 'archer', 'pistol', 'lsit', 'hswall'] }[lvl];
    } else if (kind === 'body') {
      title = 'Bodyweight circuit';
      ids = lvl === 'advanced' ? ['bwsquat', 'pushup', 'lunge', 'burpee', 'mclimb', 'plank', 'jacks'] :
        lvl === 'intermediate' ? ['bwsquat', 'pushup', 'lunge', 'bridge', 'mclimb', 'plank', 'jacks'] : ['bwsquat', 'inclpush', 'lunge', 'bridge', 'stepjack', 'plank'];
    } else {
      title = 'Foundations · learn the basics';
      ids = ['sitstand', 'wallpush', 'bridge', 'birddog', 'deadbug', 'calf'];
    }
    const nMax = Math.max(4, Math.min(7, Math.round(((p.minutes || 30) - 10) / 5)));
    ids = pickEx(ids, p, B).slice(0, nMax);
    const circuit = kind === 'body';
    const rounds = Math.max(2, Math.min(5, Math.round(((p.minutes || 30) - 12) / (ids.length * 1.1))));
    const items = ids.map(id => {
      const e = FP.EX[id];
      const isHold = ['plank', 'sidepl', 'hollow', 'lsit', 'hswall'].includes(id);
      const d = circuit ? '40 s on / 20 s rest' : isHold ? dose(lvl, 'core') : (['lunge', 'splitsq', 'stepup', 'pistol', 'dbrow', 'birddog'].includes(id) ? dose(lvl, 'strength') + ' each side' : dose(lvl, 'strength'));
      return { id, name: e[0], how: e[1], dose: d };
    });
    const tips = [];
    if (kind === 'weights') tips.push('Pick a weight where the last 2–3 reps feel hard but your form stays clean. Add a little weight when you hit the top of the rep range on every set.');
    if (kind === 'novice') tips.push('Go slowly and use a mirror or phone video to check form. When every set feels easy for two sessions in a row, add 2 reps.');
    if (circuit) tips.push(`Do ${rounds} rounds, resting 60–90 s between rounds.`);
    if (B.has('maxeffort')) tips.push('Keep effort moderate: breathe out as you lift and never hold your breath.');
    return { type: 'strength', title, items, rounds: circuit || kind === 'novice' ? rounds : null, tips,
      warm: '5–8 min: march or brisk walk, arm circles, hip circles, 10 bodyweight squats', cool: '5 min: easy walk and stretches for hips, hamstrings, chest and shoulders' };
  }

  function cardioSession(kind, p, lvl, B, variant) {
    const m = p.minutes || 30;
    const access = p.access || [];
    const canBike = access.includes('bicycle') || access.includes('gym');
    let k = kind;
    const notes = [];
    if (k === 'run' && B.has('impact')) { k = canBike ? 'cycle' : 'walk'; notes.push('Swapped running for a low-impact option to protect your joints.'); }
    if (k === 'cycle' && !canBike) { k = B.has('impact') ? 'walk' : 'walk'; notes.push('No bike listed, so this is a brisk walk. A gym stationary bike also works.'); }
    const hard = !B.has('hiit');
    const S = {
      walk: [['Brisk walk', `${m} min at a pace where you can talk but not sing.`], ['Walk with hills or stairs', `${m} min including 4–6 easy hills or stair climbs.`]],
      run: {
        novice: [['Walk–jog intervals', '8 × (1 min easy jog + 2 min walk).'], ['Brisk walk', `${m} min brisk walk.`]],
        beginner: [['Walk–jog intervals', '6 × (2 min easy jog + 1 min walk). Next week try 3 min jogs.'], ['Easy run', `${Math.min(m, 25)} min easy, conversational pace.`]],
        intermediate: [['Easy run', `${m} min at conversational pace.`], hard ? ['Interval run', '10 min easy, 6 × (2 min brisk / 2 min easy), 5 min easy.'] : ['Steady run', `${m} min steady, moderate effort.`]],
        advanced: [hard ? ['Tempo run', '10 min easy, 20 min comfortably hard, 10 min easy.'] : ['Steady run', `${m} min steady.`], ['Long easy run', `${Math.max(m, 50)}–70 min easy.`]]
      },
      cycle: {
        novice: [['Easy ride', `${Math.min(m, 25)} min, flat route, easy gear.`], ['Easy ride', `${Math.min(m, 30)} min easy.`]],
        beginner: [['Easy ride', `${m} min steady, able to talk comfortably.`], ['Steady ride', `${m} min including 4 × 2 min a bit faster.`]],
        intermediate: [['Endurance ride', `${Math.max(m, 40)} min steady.`], hard ? ['Interval ride', '10 min easy, 5 × (3 min hard / 3 min easy), 5 min easy.'] : ['Steady ride', `${m} min moderate.`]],
        advanced: [hard ? ['Interval ride', '15 min easy, 4 × (6 min hard / 4 min easy), 10 min easy.'] : ['Steady ride', `${m} min moderate.`], ['Long ride', '90–120 min steady, fuel every 45 min.']]
      }
    };
    const opt = k === 'walk' ? S.walk : S[k][lvl];
    const [title, desc] = opt[variant % opt.length];
    return { type: 'cardio', mode: k, title, desc, notes, warm: '5 min easy', cool: '5 min easy + calf and hip stretches' };
  }

  FP.week = (p, weekNo = 1) => {
    let lvl = FP.levelOf(p);
    if (lvl === 'novice' && weekNo >= 4) lvl = 'beginner';
    const B = FP.blocked(p);
    const ab = (p.abilities || []).filter(a => a !== 'novice');
    const novice = (p.abilities || []).includes('novice') || !ab.length;
    let strengthKinds = ab.filter(a => ['weights', 'calis', 'body'].includes(a));
    let cardioKinds = ab.filter(a => ['run', 'cycle'].includes(a));
    if (novice) { strengthKinds = [lvl === 'novice' ? 'novice' : 'body']; cardioKinds = ['walk']; }
    const wnotes = [];
    if (strengthKinds.includes('weights') && !(p.access || []).some(a => a === 'gym' || a === 'dumbbells')) {
      wnotes.push('You chose weight training but listed no gym or dumbbells, so strength days use bodyweight until you add equipment in your profile.');
      strengthKinds = strengthKinds.filter(k => k !== 'weights'); if (!strengthKinds.includes('body')) strengthKinds.push('body');
    }
    if (!strengthKinds.length) strengthKinds = ['body'];
    if (!cardioKinds.length) cardioKinds = ['walk'];
    const n = Math.max(1, Math.min(6, p.days || 3));
    const slots = DAYS[n];
    const days = [];
    let si = 0, ci = 0, wv = 0;
    for (let d = 0; d < 7; d++) {
      const idx = slots.indexOf(d);
      if (idx < 0) { days.push({ rest: true, title: 'Active recovery', desc: 'Easy 20–30 min walk and 10 min of stretching. Rest is when muscles rebuild.' }); continue; }
      const strengthTurn = n <= 2 ? true : idx % 2 === 0;
      let s;
      if (strengthTurn) {
        const k = strengthKinds[si % strengthKinds.length];
        s = strengthSession(k, p, lvl, B, k === 'weights' ? (wv++ % 2) : 0); si++;
        if (n <= 2) s.finisher = '10–15 min brisk walk after the session.';
      } else {
        s = cardioSession(cardioKinds[ci % cardioKinds.length], p, lvl, B, Math.floor(ci / cardioKinds.length)); ci++;
      }
      days.push(s);
    }
    return { lvl, days, novice, notes: wnotes };
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* Medical report interpretation (general adult reference ranges; labs differ slightly). */
(function (G) {
  const FP = G.FP;
  // returns [status, short note]; status: ok | border | high | low
  FP.labStatus = (id, v, sex) => {
    if (v == null || v === '' || isNaN(v)) return null;
    const f = sex === 'f';
    const R = {
      hba1c: v >= 6.5 ? ['high', 'Diabetes range'] : v >= 5.7 ? ['border', 'Prediabetes range'] : ['ok', 'Normal'],
      fbs: v >= 126 ? ['high', 'Diabetes range'] : v >= 100 ? ['border', 'Prediabetes range'] : v < 70 ? ['low', 'Low'] : ['ok', 'Normal'],
      ppbs: v >= 200 ? ['high', 'Diabetes range'] : v >= 140 ? ['border', 'Raised'] : ['ok', 'Normal'],
      sbp: v >= 140 ? ['high', 'High'] : v >= 130 ? ['high', 'Stage 1 high'] : v >= 120 ? ['border', 'Elevated'] : v < 90 ? ['low', 'Low'] : ['ok', 'Normal'],
      dbp: v >= 90 ? ['high', 'High'] : v >= 80 ? ['high', 'Stage 1 high'] : v < 60 ? ['low', 'Low'] : ['ok', 'Normal'],
      tc: v >= 240 ? ['high', 'High'] : v >= 200 ? ['border', 'Borderline'] : ['ok', 'Desirable'],
      ldl: v >= 160 ? ['high', 'High'] : v >= 130 ? ['border', 'Borderline high'] : v >= 100 ? ['border', 'Above optimal'] : ['ok', 'Optimal'],
      hdl: v < (f ? 50 : 40) ? ['low', 'Low (want it higher)'] : ['ok', 'Good'],
      tg: v >= 200 ? ['high', 'High'] : v >= 150 ? ['border', 'Borderline'] : ['ok', 'Normal'],
      tsh: v > 4.5 ? ['high', 'High (underactive thyroid?)'] : v < 0.4 ? ['low', 'Low (overactive thyroid?)'] : ['ok', 'Normal'],
      hb: v < (f ? 12 : 13) ? ['low', 'Low (anaemia)'] : v > (f ? 16 : 17.5) ? ['high', 'High'] : ['ok', 'Normal'],
      ferritin: v < 30 ? ['low', 'Low iron stores'] : ['ok', 'Normal'],
      vitd: v < 20 ? ['low', 'Deficient'] : v < 30 ? ['border', 'Insufficient'] : ['ok', 'Normal'],
      b12: v < 200 ? ['low', 'Low'] : v < 300 ? ['border', 'Borderline'] : ['ok', 'Normal'],
      uric: v > (f ? 6 : 7) ? ['high', 'High'] : ['ok', 'Normal'],
      creat: v > (f ? 1.1 : 1.3) ? ['high', 'High'] : ['ok', 'Normal'],
      egfr: v < 60 ? ['low', 'Reduced kidney function'] : v < 90 ? ['border', 'Mildly reduced'] : ['ok', 'Normal'],
      alt: v > (f ? 35 : 45) ? ['high', 'Raised'] : ['ok', 'Normal'],
      ast: v > 40 ? ['high', 'Raised'] : ['ok', 'Normal']
    };
    return R[id] || null;
  };

  // Latest value per lab across saved reports (newest report date wins)
  FP.latestLabs = reports => {
    const out = {};
    [...(reports || [])].sort((a, b) => (a.date || '').localeCompare(b.date || '')).forEach(r => {
      Object.entries(r.values || {}).forEach(([k, v]) => { if (v != null && v !== '') out[k] = { v: +v, date: r.date }; });
    });
    return out;
  };

  // Conditions the report points to (user confirms with their doctor)
  FP.labSuggest = (L, sex) => {
    const s = [], v = k => L[k] && L[k].v, st = k => (FP.labStatus(k, v(k), sex) || [])[0];
    const sug = [v('hba1c') != null ? `HbA1c ${v('hba1c')}%` : null, v('fbs') != null ? `fasting glucose ${v('fbs')} mg/dL` : null].filter(Boolean).join(' and ');
    if (v('hba1c') >= 6.5 || v('fbs') >= 126) s.push(['t2d', `${sug} is in the diabetes range`]);
    else if (v('hba1c') >= 5.7 || v('fbs') >= 100) s.push(['prediab', `${sug} is in the prediabetes range`]);
    if (v('sbp') >= 130 || v('dbp') >= 80) s.push(['htn', `Blood pressure ${v('sbp') ?? '?'}/${v('dbp') ?? '?'} mmHg is above normal`]);
    if (v('ldl') >= 130 || v('tc') >= 240 || v('tg') >= 200) s.push(['chol', 'Cholesterol or triglycerides are above the desirable range']);
    if (v('tsh') > 4.5) s.push(['hypo', `TSH ${v('tsh')} is high`]);
    if (v('tsh') < 0.4) s.push(['hyper', `TSH ${v('tsh')} is low`]);
    if (st('hb') === 'low') s.push(['anemia', `Haemoglobin ${v('hb')} g/dL is low`]);
    if (st('uric') === 'high') s.push(['gout', `Uric acid ${v('uric')} mg/dL is high`]);
    if (v('egfr') < 60 || st('creat') === 'high') s.push(['ckd', 'Kidney markers are outside the normal range']);
    if (st('alt') === 'high' || st('ast') === 'high') s.push(['nafld', 'Liver enzymes are raised (fatty liver is a common cause)']);
    return s;
  };

  // Extra diet and lifestyle advice from results
  FP.labAdvice = (L, sex) => {
    const a = [], st = k => L[k] ? (FP.labStatus(k, L[k].v, sex) || [])[0] : null;
    if (st('vitd') === 'low' || st('vitd') === 'border') a.push('Vitamin D is low: get 15–20 minutes of midday sun on arms and legs most days, and ask your doctor about a supplement dose.');
    if (st('b12') === 'low' || st('b12') === 'border') a.push('Vitamin B12 is low: include milk, curd, eggs or fish if you eat them; vegetarians and vegans usually need a supplement, so ask your doctor.');
    if (st('ferritin') === 'low') a.push('Iron stores are low: eat lentils, dark leafy greens, eggs or meat together with a vitamin C food (lemon, amla, guava, citrus), and keep tea away from meals.');
    if (st('hdl') === 'low') a.push('HDL is low: regular cardio, cutting refined carbs and including nuts and oily fish help raise it.');
    if (st('tg') === 'high' || st('tg') === 'border') a.push('Triglycerides are raised: cut sugar, sweets, fruit juice, alcohol and large white-rice portions.');
    return a;
  };
})(typeof window !== 'undefined' ? window : globalThis);
