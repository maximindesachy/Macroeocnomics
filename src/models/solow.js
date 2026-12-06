export const SOLOW_DEFAULTS = {
  s: 0.25,
  alpha: 0.35,
  n: 0.01,
  delta: 0.06,
  A: 1,
};

export function solowSolve(p) {
  const kStar = Math.pow((p.s * p.A) / (p.n + p.delta), 1 / (1 - p.alpha));
  const yStar = p.A * Math.pow(kStar, p.alpha);
  const cStar = (1 - p.s) * yStar;
  const kGold = Math.pow((p.A * p.alpha) / (p.n + p.delta), 1 / (1 - p.alpha));
  const cGold = p.A * Math.pow(kGold, p.alpha) - (p.n + p.delta) * kGold;
  return {
    kStar, yStar, cStar, kGold, cGold, sGold: p.alpha,
    A: p.A, s: p.s, n: p.n, delta: p.delta,
    prod: (k) => p.A * Math.pow(k, p.alpha),
    inv: (k) => p.s * p.A * Math.pow(k, p.alpha),
    breakeven: (k) => (p.n + p.delta) * k,
  };
}

export function solowBaselineK() {
  return solowSolve({ ...SOLOW_DEFAULTS }).kStar;
}

export function solowPath(p, k0, steps = 30) {
  const out = [];
  let k = k0;
  for (let i = 0; i <= steps; i++) {
    out.push({ step: i, k });
    k = k + p.s * p.A * Math.pow(k, p.alpha) - (p.n + p.delta) * k;
    if (!(k > 0)) k = 1e-4;
  }
  return out;
}

export function applyShockSolow(p, type) {
  const next = { ...p };
  if (type === 'epargne') next.s = Math.min(0.6, +(p.s + 0.05).toFixed(2));
  if (type === 'demographique') next.n = +(p.n + 0.005).toFixed(3);
  if (type === 'petrolier') next.A = +(p.A * 0.9).toFixed(2);
  return next;
}


