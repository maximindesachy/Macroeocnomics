export const MINSKY_DEFAULTS = {
  aversion: 1.5,
  kappa: 0.5,
  i: 1,
  scenario: 'calme',
};

const T = 30;

export function minskySolve(p) {
  const euphorie = p.scenario === 'euphorie' || p.scenario === 'pldr';
  const pldr = p.scenario === 'pldr';

  let P = 100;
  let L = 100;
  let g = 1.5;
  let dP = 1.5;
  let conf = 0;
  let crashed = false;
  let crashT = null;

  const path = [];
  let peakP = 100;
  let peakL = 100;
  let gMin = g;
  let pMin = 100;

  for (let t = 0; t <= T; t++) {
    const service = (L * (0.5 * p.i + 4)) / 100;
    const couverture = (5 + g) / service;
    const regime = couverture >= 1.5 ? 'hedge' : couverture >= 1 ? 'speculatif' : 'ponzi';
    path.push({ step: t, P: +P.toFixed(1), L: +L.toFixed(1), g: +g.toFixed(2), regime, crashed });
    peakP = Math.max(peakP, P);
    peakL = Math.max(peakL, L);
    gMin = Math.min(gMin, g);
    pMin = Math.min(pMin, P);

    if (euphorie && !crashed) conf = Math.min(6, conf + 0.45);
    const aEff = Math.max(0.15, p.aversion - conf);

    let credit;
    let dPnext;
    let gNext;

    if (!crashed && service > 5 + g) {
      crashed = true;
      crashT = t;
      credit = pldr ? -1 : -4.5;
      dPnext = pldr ? -12 : -25;
      gNext = pldr ? -1.5 : -3.2;
    } else if (!crashed) {
      credit = 1.2 * p.kappa * Math.max(0, dP - 1.2) + (2.4 - 1.2 * p.i) - 0.9 * aEff - 0.01 * Math.max(0, L - 100);
      dPnext = 0.2 + 0.5 * g + 0.7 * credit - 0.35 * p.i;
      gNext = 1 + 1.2 * credit - 0.04 * Math.max(0, L - 110);
    } else {
      credit = Math.max(Math.min(p.kappa * Math.max(0, dP) + (1.8 - 1.2 * p.i) - 0.9 * aEff, -2), pldr ? -1.2 : -4);
      gNext = g + (pldr ? 0.45 : 0.28) * ((pldr ? 1.3 : 0.6) - g);
      dPnext = 0.1 + 0.4 * gNext + 0.15 * credit + (pldr ? 0.3 : 0);
    }

    P = P * (1 + dPnext / 100);
    L = Math.max(55, L + (crashed ? credit * 1.2 - 1.2 : credit * 4));
    g = gNext;
    dP = dPnext;
  }

  const last = path[T];
  return {
    path, T, crashT, pldr, euphorie,
    P: last.P, L: last.L, g: last.g, regime: last.regime,
    peakP: +peakP.toFixed(1), peakL: +peakL.toFixed(1), gMin: +gMin.toFixed(2), pMin: +pMin.toFixed(1),
  };
}

export function applyShockMinsky(p, type) {
  const next = { ...p };
  if (type === 'euphorie') next.scenario = 'euphorie';
  if (type === 'pldr') next.scenario = 'pldr';
  return next;
}

const f1 = (v) => v.toFixed(1).replace('.', ',');
const f2 = (v) => v.toFixed(2).replace('.', ',');
const regimeFr = (r) => (r === 'hedge' ? 'couverture (hedge)' : r === 'speculatif' ? 'spéculatif' : 'Ponzi');

