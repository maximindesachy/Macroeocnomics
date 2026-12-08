// TANK / Tractable HANK (à la Bilbiie) — emboîtement RANK → TANK → HANK.
// Multiplicateur d'amplification borné : m = 1 / (1 − 0.85·λ − 0.25·σ) ∈ [1 ; 4.17].
// Décomposition de la consommation : canal direct (∝ 1−λ) et canal indirect (effet revenu, ∝ λ·m).
export const HANK_DEFAULTS = {
  lam: 0.3,
  sigma: 0.4,
  kappa: 0.15,
  phiPi: 1.5,
  choc: null,
};

const T = 20;
const BETA = 0.99;
const PERSIST = 0.7; // décroissance trimestrielle des chocs

export function hankSolve(p) {
  const m = 1 / (1 - 0.85 * p.lam - 0.25 * p.sigma);
  const partRicardienne = 1 - p.lam;
  const poids = partRicardienne + p.lam * m; // amplification de C relative au RANK

  const u = new Array(T + 1).fill(0); // composante exogène du taux (choc monétaire)
  const d = new Array(T + 1).fill(0); // impulsion de demande (transfert HtM, incertitude)
  if (p.choc === 'monetaire') for (let t = 0; t <= T; t++) u[t] = -Math.pow(PERSIST, t);
  if (p.choc === 'transfert') for (let t = 0; t <= T; t++) d[t] = p.lam * Math.pow(PERSIST, t);
  if (p.choc === 'incertitude') for (let t = 0; t <= T; t++) d[t] = -0.6 * p.sigma * Math.pow(PERSIST, t);

  // Point fixe : π → x (IS backward depuis x_{T+1} = 0) → C → π (NKPC backward depuis π_{T+1} = 0)
  let pi = new Array(T + 2).fill(0);
  let x = new Array(T + 2).fill(0);
  let c = new Array(T + 2).fill(0);

  for (let it = 0; it < 120; it++) {
    const xn = new Array(T + 2).fill(0);
    for (let t = T; t >= 0; t--) {
      const i = p.phiPi * pi[t] + u[t];
      xn[t] = xn[t + 1] - i + pi[t + 1] + d[t];
    }
    const cn = xn.map((v, t) => v * poids);
    const pin = new Array(T + 2).fill(0);
    for (let t = T; t >= 0; t--) pin[t] = p.kappa * cn[t] + BETA * pin[t + 1];
    const delta = Math.max(...pi.map((v, t) => Math.abs(v - pin[t])));
    pi = pi.map((v, t) => 0.5 * v + 0.5 * pin[t]);
    x = xn;
    c = cn;
    if (delta < 1e-10) break;
  }

  const path = [];
  let cPeak = 0, cPeakT = 0, piPeak = 0, dirPeak = 0, indPeak = 0;
  for (let t = 0; t <= T; t++) {
    const dir = partRicardienne * x[t];
    const ind = p.lam * m * x[t];
    const tot = dir + ind;
    path.push({
      step: t,
      x: +x[t].toFixed(2),
      cDir: +dir.toFixed(2),
      cInd: +ind.toFixed(2),
      c: +tot.toFixed(2),
      pi: +pi[t].toFixed(2),
    });
    if (Math.abs(tot) > Math.abs(cPeak)) { cPeak = tot; cPeakT = t; }
    if (Math.abs(pi[t]) > Math.abs(piPeak)) piPeak = pi[t];
    dirPeak += Math.abs(dir);
    indPeak += Math.abs(ind);
  }

  const partIndirecte = dirPeak + indPeak > 1e-9 ? Math.round((100 * indPeak) / (dirPeak + indPeak)) : 0;

  return {
    path, T, m: +m.toFixed(3), poids: +poids.toFixed(3),
    lam: p.lam, sigma: p.sigma,
    cPeak: +cPeak.toFixed(2), cPeakT, piPeak: +piPeak.toFixed(2),
    partIndirecte,
    rank: p.lam === 0 && p.sigma === 0,
    mode: p.lam === 0 && p.sigma === 0 ? 'RANK' : p.sigma === 0 ? 'TANK' : 'HANK',
  };
}

