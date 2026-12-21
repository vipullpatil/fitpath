/* FitPath exercise animations: original illustrated figures (animated SVG) with the target muscles highlighted.
   Drawn from scratch for FitPath; no third-party artwork. */
(function (G) {
  const FP = G.FP = G.FP || {};
  // Joints: h head, n neck/shoulders, p hips, k1/f1 near knee/foot, k2/f2 far knee/foot, e1/a1 near elbow/hand, e2/a2 far elbow/hand
  const ST = { h: [60, 26], n: [60, 38], p: [60, 68], k1: [62, 90], f1: [62, 112], k2: [58, 90], f2: [58, 112], e1: [62, 52], a1: [62, 66], e2: [58, 52], a2: [58, 66] };
  const P = (o) => Object.assign({}, ST, o);
  const plankHi = { h: [96, 66], n: [86, 72], p: [54, 84], k1: [34, 92], f1: [14, 100], k2: [36, 92], f2: [16, 100], e1: [86, 86], a1: [86, 100], e2: [84, 86], a2: [84, 100] };
  const F = {
    squat: { dur: 2.4, poses: [P({ e1: [72, 42], a1: [86, 44], e2: [70, 44], a2: [84, 46] }),
      { h: [57, 44], n: [58, 56], p: [42, 82], k1: [66, 86], f1: [62, 112], k2: [64, 88], f2: [58, 112], e1: [72, 58], a1: [86, 58], e2: [70, 60], a2: [84, 60] }] },
    hinge: { dur: 2.6, poses: [P({}), { h: [92, 50], n: [82, 54], p: [54, 66], k1: [58, 90], f1: [60, 112], k2: [56, 90], f2: [57, 112], e1: [82, 70], a1: [82, 86], e2: [80, 70], a2: [80, 86] }], weight: true },
    pushup: { dur: 2.2, ground: 100, poses: [plankHi, { h: [97, 86], n: [86, 90], p: [54, 93], k1: [34, 97], f1: [14, 100], k2: [36, 97], f2: [16, 100], e1: [72, 86], a1: [86, 100], e2: [70, 86], a2: [84, 100] }] },
    row: { dur: 2.2, weight: true, poses: [{ h: [92, 50], n: [82, 54], p: [52, 66], k1: [58, 90], f1: [58, 112], k2: [56, 90], f2: [55, 112], e1: [82, 70], a1: [82, 86], e2: [80, 70], a2: [80, 86] },
      { h: [92, 50], n: [82, 54], p: [52, 66], k1: [58, 90], f1: [58, 112], k2: [56, 90], f2: [55, 112], e1: [68, 62], a1: [76, 76], e2: [80, 70], a2: [80, 86] }] },
    press: { dur: 2.4, weight: true, poses: [P({ e1: [72, 46], a1: [70, 32], e2: [48, 46], a2: [50, 32] }), P({ e1: [66, 22], a1: [64, 6], e2: [54, 22], a2: [56, 6] })] },
    lunge: { dur: 2.6, poses: [P({}), { h: [60, 46], n: [60, 58], p: [60, 86], k1: [78, 92], f1: [80, 112], k2: [48, 106], f2: [30, 110], e1: [61, 72], a1: [61, 86], e2: [59, 72], a2: [59, 86] }] },
    bridge: { dur: 2.4, ground: 110, poses: [{ h: [16, 100], n: [28, 104], p: [58, 106], k1: [76, 88], f1: [88, 108], k2: [74, 88], f2: [86, 108], e1: [40, 108], a1: [52, 109], e2: [40, 107], a2: [52, 108] },
      { h: [16, 100], n: [28, 104], p: [58, 88], k1: [76, 84], f1: [88, 108], k2: [74, 84], f2: [86, 108], e1: [40, 108], a1: [52, 109], e2: [40, 107], a2: [52, 108] }] },
    plank: { dur: 3, ground: 104, poses: [{ h: [96, 84], n: [86, 88], p: [56, 95], k1: [34, 100], f1: [14, 104], k2: [36, 100], f2: [16, 104], e1: [86, 104], a1: [100, 104], e2: [84, 104], a2: [98, 104] },
      { h: [96, 83], n: [86, 87], p: [56, 93], k1: [34, 99], f1: [14, 104], k2: [36, 99], f2: [16, 104], e1: [86, 104], a1: [100, 104], e2: [84, 104], a2: [98, 104] }] },
    core: { dur: 2.6, ground: 110, poses: [{ h: [20, 100], n: [32, 102], p: [62, 104], k1: [62, 82], f1: [80, 82], k2: [64, 82], f2: [82, 82], e1: [34, 86], a1: [36, 72], e2: [36, 86], a2: [38, 72] },
      { h: [20, 100], n: [32, 102], p: [62, 104], k1: [62, 82], f1: [80, 82], k2: [82, 98], f2: [100, 100], e1: [20, 92], a1: [6, 90], e2: [36, 86], a2: [38, 72] }] },
    skip: { dur: 0.6, ground: 112, rope: true, poses: [{ h: [60, 26], n: [60, 38], p: [60, 68], k1: [63, 90], f1: [63, 112], k2: [57, 90], f2: [57, 112], e1: [70, 54], a1: [76, 66], e2: [50, 54], a2: [44, 66] },
      { h: [60, 20], n: [60, 32], p: [60, 62], k1: [63, 84], f1: [63, 104], k2: [57, 84], f2: [57, 104], e1: [70, 48], a1: [76, 60], e2: [50, 48], a2: [44, 60] }] },
    bench: { dur: 2.4, eq: 'bench', ground: 112, poses: [
      { h: [97, 74], n: [86, 78], p: [48, 80], k1: [28, 84], f1: [24, 112], k2: [30, 85], f2: [27, 112], e1: [86, 62], a1: [86, 46], e2: [84, 62], a2: [84, 46] },
      { h: [97, 74], n: [86, 78], p: [48, 80], k1: [28, 84], f1: [24, 112], k2: [30, 85], f2: [27, 112], e1: [74, 88], a1: [84, 70], e2: [72, 88], a2: [82, 70] }] },
    pulldown: { dur: 2.4, eq: 'cable', ground: 112, poses: [
      { h: [56, 38], n: [54, 50], p: [50, 82], k1: [74, 82], f1: [74, 110], k2: [72, 83], f2: [72, 110], e1: [60, 34], a1: [62, 18], e2: [58, 34], a2: [60, 18] },
      { h: [58, 38], n: [55, 50], p: [50, 82], k1: [74, 82], f1: [74, 110], k2: [72, 83], f2: [72, 110], e1: [48, 66], a1: [58, 54], e2: [46, 66], a2: [56, 54] }] },
    legpress: { dur: 2.6, eq: 'sled', ground: 112, poses: [
      { h: [24, 58], n: [32, 68], p: [52, 90], k1: [66, 62], f1: [84, 76], k2: [68, 63], f2: [86, 77], e1: [44, 86], a1: [54, 92], e2: [43, 87], a2: [53, 93] },
      { h: [24, 58], n: [32, 68], p: [52, 90], k1: [76, 74], f1: [98, 64], k2: [78, 75], f2: [100, 65], e1: [44, 86], a1: [54, 92], e2: [43, 87], a2: [53, 93] }] },
    calf: { dur: 1.8, poses: [P({}), { h: [60, 20], n: [60, 32], p: [60, 62], k1: [62, 85], f1: [63, 110], k2: [58, 85], f2: [57, 110], e1: [62, 46], a1: [62, 60], e2: [58, 46], a2: [58, 60] }] },
    jack: { dur: 1.2, poses: [{ h: [60, 26], n: [60, 38], p: [60, 68], k1: [62, 90], f1: [63, 112], k2: [58, 90], f2: [57, 112], e1: [66, 52], a1: [68, 66], e2: [54, 52], a2: [52, 66] },
      { h: [60, 26], n: [60, 38], p: [60, 68], k1: [70, 90], f1: [78, 112], k2: [50, 90], f2: [42, 112], e1: [74, 28], a1: [82, 14], e2: [46, 28], a2: [38, 14] }] },
    climb: { dur: 1, ground: 100, poses: [plankHi, Object.assign({}, plankHi, { k1: [70, 90], f1: [58, 100] })] },
    walk: { dur: 1.4, poses: [{ h: [62, 26], n: [61, 38], p: [60, 68], k1: [68, 90], f1: [74, 112], k2: [54, 90], f2: [46, 112], e1: [54, 52], a1: [52, 66], e2: [68, 52], a2: [72, 64] },
      { h: [62, 26], n: [61, 38], p: [60, 68], k1: [54, 90], f1: [46, 112], k2: [68, 90], f2: [74, 112], e1: [68, 52], a1: [72, 64], e2: [54, 52], a2: [52, 66] }] },
    run: { dur: 0.8, poses: [{ h: [68, 28], n: [65, 40], p: [58, 68], k1: [74, 80], f1: [68, 100], k2: [50, 90], f2: [38, 104], e1: [54, 52], a1: [62, 62], e2: [74, 50], a2: [80, 40] },
      { h: [68, 30], n: [65, 42], p: [58, 70], k1: [50, 90], f1: [38, 104], k2: [74, 80], f2: [68, 100], e1: [74, 50], a1: [80, 40], e2: [54, 52], a2: [62, 62] }] },
    swim: { dur: 1.6, ground: 0, poses: [
      { h: [104, 62], n: [92, 64], p: [58, 68], k1: [38, 66], f1: [18, 62], k2: [38, 70], f2: [18, 74], e1: [104, 54], a1: [116, 52], e2: [80, 74], a2: [66, 78] },
      { h: [104, 62], n: [92, 64], p: [58, 68], k1: [38, 70], f1: [18, 74], k2: [38, 66], f2: [18, 62], e1: [80, 74], a1: [66, 78], e2: [104, 54], a2: [116, 52] }] },
    cycle: { dur: 1.2, bike: true, poses: [0, 1, 2, 3].map(i => {
      const ang = i * Math.PI / 2, cx = 62, cy = 92, r = 9;
      const f1 = [cx + r * Math.cos(ang), cy + r * Math.sin(ang)], f2 = [cx - r * Math.cos(ang), cy - r * Math.sin(ang)];
      const knee = f => [f[0] + 10, f[1] - 16];
      return { h: [84, 34], n: [76, 44], p: [52, 64], k1: knee(f1), f1, k2: knee(f2), f2, e1: [84, 52], a1: [94, 58], e2: [82, 53], a2: [92, 59] };
    }) }
  };
  FP.EX_FIG = {
    legpress: 'legpress', gobsquat: 'squat', bbsquat: 'squat', bwsquat: 'squat', sitstand: 'squat', splitsq: 'lunge', pistol: 'squat', sqreach: 'squat', burpee: 'squat',
    rdl: 'hinge', dbbench: 'bench', wallpush: 'pushup', inclpush: 'pushup', pushup: 'pushup', archer: 'pushup', bandpress: 'pushup', dips: 'press',
    latpd: 'pulldown', dbrow: 'row', cablerow: 'row', invrow: 'row', pullup: 'pulldown', negpull: 'pulldown', bandrow: 'row',
    ohp: 'press', pike: 'press', hswall: 'press', latraise: 'press', lunge: 'lunge', stepup: 'lunge', hipthrust: 'bridge', bridge: 'bridge',
    plank: 'plank', sidepl: 'plank', hollow: 'core', lsit: 'plank', deadbug: 'core', birddog: 'core', calf: 'calf', mclimb: 'climb', jacks: 'jack', stepjack: 'jack', march: 'walk', hundred: 'core', rollup: 'core', sglegst: 'core', legcircle: 'core', swimming: 'plank', sidekick: 'core', saw: 'core', teaser: 'core',
    situp: 'core', flutter: 'core', crunch: 'core', bearcrawl: 'climb', highknee: 'run', armcircle: 'jack', catcow: 'core', childpose: 'core', hamstr: 'hinge', hipflex: 'lunge', quadst: 'calf', chestst: 'calf',
    clam: 'bridge', wallsit: 'squat', quadext: 'core', bandpull: 'row', extrot: 'row', nfpress: 'bench'
  };
  // What each exercise holds: db dumbbell, bar barbell plate
  const HOLD = { gobsquat: 'db', rdl: 'db', dbbench: 'db', dbrow: 'db', ohp: 'db', latraise: 'db', bbsquat: 'bar' };
  // Highlighted muscles per movement: [segment, from, to] along a body part, or [joint] for round muscles
  const MUS = {
    squat: [['p', 'k1', .5, .92], ['glute'], ['p', 'k2', .5, .92]], lunge: [['p', 'k1', .5, .92], ['glute'], ['p', 'k2', .5, .92]], legpress: [['p', 'k1', .5, .92], ['glute'], ['p', 'k2', .5, .92]],
    hinge: [['glute'], ['p', 'k1', .5, .9], ['n', 'p', .6, .95]], bridge: [['glute'], ['p', 'k1', .5, .88]],
    bench: [['n', 'p', .05, .38], ['n', 'e1', .1, .9], ['delt']], pushup: [['n', 'p', .05, .38], ['n', 'e1', .1, .9], ['delt']],
    row: [['n', 'p', .1, .62], ['n', 'e1', .15, .9]], pulldown: [['n', 'p', .1, .62], ['n', 'e1', .15, .9]],
    press: [['delt'], ['n', 'e1', .15, .9], ['n', 'e2', .15, .9]], plank: [['n', 'p', .45, .92]], core: [['n', 'p', .45, .92]],
    calf: [['k1', 'f1', .1, .6], ['k2', 'f2', .1, .6]], climb: [['n', 'p', .45, .92], ['p', 'k1', .5, .92]],
    jack: [['p', 'k1', .5, .92], ['delt']], skip: [['k1', 'f1', .1, .6], ['k2', 'f2', .1, .6]],
    run: [['p', 'k1', .5, .92], ['k1', 'f1', .1, .6]], walk: [['p', 'k1', .5, .92]], cycle: [['p', 'k1', .5, .92], ['k1', 'f1', .1, .6]]
  };
  FP.FIG_MUSCLES = { squat: 'Quads, glutes', lunge: 'Quads, glutes, balance', legpress: 'Quads, glutes', hinge: 'Hamstrings, glutes, lower back', bridge: 'Glutes, hamstrings',
    bench: 'Chest, triceps, front shoulders', pushup: 'Chest, triceps, shoulders, core', row: 'Back (lats), biceps', pulldown: 'Back (lats), biceps', press: 'Shoulders, triceps',
    plank: 'Core', core: 'Core, deep abs', calf: 'Calves', climb: 'Core, legs, heart', jack: 'Whole body, heart', skip: 'Calves, heart', run: 'Legs, heart and lungs', walk: 'Legs, heart', cycle: 'Quads, heart and lungs' };

  const C = { skin: '#e0a27a', skin2: '#b9785a', line: '#2b1d16', shorts: '#2c3340', shorts2: '#1f242e', mus: '#e2553b', hair: '#2a2421', steel: '#6b7380', plate: '#2a2e35' };
  const W = { torso: 19, thigh: 13, shin: 9.5, upper: 9, fore: 7.5 };
  const r1 = v => Math.round(v * 10) / 10;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  FP.figure = (name, label, exId) => {
    const f = F[name] || F.walk;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const poses = f.poses.length === 2 ? [f.poses[0], f.poses[1], f.poses[0]] : f.poses.concat([f.poses[0]]);
    const kt = poses.map((_, i) => r1(i / (poses.length - 1))).join(';');
    const spl = poses.slice(1).map(() => '.45 0 .55 1').join(';');
    const an = (attr, vals) => still ? '' : `<animate attributeName="${attr}" values="${vals.join(';')}" keyTimes="${kt}" calcMode="spline" keySplines="${spl}" dur="${f.dur}s" repeatCount="indefinite"/>`;
    const p0 = f.poses[0];
    // a segment between two (possibly interpolated) points, animated across poses
    const seg = (A, B, color, w, t0 = 0, t1 = 1, extra = '') => {
      const pa = q => lerp(q[A], q[B], t0), pb = q => lerp(q[A], q[B], t1);
      return `<line x1="${r1(pa(p0)[0])}" y1="${r1(pa(p0)[1])}" x2="${r1(pb(p0)[0])}" y2="${r1(pb(p0)[1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${extra}>${an('x1', poses.map(q => r1(pa(q)[0])))}${an('y1', poses.map(q => r1(pa(q)[1])))}${an('x2', poses.map(q => r1(pb(q)[0])))}${an('y2', poses.map(q => r1(pb(q)[1])))}</line>`;
    };
    const dot = (getter, r, color, extra = '') => `<circle r="${r}" cx="${r1(getter(p0)[0])}" cy="${r1(getter(p0)[1])}" fill="${color}"${extra}>${an('cx', poses.map(q => r1(getter(q)[0])))}${an('cy', poses.map(q => r1(getter(q)[1])))}</circle>`;
    const limb = (A, B, w, far) => seg(A, B, C.line, w + 2.6) + seg(A, B, far ? C.skin2 : C.skin, w);
    const ground = f.ground || 112;
    // equipment behind the body
    let back = '';
    if (f.eq === 'bench') back += `<rect x="30" y="84" width="72" height="7" rx="3" fill="${C.plate}"/><rect x="40" y="91" width="4" height="21" fill="${C.steel}"/><rect x="88" y="91" width="4" height="21" fill="${C.steel}"/><path d="M104 112 V30 M110 112 V30 M104 44 h10" stroke="#9aa1aa" stroke-width="3" fill="none"/>`;
    if (f.eq === 'cable') back += `<path d="M30 112 V4 H92" stroke="#9aa1aa" stroke-width="3" fill="none"/><rect x="38" y="84" width="30" height="6" rx="3" fill="${C.plate}"/><rect x="66" y="74" width="16" height="7" rx="3" fill="${C.plate}"/>`;
    if (f.eq === 'sled') back += `<path d="M14 66 L40 100 L64 100" stroke="${C.plate}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M60 104 L112 40" stroke="#9aa1aa" stroke-width="4"/>`;
    const bike = f.bike ? `<g stroke="#8a919b" stroke-width="3" fill="none"><circle cx="30" cy="96" r="15"/><circle cx="96" cy="96" r="15"/><path d="M30 96 L52 64 L62 92 L30 96 M52 64 L88 56 L96 96 M62 92 L88 56 M48 62 L58 62 M88 56 L92 50"/></g>` : '';
    // body: far side, torso, near side
    let body = limb('p', 'k2', W.thigh, 1) + limb('k2', 'f2', W.shin, 1) + limb('n', 'e2', W.upper, 1) + limb('e2', 'a2', W.fore, 1);
    body += seg('n', 'p', C.line, W.torso + 2.6) + seg('n', 'p', C.skin, W.torso);
    body += seg('n', 'p', C.shorts, W.torso, .82, 1) + seg('p', 'k2', C.shorts2, W.thigh, 0, .45);
    body += limb('p', 'k1', W.thigh, 0) + seg('p', 'k1', C.shorts, W.thigh, 0, .48) + limb('k1', 'f1', W.shin, 0);
    // highlighted muscles
    const mus = (MUS[name] || []).map(m => m[0] === 'glute' ? dot(q => lerp(q.p, q.n, .06), 7, C.mus, ' opacity=".9"')
      : m[0] === 'delt' ? dot(q => lerp(q.n, q.e1, .12), 6, C.mus, ' opacity=".9"')
      : seg(m[0], m[1], C.mus, (m[0] === 'n' && m[1] === 'p' ? W.torso : m[0] === 'p' ? W.thigh : m[0][0] === 'k' ? W.shin : W.upper) - 3.5, m[2], m[3], ' opacity=".9"')).join('');
    const arms = limb('n', 'e1', W.upper, 0) + limb('e1', 'a1', W.fore, 0);
    const head = dot(q => q.h, 9.5, C.line) + dot(q => q.h, 8, C.skin) + dot(q => [q.h[0] - 1, q.h[1] - 3], 6, C.hair);
    // weights in the hands
    const hold = HOLD[exId] || (f.weight ? 'db' : '');
    const wt = hold === 'db' ? `<g>${dot(q => [q.a1[0] - 6, q.a1[1]], 4.5, C.plate)}${dot(q => [q.a1[0] + 6, q.a1[1]], 4.5, C.plate)}${seg('a1', 'a1', C.steel, 3)}</g>`
      : (hold === 'bar' || name === 'bench' && exId !== 'dbbench') ? dot(q => q.a1, 12, C.plate) + dot(q => q.a1, 3, C.steel) : '';
    const rope = f.rope ? `<path d="M44 66 Q60 120 76 66" fill="none" stroke="#e2553b" stroke-width="2.5">${still ? '' : `<animate attributeName="d" values="M44 66 Q60 122 76 66;M44 62 Q60 -8 76 62;M44 66 Q60 122 76 66" dur="${f.dur}s" repeatCount="indefinite"/>`}</path>` : '';
    const cableLine = f.eq === 'cable' ? `<line x1="${p0.a1[0]}" y1="${p0.a1[1]}" x2="62" y2="4" stroke="#8a919b" stroke-width="1.5">${an('x1', poses.map(q => q.a1[0]))}${an('y1', poses.map(q => q.a1[1]))}</line>` + seg('a1', 'a2', '#6b7380', 3) : '';
    const plateSled = f.eq === 'sled' ? `<line x1="${p0.f1[0] + 3}" y1="${p0.f1[1] - 14}" x2="${p0.f1[0] + 10}" y2="${p0.f1[1] + 6}" stroke="${C.plate}" stroke-width="5" stroke-linecap="round">${an('x1', poses.map(q => q.f1[0] + 3))}${an('y1', poses.map(q => q.f1[1] - 14))}${an('x2', poses.map(q => q.f1[0] + 10))}${an('y2', poses.map(q => q.f1[1] + 6))}</line>` : '';
    return `<svg class="figsvg" viewBox="0 0 120 120" role="img" aria-label="${label || name} demonstration${FP.FIG_MUSCLES[name] ? ', works ' + FP.FIG_MUSCLES[name].toLowerCase() : ''}">
      <ellipse cx="60" cy="${ground + 2}" rx="52" ry="4" fill="rgba(0,0,0,.08)"/>${back}${bike}${cableLine}${body}${mus}${arms}${head}${wt}${plateSled}${rope}</svg>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