function buildMinsky(shock, p) {
  const s = minskySolve(p);
  const base = minskySolve({ ...MINSKY_DEFAULTS });
  const steps = [];

  if (!shock) {
    return {
      resume: `Régime ${regimeFr(s.regime)} : P = ${f1(s.P)}, levier L = ${f1(s.L)} %, croissance g = ${f2(s.g)} %. Lancement stable — le choc « euphorie financière » montre comment la stabilité elle-même fait glisser l'économie vers le Ponzi et le krach endogène.`,
      steps: [
        { titre: 'La classification de Minsky', texte: `Trois régimes de financement : hedge (les profits couvrent intérêts + principal), spéculatif (les profits couvrent les intérêts seulement), Ponzi (il faut emprunter pour payer les intérêts). Ici : couverture = (5 + g) / [L·(${f2(0.5 * p.i + 4)}/100)] = ${f2((5 + s.g) / ((s.L * (0.5 * p.i + 4)) / 100))} → régime ${regimeFr(s.regime)}.` },
        { titre: "« La stabilité est déstabilisante »", texte: `Plus la conjoncture est calme, plus les prêteurs abaissent leur aversion au risque (a = ${f2(p.aversion)}) et relâchent les standards de crédit : le crédit afflue, les actifs montent, le levier s'accumule — jusqu'à ce que le service de la dette dépasse les cash-flows. C'est l'hypothèse d'instabilité financière (Minsky 1986, Kindleberger 1978).` },
      ],
    };
  }

  const nom = shock === 'euphorie' ? 'euphorie financière (calme prolongé)' : 'intervention du prêteur en dernier ressort';

  steps.push({
    titre: "1. Effet d'impact (le crédit nourrit les actifs)",
    texte: `Le calme prolongé fait fondre l'aversion effective (a : ${f2(p.aversion)} → ${f2(Math.max(0.15, p.aversion - 5))}) : le flux de crédit devient ${s.euphorie ? 'croissant' : 'stable'} et alimente le prix des actifs via la réflexivité (κ = ${f2(p.kappa)}) : P : ${f1(base.peakP)} → ${f1(s.peakP)} à la veille du retournement, L : ${f1(base.peakL)} → ${f1(s.peakL)} %.`,
  });
  steps.push({
    titre: '2. Déséquilibre (glissement Hedge → spéculatif → Ponzi)',
    texte: `Le levier s'accumule alors que rien ne change dans l'économie réelle : la couverture cash-flow/service de la dette tombe sous 1,5 (spéculatif) puis sous 1 (Ponzi : il faut emprunter pour payer les intérêts).${s.crashT !== null ? ` Le point de rupture arrive en période ${s.crashT} : le service de la dette (${f1((s.peakL * (0.5 * p.i + 4)) / 100)}) dépasse le cash-flow.` : ' La trajectoire reste sous le seuil de rupture sur 30 périodes — augmentez κ ou baissez l\u2019aversion pour voir le krach.'}`,
  });
  steps.push({
    titre: '3. Mécanisme d\u2019ajustement (le Moment Minsky)',
    texte: s.crashT !== null
      ? `Krach endogène — aucune news extérieure : les premiers vendeurs (ceux qui doivent rembourser) font chuter P de ${f1(s.peakP)} à ${f1(s.pMin)} (${s.pldr ? '−12 % amorti par la banque centrale' : '−25 %'}), le crédit se retourne (credit crunch), g plonge à ${f2(s.gMin)} %. La chute des actifs réduit le collatéral, qui réduit le crédit, qui réduit les actifs : boucle réflexive descendante — l'inverse exact de la bulle.`
      : 'Pas de retournement sur l\u2019horizon : la spirale spéculative ne s\u2019est pas encore retournée contre elle-même.',
  });
  steps.push({
    titre: '4. Nouvel équilibre',
    texte: s.crashT === null
      ? `Fin d'horizon : P = ${f1(s.P)}, L = ${f1(s.L)} %, g = ${f2(s.g)} %.`
      : s.pldr
      ? `Après intervention : P se stabilise (${f1(s.P)}), la récession est amortie (g ≥ ${f2(s.gMin)} %), mais le levier reste élevé (L = ${f1(s.L)} %) : les dettes privées ont été socialisées. C'est le dilemme du prêteur en dernier ressort (Bagehot, Minsky 1986) : éviter la dépression sans créer l'aléa moral qui prépare la prochaine bulle.`
      : `Déleveraging prolongé : P = ${f1(s.P)}, L redescend lentement (${f1(s.L)} %), g se rétabit vers ${f2(s.g)} %. L'économie rejoue la séquence de 2008 : krach endogène, puis désendettement privatif long et douloureux — d'où l'argument pour la relance publique (voir Récession de bilan).`,
  });

  return {
    resume: `Choc : ${nom} — ${s.crashT !== null ? `« Moment Minsky » en période ${s.crashT} : P ${f1(s.peakP)} → ${f1(s.pMin)}, g min ${f2(s.gMin)} %, levier max ${f1(s.peakL)} %.` : 'dérive progressive vers le spéculatif.'}`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'euphorie', label: 'Période de calme prolongé', sub: 'euphorie → Ponzi → krach endogène', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  { type: 'pldr', label: 'Prêteur en dernier ressort', sub: "la banque centrale amortit le krach", color: 'border-sky-600/60 bg-sky-600/20 text-sky-200' },
];

export const SLIDERS = [
  { key: 'aversion', label: 'Aversion initiale au risque a', min: 0.5, max: 3, step: 0.1, format: (v) => v.toFixed(1).replace('.', ','),
    hint: 'Plus a est faible, plus le crédit afflue dès le départ', full: false },
  { key: 'kappa', label: 'Réflexivité κ (crédit ↔ prix des actifs)', min: 0, max: 1, step: 0.05, format: (v) => v.toFixed(2).replace('.', ','),
    hint: 'La hausse des actifs relâche le collatéral et nourrit le crédit', full: false },
  { key: 'i', label: "Taux d'intérêt directeur i", min: 0, max: 5, step: 0.25, format: (v) => `${v.toFixed(2).replace('.', ',')} %`,
    hint: 'Un i bas réduit le service de la dette et retarde — mais ne neutralise pas — le krach', full: false },
];

export const DEBATES = [
  { school: 'Hypothèse d\u2019efficience des marchés', authors: 'Eugene Fama (1970)', stance: 'Les prix des actifs reflètent les fondamentaux : une bulle ne peut être identifiée ex ante, et le krach résulte d\u2019un choc réel imprévisible, pas d\u2019une dynamique interne.', mechanism: 'Si les marchés sont efficients, le levier et les prix ne peuvent dévier durablement des fondamentaux ; les régulations macroprudentielles sont inutiles, voire nuisibles.' },
  { school: 'Cycles financiers endogènes', authors: 'Hyman Minsky (1986), Charles Kindleberger (1978)', stance: 'La finance est intrinsèquement instable : le calme prolongé fait migrer les structures de financement du hedge vers le spéculatif puis le Ponzi, jusqu\u2019au krach endogène (« Moment Minsky »).', mechanism: 'La stabilité modifie le comportement des banques et des emprunteurs (aversion au risque endogène) ; le retournement naît de l\u2019accumulation de fragilité, pas d\u2019un choc exogène.' },
  { school: 'Réflexivité', authors: 'George Soros (1987)', stance: 'Les prix des actifs ne reflètent pas passivement les fondamentaux : ils les modifient (le collatéral ouvre le crédit, le crédit porte les prix). Les bulles sont logiques, pas des « anomalies ».', mechanism: 'Boucle réflexive : hausse des prix → collatéral → crédit → demande d\u2019actifs → hausse des prix ; la même boucle s\u2019inverse au retournement, d\u2019où l\u2019asymétrie lente-montée / rapide-casse.' },
];

export function dyn(params, solve) {
  return {
    data: solve.path.map((d) => ({ step: d.step, a: d.P, b: d.L })),
    config: {
      aName: "Prix des actifs P (indice)", aColor: '#38bdf8', aPad: 15,
      bName: 'Levier privé L (%)', bColor: '#fbbf24', bPad: 25,
      caption: solve.crashT !== null
        ? `Krach endogène en période ${solve.crashT} : la boucle crédit-collatéral s'inverse (Moment Minsky)`
        : 'Pas de retournement sur 30 périodes : augmentez la réflexivité ou baissez l\u2019aversion',
    },
  };
}

export default {
  key: 'minsky',
  label: 'Cycle de Minsky',
  sub: 'Instabilité financière endogène',
  defaults: MINSKY_DEFAULTS,
  solve: minskySolve,
  applyShock: applyShockMinsky,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildMinsky,
  dyn,
};
