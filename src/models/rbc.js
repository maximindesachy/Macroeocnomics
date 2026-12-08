import { solveLinear } from './linalg.js';

// Cycles réels (RBC) — Kydland & Prescott (1982) : IRF d'un choc technologique
// sur 25 trimestres, en écart relatif à l'état stationnaire (%).
export const RBC_DEFAULTS = {
  rho: 0.9,
  eta: 1.0,
  alpha: 0.33,
  choc: null,
};

const T = 25;
const DELTA = 0.025; // dépréciation trimestrielle
const WC = 0.75; // part de la consommation dans le PIB d'état stationnaire
const RBAR = 0.015; // taux réel d'état stationnaire (trimestriel)

export function rbcSolve(p) {
  const alpha = p.alpha;
  const betaEta = p.eta / (1 + p.eta);
  const g = (1 - alpha) * betaEta;
  const denom = 1 - g;

  const monet = p.choc === 'monetaire';
  const inactif = !p.choc || monet;
  const eps = p.choc === 'techNeg' ? -1 : 1;
  const a = (t) => (inactif ? 0 : eps * Math.pow(p.rho, t));

  // Formes linéaires (en écarts %) :
  // y_t = (a_t + α·k_t − g·c_t) / (1 − g)
  // n_t = β_η·(y_t − c_t)
  // i_t = (y_t − WC·c_t) / (1 − WC)

  if (monet) {
    const path = Array.from({ length: T + 1 }, (_, t) => ({ step: t, y: 0, c: 0, i: 0, n: 0, a: 0 }));
    return { path, T, monet, yMax: 0, cMax: 0, iMax: 0, nMax: 0, yEnd: 0, peakT: 0 };
  }

  // Inconnues : c_0..c_T (indices 0..T) et k_1..k_{T+1} (indices T+1..2T+1)
  const N = 2 * (T + 1);
  const ci = (t) => t;
  const ki = (t) => T + t; // k_t pour t = 1..T+1
  const A = Array.from({ length: N }, () => new Array(N).fill(0));
  const b = new Array(N).fill(0);
  let row = 0;

  const addEq = (pairs, rhs) => {
    pairs.forEach(([idx, v]) => { A[row][idx] += v; });
    b[row] = rhs;
    row++;
  };

  // Euler : c_{t+1} = c_t + RBAR·(y_t − k_t), pour t = 0..T−1
  // c_{t+1} + (−1 − RBAR·yc)·c_t + (−RBAR·yk)·k_t = −RBAR·a_t/denom
  // avec y_t − k_t = yk·k_t + yc·c_t + a_t/denom
  const yk = alpha / denom - 1;
  const yc = -g / denom;
  for (let t = 0; t < T; t++) {
    const pairs = [[ci(t + 1), 1], [ci(t), -1 - RBAR * yc]];
    if (t >= 1) pairs.push([ki(t), -RBAR * yk]);
    addEq(pairs, (-RBAR * a(t)) / denom);
  }

  // Accumulation : k_{t+1} = (1−δ)·k_t + δ·i_t, pour t = 0..T
  const iK = alpha / (denom * (1 - WC));
  const iC = -(g / denom + WC) / (denom * (1 - WC));
  for (let t = 0; t <= T; t++) {
    const pairs = [[ki(t + 1), 1]];
    if (t >= 1) pairs.push([ki(t), -(1 - DELTA) - DELTA * iK]);
    pairs.push([ci(t), -DELTA * iC]);
    addEq(pairs, (DELTA * a(t)) / (denom * (1 - WC)));
  }

  // Terminale : retour sur le sentier — taux de profit revenu à la normale : y_T = k_T
  addEq(
    [
      [ki(T), alpha / denom - 1],
      [ci(T), -g / denom],
    ],
    -a(T) / denom
  );

  const x = solveLinear(A, b);

  const path = [];
  let yMax = 0, cMax = 0, iMax = 0, nMax = 0, peakT = 0;
  for (let t = 0; t <= T; t++) {
    const k = t === 0 ? 0 : x[ki(t)];
    const c = x[ci(t)];
    const y = (a(t) + alpha * k - g * c) / denom;
    const n = betaEta * (y - c);
    const i = (y - WC * c) / (1 - WC);
    path.push({ step: t, y: +y.toFixed(2), c: +c.toFixed(2), i: +i.toFixed(2), n: +n.toFixed(2), a: +a(t).toFixed(2) });
    if (Math.abs(y) > Math.abs(yMax)) { yMax = y; peakT = t; }
    if (Math.abs(c) > Math.abs(cMax)) cMax = c;
    if (Math.abs(i) > Math.abs(iMax)) iMax = i;
    if (Math.abs(n) > Math.abs(nMax)) nMax = n;
  }

  return {
    path, T, monet: false,
    yMax: +yMax.toFixed(2), cMax: +cMax.toFixed(2), iMax: +iMax.toFixed(2), nMax: +nMax.toFixed(2),
    yEnd: path[T].y, peakT,
  };
}

