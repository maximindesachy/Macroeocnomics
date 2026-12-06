export const ISMP_DEFAULTS = {
  pi: 2,
  piStar: 2,
  phiPi: 1.5,
  phiY: 0.5,
  rStar: 1,
  isShock: 0,
  zlb: false,
};

const SIGMA = 1;
const OMEGA = 0.35;

export function ismpSolve(p) {
  const ruleR = (gap, pi = p.pi) => p.rStar + p.phiPi * (pi - p.piStar) + p.phiY * gap;
  const isR = (gap) => p.rStar - (gap - p.isShock) / SIGMA;

  const piZLB = (p.phiPi * p.piStar - p.rStar - (p.phiY * p.isShock) / SIGMA) / (1 + p.phiPi);
  const floorR = p.zlb ? -p.pi : -Infinity;

  let gap;
  let r;
  let zlbBind;
  if (p.zlb) {
    r = Math.max(ruleR(0), floorR);
    zlbBind = ruleR(0) < floorR;
    gap = -SIGMA * (r - p.rStar) + p.isShock;
  } else {
    gap = (-SIGMA * p.phiPi * (p.pi - p.piStar) + SIGMA * p.isShock) / (1 + SIGMA * p.phiY);
    r = ruleR(gap);
    zlbBind = r + p.pi < 0;
  }

  return {
    ruleR, isR, gap, r, zlbBind, floorR,
    sigma: SIGMA, omega: OMEGA,
    piZLB,
    nominal: r + p.pi,
  };
}

export function ismpPath(p, steps = 24) {
  const out = [];
  let pi = p.pi;
  for (let i = 0; i <= steps; i++) {
    const s = ismpSolve({ ...p, pi });
    out.push({ step: i, pi, gap: s.gap, r: s.r, zlbBind: s.zlbBind });
    pi = pi - OMEGA * s.gap;
    if (pi < -6) pi = -6;
  }
  return out;
}

export function applyShockIsmp(p, type) {
  const next = { ...p };
  if (type === 'demande') next.isShock = +(p.isShock - 3).toFixed(1);
  if (type === 'offre') next.pi = +(p.pi + 2).toFixed(1);
  if (type === 'zlb') next.zlb = !p.zlb;
  return next;
}

const f2 = (v) => v.toFixed(2).replace('.', ',');

