// Briques microéconomiques & Appariement — trois sous-modèles unifiés :
//   A. Consommation intertemporelle (Fisher / Friedman) : plan (C1, C2)
//   B. Investissement & q de Tobin : I/K = δ + γ(q − 1)
//   C. Appariement DMP & courbe de Beveridge : plan (u, v)
export const MICRO_DEFAULTS = {
  mode: 'fisher',
  r: 0.05,
  y1: 100,
  y2: 100,
  contrainte: false,
  q: 1.0,
  theta: 0.43,
  mShift: 1.0,
  choc: null,
};

const ETA = 0.5;          // élasticité de l'appariement
const U0 = 7;             // chômage initial (%)
const V0 = 3;             // emplois vacants initiaux (%)
const DELTA = 0.10;       // taux de dépréciation du capital
const GAMMA = 0.15;       // élasticité de l'investissement à q − 1

// ---------- A. Fisher / Friedman ----------
function fisherSolve(p) {
  const pv = p.y1 + p.y2 / (1 + p.r);            // richesse actualisée
  let c1s = pv / 2;                              // optimum log : C1 = PV/2
  let c2s = (1 + p.r) * (p.y1 - c1s) + p.y2;
  let contraint = false;
  if (p.contrainte && c1s > p.y1) { contraint = true; c1s = p.y1; c2s = p.y2; }
  const epargne = p.y1 - c1s;
  const base = { y1: MICRO_DEFAULTS.y1, y2: MICRO_DEFAULTS.y2, r: p.r, contrainte: p.contrainte };
  const pvB = base.y1 + base.y2 / (1 + p.r);
  const c1B = pvB / 2;
  return { pv, c1s, c2s, epargne, contraint, c1Base: c1B, pvBase: pvB, epargneBase: base.y1 - c1B };
}

// ---------- B. q de Tobin ----------
function tobinSolve(p) {
  const ik = (DELTA + GAMMA * (p.q - 1)) * 100;  // I/K en %
  return { ik, ikSeuil: DELTA * 100, q: p.q, delta: DELTA, gamma: GAMMA };
}

// ---------- C. Beveridge / DMP ----------
function beveridgeSolve(p) {
  const m0 = V0 * Math.pow(U0, ETA);             // courbe calibrée sur (U0, V0)
  const beveridge = (u) => (m0 * p.mShift) / Math.pow(Math.max(u, 0.5), ETA);
  const jc = (u) => p.theta * u;                 // droite de création d'emplois v = θ·u
  const uStar = Math.pow((m0 * p.mShift) / p.theta, 1 / (1 + ETA));
  const vStar = p.theta * uStar;
  const uBase = Math.pow(m0 / MICRO_DEFAULTS.theta, 1 / (1 + ETA));
  return { m0, beveridge, jc, uStar, vStar, uBase, vBase: MICRO_DEFAULTS.theta * uBase, mShift: p.mShift, theta: p.theta };
}

export function microSolve(p) {
  if (p.mode === 'tobin') return tobinSolve(p);
  if (p.mode === 'beveridge') return beveridgeSolve(p);
  return fisherSolve(p);
}

export function applyShockMicro(p, type) {
  if (p.mode === 'fisher') {
    if (type === 'transitoire') return { ...p, y1: +(p.y1 + 20).toFixed(1), choc: type };
    if (type === 'permanent') return { ...p, y1: +(p.y1 + 20).toFixed(1), y2: +(p.y2 + 20).toFixed(1), choc: type };
  }
  if (p.mode === 'tobin') {
    if (type === 'euphorie') return { ...p, q: 1.8, choc: type };
    if (type === 'serrement') return { ...p, q: 0.6, choc: type };
  }
  if (p.mode === 'beveridge') {
    if (type === 'recession') return { ...p, theta: 0.26, choc: type };
    if (type === 'mismatch') return { ...p, mShift: 1.35, choc: type };
  }
  return p;
}