export function applyShockHank(p, type) {
  return { ...p, choc: type };
}

export const HANK_PRESETS = {
  rank: { label: 'Mode RANK', sub: 'λ = 0, σ = 0 — agent représentatif, 100 % canal direct', values: { lam: 0, sigma: 0 } },
  tank: { label: 'Mode TANK', sub: 'λ = 0,35, σ = 0 — ménages Hand-to-Mouth, équivalence ricardienne en échec', values: { lam: 0.35, sigma: 0 } },
  hank: { label: 'Mode Tractable HANK', sub: 'λ = 0,35, σ = 0,60 — risque de chômage et épargne de précaution', values: { lam: 0.35, sigma: 0.6 } },
};

const f1 = (v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1).replace('.', ',');
const f2 = (v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2).replace('.', ',');
const p2 = (v) => v.toFixed(2).replace('.', ',');

function buildHank(shock, p) {
  const s = hankSolve(p);

  if (!shock) {
    return {
      resume: `Économie en ${s.mode} (m = ${p2(s.m)}) : ${s.partIndirecte} % de la réponse de consommation passe par le canal indirect. Les préréglages RANK → TANK → HANK montrent comment la distribution des richesses change les multiplicateurs. Choisissez un choc.`,
      steps: [
        { titre: "L'emboîtement RANK → TANK → Tractable HANK", texte: `RANK : un agent représentatif (équivalence ricardienne). TANK : une part λ de ménages Hand-to-Mouth consomme son revenu courant. Tractable HANK (Bilbiie) : ces ménages font aussi face à un risque individuel de chômage (épargne de précaution σ). Le multiplicateur d'amplification m = 1/(1 − 0,85·λ − 0,25·σ) vaut ici ${p2(s.m)} — toujours borné (≤ 4,17), donc numériquement stable.` },
        { titre: 'Les deux canaux de consommation', texte: `Canal direct : les ménages ricardiens (part ${p2(1 - p.lam)}) lissent par arbitrage intertemporel. Canal indirect : les HtM (part ${p2(p.lam)}) dépensent leur revenu courant, qui dépend de l'emploi et des salaires d'équilibre général — amplifié par m. Ici le canal indirect pèse ${s.partIndirecte} % de la réponse totale (nul en RANK, dominant dès que λ et σ montent).` },
      ],
    };
  }

  const defs = {
    monetaire: {
      nom: 'choc monétaire expansif (−100 pdb)',
      impact: `La banque centrale abaisse son taux de 100 points de base (composante persistante, décroissance 0,7 par trimestre). Avec φ_π = ${p2(p.phiPi)}, la règle de Taylor transmet le stimulus ; l'écart de production RANK évolue vers ${f1(s.path[0].x)} % dès t=0.`,
      deseq: `La consommation agrégée répond de ${f1(s.cPeak)} % (pic t=${s.cPeakT}) : le canal direct (substitution intertemporelle des ricardiens, part ${p2(1 - p.lam)}) et le canal indirect (revenu des HtM, amplifié par m = ${p2(s.m)}) se cumulent. En mode RANK, seul le canal direct existe : la réponse est plus faible. L'inflation dérive de ${f1(s.piPeak)} % via la NKPC (κ = ${p2(p.kappa)}).`,
      meca: `Chaque point de demande des HtM devient du revenu pour d'autres ménages, qui en redépensent une fraction : boucle multiplicatrice m = 1/(1 − 0,85·λ − 0,25·σ). Plus λ et σ sont élevés, plus l'économie répond au même choc monétaire — et plus l'inflation monte pour un π* donné (arbitrage de la banque centrale modifié).`,
      eq: `Retour progressif à l'équilibre au rythme de la décroissance du choc : la politique monétaire est d'autant plus puissante que la société est inégalement contrainte — une leçon directement opposée au monde RANK (cf. le modèle RBC, où elle est inopérante).`,
    },
    transfert: {
      nom: 'transfert budgétaire ciblé (ménages HtM)',
      impact: `L'État verse un transfert (1 % du PIB, décroissant) ciblé sur les ménages Hand-to-Mouth, qui le consomment intégralement : impulsion de demande initiale = λ = ${p2(p.lam)} % du PIB. En mode RANK (λ = 0), l'effet est rigoureusement nul — les ricardiens épargnent le transfert en anticipant l'impôt futur (équivalence ricardienne).`,
      deseq: `La consommation agrégée monte de ${f1(s.cPeak)} % (pic t=${s.cPeakT}) : multiplicateur effectif ≈ ${p2(Math.abs(s.cPeak))} pour un transfert de 1 % du PIB. Le canal direct ne fait que suivre le revenu d'équilibre général (part ${p2(1 - p.lam)}), tandis que le canal indirect (${s.partIndirecte} % de la réponse) est tiré par les HtM et l'amplification m = ${p2(s.m)}.`,
      meca: `Boucle : transfert → dépense HtM → revenu des autres → nouvelle dépense. Chaque tour de boucle est amorti par 0,85·λ + 0,25·σ (ici ${p2(0.85 * p.lam + 0.25 * p.sigma)}) : d'où m = 1/(1 − ...) = ${p2(s.m)}. L'équivalence ricardienne de Barro ne tient plus dès que λ > 0 : la politique budgétaire retrouve une puissance de stabilisation.`,
      eq: `Retour à l'équilibre quand le transfert décroît : le multiplicateur budgétaire est une fonction croissante de λ et σ — il est quasi nul en RANK, notable en TANK, élevé en HANK (où les HtM ne peuvent même pas lisser par l'épargne de précaution).`,
    },
    incertitude: {
      nom: "choc d'incertitude (hausse du risque de chômage)",
      impact: `Le risque individuel de chômage bondit : chaque ménage HtM augmente son épargne de précaution, ce qui retranche une demande initiale de 0,6·σ = ${p2(0.6 * p.sigma)} % du PIB (décroissante). Si σ = 0 (RANK, TANK), l'effet est nul : sans risque idiosyncratique, pas d'épargne de précaution.`,
      deseq: `La consommation agrégée se contracte de ${f1(s.cPeak)} % (creux t=${s.cPeakT}) et l'inflation recule de ${f1(s.piPeak)} % : l'épargne de précaution agit comme un choc de demande négatif, amplifié par la boucle revenu-dépense des HtM (m = ${p2(s.m)}).`,
      meca: `Mécanisme clé du HANK : l'incertitude n'a pas besoin de rigidités nominales pour déprimer la demande — la peur du chômage suffit. La banque centrale voit un choc d'offre de demande... de demande pure : φ_π = ${p2(p.phiPi)} détermine si elle compense (baisse de taux) ou laisse glisser l'économie.`,
      eq: `Retour progressif à l'équilibre au rythme de la décroissance du risque. Leçon Kaplan-Moll-Violante : les récessions « d'incertitude » frappent d'abord les ménages contraints — les effets indirects (revenu) dominent les effets directs de substitution intertemporelle (${s.partIndirecte} % de la réponse ici).`,
    },
  };

  const d = defs[shock];
  return {
    resume: `Choc : ${d.nom} — mode ${s.mode} (m = ${p2(s.m)}) : C ${f1(s.cPeak)} % (pic t=${s.cPeakT}), π ${f1(s.piPeak)} %, canal indirect ${s.partIndirecte} %.`,
    steps: [
      { titre: "1. Effet d'impact", texte: d.impact },
      { titre: '2. Déséquilibre (réponse de C et π)', texte: d.deseq },
      { titre: "3. Mécanisme d'ajustement", texte: d.meca },
      { titre: '4. Nouvel équilibre', texte: d.eq },
    ],
  };
}