function buildIsmp(shock, p) {
  const s = ismpSolve(p);
  const base = ismpSolve({ ...ISMP_DEFAULTS });
  const steps = [];

  const shockName = shock === 'demande' ? 'choc de demande négatif'
    : shock === 'offre' ? "choc d'offre inflationniste"
    : 'plancher zéro (ZLB)';

  if (!shock) {
    return {
      resume: `Nouvelle synthèse : la règle de Taylor impose r = ${f2(s.r)} % pour π = ${f2(p.pi)} %, l'IS détermine l'écart de production (${f2(s.gap)} pt). Déclenchez un choc — et testez le ZLB.`,
      steps: [
        { titre: 'La courbe MP (règle de Taylor)', texte: `La banque centrale fixe le taux réel : r = r* + φ_π(π − π*) + φ_y·écart, avec r* = ${f2(p.rStar)} %, π* = ${f2(p.piStar)} %, φ_π = ${f2(p.phiPi)} et φ_y = ${f2(p.phiY)}. Le principe de Taylor (φ_π > 1) garantit que le taux réel monte quand l'inflation monte.` },
        { titre: "La courbe IS et l'IA", texte: `L'IS relie l'écart de production au taux réel : écart = −σ(r − r*) avec σ = ${f2(SIGMA)}. L'ajustement de l'inflation (courbe IA) ferme la boucle : π glisse tant que l'écart de production n'est pas nul — π converge vers π*.` },
      ],
    };
  }

  if (shock === 'demande') {
    steps.push({
      titre: "1. Effet d'impact (choc de demande)",
      texte: `Un choc négatif déprime la demande autonome : l'IS glisse vers la gauche (écart exogène ${f2(p.isShock)} pt). La banque centrale le lit comme une faiblesse de l'activité et assouplit : r passe à ${f2(s.r)} %.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: s.zlbBind
        ? `La règle prescrirait un taux nominal négatif : impossible. Le taux bute à 0 % et le taux réel (r = ${f2(s.r)} %) reste trop élevé — l'écart de production s'installe à ${f2(s.gap)} pt.`
        : `L'écart de production s'établit à ${f2(s.gap)} pt : l'assouplissement ${s.gap < 0 ? 'amortit mais ne compense pas entièrement le choc' : 'stabilise presque parfaitement l\u2019activité'}.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (courbe IA)",
      texte: s.zlbBind
        ? `Sans baisse des taux possible, l'économie risque la spirale déflationniste : π ↓ ⇒ r réel ↑ ⇒ écart ↓⇒ π ↓… La banque centrale doit recourir aux instruments non conventionnels : forward guidance, QE, taux négatifs dans la limite du cash.`
        : `Tant que l'écart de production est négatif, l'inflation glisse vers le bas (courbe IA) : la banque centrale peut alors baisser encore r et relancer — la boucle IS-MP-IA ramène π vers π* = ${f2(p.piStar)} %.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: s.zlbBind
        ? `Tant que π reste trop bas, la politique monétaire est contrainte : c'est la situation de la zone euro et du Japon après 2014 — d'où le débat sur le relèvement de la cible ou la coordination avec le budgétaire.`
        : `Retour programmé à l'équilibre : écart = 0 et π = π* quand r revient à r* = ${f2(p.rStar)} %. La règle discipline les anticipations — c'est son principal mérite (crédibilité, prévisibilité).`,
    });
  }

  if (shock === 'offre') {
    steps.push({
      titre: "1. Effet d'impact (choc d'offre)",
      texte: `Le choc d'offre porte l'inflation à π = ${f2(p.pi)} % (cible ${f2(p.piStar)} %) : la règle répond fermement, r monte à ${f2(s.r)} % — le principe de Taylor (φ_π > 1) fait monter le taux réel de ${f2(s.phiPi * (p.pi - p.piStar) * (1 / (1 + p.phiY * SIGMA)) > 0 ? (p.phiPi * (p.pi - p.piStar)) / (1 + p.phiY * SIGMA) : 0)} pt environ.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Le taux réel plus élevé déprime la demande : écart de production = ${f2(s.gap)} pt. C'est le dilemme du banquier central face à un choc d'offre : combattre l'inflation, c'est accepter la récession.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement",
      texte: `Tant que l'écart est négatif, l'inflation recule (IA) : la règle relâche progressivement r, l'activité se rétablit et π converge vers π*. ${p.phiPi > 1.2 ? `Avec φ_π = ${f2(p.phiPi)}, la réponse est vigoureuse : désinflation rapide mais récession marquée.` : `Avec φ_π = ${f2(p.phiPi)}, la réponse est prudente : inflation persistante mais activité mieux préservée.`}`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Équilibre restauré : écart = 0, π = π* = ${f2(p.piStar)} %, r = r* = ${f2(p.rStar)} %. Le choc d'offre est le banc d'essai de la règle : trop molle, l'inflation se désancre ; trop dure, la récession s'auto-entretient.`,
    });
  }

  if (shock === 'zlb') {
    steps.push({
      titre: "1. Effet d'impact (contrainte du plancher zéro)",
      texte: p.zlb
        ? `Le taux nominal est bloqué à i = 0 % : le taux réel devient r = −π = ${f2(s.r)} %. ${s.zlbBind ? `La règle voudrait ${f2(s.ruleR(0))} % de taux réel — la contrainte mord.` : `À π = ${f2(p.pi)} %, la contrainte ne mord pas encore : le taux prescrit (${f2(s.ruleR(0))} % de nominal) reste positif.`}`
        : `Le ZLB est désactivé : la banque centrale retrouve l'usage du taux directeur et la règle s'applique sans contrainte (r = ${f2(s.r)} %).`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: p.zlb
        ? `Écart de production = ${f2(s.gap)} pt : le taux réel plancher est trop restrictif pour l'état de l'économie. La politique monétaire perd son instrument principal.`
        : `Sans contrainte, l'écart de production redevient contrôlable : ${f2(s.gap)} pt.`,
    });
    steps.push({
      titre: "3. Mécanisme (spirale déflationniste ?)",
      texte: p.zlb
        ? `π ↓ ⇒ r réel (−π) ↑ ⇒ demande ↓ ⇒ π ↓ encore : la boucle déflationniste de Fisher ne s'arrête qu'avec les instruments non conventionnels. Suivez la trajectoire de π dans la dynamique : elle plonge tant que le ZLB mord.`
        : `Le canal des taux est restauré : la boucle IS-MP-IA ramène l'économie vers son équilibre nominal.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: p.zlb
        ? `Tant que π < π_ZLB ≈ ${f2(s.piZLB)} %, le taux nominal prescrit est négatif : la contrainte persiste. C'est l'argument de Krugman (1998) pour un relèvement de la cible d'inflation et pour le primat de la politique budgétaire au ZLB.`
        : `Équilibre de plein exercice de la règle : la banque centrale peut toujours se placer sur sa courbe MP. Le ZLB n'est plus une menace tant que π reste proche de la cible.`,
    });
  }

  return {
    resume: `Choc : ${shockName} — r = ${f2(s.r)} %, écart de production = ${f2(s.gap)} pt${s.zlbBind ? ', ZLB CONTRAIGNANT' : ''}.`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'demande', label: 'Choc de demande négatif', sub: 'IS −3 pts', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'offre', label: "Choc d'offre inflationniste", sub: 'π +2 pts', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  { type: 'zlb', label: 'Plancher zéro (ZLB)', sub: 'i bloqué à 0 %', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
];

export const SLIDERS = [
  { key: 'pi', label: 'Inflation courante π', min: -2, max: 10, step: 0.5, format: (v) => `${v} %`,
    hint: "Position de l'économie sur la courbe IA : fait glisser la MP le long de l'IS." },
  { key: 'piStar', label: "Cible d'inflation π*", min: 1, max: 3, step: 0.25, format: (v) => `${v} %`,
    hint: "Ancrage des anticipations : déplace le point mort de la règle de Taylor." },
  { key: 'phiPi', label: "Poids de l'inflation φ_π", min: 0.5, max: 2, step: 0.1, format: (v) => v.toFixed(1),
    hint: 'Principe de Taylor : φ_π > 1 garantit la stabilité (taux réel qui monte quand π monte).' },
  { key: 'phiY', label: "Poids de l'activité φ_y", min: 0, max: 1, step: 0.05, format: (v) => v.toFixed(2),
    hint: 'Pente de la MP : réaction de la banque centrale à l\u2019écart de production.' },
];

export const DEBATES = [
  {
    school: 'Nouvelle synthèse néoclassique',
    authors: 'M. Woodford, J. Galí, Clarida-Galí-Gertler',
    stance: 'La politique monétaire est une règle, pas un discrétionnarisme : le banquier central fixe r selon Taylor et l\u2019économie converge.',
    mechanism: 'Microfondée (NKPC à la Calvo) : la MP commande via le taux réel, l\u2019IA ajuste π. φ_π > 1 assure le déterminisme de l\u2019équilibre — la crédibilité remplace les anticipations adaptatives.',
  },
  {
    school: 'Monétaristes',
    authors: 'M. Friedman, B. McCallum',
    stance: 'La règle est la bonne idée, mais elle doit porter sur la monnaie ou être plus simple : la discrétion est toujours inflationniste.',
    mechanism: 'Pas d\u2019illusion monétaire de long terme \u2014 seule compte une règle crédible. Friedman préfère la règle de croissance de M constante ; McCallum défend une règle sur la base monétaire plus robuste que Taylor.',
  },
  {
    school: 'Post-Keynésiens',
    authors: 'B. Moore, M. Lavoie, M. Setterfield',
    stance: 'Critique de la règle de Taylor : la monnaie est endogène, le taux directeur ne commande pas l\u2019inflation par un mécanisme de quantité.',
    mechanism: 'La banque centrale fixe le taux, les crédits créent les dépôts : pas de lien mécanique M → π. L\u2019inflation vient des conflits de répartition et des coûts ; la règle Taylor est une description, pas une théorie.',
  },
];

export function dyn(params, solve) {
  const path = ismpPath(params);
  return {
    data: path.map((h) => ({ step: +h.pi.toFixed(1), a: +h.r.toFixed(2), b: +h.gap.toFixed(2) })),
    config: {
      aName: 'Taux réel r (%)', aColor: '#fbbf24', aPad: 5,
      bName: 'Écart de production (pts)', bColor: '#38bdf8', bPad: 5,
      caption: solve.zlbBind
        ? 'ZLB contraignant : le taux réel reste bloqué trop haut, π plonge — spirale déflationniste'
        : 'Convergence de la boucle IS-MP-IA : l\u2019inflation glisse vers π* et l\u2019écart de production se referme',
    },
  };
}

export default {
  key: 'ismp',
  label: 'IS-MP-IA',
  sub: 'Règle de Taylor & Nouvelle Synthèse',
  defaults: ISMP_DEFAULTS,
  solve: ismpSolve,
  applyShock: applyShockIsmp,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildIsmp,
  dyn,
};