// Chocs et curseurs dépendent du sous-mode : ControlPanel accepte des fonctions.
export function shocksFor(p) {
  if (p.mode === 'tobin') {
    return [
      { type: 'euphorie', label: 'Euphorie boursière', sub: 'q = 1,8 > 1', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
      { type: 'serrement', label: 'Resserrement financier', sub: 'hausse des taux — q = 0,6 < 1', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
    ];
  }
  if (p.mode === 'beveridge') {
    return [
      { type: 'recession', label: 'Récession conjoncturelle', sub: 'le long de la courbe : u↑ v↓', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
      { type: 'mismatch', label: "Choc d'inadéquation (mismatch)", sub: 'courbe déplacée : u↑ v↑', color: 'border-violet-600/60 bg-violet-600/20 text-violet-200' },
    ];
  }
  return [
    { type: 'transitoire', label: 'Choc de revenu transitoire', sub: 'ΔY1 = +20, Y2 inchangé', color: 'border-sky-600/60 bg-sky-600/20 text-sky-200' },
    { type: 'permanent', label: 'Choc de revenu permanent', sub: 'ΔY1 = ΔY2 = +20', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  ];
}

export function slidersFor(p) {
  if (p.mode === 'tobin') {
    return [
      { key: 'q', label: 'q de Tobin (valeur boursière / coût de remplacement)', min: 0.3, max: 2.5, step: 0.05, format: (v) => v.toFixed(2),
        hint: 'q > 1 : installer du capital rapporte plus que cela ne coûte — I > δK. q < 1 : désinvestissement.' },
    ];
  }
  if (p.mode === 'beveridge') {
    return [
      { key: 'theta', label: "Pente de la droite de création d'emplois θ", min: 0.2, max: 0.8, step: 0.01, format: (v) => v.toFixed(2),
        hint: 'Récession : θ baisse (les firmes postent moins de vacances) — déplacement LE LONG de Beveridge.' },
      { key: 'mShift', label: "Efficacité de l'appariement (décalage de Beveridge)", min: 0.8, max: 1.6, step: 0.05, format: (v) => '× ' + v.toFixed(2),
        hint: 'Mismatch (inadéquation compétences/offres) : la courbe se déplace vers le HAUT — u et v montent ensemble.' },
    ];
  }
  return [
    { key: 'r', label: "Taux d'intérêt réel r", min: 0, max: 0.1, step: 0.005, format: (v) => (v * 100).toFixed(1).replace('.', ',') + ' %',
      hint: "Pente de la droite de budget : −(1+r). r élevé décourage C1 au profit de C2 (substitution intertemporelle)." },
  ];
}

const f1 = (v) => v.toFixed(1).replace('.', ',');
const f2 = (v) => v.toFixed(2).replace('.', ',');

function buildMicro(shock, p) {
  if (p.mode === 'tobin') return buildTobin(shock, p);
  if (p.mode === 'beveridge') return buildBeveridge(shock, p);
  return buildFisher(shock, p);
}

function buildFisher(shock, p) {
  const s = fisherSolve(p);
  if (!shock) {
    return {
      resume: `Richesse actualisée PV = Y1 + Y2/(1+r) = ${f1(s.pv)}. Optimum log : C1* = PV/2 = ${f1(s.c1s)}, C2* = ${f1(s.c2s)}, épargne de période 1 = ${f1(s.epargne)}. ${p.contrainte ? (s.contraint ? 'Contrainte de liquidité SERRÉE : C1 = Y1.' : 'Contrainte de liquidité non serrée.') : 'Sans contrainte de liquidité (accès parfait au crédit).'}`,
      steps: [
        { titre: 'Droite de budget et optimum', texte: `Échange intertemporel au taux (1+r) = ${f2(1 + p.r)} : C2 = (1+r)(Y1 − C1) + Y2, de pente −(1+r). L'optimum log égale les parts : C1* = PV/2 = ${f1(s.c1s)}. La dotation (Y1, Y2) = (${f1(p.y1)}, ${f1(p.y2)}) situe le consommateur sur sa droite : épargnant si C1 < Y1 (ici ${s.epargne >= 0 ? 'épargne = ' + f1(s.epargne) : 'emprunt = ' + f1(-s.epargne)}).` },
        { titre: 'Lissage intertemporel (Friedman)', texte: `La consommation dépend du revenu PERMANENT (la richesse actualisée PV), pas du revenu courant : c'est la brique micro qui fonde le PIH et l'équivalence ricardienne. Les chocs ci-dessous opposent revenu transitoire et permanent pour mesurer les propensions marginales à consommer.` },
      ],
    };
  }
  const dC1 = s.c1s - s.c1Base;
  const steps = [];
  if (shock === 'transitoire') {
    steps.push({ titre: "1. Effet d'impact (revenu transitoire)", texte: `Y1 passe de 100 à ${f1(p.y1)} (+20), Y2 inchangé. La richesse actualisée ne monte que de ΔPV = +20 : PV = ${f1(s.pv)}.` });
    steps.push({ titre: '2. Déséquilibre (désir de lissage)', texte: `Consommer tout le surcroît en période 1 romprait le lissage : l'optimum répartit également les gains, C1* = PV/2 = ${f1(s.c1s)} (+${f1(dC1)} seulement).` });
    steps.push({ titre: "3. Mécanisme d'ajustement (épargne)", texte: `L'essentiel du choc est ÉPARGNÉ : l'épargne de période 1 monte de ${f1(s.epargneBase)} à ${f1(s.epargne)} (+${f1(s.epargne - s.epargneBase)}), soit ${Math.round((1 - dC1 / 20) * 100)} % du choc épargné. Propension marginale à consommer hors du transitoire : ΔC1/ΔY1 = ${f2(dC1 / 20)} — la moitié du gain de richesse actualisée, conformément à l'optimum log C1* = PV/2.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `C1 : ${f1(s.c1Base)} → ${f1(s.c1s)} ; C2 : ${f1(fisherSolve({ ...MICRO_DEFAULTS, r: p.r, contrainte: p.contrainte }).c2s)} → ${f1(s.c2s)}. Leçon Friedman : un plan de relance monétaire ponctuel (prime, défense...) est largement épargné — multiplicateur faible sur la demande.` });
  }
  if (shock === 'permanent') {
    steps.push({ titre: "1. Effet d'impact (revenu permanent)", texte: `Y1 ET Y2 augmentent de +20 : la richesse actualisée bondit de ΔPV = 20 + 20/(1+r) = ${f1(s.pv - s.pvBase)}. Le revenu PERMANENT monte, pas seulement le revenu courant.` });
    steps.push({ titre: '2. Déséquilibre (consommation immédiate)', texte: `L'optimum suit la richesse : C1* = PV/2 = ${f1(s.c1s)}, soit +${f1(dC1)} — presque tout le choc de période 1 est consommé immédiatement.` });
    steps.push({ titre: "3. Mécanisme d'ajustement (épargne stable)", texte: `L'épargne reste quasi inchangée : ${f1(s.epargneBase)} → ${f1(s.epargne)}. Propension marginale à consommer hors du permanent : ΔC1/ΔY1 = ${f2(dC1 / 20)} ≈ 1 — contre ${f2((fisherSolve({ ...MICRO_DEFAULTS, r: p.r, contrainte: p.contrainte, y1: MICRO_DEFAULTS.y1 + 20 }).c1s - s.c1Base) / 20)} pour le même +20 purement transitoire.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `C1 et C2 augmentent proportionnellement au revenu permanent : lissage parfait. Leçon : seule la composante PERMANENTE de la demande (croissance durable, réformes durables) soutient fortement la consommation — les chocs transitoires sont lissés par l'épargne.` });
  }
  return { resume: `Choc : ${shock === 'transitoire' ? 'revenu transitoire (+20 sur Y1)' : 'revenu permanent (+20 sur Y1 et Y2)'} — C1* : ${f1(s.c1Base)} → ${f1(s.c1s)} (ΔC1 = ${f1(dC1)}), épargne : ${f1(s.epargneBase)} → ${f1(s.epargne)}.`, steps };
}

function buildTobin(shock, p) {
  const s = tobinSolve(p);
  if (!shock) {
    return {
      resume: `q = ${f2(p.q)} → I/K = δ + γ(q−1) = ${f1(s.ik)} % (δ = ${Math.round(DELTA * 100)} %, γ = ${f2(GAMMA)}). Seuil critique q = 1 : au-dessus, investissement net positif ; en dessous, désinvestissement.`,
      steps: [
        { titre: 'Logique du q de Tobin', texte: `q compare le prix de marché du capital installé à son coût de remplacement. Installer du capital coûte 1 et rapporte q : si q > 1, l'investissement net est rentable et I/K = δ + γ(q−1). À q = 1, I/K = δ = ${Math.round(DELTA * 100)} % : on se contente de remplacer le capital qui se déprécie.` },
        { titre: 'Canal du bilan et politique monétaire', texte: `La bourse devient un baromètre de l'investissement : toute politique qui fait monter les actions (baisse des taux, Q.E.) relève q et stimule I sans toucher directement les taux longs — canal « q » de la politique monétaire, au cœur de l'analyse des bulles et des krachs.` },
      ],
    };
  }
  const steps = [];
  if (shock === 'euphorie') {
    steps.push({ titre: "1. Effet d'impact (euphorie boursière)", texte: `La valorisation boursière s'emballe : q = ${f2(p.q)} > 1. La valeur de marché du capital excède son coût de remplacement : cloner le capital est arbitragèrement rentable.` });
    steps.push({ titre: '2. Déséquilibre (demande de biens d\u2019investissement)', texte: `Les firmes émettent des actions surévaluées pour financer l'installation de capital : I/K = δ + γ(q−1) = ${f1(s.ik)} % contre ${f1(tobinSolve({ ...MICRO_DEFAULTS }).ik)} % au seuil. Boom de l'investissement — commande de machines, embauches dans la construction.` });
    steps.push({ titre: "3. Mécanisme d'ajustement", texte: `Le stock de capital augmente, la productivité marginale du capital baisse mécaniquement, et l'euphorie peut se corriger d'elle-même (q redescend) ou brutalement (krach) : la dynamique est auto-renforçante à la hausse comme à la baisse — réflexivité des marchés d'actifs.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `Tant que q reste ${f2(p.q)} > 1, l'investissement net demeure positif (+${f1(s.ik - s.ikSeuil)} pts au-dessus du simple remplacement). Si q retombe à 1, I/K revient à ${f1(s.ikSeuil)} % : surcapacité possible si l'euphorie a surestimé la demande future — mère des récessions d'investissement à la Minsky.` });
  }
  if (shock === 'serrement') {
    steps.push({ titre: "1. Effet d'impact (hausse des taux / resserrement)", texte: `Le resserrement financier fait chuter les valorisations : q = ${f2(p.q)} < 1. Détruire du capital (ou ne pas le remplacer) vaut mieux que de le reconstituer : la valeur de marché est inférieure au coût d'installation.` });
    steps.push({ titre: '2. Déséquilibre (gel de l\u2019investissement)', texte: `I/K = ${f1(s.ik)} % < δ = ${f1(s.ikSeuil)} % : l'investissement ne couvre même pas la dépréciation — le stock de capital se contracte, commande en berne dans les biens d'équipement.` });
    steps.push({ titre: "3. Mécanisme d'ajustement", texte: `Moins de capital → productivité marginale plus élevée → q remonte progressivement. Mais le processus est lent (temps de construction du capital) : à court terme, la demande effective s'effondre avant que l'offre ne s'ajuste.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `À q = ${f2(p.q)} maintenu, I/K reste ${f1(s.ik)} % (−${f1(s.ikSeuil - s.ik)} pts sous le remplacement). Leçon de politique : c'est le canal par lequel les hausses de taux tuent l'investissement AVANT même de toucher la consommation — cœur de l'analyse Tobin puis des bulles de bilan.` });
  }
  return { resume: `Choc : ${shock === 'euphorie' ? 'euphorie boursière' : 'resserrement financier'} — q = ${f2(p.q)}, I/K = ${f1(s.ik)} % (seuil de remplacement δ = ${f1(s.ikSeuil)} %).`, steps };
}

function buildBeveridge(shock, p) {
  const s = beveridgeSolve(p);
  if (!shock) {
    return {
      resume: `Équilibre d'appariement : u* = ${f1(s.uStar)} %, v* = ${f1(s.vStar)} %, à l'intersection de la courbe de Beveridge et de la droite de création d'emplois v = θ·u (θ = ${f2(p.theta)}). Courbe de Beveridge : v = m₀/u^η avec η = ${f2(ETA)}.`,
      steps: [
        { titre: 'Courbe de Beveridge (appariement)', texte: `Les embauches DMP (Diamond-Mortensen-Pissarides) prennent du temps : v = m₀·m·u^(−η) décroissante — chômage élevé et vacances abondantes ne coexistent qu'en cas d'inadéquation. La position de la courbe mesure l'EFFICACITÉ de l'appariement entre chercheurs d'emploi et offres.` },
        { titre: 'Droite de création d\u2019emplois', texte: `Les firmes postent des vacances tant que le coût d'une vacance est couvert par la valeur d'un emploi rempli : v = θ·u avec θ = ${f2(p.theta)}, pente croissante avec la tension du marché. L'intersection donne u* = ${f1(s.uStar)} % et v* = ${f1(s.vStar)} %. Chocs conjoncturels déplacent le long de la courbe ; chocs structurels (mismatch) la déplacent.` },
      ],
    };
  }
  const steps = [];
  if (shock === 'recession') {
    steps.push({ titre: "1. Effet d'impact (effondrement des postes vacants)", texte: `La récession réduit la valeur espérée d'un emploi rempli : les firmes retirent leurs annonces et la pente de création d'emplois tombe à θ = ${f2(p.theta)} (contre ${f2(MICRO_DEFAULTS.theta)} à l'origine). On se déplace LE LONG de la courbe de Beveridge, qui ne bouge pas.` });
    steps.push({ titre: '2. Déséquilibre (montée du chômage)', texte: `Nouvel équilibre : u* = ${f1(s.uStar)} % (au lieu de ${f1(s.uBase)} %) et v* = ${f1(s.vStar)} % (au lieu de ${f1(s.vBase)} %) : le chômage monte pendant que les vacances se vident — signature d'un choc de DEMANDE.` });
    steps.push({ titre: "3. Mécanisme d'ajustement", texte: `Moins d'embauches → sortie du chômage plus lente (taux de sortie f(θ) baisse) → stock de chômeurs accru. Le déplacement est réversible : dès que la demande revient, θ remonte et u redescend vers u_n.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `u* = ${f1(s.uStar)} %, v* = ${f1(s.vStar)} %, toujours SUR la même Beveridge : lecture de politique — si u et v varient en sens inverse, la demande est en cause et les relances sont efficaces. C'est le diagnostic standard des récessions (2008-2009, 2020).` });
  }
  if (shock === 'mismatch') {
    steps.push({ titre: "1. Effet d'impact (inadéquation compétences / offres)", texte: `L'efficacité de l'appariement chute (obsolescence des compétences, segmentation géographique, empilement d'indemnisations) : la courbe de Beveridge se déplace vers le HAUT (m : × ${f2(p.mShift)}).` });
    steps.push({ titre: '2. Déséquilibre (chômage ET pénurie simultanés)', texte: `Nouvel équilibre : u* = ${f1(s.uStar)} % (↑) ET v* = ${f1(s.vStar)} % (↑ contre ${f1(s.vBase)} %) : des postes restent vacants pendant que le chômage grimpe — signature d'un choc STRUCTUREL.` });
    steps.push({ titre: "3. Mécanisme d'ajustement", texte: `L'appariement étant moins efficace, même un marché tendu génère du chômage frictionnel : le NAIRU effectif remonte. Aucune relance de demande ne résorbe cet écart — elle monterait les salaires (spirale prix-salaires) avant l'emploi.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `u* = ${f1(s.uStar)} %, v* = ${f1(s.vStar)} % sur une courbe déplacée : lecture de politique — u et v qui montent ENSEMBLE imposent des réformes d'offre (formation, mobilité, appariement), pas de la demande. Diagnostic clé pour distinguer conjoncture et structure (règle de Blanchard-Quah appliquée au marché du travail).` });
  }
  return { resume: `Choc : ${shock === 'recession' ? 'récession conjoncturelle' : 'inadéquation (mismatch)'} — u* = ${f1(s.uStar)} %, v* = ${f1(s.vStar)} %.`, steps };
}

export const DEBATES = [
  {
    school: 'Consommation intertemporelle & PIH',
    authors: 'I. Fisher (1930), M. Friedman (1957)',
    stance: 'La consommation dépend du revenu permanent (richesse actualisée), pas du revenu courant : les chocs transitoires sont épargnés.',
    mechanism: "Le lissage intertemporel découle de l'utilité concave : C1* = PV/2 sous log. MPC hors revenu transitoire faible (≈ ½ ici), hors revenu permanent proche de 1 — fondement micro du faible multiplicateur des relances ponctuelles et de l'équivalence ricardienne.",
  },
  {
    school: 'Investissement et q de Tobin',
    authors: 'J. Tobin (1969), R. Minsky (crises financières)',
    stance: 'La bourse arbitre l\u2019investissement : q > 1 déclenche un boom, q < 1 un gel — les prix d\u2019actifs pilotent l\u2019accumulation.',
    mechanism: "I/K = δ + γ(q−1) : la valeur de marché du capital commande la formation brute. Le canal est auto-renforçant (réflexivité) : euphorie → q ↑ → I ↑ → krach potentiel, d'où le lien avec les cycles financiers de Minsky et le rôle de prêteur en dernier ressort.",
  },
  {
    school: 'Appariement & chômage structurel',
    authors: 'D. Mortensen & C. Pissarides (DMP), O. Blanchard & P. Diamond',
    stance: 'Le chômage est un phénomène de recherche et d\u2019appariement : la courbe de Beveridge distingue chocs de demande (le long de la courbe) et chocs structurels (déplacement).',
    mechanism: "Prix Nobel 2010 : embauches coûteuses → rente de match, salaires négociés, droits à créations d'emplois v = θ·u. Diagnostic Beveridge : u↑ v↓ = conjoncture (relance possible) ; u↑ v↑ = structurel (réformes d'appariement, formation, mobilité).",
  },
];

export function dyn(params, solve) {
  if (params.mode === 'tobin') {
    const data = [];
    let ik = tobinSolve({ ...MICRO_DEFAULTS }).ik;
    for (let t = 0; t <= 12; t++) {
      data.push({ step: t, a: +ik.toFixed(2), b: +solve.ik.toFixed(2) });
      ik += 0.4 * (solve.ik - ik);
    }
    return { data, config: { aName: 'I/K (%)', aColor: '#38bdf8', aPad: 4, bName: 'Cible I/K (%)', bColor: '#fbbf24', bPad: 4, caption: "Ajustement graduel du taux d'investissement vers la cible dictée par q" } };
  }
  if (params.mode === 'beveridge') {
    const data = [];
    let u = U0;
    for (let t = 0; t <= 15; t++) {
      data.push({ step: t, a: +u.toFixed(2), b: +solve.uStar.toFixed(2) });
      u += 0.3 * (solve.uStar - u);
    }
    return { data, config: { aName: 'Chômage u (%)', aColor: '#38bdf8', aPad: 4, bName: 'Équilibre u* (%)', bColor: '#fbbf24', bPad: 4, caption: 'Convergence du chômage vers le nouvel équilibre d\u2019appariement u*' } };
  }
  const c1Base = fisherSolve({ ...MICRO_DEFAULTS, r: params.r, contrainte: params.contrainte }).c1s;
  const data = [];
  let c1 = c1Base;
  for (let t = 0; t <= 8; t++) {
    data.push({ step: t, a: +c1.toFixed(2), b: +params.y1.toFixed(2) });
    c1 += 0.5 * (solve.c1s - c1);
  }
  return { data, config: { aName: 'Consommation C1', aColor: '#38bdf8', aPad: 4, bName: 'Revenu Y1', bColor: '#fbbf24', bPad: 4, caption: 'Lissage : la consommation s\u2019ajuste progressivement alors que le revenu saute' } };
}

export default {
  key: 'microfondations',
  label: 'Briques micro & Appariement',
  sub: 'Fisher · q de Tobin · Beveridge (DMP)',
  defaults: MICRO_DEFAULTS,
  solve: microSolve,
  applyShock: applyShockMicro,
  SHOCKS: shocksFor,
  SLIDERS: slidersFor,
  DEBATES,
  buildAnalysis: buildMicro,
  dyn,
};
