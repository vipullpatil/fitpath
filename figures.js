/* FitPath exercise animations: original stick-figure illustrations drawn as animated SVG. */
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
    calf: { dur: 1.8, poses: [P({}), { h: [60, 20], n: [60, 32], p: [60, 62], k1: [62, 85], f1: [63, 110], k2: [58, 85], f2: [57, 110], e1: [62, 46], a1: [62, 60], e2: [58, 46], a2: [58, 60] }] },
    jack: { dur: 1.2, poses: [{ h: [60, 26], n: [60, 38], p: [60, 68], k1: [62, 90], f1: [63, 112], k2: [58, 90], f2: [57, 112], e1: [66, 52], a1: [68, 66], e2: [54, 52], a2: [52, 66] },
      { h: [60, 26], n: [60, 38], p: [60, 68], k1: [70, 90], f1: [78, 112], k2: [50, 90], f2: [42, 112], e1: [74, 28], a1: [82, 14], e2: [46, 28], a2: [38, 14] }] },
    climb: { dur: 1, ground: 100, poses: [plankHi, Object.assign({}, plankHi, { k1: [70, 90], f1: [58, 100] })] },
    walk: { dur: 1.4, poses: [{ h: [62, 26], n: [61, 38], p: [60, 68], k1: [68, 90], f1: [74, 112], k2: [54, 90], f2: [46, 112], e1: [54, 52], a1: [52, 66], e2: [68, 52], a2: [72, 64] },
      { h: [62, 26], n: [61, 38], p: [60, 68], k1: [54, 90], f1: [46, 112], k2: [68, 90], f2: [74, 112], e1: [68, 52], a1: [72, 64], e2: [54, 52], a2: [52, 66] }] },
    run: { dur: 0.8, poses: [{ h: [68, 28], n: [65, 40], p: [58, 68], k1: [74, 80], f1: [68, 100], k2: [50, 90], f2: [38, 104], e1: [54, 52], a1: [62, 62], e2: [74, 50], a2: [80, 40] },
      { h: [68, 30], n: [65, 42], p: [58, 70], k1: [50, 90], f1: [38, 104], k2: [74, 80], f2: [68, 100], e1: [74, 50], a1: [80, 40], e2: [54, 52], a2: [62, 62] }] },
    cycle: { dur: 1.2, bike: true, poses: [0, 1, 2, 3].map(i => {
      const ang = i * Math.PI / 2, cx = 62, cy = 92, r = 9;
      const f1 = [cx + r * Math.cos(ang), cy + r * Math.sin(ang)], f2 = [cx - r * Math.cos(ang), cy - r * Math.sin(ang)];
      const knee = f => [f[0] + 10, f[1] - 16];
      return { h: [84, 34], n: [76, 44], p: [52, 64], k1: knee(f1), f1, k2: knee(f2), f2, e1: [84, 52], a1: [94, 58], e2: [82, 53], a2: [92, 59] };
    }) }
  };
  FP.EX_FIG = {
    legpress: 'squat', gobsquat: 'squat', bbsquat: 'squat', bwsquat: 'squat', sitstand: 'squat', splitsq: 'lunge', pistol: 'squat', sqreach: 'squat', burpee: 'squat',
    rdl: 'hinge', dbbench: 'pushup', wallpush: 'pushup', inclpush: 'pushup', pushup: 'pushup', archer: 'pushup', bandpress: 'pushup', dips: 'press',
    latpd: 'row', dbrow: 'row', cablerow: 'row', invrow: 'row', pullup: 'row', negpull: 'row', bandrow: 'row',
    ohp: 'press', pike: 'press', hswall: 'press', latraise: 'press', lunge: 'lunge', stepup: 'lunge', hipthrust: 'bridge', bridge: 'bridge',
    plank: 'plank', sidepl: 'plank', hollow: 'core', lsit: 'plank', deadbug: 'core', birddog: 'core', calf: 'calf', mclimb: 'climb', jacks: 'jack', stepjack: 'jack', march: 'walk'
  };
  const SEG = [['n', 'p'], ['p', 'k2'], ['k2', 'f2'], ['n', 'e2'], ['e2', 'a2'], ['p', 'k1'], ['k1', 'f1'], ['n', 'e1'], ['e1', 'a1']];
  const r1 = v => Math.round(v * 10) / 10;
  FP.figure = (name, label) => {
    const f = F[name] || F.walk;
    const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const poses = f.poses.length === 2 ? [f.poses[0], f.poses[1], f.poses[0]] : f.poses.concat([f.poses[0]]);
    const kt = poses.map((_, i) => r1(i / (poses.length - 1))).join(';');
    const spl = poses.slice(1).map(() => '.45 0 .55 1').join(';');
    const an = (attr, vals) => still ? '' : `<animate attributeName="${attr}" values="${vals.join(';')}" keyTimes="${kt}" calcMode="spline" keySplines="${spl}" dur="${f.dur}s" repeatCount="indefinite"/>`;
    const p0 = f.poses[0];
    const line = ([a, b], far) => `<line x1="${p0[a][0]}" y1="${p0[a][1]}" x2="${p0[b][0]}" y2="${p0[b][1]}" style="stroke:${far ? 'var(--fig2)' : 'var(--fig)'}" stroke-width="${a === 'n' && b === 'p' ? 9 : 7}" stroke-linecap="round">${an('x1', poses.map(q => r1(q[a][0])))}${an('y1', poses.map(q => r1(q[a][1])))}${an('x2', poses.map(q => r1(q[b][0])))}${an('y2', poses.map(q => r1(q[b][1])))}</line>`;
    const ground = f.ground || 112;
    const bike = f.bike ? `<g style="stroke:var(--fig2)" stroke-width="3" fill="none"><circle cx="30" cy="96" r="15"/><circle cx="96" cy="96" r="15"/><path d="M30 96 L52 64 L62 92 L30 96 M52 64 L88 56 L96 96 M62 92 L88 56 M48 62 L58 62 M88 56 L92 50"/></g>` : '';
    const wt = f.weight ? `<rect x="${p0.a1[0] - 7}" y="${p0.a1[1] - 3}" width="14" height="6" rx="2" style="fill:var(--acc)">${an('x', poses.map(q => r1(q.a1[0] - 7)))}${an('y', poses.map(q => r1(q.a1[1] - 3)))}</rect>` : '';
    const rope = f.rope ? `<path d="M44 66 Q60 120 76 66" fill="none" style="stroke:var(--acc)" stroke-width="2.5">${still ? '' : `<animate attributeName="d" values="M44 66 Q60 122 76 66;M44 62 Q60 -8 76 62;M44 66 Q60 122 76 66" dur="${f.dur}s" repeatCount="indefinite"/>`}</path>` : '';
    return `<svg class="figsvg" viewBox="0 0 120 120" role="img" aria-label="${label || name} demonstration"><rect x="4" y="${ground}" width="112" height="3" rx="1.5" style="fill:var(--line)"/>${bike}
      ${SEG.slice(0, 5).map(s => line(s, true)).join('')}${SEG.slice(5).map(s => line(s, false)).join('')}
      <circle r="8" cx="${p0.h[0]}" cy="${p0.h[1]}" style="fill:var(--fig)">${an('cx', poses.map(q => r1(q.h[0])))}${an('cy', poses.map(q => r1(q.h[1])))}</circle>${wt}${rope}</svg>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
