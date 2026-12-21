/* FitPath muscle map: front and back body with the muscles an exercise works.
   Primary muscles in red, helper muscles in orange. Original drawing. */
(function (G) {
  const FP = G.FP = G.FP || {};
  FP.MUSCLE_NAMES = { chest: 'Chest', delts: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', abs: 'Abs', obliques: 'Obliques',
    quads: 'Quads', hamstrings: 'Hamstrings', glutes: 'Glutes', calves: 'Calves', lats: 'Lats', traps: 'Traps', lowerback: 'Lower back' };
  const M = (p, s) => ({ p, s });
  const LEGS = M(['quads', 'glutes'], ['hamstrings', 'lowerback']);
  const PUSH = M(['chest'], ['delts', 'triceps']);
  const PULL = M(['lats'], ['biceps', 'forearms', 'traps']);
  FP.EX_MUSCLES = {
    legpress: M(['quads', 'glutes'], ['hamstrings', 'calves']), gobsquat: LEGS, bbsquat: LEGS, bwsquat: LEGS, sitstand: LEGS, pistol: LEGS, sqreach: M(['quads', 'glutes'], ['delts']),
    splitsq: M(['quads', 'glutes'], ['hamstrings', 'calves']), lunge: M(['quads', 'glutes'], ['hamstrings', 'calves']), stepup: M(['quads', 'glutes'], ['hamstrings', 'calves']),
    rdl: M(['hamstrings', 'glutes'], ['lowerback', 'forearms']),
    dbbench: PUSH, bandpress: PUSH, pushup: M(['chest'], ['delts', 'triceps', 'abs']), inclpush: M(['chest'], ['delts', 'triceps', 'abs']), wallpush: PUSH, archer: M(['chest'], ['delts', 'triceps', 'abs']),
    dips: M(['triceps', 'chest'], ['delts']),
    latpd: PULL, pullup: PULL, negpull: PULL,
    dbrow: M(['lats', 'traps'], ['biceps', 'delts', 'forearms']), cablerow: M(['lats', 'traps'], ['biceps', 'delts']), invrow: M(['lats', 'traps'], ['biceps', 'abs']), bandrow: M(['lats', 'traps'], ['biceps', 'delts']),
    ohp: M(['delts'], ['triceps', 'traps']), pike: M(['delts'], ['triceps', 'traps']), hswall: M(['delts'], ['triceps', 'traps', 'abs']), latraise: M(['delts'], ['traps']),
    hipthrust: M(['glutes'], ['hamstrings', 'quads']), bridge: M(['glutes'], ['hamstrings', 'lowerback']),
    plank: M(['abs'], ['obliques', 'delts']), sidepl: M(['obliques'], ['abs', 'delts']), hollow: M(['abs'], ['obliques']), lsit: M(['abs'], ['triceps', 'quads']), deadbug: M(['abs'], ['obliques']),
    birddog: M(['lowerback', 'glutes'], ['abs']), calf: M(['calves'], []), mclimb: M(['abs'], ['quads', 'delts']),
    jacks: M(['calves', 'quads'], ['delts']), stepjack: M(['quads'], ['delts', 'calves']), burpee: M(['quads', 'chest'], ['delts', 'abs', 'calves']), march: M(['quads'], ['calves']),
    hundred: M(['abs'], ['obliques', 'delts']), rollup: M(['abs'], ['obliques', 'hamstrings']), sglegst: M(['abs'], ['obliques', 'quads']), legcircle: M(['abs'], ['quads', 'glutes']),
    swimming: M(['lowerback', 'glutes'], ['delts', 'hamstrings']), sidekick: M(['glutes'], ['obliques']), saw: M(['obliques'], ['hamstrings', 'lowerback']), teaser: M(['abs'], ['obliques', 'quads']),
    situp: M(['abs'], ['obliques']), flutter: M(['abs'], ['quads']), crunch: M(['abs'], []), bearcrawl: M(['delts', 'abs'], ['quads', 'triceps']), highknee: M(['quads', 'calves'], ['abs']),
    armcircle: M(['delts'], []), catcow: M(['lowerback'], ['abs']), childpose: M(['lowerback', 'lats'], []), hamstr: M(['hamstrings'], ['lowerback']), hipflex: M(['quads'], ['abs']),
    quadst: M(['quads'], []), chestst: M(['chest'], ['delts']), swim: M(['lats', 'delts'], ['abs', 'triceps', 'quads']),
    clam: M(['glutes'], []), wallsit: M(['quads'], ['glutes']), quadext: M(['glutes'], ['hamstrings', 'lowerback']),
    bandpull: M(['traps', 'delts'], []), extrot: M(['delts'], []), nfpress: PUSH,
    // cardio modes
    run: M(['quads', 'hamstrings', 'calves'], ['glutes', 'abs']), walk: M(['quads', 'calves'], ['glutes', 'hamstrings']), cycle: M(['quads', 'glutes'], ['calves', 'hamstrings']),
    skip: M(['calves'], ['quads', 'delts', 'forearms'])
  };
  FP.musclesOf = id => FP.EX_MUSCLES[id] || null;
  FP.worksText = id => { const m = FP.musclesOf(id); if (!m) return ''; return m.p.concat(m.s).map(k => FP.MUSCLE_NAMES[k]).join(', '); };

  // Shapes per muscle, drawn for a body centred on x = c. Front view uses f, back view uses b.
  const sym = (fn) => c => fn(c, 1) + fn(c, -1);
  const E = (cx, cy, rx, ry, rot) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
  const SH = {
    f: {
      traps: sym((c, s) => `<path d="M${c + s * 5} 30 L${c + s * 15} 35 L${c + s * 6} 37 Z"/>`),
      delts: sym((c, s) => E(c + s * 24, 41, 6.5, 7.5, s * 15)),
      chest: sym((c, s) => `<path d="M${c + s * 1.5} 42 Q${c + s * 19} 38 ${c + s * 20} 48 Q${c + s * 17} 58 ${c + s * 1.5} 56 Z"/>`),
      biceps: sym((c, s) => E(c + s * 28, 59, 4.3, 9.5, s * 10)),
      forearms: sym((c, s) => E(c + s * 32, 83, 3.8, 11.5, s * 8)),
      abs: c => [62, 73, 84].map(y => `<rect x="${c - 7.5}" y="${y}" width="6.8" height="9" rx="2"/><rect x="${c + 0.7}" y="${y}" width="6.8" height="9" rx="2"/>`).join(''),
      obliques: sym((c, s) => E(c + s * 14, 79, 3.6, 12, s * -6)),
      quads: sym((c, s) => E(c + s * 10.5, 138, 7.8, 22, s * -4)),
      calves: sym((c, s) => E(c + s * 10.5, 185, 4.6, 14))
    },
    b: {
      traps: c => `<path d="M${c} 29 L${c + 15} 37 L${c} 62 L${c - 15} 37 Z"/>`,
      delts: sym((c, s) => E(c + s * 24, 41, 6.5, 7.5, s * 15)),
      lats: sym((c, s) => `<path d="M${c + s * 6} 48 L${c + s * 20} 46 Q${c + s * 20} 70 ${c + s * 14} 88 L${c + s * 6} 92 Z"/>`),
      triceps: sym((c, s) => E(c + s * 28, 59, 4.3, 9.5, s * 10)),
      forearms: sym((c, s) => E(c + s * 32, 83, 3.8, 11.5, s * 8)),
      lowerback: c => `<rect x="${c - 6}" y="${82}" width="12" height="20" rx="4"/>`,
      glutes: sym((c, s) => E(c + s * 8.5, 115, 9, 8.5)),
      hamstrings: sym((c, s) => E(c + s * 10.5, 143, 7.2, 19, s * -3)),
      calves: sym((c, s) => E(c + s * 10.5, 182, 6, 13))
    }
  };
  const body = c => `<circle cx="${c}" cy="16" r="10"/><rect x="${c - 4.5}" y="24" width="9" height="8" rx="3"/>
    <path d="M${c - 22} 34 Q${c} 28 ${c + 22} 34 L${c + 19} 66 L${c + 15} 100 L${c + 19} 114 L${c - 19} 114 L${c - 15} 100 L${c - 19} 66 Z"/>
    ${[1, -1].map(s => `${E(c + s * 27, 58, 6, 15, s * 10)}${E(c + s * 32, 83, 5, 14, s * 8)}<circle cx="${c + s * 35}" cy="${101}" r="4"/>${E(c + s * 10.5, 140, 9.5, 27, s * -4)}${E(c + s * 10.5, 186, 6.2, 21)}${E(c + s * 12, 209, 6, 3)}`).join('')}`;
  FP.muscleMap = (id, opts = {}) => {
    const m = FP.musclesOf(id) || { p: [], s: [] };
    const fill = k => m.p.includes(k) ? '#e2553b' : m.s.includes(k) ? '#f2a516' : null;
    const view = (v, c) => `<g style="fill:var(--mbody,#d9d5cd)">${body(c)}</g>` + Object.entries(SH[v]).map(([k, fn]) => `<g fill="${fill(k) || 'var(--mmus,#bdb7ac)'}"${fill(k) ? '' : ' opacity=".55"'}>${fn(c)}</g>`).join('');
    const names = opts.labels ? `<text x="50" y="228" text-anchor="middle" font-size="11" style="fill:var(--mute)">Front</text><text x="150" y="228" text-anchor="middle" font-size="11" style="fill:var(--mute)">Back</text>` : '';
    return `<svg class="mmap" viewBox="0 0 200 ${opts.labels ? 234 : 216}" role="img" aria-label="Muscles worked: ${FP.worksText(id) || 'not listed'}">${view('f', 50)}${view('b', 150)}${names}</svg>`;
  };
})(typeof window !== 'undefined' ? window : globalThis);