function buildSolow(shock, p) {
  const s = solowSolve(p);
  const base = solowSolve({ ...SOLOW_DEFAULTS });
  const k0 = solowBaselineK();
  const pathEnd = solowPath(p, k0)[30].k;
  const steps = [];

  const shockName = shock === 'epargne' ? "hausse du taux d'épargne" : shock === 'demographique' ? 'accélération démographique' : 'choc pétrolier (productivité)';

  if (!shock) {
    return {
      resume: `Économie à l'état régulier : k* = ${f2(s.kStar)}, y* = ${f2(s.yStar)} par tête. Modifiez l'épargne, la démographie ou la productivité pour déplacer l'équilibre et suivre la convergence.`,
      steps: [
        { titre: 'Structure du modèle', texte: `La capital par tête suit k_{t+1} = s·f(k_t) − (n+δ)·k_t, avec s = ${(p.s * 100).toFixed(0)} %, α = ${f2(p.alpha)}, n = ${(p.n * 100).toFixed(1)} %, δ = ${(p.delta * 100).toFixed(0)} %. À l'état régulier, l'investissement est exactement égal au montant nécessaire pour équiper les nouveaux travailleurs et remplacer le capital usé.` },
        { titre: "Règle d'or", texte: `Le capital qui maximise la consommation de long terme est k_or = ${f2(s.kGold)} (atteint quand la productivité marginale du capital f'(k) = n+δ), soit un taux d'épargne optimal s_or = α = ${f2(p.alpha)}. Le taux actuel s = ${(p.s * 100).toFixed(0)} % ${p.s < p.alpha ? 'est inférieur : l\u2019économie sous-épargne' : 'est supérieur : l\u2019économie sur-épargne (inefficience dynamique)'}.` },
      ],
    };
  }

  if (shock === 'epargne') {
    steps.push({
      titre: "1. Effet d'impact (taux d'investissement)",
      texte: `Le taux d'épargne passe de ${(base.s * 100).toFixed(0)} % à ${(p.s * 100).toFixed(0)} % : à capital donné, l'investissement s·f(k) excède désormais le besoin d'équipement (n+δ)k de ${f2(s.inv(k0) - s.breakeven(k0))} par tête. La courbe s·f(k) pivote vers le haut.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Le stock de capital (${f2(k0)}) est inférieur au nouvel état régulier k* = ${f2(s.kStar)} : l'épargne dépense ce qui est nécessaire pour entretenir le capital — le surplus s'accumule sous forme de machines nouvelles.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (accumulation du capital)",
      texte: `Le capital s'accumule mais les rendements décroissants (α = ${f2(p.alpha)}) freinent progressivement l'accumulation : k passe de ${f2(k0)} vers ${f2(pathEnd)} en 30 périodes, à raison d'un rythme qui ralentit — la moitié du chemin demande déjà une dizaine de périodes. Suivez la trajectoire dans le graphique de dynamique.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Nouvel état régulier : k* : ${f2(base.kStar)} → ${f2(s.kStar)}, y* : ${f2(base.yStar)} → ${f2(s.yStar)}, c* : ${f2(base.cStar)} → ${f2(s.cStar)}. ${s.cStar > base.cStar ? 'La consommation de long terme progresse : l\u2019économie était sous s_or.' : 'La consommation de long terme recule : au-delà de la règle d\u2019or (s > α), épargner plus appauvrit les générations futures en consommation.'} Effet de niveau permanent, mais pas de croissance permanente : seule l'innovation alimente la croissance de long terme.`,
    });
  }

  if (shock === 'demographique') {
    steps.push({
      titre: "1. Effet d'impact (croissance de la population)",
      texte: `La croissance démographique passe de ${(base.n * 100).toFixed(1)} % à ${(p.n * 100).toFixed(1)} % par an : la droite (n+δ)k pivote vers le haut — chaque génération nouvelle doit être équipée en capital, ce qui absorbe une part croissante de l'épargne.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Au capital actuel k = ${f2(k0)}, l'investissement ne suffit plus à maintenir l'intensité capitalistique : la dilution du capital entre plus d'actifs fait reculer k à chaque période (besoin d'équipement ${f2(s.breakeven(k0))} contre investissement ${f2(s.inv(k0))}).`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (dilution du capital)",
      texte: `Le capital par tête recule vers le nouvel état régulier k* = ${f2(s.kStar)} (contre ${f2(base.kStar)}) : trajectoire de convergence décroissante visible dans la dynamique. La production totale croît plus vite (n+) mais la production par tête recule.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `État régulier dégradé : y* : ${f2(base.yStar)} → ${f2(s.yStar)} par tête, c* : ${f2(base.cStar)} → ${f2(s.cStar)}. Le niveau de vie d'équilibre baisse : dans le modèle de Solow, une démographie rapide dilue l'épargne — la transition démographique est l'une des conditions de la rattrapage des pays en développement.`,
    });
  }

  if (shock === 'petrolier') {
    steps.push({
      titre: "1. Effet d'impact (productivité)",
      texte: `La productivité A chute de ${f2(base.A)} à ${f2(p.A)} (−${Math.round((1 - p.A / base.A) * 100)} %) : la fonction de production f(k) = A·k^α et la courbe d'investissement s·f(k) baissent ensemble, tandis que la droite (n+δ)k reste en place.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Au capital actuel k = ${f2(k0)}, l'épargne générée par une production appauvrie (${f2(s.inv(k0))}) ne couvre plus le besoin d'équipement (${f2(s.breakeven(k0))}) : le capital se dégrade plus vite qu'il n'est remplacé.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (décumulation)",
      texte: `Le capital par tête se déprécie vers le nouvel état régulier k* = ${f2(s.kStar)} : double effet du choc — moins de production par unité de capital ET moins de capital. La convergence vers le nouvel équilibre est progressive (rendements décroissants).`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Le niveau de vie d'équilibre recule de ${f2(base.yStar)} à ${f2(s.yStar)} : un choc de productivité permanent ampute durablement le PIB par tête. Dans le modèle de Solow, seule la reprise du progrès technique (hausse de A) peut restaurer la trajectoire — d'où le poids des politiques d'innovation et d'efficacité énergétique face aux chocs énergétiques.`,
    });
  }

  return {
    resume: `Choc : ${shockName} (α = ${f2(p.alpha)}, s = ${(p.s * 100).toFixed(0)} %) — l'économie converge de k = ${f2(k0)} vers k* = ${f2(s.kStar)}.`,
    steps,
  };
}


const f0 = (v) => Math.round(v).toLocaleString('fr-FR');
const f2 = (v) => v.toFixed(2).replace('.', ',');

export const SHOCKS = [
  { type: 'epargne', label: "Choc d'épargne", sub: 's = +5 pts', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'demographique', label: 'Choc démographique', sub: 'n = +0,5 pt/an', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
  { type: 'petrolier', label: 'Choc pétrolier', sub: 'A = −10 %', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
];

export const SLIDERS = [
  { key: 's', label: "Taux d'épargne s", min: 0.05, max: 0.6, step: 0.01, format: (v) => `${Math.round(v * 100)} %`,
    hint: "Pilote l'investissement s·f(k) et donc k* ; comparer s à α (règle d'or)." },
  { key: 'alpha', label: 'Part du capital α', min: 0.2, max: 0.7, step: 0.05, format: (v) => v.toFixed(2),
    hint: "Rendements décroissants du capital : plus α est faible, plus la convergence est rapide." },
  { key: 'n', label: 'Croissance démographique n', min: 0, max: 0.03, step: 0.0025, format: (v) => `${(v * 100).toFixed(2)} %/an`,
    hint: "Dilution du capital : la droite (n+δ)k pivote avec n." },
  { key: 'delta', label: 'Taux de dépréciation δ', min: 0.02, max: 0.15, step: 0.01, format: (v) => `${Math.round(v * 100)} %/an`,
    hint: "Usure du capital : alourdit le besoin d'investissement de maintenance." },
  { key: 'A', label: 'Productivité globale A', min: 0.7, max: 1.3, step: 0.01, format: (v) => v.toFixed(2),
    hint: "Niveau technologique : décale f(k) verticalement." },
];

export const DEBATES = [
  {
    school: 'Post-Keynésiens',
    authors: 'R. Harrod, E. Domar, J. Robinson',
    stance: 'La croissance est intrinsèquement instable : le fil du rasoir entre g garanti et g naturel, rien ne garantit leur convergence.',
    mechanism: 'Contre Solow : la substitutabilité des facteurs est limitée et l\'épargne est endogène au revenu ; l\'accumulation suit la demande effective, pas l\'inverse.',
  },
  {
    school: 'Néoclassiques',
    authors: 'R. Solow, T. Swan',
    stance: 'Rendements décroissants du capital : l\'économie converge vers un état régulier et seul le progrès technique (exogène) alimente la croissance de long terme.',
    mechanism: 'À s donné, k converge vers k* : la politique d\'épargne a un effet de niveau, jamais de taux de croissance. La règle d\'or discipline le choix de s.',
  },
  {
    school: 'Croissance endogène',
    authors: 'P. Romer, P. Aghion, P. Howitt',
    stance: 'Le progrès technique est endogène : il résulte de décisions d\'investissement en R&D, en capital humain et en innovation.',
    mechanism: 'Les idées sont non rivales : externalités de connaissance et rendements croissants agrégés rendent la croissance durablement sensible aux politiques publiques.',
  },
];

export function dyn(params, solve) {
  const k0 = solowBaselineK();
  const path = solowPath(params, k0);
  return {
    data: path.map((p) => ({ step: p.step, a: +p.k.toFixed(2) })),
    config: {
      aName: 'Capital par tête k', aColor: '#34d399', aPad: 0.5,
      caption: "Convergence du capital par tête vers le nouvel état régulier k* (rendements décroissants)",
    },
  };
}

export default {
  key: 'solow',
  label: 'Solow',
  sub: 'Croissance & accumulation du capital',
  defaults: SOLOW_DEFAULTS,
  solve: solowSolve,
  applyShock: applyShockSolow,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildSolow,
  dyn,
};