export const SHOCKS = [
  { type: 'monetaire', label: 'Choc monétaire expansif', sub: '−100 pdb, décroissance 0,7/trimestre', color: 'border-sky-600/60 bg-sky-600/20 text-sky-200' },
  { type: 'transfert', label: 'Transfert budgétaire ciblé', sub: '1 % du PIB vers les ménages HtM', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'incertitude', label: "Choc d'incertitude", sub: "hausse du risque de chômage (épargne de précaution)", color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
];

export const SLIDERS = [
  { key: 'lam', label: 'Part des ménages Hand-to-Mouth λ', min: 0, max: 0.6, step: 0.05, format: (v) => `${Math.round(v * 100)} %`,
    hint: 'Ménages qui consomment leur revenu courant (pas de lissage)', full: false },
  { key: 'sigma', label: 'Risque de chômage / épargne de précaution σ', min: 0, max: 1, step: 0.05, format: (v) => v.toFixed(2).replace('.', ','),
    hint: 'Risque idiosyncratique : plus σ monte, plus la boucle de précaution amplifie', full: false },
  { key: 'kappa', label: 'Rigidité des prix / pente NKPC κ', min: 0.05, max: 0.5, step: 0.01, format: (v) => v.toFixed(2).replace('.', ','),
    hint: 'Prix rigides → inflation persistante ; κ élevé → retour rapide', full: false },
  { key: 'phiPi', label: 'Réaction de la banque centrale φ_π', min: 1.1, max: 3, step: 0.05, format: (v) => v.toFixed(2).replace('.', ','),
    hint: 'Au-delà de 1 (principe de Taylor) : la règle stabilise linéairement', full: false },
];

export const DEBATES = [
  { school: 'RANK / Nouvelle Synthèse', authors: 'Michael Woodford, Jordi Galí', stance: "La distribution des richesses est neutre : un agent représentatif optimise pour tous, l'équivalence ricardienne tient, et seule la politique monétaire (règle de Taylor) compte pour la stabilisation de court terme.", mechanism: "Un seul budget intertemporel agrégé : les transferts ciblés sont épargnés, le multiplicateur budgétaire est faible ; le modèle se réduit à la NKPC + IS + Taylor (cas λ = σ = 0 du curseur)." },
  { school: 'TANK', authors: 'Jordi Galí, J. David López-Salido & Javier Vallés (2007)', stance: "Dès qu'une fraction λ de ménages est Hand-to-Mouth, l'équivalence ricardienne échoue : les transferts ciblés et la relance budgétaire retrouvent des multiplicateurs élevés, sans attendre les rigidités de prix.", mechanism: "Les HtM consomment leur revenu courant : la boucle revenu → dépense n'est plus amortie par l'épargne ; l'amplification (notre m) croît avec λ même à σ = 0 (cas TANK du curseur)." },
  { school: 'Tractable & Quantitative HANK', authors: 'François Bilbiie ; Mark Kaplan, Benjamin Moll & Giovanni Violante', stance: "Le risque idiosyncratique (chômage) et l'épargne de précaution changent la transmission : les effets indirects (revenu) dominent les effets directs de substitution, et les chocs d'incertitude dépriment la demande sans aucune rigidité supplémentaire.", mechanism: "Hétérogénéité + risque → courbe de Phillips aplatie, multiplicateurs plus élevés en récession ; le Tractable HANK (Bilbiie 2021) garde une solution analytique grâce au multiplicateur borné 1/(1 − 0,85λ − 0,25σ)." },
];

export function dyn(params, solve) {
  return {
    data: solve.path.map((d) => ({ step: d.step, a: d.c, b: d.pi })),
    config: {
      aName: 'Consommation C (écart, %)', aColor: '#38bdf8', aPad: 10,
      bName: 'Inflation π (écart, %)', bColor: '#fbbf24', bPad: 15,
      caption: `Mode ${solve.mode} : multiplicateur m = ${p2(solve.m)} — ${solve.partIndirecte} % de la réponse passe par le canal indirect`,
    },
  };
}

export default {
  key: 'hank',
  label: 'TANK / Tractable HANK',
  sub: 'Bilbiie — hétérogénéité & précaution',
  defaults: HANK_DEFAULTS,
  solve: hankSolve,
  applyShock: applyShockHank,
  SHOCKS,
  SLIDERS,
  PRESETS: HANK_PRESETS,
  DEBATES,
  buildAnalysis: buildHank,
  dyn,
};
