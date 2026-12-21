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
    if (p.goal === 'lose' && p.target && p.weight && !(p.target < p.weight)) out.push({ err: 1, f: 'target', m: 'For weight loss, the target must be below your current weight.' });
    if (p.goal === 'gain' && p.target && p.weight && !(p.target > p.weight)) out.push({ err: 1, f: 'target', m: 'For weight gain, the target must be above your current weight.' });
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
    let goal = p.goal || (p.target < p.weight - 0.4 ? 'lose' : p.target > p.weight + 0.4 ? 'gain' : 'keep');
    if (goal === 'lose' && !(p.target < p.weight)) goal = 'keep';
    if (goal === 'gain' && !(p.target > p.weight)) goal = 'keep';
    const notes = [];

    const sexAdj = p.sex === 'm' ? 5 : p.sex === 'f' ? -161 : -78;
    const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + sexAdj;
    const act = { sed: 1.2, light: 1.375, mod: 1.55, high: 1.725 }[p.activity] || 1.375;
    const trainKcal = (p.days || 0) * (p.twoADay ? 45 : (p.minutes || 0)) * 5 / 7; // first session of the day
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
    const pace = FP.paceKg(p);
    const floor = has('bf') ? 1800 : p.sex === 'm' ? 1500 : 1200;
    let capped = false, safeMax = null;
    let extraMin = 0, extraKcal = 0, twoKcal = 0, cardioKcal = 0, wantKg = pace;
    if (mode === 'lose') {
      const want = pace * 7700 / 7;
      // Food side: at most 1,000 kcal/day below maintenance and never under the floor.
      const dietLimits = [1000, tdee - floor];
      if (policies.has('gentle')) dietLimits.push(500);
      if (policies.has('clearance')) dietLimits.push(750);
      const dietMax = Math.max(0, Math.min(...dietLimits));
      // Total: people already in the healthy BMI range stay within ~1% of body weight a week to protect muscle.
      let totalCap = bmi < 25 ? p.weight * 0.01 * 7700 / 7 : Infinity;
      if (policies.has('clearance') || policies.has('gentle')) totalCap = Math.min(totalCap, p.weight * 0.01 * 7700 / 7);
      const wantT = Math.min(want, totalCap);
      const lvl = FP.levelOf(p);
      // Twice-a-day training: the second 45-minute session (running/skipping circuits) is extra burn on top of maintenance.
      twoKcal = p.twoADay ? Math.round((p.days || 0) * 45 * ((lvl === 'novice' ? 6 : 8) * 3.5 * p.weight / 200) / 7) : 0;
      // Food deficit covers what the sessions don't, within safe limits.
      const def = Math.max(0, Math.min(wantT - twoKcal, dietMax));
      kcal = tdee - def;
      // Activity side: extra daily cardio (brisk walking, cycling, swimming) covers the rest.
      // kcal per minute: brisk walking for beginners, walk-jog/cycling for intermediate, running or hard cycling for advanced
      const met = { novice: 5, beginner: 5, intermediate: 6.5, advanced: 8 }[lvl] || 5;
      const kpm = met * 3.5 * p.weight / 200;
      let capMin = Math.min(+p.extraMin || 0, lvl === 'novice' ? 90 : 180);
      if (policies.has('clearance') || conds.some(c => (c.block || []).includes('maxeffort'))) capMin = Math.min(capMin, 45);
      const remaining = wantT - def - twoKcal;
      if (remaining > 20 && capMin > 0) {
        extraMin = Math.min(capMin, Math.ceil(remaining / kpm / 5) * 5);
        extraKcal = Math.round(extraMin * kpm);
      }
      cardioKcal = extraKcal;
      extraKcal += twoKcal;
      const total = def + extraKcal;
      if (twoKcal) notes.push(`Your second daily session burns about ${Math.round(twoKcal * 7 / (p.days || 1))} kcal on training days, so you can eat ${def < dietMax ? 'more and still' : 'a safe amount and'} lose faster.`);
      safeMax = round((dietMax + (capMin ? capMin * kpm : 0)) * 7 / 7700, 0.05);
      if (want - total > 30) {
        capped = true;
        const got = round(total * 7 / 7700, 0.05);
        let why = bmi < 25 && want > totalCap ? 'You are already in the healthy weight range, where losing more than about 1% of body weight a week mostly costs muscle. ' : '';
        if (!p.extraMin && pace > 1) why += 'Add extra daily activity (the question under the pace) or train twice a day to go faster. ';
        else if (capMin < (+p.extraMin || 0)) why += `Extra activity is capped at ${capMin} minutes a day for your ${policies.has('clearance') ? 'health profile' : 'current level'}. `;
        notes.push(`You asked for ${pace} kg a week. With safe calories${twoKcal ? ', two workouts a day' : ''}${extraMin ? ` and ${extraMin} minutes of extra cardio a day` : ''}, your plan reaches about ${got} kg a week. ${why}The scale often drops faster in the first 1–2 weeks (water and stored carbs).`);
      } else if (extraMin) {
        notes.push(`To lose ${pace} kg a week: eat about ${round(kcal, 10).toLocaleString()} kcal and add ${extraMin} minutes of ${met >= 8 ? 'running, hard cycling or swimming' : met > 5 ? 'jogging, cycling, swimming or stair climbing' : 'brisk walking, cycling, swimming or stair climbing'} every day, on top of your workouts. Split it into 2–3 blocks if easier, and build up over the first 2 weeks.`);
      }
      if (pace > 1) notes.push('Fast loss needs high protein, 7–9 hours of sleep and the strength sessions to protect muscle. Watch for dizziness, unusual fatigue or joint pain, and get a check-up with your doctor first.');
      if (kcal <= floor + 1) notes.push(`Calories are held at a safe minimum of ${floor} kcal; the extra activity does the rest.`);
    } else if (mode === 'gain') {
      const surplus = Math.min(pace * 7700 / 7, 750);
      kcal = tdee + surplus;
      if (pace > 0.5) notes.push('Gaining faster than about 0.5 kg a week adds mostly fat. Train with weights 3+ times a week so more of the gain is muscle.');
    }
    if (has('preg')) kcal = Math.max(kcal, tdee);
    kcal = round(kcal, 10);

    const weekly = (tdee - kcal + extraKcal) * 7 / 7700; // kg per week, + = loss (food + extra cardio)
    const pctOfBody = Math.abs(weekly) / p.weight * 100;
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

    return { bmi, bmiLabel: FP.bmiLabel(bmi), lo, hi, bmr: round(bmr, 10), tdee: round(tdee, 10), kcal, goal, mode, weekly, weeks, protein, pace, capped, safeMax, pctOfBody, extraMin, extraKcal, twoKcal, cardioKcal, cardioMet: mode === 'lose' ? ({ novice: 5, beginner: 5, intermediate: 6.5, advanced: 8 }[FP.levelOf(p)] || 5) : 5,
      carbs: round(carbs, 5), fat: round(fat, 5), fibre, water, steps, notes, ed, minor, conds, lowCarb, level };
  };

  FP.LOSS_PACES = [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3];
  FP.GAIN_PACES = [0.25, 0.5, 0.75, 1];
  FP.paceKg = p => {
    const old = { gentle: 0.25, steady: 0.5, faster: 0.75 }[p.pace];
    const v = old ?? +p.pace;
    return v > 0 ? v : 0.5;
  };

  FP.levelOf = p => (p.abilities || []).includes('novice') || p.experience === 'novice' ? 'novice' : (p.experience || 'beginner');

  // ---------- Meals ----------
  const DIET_OK = { vegan: ['vg'], veg: ['vg', 'v'], jain: ['vg', 'v'], egg: ['vg', 'v', 'e'], pesc: ['vg', 'v', 'e', 'f'], nonveg: ['vg', 'v', 'e', 'f', 'n'] };
  const SLOTS = { 1: ['l', 's'], 2: ['b', 'd'], 3: ['b', 'l', 'd'], 4: ['b', 'l', 's', 'd'], 5: ['b', 'm', 'l', 's', 'd'] };
  FP.slotsFor = p => SLOTS[p.meals] || SLOTS[4];
  FP.SLOT_NAME = { b: 'Breakfast', m: 'Mid-morning snack', l: 'Lunch', s: 'Evening snack', d: 'Dinner' };
  const SHARE = { 1: { l: .78, s: .22 }, 2: { b: .45, d: .55 }, 3: { b: .30, l: .38, d: .32 }, 4: { b: .25, l: .33, s: .12, d: .30 }, 5: { b: .22, m: .10, l: .30, s: .10, d: .28 } };
  FP.slotLabel = (p, s) => (p.meals === 1 ? (s === 'l' ? 'Your one meal' : 'Add to the same meal') : p.meals === 2 && s === 'b' ? 'Brunch' : FP.SLOT_NAME[s]);
  // Foods people avoid for religious, cultural or personal reasons
  FP.AVOID = [['beef', 'Beef', /beef/i], ['pork', 'Pork', /pork|bacon|ham\b/i], ['lamb', 'Mutton / lamb', /lamb|mutton/i], ['chicken', 'Chicken / poultry', /chicken|turkey|shawarma/i], ['fish', 'Fish / seafood', /fish|salmon|tuna|tilapia|seafood|efo riro/i]];
  FP.defaultAvoid = country => {
    const c = FP.cuisineOf(country);
    if (['India', 'Nepal', 'Sri Lanka'].includes(country)) return ['beef'];
    if (['Pakistan', 'Bangladesh', 'Malaysia', 'Indonesia'].includes(country) || c === 'ME') return ['pork'];
    return [];
  };

  FP.pool = (p, slot) => {
    const cu = FP.cuisineOf(p.country);
    const C = condMap();
    const exTags = new Set((p.conditions || []).flatMap(id => (C[id] && C[id].ex) || []));
    const okCls = DIET_OK[p.diet] || DIET_OK.veg;
    const al = p.allergies || [];
    const budget = { low: 1, mid: 2, high: 3 }[p.foodBudget] || 2;
    if (slot === 'm') slot = 's';
    const base = FP.FOODS.filter(f => f[1] === slot && (f[0] === cu || f[0] === 'ALL')).map(f => ({ cu: f[0], slot: f[1], name: f[2], kcal: f[3], cls: f[4], tags: f[5].split(' ').filter(Boolean), cost: f[6] }));
    const hard = f => okCls.includes(f.cls) && !(p.diet === 'jain' && f.tags.includes('root'))
      && !al.some(a => a === 'egg' ? f.cls === 'e' : a === 'seafood' ? f.cls === 'f' : f.tags.includes(a))
      && !(p.avoid || []).some(a => { const r = FP.AVOID.find(x => x[0] === a); return r && r[2].test(f.name); });
    const soft = f => !f.tags.some(t => exTags.has(t));
    let list = base.filter(f => hard(f) && soft(f) && f.cost <= budget && f.cu !== 'ALL');
    if (list.length < 3) list = base.filter(f => hard(f) && soft(f) && f.cu !== 'ALL');
    if (list.length < 2) list = list.concat(base.filter(f => hard(f) && soft(f) && f.cu === 'ALL'));
    if (!list.length) list = base.filter(hard);
    // non-veg eaters: favour protein-rich options first
    return list.sort((a, b) => (b.tags.includes('hp') - a.tags.includes('hp')) || a.cost - b.cost);
  };

  FP.dayMeals = (p, plan, day, swaps = {}, seed = 0) => {
    const slots = FP.slotsFor(p);
    const share = SHARE[SLOTS[p.meals] ? p.meals : 4];
    return slots.map((s, i) => {
      const pool = FP.pool(p, s);
      const off = (swaps[day + s] || 0) + (s === 'm' ? 5 : 0) + seed * (3 + 2 * i);  // seed: "Recreate my diet"
      const item = pool[(day + i + off) % pool.length];
      const goalK = plan.kcal * share[s];
      const mult = Math.min(slots.length <= 2 ? 3 : 2, Math.max(0.5, round(goalK / item.kcal, 0.25)));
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

  const eqSet = p => new Set(['none', 'chair', ...(p.access || []).flatMap(a => a === 'gym' ? ['gym', 'db', 'bar', 'band'] : a === 'dumbbells' ? ['db'] : a === 'bands' ? ['band'] : a === 'pullbar' ? ['bar'] : [])]);
  // Safe alternatives for one exercise: same main muscle, equipment you have, nothing your health rules out
  FP.alts = (id, p) => {
    const B = FP.blocked(p), eq = eqSet(p), m = FP.musclesOf && FP.musclesOf(id), main = m && m.p[0];
    if (!main) return [];
    return Object.keys(FP.EX).filter(k => k !== id && eq.has(FP.EX[k][2]) && !FP.EX[k][3].some(f => B.has(f)) && (FP.musclesOf(k) || { p: [] }).p.includes(main) && !STRETCH.has(k));
  };
  const STRETCH = new Set(['armcircle', 'catcow', 'childpose', 'hamstr', 'hipflex', 'quadst', 'chestst']);
  FP.pickSafe = (ids, p) => pickEx(ids, p, FP.blocked(p));
  function pickEx(ids, p, B) {
    const eq = eqSet(p);
    const out = [];
    for (let id of ids) {
      const orig = id;
      let guard = 0, swapped = false;
      while (id && guard++ < 4) {
        const e = FP.EX[id];
        if (!e) { id = null; break; }
        const bad = e[3].some(f => B.has(f));
        if (bad) swapped = true;
        if (!bad && eq.has(e[2])) break;
        id = bad ? FP.SWAP[id] : ({ legpress: 'gobsquat', latpd: 'dbrow', cablerow: 'dbrow', gobsquat: 'bwsquat', dbrow: 'invrow', dbbench: 'pushup', ohp: 'pike', latraise: null, pullup: 'invrow', negpull: 'invrow', bandrow: 'invrow', bandpress: 'pushup', rdl: 'bridge' })[id];
      }
      if (id && FP.EX[id] && !out.includes(id)) out.push(id);
      if (swapped && pickEx.log) pickEx.log.push([orig, id && FP.EX[id] ? id : null]);
    }
    // Top up with joint-friendly moves if injuries removed too many
    for (const id of ['bwsquat', 'bridge', 'birddog', 'clam', 'wallsit', 'sidepl', 'plank', 'stepup', 'march']) {
      if (out.length >= 4) break;
      const e = FP.EX[id];
      if (e && !out.includes(id) && !e[3].some(f => B.has(f)) && eq.has(e[2])) out.push(id);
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
    } else if (kind === 'pilates') {
      title = 'Pilates mat';
      ids = lvl === 'advanced' || lvl === 'intermediate' ? ['hundred', 'rollup', 'legcircle', 'sglegst', 'saw', 'swimming', 'sidekick', 'teaser']
        : ['hundred', 'bridge', 'legcircle', 'sglegst', 'swimming', 'sidekick', 'clam'];
    } else if (kind === 'military') {
      title = 'Military PT circuit';
      ids = lvl === 'advanced' ? ['pushup', 'situp', 'burpee', 'flutter', 'bearcrawl', 'bwsquat', 'mclimb', 'plank']
        : lvl === 'intermediate' ? ['pushup', 'situp', 'jacks', 'flutter', 'bearcrawl', 'bwsquat', 'plank'] : ['inclpush', 'situp', 'stepjack', 'flutter', 'bwsquat', 'lunge', 'plank'];
    } else if (kind === 'home') {
      const db = (p.access || []).some(a => a === 'dumbbells' || a === 'gym');
      title = db ? 'Home strength · dumbbells' : 'Home strength · bands';
      ids = db ? (variant ? ['lunge', 'dbbench', 'dbrow', 'hipthrust', 'latraise', 'deadbug'] : ['gobsquat', 'dbbench', 'dbrow', 'rdl', 'ohp', 'plank'])
        : ['bwsquat', 'bandpress', 'bandrow', 'hipthrust', 'bandpull', 'lunge', 'plank'];
    } else {
      title = 'Foundations · learn the basics';
      ids = ['sitstand', 'wallpush', 'bridge', 'birddog', 'deadbug', 'calf'];
    }
    const nMax = Math.max(4, Math.min(kind === 'pilates' ? 8 : 7, Math.round(((p.minutes || 30) - 10) / 5)));
    pickEx.log = [];
    ids = pickEx(ids, p, B).slice(0, nMax);
    const swapLog = pickEx.log; pickEx.log = null;
    const circuit = kind === 'body' || kind === 'military';
    const rounds = Math.max(2, Math.min(5, Math.round(((p.minutes || 30) - 12) / (ids.length * 1.1))));
    const items = ids.map(id => {
      const e = FP.EX[id];
      const isHold = ['plank', 'sidepl', 'hollow', 'lsit', 'hswall'].includes(id);
      const pil = kind === 'pilates', slow = lvl === 'novice' || lvl === 'beginner' ? '6–8' : '8–10';
      const d = pil ? (id === 'hundred' ? '100 pumps (about 1 min)' : ['legcircle', 'sglegst', 'saw', 'sidekick'].includes(id) ? slow + ' slow reps each side' : id === 'swimming' ? '30–40 s' : id === 'teaser' ? '3 × 15–20 s' : slow + ' slow reps')
        : circuit ? '40 s on / 20 s rest' : isHold ? dose(lvl, 'core') : (['lunge', 'splitsq', 'stepup', 'pistol', 'dbrow', 'birddog'].includes(id) ? dose(lvl, 'strength') + ' each side' : dose(lvl, 'strength'));
      return { id, name: e[0], how: e[1], dose: d };
    });
    const tips = [];
    if (kind === 'weights') tips.push('Pick a weight where the last 2–3 reps feel hard but your form stays clean. Add a little weight when you hit the top of the rep range on every set.');
    if (kind === 'novice') tips.push('Go slowly and use a mirror or phone video to check form. When every set feels easy for two sessions in a row, add 2 reps.');
    if (circuit) tips.push(`Do ${rounds} rounds, resting 60–90 s between rounds.`);
    if (B.has('maxeffort')) tips.push('Keep effort moderate: breathe out as you lift and never hold your breath.');
    const sw = swapLog.filter(([a, b]) => a !== b);
    if (sw.length) tips.push('Adjusted for your health: ' + sw.map(([a, b]) => b ? `${FP.EX[a][0]} → ${FP.EX[b][0]}` : `${FP.EX[a][0]} left out`).join('; ') + '. Stop any move that causes sharp pain.');
    if (kind === 'pilates') tips.push(`Do ${Math.max(2, Math.min(3, Math.round((p.minutes || 30) / 15)))} rounds. Move slowly with control, breathe out on the effort, keep your neck relaxed.`);
    if (kind === 'military') tips.push('Army-style PT: move straight from one exercise to the next and rest only between rounds. On cardio days, time your 1.6 km run and try to beat it.');
    return { type: 'strength', kind, title, items, rounds: circuit || kind === 'novice' ? rounds : kind === 'pilates' ? Math.max(2, Math.min(3, Math.round((p.minutes || 30) / 15))) : null, tips,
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
    S.swim = {
      novice: [['Easy swim', `${Math.min(m, 20)} min easy laps; rest at the wall whenever you need.`], ['Easy swim', `${Math.min(m, 25)} min easy laps.`]],
      beginner: [['Easy swim', `${m} min easy laps, resting 30 s every 2 lengths.`], ['Steady swim', `${m} min, a little faster every 4th length.`]],
      intermediate: [['Steady swim', `${Math.max(m, 30)} min continuous, easy pace.`], hard ? ['Interval swim', '200 m easy, 8 × 50 m brisk with 30 s rest, 200 m easy.'] : ['Steady swim', `${m} min moderate.`]],
      advanced: [hard ? ['Interval swim', '300 m easy, 10 × 100 m strong with 20 s rest, 200 m easy.'] : ['Steady swim', `${m} min steady.`], ['Long swim', `${Math.max(m, 45)} min steady.`]]
    };
    if (k === 'swim' && B.has('shoulder')) { k = canBike ? 'cycle' : 'walk'; notes.push('Swapped swimming to protect your shoulder.'); }
    if (k === 'swim' && !access.includes('pool')) { k = 'walk'; notes.push('No pool listed, so this is a brisk walk. Tick “Swimming pool” in your profile to swim.'); }
    const opt = k === 'walk' ? S.walk : S[k][lvl];
    const [title, desc] = opt[variant % opt.length];
    return { type: 'cardio', mode: k, title, desc, notes, warm: '5 min easy', cool: '5 min easy + calf and hip stretches' };
  }


  // Twice-a-day plan: one outdoor session (run + bodyweight) and one indoor/gym session (skipping + weights)
  function outdoorSession(p, lvl, B, i) {
    const impact = B.has('impact'), hard = !B.has('hiit');
    const bike = (p.access || []).includes('bicycle');
    let lead;
    if (impact) lead = bike ? { mode: 'cycle', title: 'Outdoor ride', desc: '20 min steady cycling, a few short climbs.' } : { mode: 'walk', title: 'Power walk', desc: '20 min fast walk with a few hills or stairs; no running to protect your joints.' };
    else lead = { mode: 'run', title: 'Run', desc: {
      novice: '15 min walk–jog: 1 min easy jog, 2 min walk.',
      beginner: '20 min: 2 min easy jog, 1 min walk.',
      intermediate: i % 2 && hard ? '20 min intervals: 8 × (1 min fast, 1 min easy jog).' : '20 min easy run at talking pace.',
      advanced: i % 2 && hard ? '20 min: 10 × (1 min hard, 1 min easy).' : '20 min tempo: comfortably hard, steady.'
    }[lvl] || '20 min easy run.' };
    const s = strengthSession('body', Object.assign({}, p, { minutes: 35 }), lvl === 'novice' ? 'beginner' : lvl, B, 0);
    s.items = s.items.slice(0, 5);
    s.rounds = 3;
    return Object.assign(s, { title: 'Outdoor: ' + lead.title.toLowerCase() + ' + bodyweight', where: 'outdoor', lead,
      warm: '5 min brisk walk, leg swings and arm circles', cool: '5 min easy walk and stretches',
      tips: ['Do the run first, then 3 rounds of the circuit (40 s work, 20 s rest), in a park, ground or quiet road.'].concat(B.has('maxeffort') ? ['Keep effort moderate: you should be able to speak in short sentences.'] : []) });
  }
  function gymSession(p, lvl, B, i) {
    const gymOk = (p.access || []).some(a => a === 'gym' || a === 'dumbbells');
    const impact = B.has('impact');
    const lead = impact ? (gymOk ? { mode: 'cycle', title: 'Cardio machine', desc: '8 min cross-trainer, rowing machine or stationary bike, building to brisk.' } : { mode: 'walk', title: 'Low-impact cardio', desc: '8 min fast marching on the spot or step-ups on a low step.' })
      : { mode: 'skip', title: 'Skipping', desc: lvl === 'novice' || lvl === 'beginner' ? '5 × (40 s skipping, 40 s rest). March on the spot if you trip a lot.' : '6 × (1 min skipping, 30 s rest).' };
    const s = strengthSession(gymOk ? 'weights' : 'body', Object.assign({}, p, { minutes: 35 }), lvl === 'novice' ? 'beginner' : lvl, B, i % 2);
    s.items = s.items.slice(0, 5);
    return Object.assign(s, { title: (gymOk ? 'Gym' : 'Indoor') + ': skipping + ' + (gymOk ? 'weights' : 'circuit'), where: 'indoor', lead,
      finisher: impact ? (gymOk ? 'Finisher: 5 min incline walk on the treadmill.' : 'Finisher: 5 min fast marching or stair climbing.') : 'Finisher: 3 min skipping (30 s on, 30 s off) or 5 min incline treadmill walk.',
      warm: '5 min: skipping slowly or brisk treadmill walk, then joint circles',
      tips: (s.tips || []).concat(['Rest 45–60 s between sets to keep your heart rate up.']) });
  }

  // Quick follow-along workouts (timed), filtered for your health and equipment
  FP.QUICK = [
    { id: 'q7', title: '7-minute workout', icon: 'jack', desc: '12 moves × 30 s with 10 s rest. A fast full-body session for busy days.', work: 30, rest: 10, rounds: 1, ids: ['jacks', 'wallsit', 'pushup', 'crunch', 'stepup', 'bwsquat', 'dips', 'plank', 'highknee', 'lunge', 'inclpush', 'sidepl'], met: 8 },
    { id: 'qwarm', title: 'Warm-up', icon: 'walk', desc: 'Five minutes to get joints moving and your heart up before any workout.', work: 30, rest: 5, rounds: 1, ids: ['march', 'armcircle', 'sqreach', 'bwsquat', 'catcow', 'lunge', 'stepjack', 'birddog'], met: 3.5 },
    { id: 'qstretch', title: 'Stretch & mobility', icon: 'hinge', desc: 'Cool down after training or ease stiffness on rest days.', work: 45, rest: 10, rounds: 1, ids: ['catcow', 'childpose', 'hamstr', 'hipflex', 'quadst', 'chestst', 'armcircle', 'clam'], met: 2.5 },
    { id: 'qcore', title: 'Core blast', icon: 'plank', desc: 'Abs and deep core in 8 minutes.', work: 40, rest: 20, rounds: 1, ids: ['plank', 'deadbug', 'birddog', 'sidepl', 'flutter', 'hollow', 'mclimb', 'bridge'], met: 4 },
    { id: 'qpil', title: 'Pilates mat', icon: 'core', desc: 'Slow, controlled mat work for core, posture and flexibility.', work: 45, rest: 15, rounds: 2, ids: ['hundred', 'rollup', 'legcircle', 'sglegst', 'swimming', 'sidekick', 'saw'], met: 3.5 },
    { id: 'qmil', title: 'Military PT', icon: 'pushup', desc: 'Army-style circuit: push-ups, sit-ups, flutter kicks, bear crawls.', work: 40, rest: 20, rounds: 3, ids: ['pushup', 'situp', 'jacks', 'flutter', 'bearcrawl', 'bwsquat'], met: 8 },
    { id: 'qhiit', title: 'Fat-burn HIIT', icon: 'climb', desc: '30 s hard, 30 s easy. Short and sweaty.', work: 30, rest: 30, rounds: 3, ids: ['jacks', 'bwsquat', 'mclimb', 'burpee', 'highknee', 'lunge'], met: 9, needs: 'hiit' }
  ];
  FP.quick = p => {
    const B = FP.blocked(p);
    return FP.QUICK.filter(q => !(q.needs && B.has(q.needs))).map(q => {
      const ids = pickEx(q.ids, p, B);
      return Object.assign({}, q, { items: ids.map(id => ({ id, name: FP.EX[id][0], how: FP.EX[id][1], dose: `${q.work} s on / ${q.rest} s rest` })),
        mins: Math.round(ids.length * (q.work + q.rest) * q.rounds / 60) });
    });
  };

  FP.week = (p, weekNo = 1) => {
    let lvl = FP.levelOf(p);
    if (lvl === 'novice' && weekNo >= 4) lvl = 'beginner';
    const B = FP.blocked(p);
    const ab = (p.abilities || []).filter(a => a !== 'novice');
    const novice = (p.abilities || []).includes('novice') || !ab.length;
    let strengthKinds = ab.filter(a => ['weights', 'calis', 'body', 'pilates', 'military', 'home'].includes(a));
    let cardioKinds = ab.filter(a => ['run', 'cycle', 'swim'].includes(a));
    if (ab.includes('military') && !cardioKinds.includes('run')) cardioKinds.push('run');
    if (novice) { strengthKinds = [lvl === 'novice' ? 'novice' : 'body']; cardioKinds = ['walk']; }
    const wnotes = [];
    if (strengthKinds.includes('weights') && !(p.access || []).some(a => a === 'gym' || a === 'dumbbells')) {
      wnotes.push('You chose weight training but listed no gym or dumbbells, so strength days use bodyweight until you add equipment in your profile.');
      strengthKinds = strengthKinds.filter(k => k !== 'weights'); if (!strengthKinds.includes('body')) strengthKinds.push('body');
    }
    if (strengthKinds.includes('home') && !(p.access || []).some(a => ['dumbbells', 'bands', 'gym'].includes(a))) {
      wnotes.push('Home workouts use dumbbells or bands. You listed neither, so home days use bodyweight until you add some.');
      strengthKinds = strengthKinds.filter(k => k !== 'home'); if (!strengthKinds.includes('body')) strengthKinds.push('body');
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
      if (p.twoADay) {
        const out = outdoorSession(p, lvl, B, idx), gym = gymSession(p, lvl, B, idx);
        const outAM = p.twoOrder !== 'gymAM';
        days.push({ double: true, title: 'Two workouts: ' + (outAM ? 'outdoor AM, gym PM' : 'gym AM, outdoor PM'), am: outAM ? out : gym, pm: outAM ? gym : out });
        continue;
      }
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

/* Current-eating analysis, Ayurveda and skin & hair guidance */
(function (G) {
  const FP = G.FP;
  FP.doshaFromQuiz = answers => {
    const c = [0, 0, 0];
    (answers || []).forEach(a => { if (a >= 0 && a <= 2) c[a]++; });
    if (!c.some(Boolean)) return null;
    return ['vata', 'pitta', 'kapha'][c.indexOf(Math.max(...c))];
  };

  // Turn the person's current habits into concrete swaps, biggest wins first
  FP.habitTips = p => {
    const h = p.habits || {}, t = [];
    if (h.sweetDrinks === 'daily') t.push(['Swap daily soft drinks or juice for water, lemon water, buttermilk or unsweetened tea. One can is about 140 kcal and 9 teaspoons of sugar.', 3]);
    else if (h.sweetDrinks === 'some') t.push(['Keep soft drinks and packaged juice for occasions; choose whole fruit instead.', 1]);
    if (h.sugarTea === '3') t.push(['3+ cups of sweet tea or coffee add 100–200 kcal a day. Cut sugar by half this week, then half again; your taste adapts within 2–3 weeks.', 3]);
    else if (h.sugarTea === '1') t.push(['Reduce sugar in tea or coffee to half a teaspoon, then none.', 1]);
    if (h.outside === 'daily') t.push(['Eating out daily makes portions and oil hard to control. Pack a home lunch at least 3 days a week; when eating out, pick tandoori, grilled or dal options and skip extra rice, naan and fried sides.', 3]);
    else if (h.outside === 'often') t.push(['Plan eating out for 1–2 meals a week and choose grilled, tandoori, steamed or salad-based dishes.', 2]);
    if (h.fried === 'daily') t.push(['Swap daily fried snacks for roasted chana, makhana, sprouts chaat or fruit.', 3]);
    else if (h.fried === 'week') t.push(['Keep fried snacks to once a week and pair them with salad.', 1]);
    if (h.sweets === 'daily') t.push(['Daily sweets or biscuits add up fast. Keep one small sweet after lunch on 2–3 days a week, or have dates, fruit or dark chocolate (2 squares).', 2]);
    if (h.late === 'often') t.push(['Late-night eating disturbs sleep and digestion. Finish dinner 2–3 hours before bed; if hungry later, have warm milk or a fruit.', 2]);
    if (h.waterNow === 'low') t.push(['You drink under 5 glasses of water. Keep a bottle at your desk and drink a glass with every meal.', 2]);
    const cur = p.currentMeals || {};
    const txt = Object.values(cur).join(' ').toLowerCase();
    if (/maida|white bread|pav|naan/.test(txt)) t.push(['Replace refined flour (maida, white bread, pav, naan) with whole wheat, millets or multigrain.', 2]);
    if (/maggi|noodle|instant/.test(txt)) t.push(['Instant noodles are low in protein and high in salt; swap for poha, upma, oats or eggs.', 2]);
    if (cur.b !== undefined && /skip|nothing|none|no breakfast/.test(String(cur.b).toLowerCase())) t.push(['You often skip breakfast. A protein breakfast (eggs, chilla, paneer, sprouts or curd) cuts cravings later in the day.', 2]);
    return t.sort((a, b) => b[1] - a[1]).map(x => x[0]);
  };

  // Skin & hair links to the person's plan and lab results
  FP.glowLinks = (p, plan, labs) => {
    const out = [], st = k => labs[k] ? (FP.labStatus(k, labs[k].v, p.sex) || [])[0] : null;
    if (plan.mode === 'lose' && plan.weekly > 0.75) out.push('Fast weight loss can trigger hair shedding 2–3 months later. Keep protein at your target and don’t drop calories further.');
    if (st('ferritin') === 'low' || st('hb') === 'low') out.push('Your report shows low iron or haemoglobin, a common cause of hair fall and dull skin. Follow your doctor’s treatment and eat iron-rich foods with vitamin C.');
    if (st('tsh') && st('tsh') !== 'ok') out.push('Your thyroid result is outside the normal range; thyroid problems often cause hair fall and dry skin.');
    if (st('vitd') && st('vitd') !== 'ok') out.push('Low vitamin D is linked with hair fall; ask your doctor about correcting it.');
    if (st('b12') && st('b12') !== 'ok') out.push('Low B12 is linked with hair fall and early greying.');
    if ((p.conditions || []).includes('pcos')) out.push('PCOS can cause acne and hair thinning; the low-GI diet and strength training in your plan help both.');
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* Meal builder: allowed foods for the person, and nutrition totals */
(function (G) {
  const FP = G.FP;
  const OK = { vegan: ['vg'], veg: ['vg', 'v'], jain: ['vg', 'v'], egg: ['vg', 'v', 'e'], pesc: ['vg', 'v', 'e', 'f'], nonveg: ['vg', 'v', 'e', 'f', 'n'] };
  FP.foodById = id => FP.FOODDB.find(f => f[0] === id);
  FP.builderFoods = p => FP.FOODDB.filter(f => {
    if (!(OK[p.diet] || OK.veg).includes(f[9])) return false;
    const tags = f[10].split(' ');
    if (p.diet === 'jain' && tags.includes('root')) return false;
    if ((p.allergies || []).some(a => a === 'egg' ? f[9] === 'e' : a === 'seafood' ? f[9] === 'f' : tags.includes(a))) return false;
    if ((p.avoid || []).some(a => { const r = FP.AVOID.find(x => x[0] === a); return r && r[2].test(f[2]); })) return false;
    return true;
  });
  // items: [[id, qty], ...] -> totals
  FP.nutrition = items => {
    const t = { kcal: 0, p: 0, c: 0, f: 0, fib: 0 };
    (items || []).forEach(([id, q]) => { const f = FP.foodById(id); if (!f || !(q > 0)) return; t.kcal += f[4] * q; t.p += f[5] * q; t.c += f[6] * q; t.f += f[7] * q; t.fib += f[8] * q; });
    return { kcal: Math.round(t.kcal), p: Math.round(t.p * 10) / 10, c: Math.round(t.c), f: Math.round(t.f), fib: Math.round(t.fib * 10) / 10 };
  };
  FP.plateName = items => (items || []).filter(([, q]) => q > 0).map(([id, q]) => { const f = FP.foodById(id); return f ? (q !== 1 ? q + ' × ' : '') + f[2] : ''; }).filter(Boolean).join(', ');
})(typeof window !== 'undefined' ? window : globalThis);

/* Day nutrition totals and daily requirements */
(function (G) {
  const FP = G.FP;
  // Estimate macros for a planned dish from its calories and type (exact values come from the meal builder)
  FP.estNut = (item, mult) => {
    const k = item.kcal * mult, hp = item.tags.includes('hp');
    const pr = (hp ? 0.24 : 0.13) * k / 4, fat = 0.27 * k / 9, carb = (k - pr * 4 - fat * 9) / 4;
    return { kcal: Math.round(k), p: Math.round(pr), c: Math.round(carb), f: Math.round(fat), fib: Math.round(k / 1000 * (item.slot === 's' ? 14 : 12)) };
  };
  // Daily micronutrient needs: ICMR-NIN 2020 for South Asia, US NIH elsewhere; WHO limits for sodium and sugar
  FP.dailyNeeds = p => {
    const f = p.sex === 'f', sa = FP.cuisineOf(p.country) === 'SA';
    return [
      ['Iron', sa ? (f ? 29 : 19) : (f && p.age <= 50 ? 18 : 8), 'mg', 'Dal, rajma, chana, leafy greens (methi, palak), bajra and nachni, eggs, chicken, fish; add lemon or amla for vitamin C'],
      ['Calcium', p.age > 50 ? 1200 : 1000, 'mg', 'Milk, curd, paneer, nachni (ragi), til (sesame), leafy greens, small fish'],
      ['Vitamin D', 600, 'IU', '15–20 min of midday sun; eggs, fish, fortified milk. Many Indians are low; check with a test'],
      ['Vitamin B12', sa ? 2.5 : 2.4, 'µg', 'Milk, curd, eggs, fish, chicken. Vegetarians and vegans often need a supplement'],
      ['Zinc', sa ? (f ? 13.2 : 17) : (f ? 8 : 11), 'mg', 'Pumpkin seeds, chana, cashews, dal, eggs, chicken'],
      ['Potassium', 3500, 'mg', 'Banana, coconut water, potatoes, dal, leafy greens (ask your doctor if you have kidney disease)'],
      ['Sodium (limit)', 2000, 'mg', 'Under about 5 g salt a day in total; go easy on pickle, papad and namkeen'],
      ['Added sugar (limit)', 25, 'g', 'About 6 teaspoons a day at most, including sugar in tea']
    ];
  };
})(typeof window !== 'undefined' ? window : globalThis);