export function applyShockRbc(p, type) {
  return { ...p, choc: type };
}

const f1 = (v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1).replace('.', ',');
const f2 = (v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2).replace('.', ',');

function buildRbc(shock, p) {
  const s = rbcSolve(p);
  const demo = rbcSolve({ ...p, choc: 'techPos' });

  if (!shock) {
    return {
      resume: `Aucun choc : toutes les variables sont à leur état stationnaire (0 %). À titre d'illustration, un choc technologique de +1 % (ρ = ${f2(p.rho)}) donnerait Y ${f1(demo.yMax)} % au pic (t=${demo.peakT}), I ${f1(demo.iMax)} % (volatil), C lissée ${f1(demo.cMax)} %, N ${f1(demo.nMax)} %. Choisissez un choc pour tracer les IRF.`,
      steps: [
        { titre: 'Le cœur du modèle RBC', texte: `Un seul choc réel — le PGF (productivité globale des facteurs) — entraîne toute la fluctuation : les agents optimisent (arbitrage consommation-loisirs avec élasticité de Frisch η = ${f2(p.eta)}, arbitrage intertemporel) et les marchés s'équilibrent en permanence. Capital : k' = (1−δ)k + i avec α = ${f2(p.alpha)} (part du capital).` },
        { titre: 'Comment lire les IRF', texte: `Chaque courbe est un écart relatif à l'état stationnaire (%). Testez le « choc monétaire expansif » : toutes les courbes restent strictement plates à 0 — dans ce cadre, la monnaie est neutre (super-neutralité) et seules les variables nominales bougent.` },
      ],
    };
  }

  if (shock === 'monetaire') {
    return {
      resume: "Neutralité de la monnaie : le choc monétaire expansif ne modifie aucune variable réelle — Y, C, I et N restent strictement à 0 % sur les 25 trimestres. Seuls les prix et les salaires nominaux s'ajusteraient.",
      steps: [
        { titre: "1. Effet d'impact (baisse du taux nominal de 100 pdb)", texte: "Dans ce modèle sans rigidité nominale, les prix et les salaires s'ajustent instantanément : la baisse du taux directeur se traduit terme à terme par une hausse de l'inflation anticipée, si bien que le taux réel r = i − π^e est inchangé." },
        { titre: '2. Déséquilibre (aucun)', texte: "Le taux réel d'équilibre ne bouge pas : ni la contrainte budgétaire intertemporelle des ménages, ni la décision d'investissement des entreprises (produit marginal = coût du capital réel) ne sont affectées. Pas de substitution intertemporelle, pas de demande additionnelle." },
        { titre: "3. Mécanisme d'ajustement (super-neutralité)", texte: "Y = C = I = N = 0 pour tout t : la monnaie est un voile. Les fluctuations ne peuvent venir que de chocs réels (technologie, préférences) — c'est la thèse RBC contre l'efficacité des politiques de demande." },
        { titre: '4. Nouvel équilibre', texte: "Identique à l'état initial. Comparez avec le choc technologique : seuls les chocs d'offre réels déplacent les agrégats dans ce paradigme — les Nouveaux Keynésiens objecteront les rigidités nominales (voir leurs débats ci-dessous)." },
      ],
    };
  }

  const pos = shock === 'techPos';
  const nom = pos ? 'choc technologique positif (+1 % PGF)' : 'choc technologique négatif (−1 % PGF)';
  const up = pos ? 'augmentent' : 'diminuent';
  const up2 = pos ? 'augmente' : 'baisse';

  const steps = [];
  steps.push({
    titre: "1. Effet d'impact (substitution intertemporelle du travail)",
    texte: `Le PGF ${up2} de 1 % puis revient au taux ρ = ${f2(p.rho)} (persistant). La productivité marginale du travail et du capital saute : le salaire réel suit, et l'arbitrage consommation-loisirs dépend de η = ${f2(p.eta)} : les heures travaillées ${up} de ${f1(s.nMax)} % — les agents offrent plus de travail quand il est mieux rémunéré (effet de substitution domine l'effet revenu).`,
  });
  steps.push({
    titre: '2. Déséquilibre (production vs demande)',
    texte: `La production ${up2} de ${f1(s.yMax)} % dès t=0 alors que la consommation, lissée par arbitrage intertemporel, ne bouge que de ${f1(s.cMax)} % : l'écart est absorbé par l'investissement, beaucoup plus volatil (${f1(s.iMax)} %) — c'est la volatilité relative I > Y > C, faits stylisés que le RBC reproduit naturellement.`,
  });
  steps.push({
    titre: "3. Mécanisme d'ajustement (accumulation du capital)",
    texte: `L'investissement accroît le capital (k' = (1−δ)k + i, δ = 2,5 %/trimestre) : la production suit un profil en cloche (pic t=${s.peakT}) et reste durablement décalée tant que le choc persiste. Le stock de capital modifié finit par ramener le taux de profit vers sa normale, ce qui freine l'investissement.`,
  });
  steps.push({
    titre: '4. Nouvel équilibre',
    texte: `Toutes les variables reviennent progressivement à 0 % (Y fin : ${f1(s.yEnd)} %) au rythme de la décroissance du choc (ρ^t) et de l'usure du capital. ${pos ? 'Pas de politique à mener : la fluctuation est la réponse optimale aux chocs de productivité (Kydland-Prescott).' : "Récession d'offre pure : sans rigidité nominale, ni relance monétaire ni budgétaire ne changent le potentiel — seul le temps (ou un choc positif) restaure la production."}`,
  });

  return {
    resume: `Choc : ${nom} — Y ${f1(s.yMax)} % (pic t=${s.peakT}), C ${f1(s.cMax)} % (lissée), I ${f1(s.iMax)} % (volatil), N ${f1(s.nMax)} % ; retour progressif à 0 au taux ρ.`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'techPos', label: 'Choc technologique positif', sub: '+1 % de PGF persistant', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'techNeg', label: 'Choc technologique négatif', sub: "−1 % de PGF : récession d'offre pure", color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  { type: 'monetaire', label: 'Choc monétaire expansif', sub: 'test de neutralité : tout reste plat', color: 'border-sky-600/60 bg-sky-600/20 text-sky-200' },
];

export const SLIDERS = [
  { key: 'rho', label: 'Persistance du choc technologique ρ', min: 0.5, max: 0.98, step: 0.01, format: (v) => v.toFixed(2).replace('.', ','),
    hint: 'Vitesse de décroissance du PGF : plus ρ est élevé, plus la fluctuation dure', full: false },
  { key: 'eta', label: "Élasticité de Frisch de l'offre de travail η", min: 0.2, max: 2, step: 0.05, format: (v) => v.toFixed(2).replace('.', ','),
    hint: 'Réactivité des heures travaillées au salaire réel', full: false },
  { key: 'alpha', label: 'Part du capital dans la valeur ajoutée α', min: 0.25, max: 0.45, step: 0.01, format: (v) => v.toFixed(2).replace('.', ','),
    hint: "Plus α est élevé, plus l'investissement répond et plus la fluctuation persiste", full: false },
];

export const DEBATES = [
  { school: 'Nouveaux Classiques / RBC', authors: 'Finn Kydland & Edward Prescott (1982)', stance: "Les fluctuations sont la réponse optimale d'agents optimisateurs à des chocs réels de productivité : pas de défaillance de marché à corriger, la politique de stabilisation est inutile voire nuisible.", mechanism: "Arbitrages intertemporels (travail, consommation, capital) parfaitement anticipés : les corrégularités (volatilité de I > Y > C, productivité procyclique) émergent de l'optimisation, sans aucune rigidité nominale." },
  { school: 'Nouveaux Keynésiens', authors: 'N. Gregory Mankiw, Michael Woodford', stance: 'Les chocs réels existent, mais les rigidités nominales (prix, salaires) font que des chocs de demande produisent aussi des fluctuations réelles : la politique monétaire stabilise l\'écart de production.', mechanism: 'Avec des prix rigides, un choc monétaire déplace Y et N (contradiction directe du test de neutralité ci-dessus) ; la NKPC et la règle de Taylor remplacent le monde walrassien (voir modèle TANK / HANK).' },
  { school: 'Post-Keynésiens', authors: 'Michal Kalecki, Joan Robinson, Steve Keen', stance: "Rejet de la fonction de production agrégée et du primat de l'offre : la demande effective détermine l'emploi et l'investissement ; la productivité mesurée est endogène (procyclique par utilisation des capacités), pas le moteur.", mechanism: "L'investissement dépend des anticipations de demande (principe d'efficacité), non d'un choc technologique exogène ; les récessions sont des déficiences de demande effective, pas des pauses de progrès technique." },
];

export function dyn(params, solve) {
  return {
    data: solve.path.map((d) => ({ step: d.step, a: d.y, b: d.i })),
    config: {
      aName: 'PIB Y (écart au SS, %)', aColor: '#38bdf8', aPad: 10,
      bName: 'Investissement I (écart, %)', bColor: '#fbbf24', bPad: 15,
      caption: solve.monet
        ? 'Test de neutralité : le choc monétaire laisse toutes les variables réelles strictement inchangées (super-neutralité)'
        : 'La volatilité de I dépasse celle de Y, elle-même supérieure à celle de C : les faits stylisés du cycle',
    },
  };
}

export default {
  key: 'rbc',
  label: 'Cycles réels (RBC)',
  sub: 'Kydland & Prescott — chocs technologiques',
  defaults: RBC_DEFAULTS,
  solve: rbcSolve,
  applyShock: applyShockRbc,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildRbc,
  dyn,
};
