export const OGDG_DEFAULTS = {
  c: 0.8,
  b: 50,
  G: 300,
  M: 500,
  oil: 1,
  rigidity: 60,
  YstarUser: 2000,
  horizon: 0,
};

const H_MONEY = 100;
const K_MONEY = 0.5;
const A_BASE = 350;

const alphaOf = (c) => 1 / (1 - c);

export function ogdgSolve(p) {
  const alpha = alphaOf(p.c);
  const denom = 1 + (alpha * p.b * K_MONEY) / H_MONEY;
  const drag = -80 * (p.oil - 1);
  const Ad = A_BASE + p.G + drag;
  const Ystar = p.YstarUser * (1 - 0.2 * (p.oil - 1));
  const PeBase = 1 + 0.9 * (p.oil - 1);
  const phi = 0.05 + 1.2 * (1 - p.rigidity / 100);

  const adY = (P) => (alpha * Ad + (alpha * p.b * p.M) / (H_MONEY * P)) / denom;

  const P_LT = (alpha * p.b * p.M) / (H_MONEY * (Ystar * denom - alpha * Ad));
  const Pe = PeBase + p.horizon * (P_LT - PeBase);

  const srasP = (Y) => Pe * (1 + (phi * (Y - Ystar)) / Ystar);

  let Y = Ystar;
  let P = Pe;
  for (let i = 0; i < 80; i++) {
    P = srasP(Y);
    const Yn = adY(P);
    Y = Y + 0.5 * (Yn - Y);
  }

  return { alpha, denom, Ad, Ystar, PeBase, Pe, phi, P_LT, adY, srasP, eq: { Y, P } };
}

export function ogdgBaseline() {
  const { YstarBase, P_LT_base } = ogdgCore({ ...OGDG_DEFAULTS });
  return { Y: YstarBase, P: P_LT_base };
}

function ogdgCore(p) {
  const alpha = alphaOf(p.c);
  const denom = 1 + (alpha * p.b * K_MONEY) / H_MONEY;
  const Ad = A_BASE + p.G;
  const YstarBase = p.YstarUser;
  const P_LT_base = (alpha * p.b * p.M) / (H_MONEY * (YstarBase * denom - alpha * Ad));
  return { YstarBase, P_LT_base };
}

export function ogdgPath(p, steps = 30) {
  const path = [];
  const probe = { ...p };
  for (let i = 0; i <= steps; i++) {
    probe.horizon = i / steps;
    const s = ogdgSolve(probe);
    path.push({ step: i, Y: s.eq.Y, P: s.eq.P, Pe: s.Pe });
  }
  return path;
}

export function applyShockOGDG(p, type) {
  const next = { ...p };
  if (type === 'budgetaire') next.G = p.G + 60;
  if (type === 'monetaire') next.M = p.M + 60;
  if (type === 'petrolier') next.oil = +(p.oil + 0.15).toFixed(2);
  return next;
}


function buildOGDG(shock, p) {
  const s = ogdgSolve(p);
  const base = ogdgBaseline();
  const { eq, Ystar, Pe, P_LT, phi, alpha } = s;
  const rigid = p.rigidity;
  const steps = [];

  const impactY = (() => {
    const probe = { ...p, horizon: 0 };
    return ogdgSolve(probe).eq;
  })();

  if (!shock) {
    return {
      resume: `Économie en équilibre de long terme : Y = Y* = ${f0(Ystar)}, P = ${f2(P_LT)}. Déplacez le curseur « horizon d'ajustement » pour visualiser la transition court terme → long terme.`,
      steps: [
        { titre: 'Structure du modèle', texte: `La demande globale OG décroît avec les prix (effet Keynes, rendement du capital). L'offre globale DG courte période dépend de la rigidité des prix : ${rigid >= 70 ? 'forte rigidité, DG très plate — les quantités s\'ajustent en premier' : rigid >= 40 ? 'rigidité intermédiaire' : 'prix flexibles, DG pentue — les prix s\'ajustent vite'}.` },
        { titre: 'Équilibre de long terme', texte: `À l'horizon long, les anticipations Pe convergent vers le niveau garantissant Y = Y* = ${f0(Ystar)} avec P = ${f2(P_LT)} : la production est à son potentiel, seule la monnaie fixe le niveau des prix (neutralité monétaire).` },
      ],
    };
  }

  const shockName = shock === 'budgetaire' ? 'budgétaire' : shock === 'monetaire' ? 'monétaire' : 'pétrolier';

  if (shock === 'budgetaire' || shock === 'monetaire') {
    const instru = shock === 'budgetaire' ? `les dépenses publiques (G : ${f0(p.G - 60)} → ${f0(p.G)})` : `la masse monétaire (M : ${f0(p.M - 60)} → ${f0(p.M)})`;
    steps.push({
      titre: '1. Effet d\'impact (demande globale)',
      texte: `La hausse de ${instru} déplace la courbe OG vers la droite. Avec les prix brièvement rigides, la production bondit de ${f0(base.Y)} à ${f0(impactY.Y)} : c'est le cœur de la lecture keynésienne de court terme.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Y = ${f0(impactY.Y)} > Y* = ${f0(Ystar)} : l'économie fonctionne au-dessus de son potentiel. Sur le marché du travail, l'emploi excédentaire tire les salaires ; les firmes répercutent leurs coûts dans les prix et révisent à la hausse leurs anticipations Pe.`,
    });
    steps.push({
      titre: '3. Mécanisme d\'ajustement (boucle prix-salaires)',
      texte: `La courbe DG courte période glisse vers le haut au fil des révisions de Pe : les prix montent, les encaisses réelles se contractent et la demande effective recule. ${rigid >= 70 ? `Avec une rigidité forte (${rigid} %), cet ajustement par les prix est lent : l'écart de production persiste plusieurs périodes.` : `Avec des prix relativement flexibles (rigidité ${rigid} %), l'ajustement est rapide : l'inflation corrige vite le déséquilibre.`}`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `À l'horizon long, Y = Y* = ${f0(Ystar)} et P = ${f2(P_LT)} (contre ${f2(base.P)} initialement) : la relance ${shock === 'monetaire' ? 'monétaire est neutre à long terme — elle ne laisse que de l\'inflation' : 'budgétaire ne soutient l\'activité qu\'à court terme — elle laisse un niveau de prix plus élevé et un solde public dégradé'}.`,
    });
  }

  if (shock === 'petrolier') {
    steps.push({
      titre: '1. Effet d\'impact (double choc d\'offre)',
      texte: `La flambée pétrolière (×${f2(p.oil)}) renchérit les coûts de production : la courbe DG courte période se déplace vers le haut (Pe : ${f2(base.P)} → ${f2(Pe)}). Le choc détruit aussi une part du potentiel : Y* recule de ${f0(2000)} à ${f0(Ystar)}. Simultanément, le pouvoir d'achat recule : l'OG se contracte légèrement.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Résultat : production en recul (Y = ${f0(eq.Y)} contre ${f0(base.Y)}) et prix en hausse (P = ${f2(eq.P)} contre ${f2(base.P)}) : la stagflation. Le trade-off inflation-chômage des années 1960 est rompu — la courbe de Phillips se dégrade.`,
    });
    steps.push({
      titre: '3. Mécanisme d\'ajustement (boucle prix-salaires)',
      texte: `Au point d'impact, le coût de l'énergie fait bondir les anticipations Pe au-delà de leur niveau de moyen terme (${f2(P_LT)}) : la production chute sous le potentiel. La récession entamée détend ensuite la boucle prix-salaires : Pe redescend, la DG courte période glisse vers le bas et l'économie regagne progressivement son nouveau potentiel. ${rigid >= 70 ? `La rigidité des prix (${rigid} %) prolonge la convalescence : le retour à l'équilibre est lent et coûteux en output.` : `Des prix relativement flexibles (rigidité ${rigid} %) accélèrent la résorption du déséquilibre.`}`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `À l'horizon long : Y = Y* = ${f0(Ystar)} (potentiel durablement amputé) et P = ${f2(P_LT)}. La perte de production est structurelle : aucune politique de demande ne peut la combler. Reste l'arbitrage — accommoder (valider l'inflation) ou désinflater (accepter une récession supplémentaire).`,
    });
  }

  return {
    resume: `Choc ${shockName} dans le modèle OG-DG (rigidité des prix ${rigid} %) : ${steps[steps.length - 1].texte.split('.')[0].toLowerCase()}.`,
    steps,
  };
}


const f0 = (v) => Math.round(v).toLocaleString('fr-FR');
const f2 = (v) => v.toFixed(2).replace('.', ',');

export const SHOCKS = [
  { type: 'budgetaire', label: 'Choc budgétaire', sub: 'ΔG = +60', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'monetaire', label: 'Choc monétaire', sub: 'ΔM = +60', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
  { type: 'petrolier', label: 'Choc pétrolier', sub: 'P énergie ×1,15', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
];

export const SLIDERS = [
  { key: 'c', label: 'Propension à consommer c', min: 0.5, max: 0.95, step: 0.01, format: (v) => v.toFixed(2),
    hint: "Détermine la pente de la courbe OG (demande globale)." },
  { key: 'b', label: "Sensibilité de l'investissement au taux b", min: 10, max: 150, step: 5, format: (v) => String(v),
    hint: "Canal des taux dans la OG : plus b est grand, plus OG est sensible aux prix." },
  { key: 'rigidity', label: 'Rigidité des prix', min: 0, max: 100, step: 5, format: (v) => `${v} %`,
    hint: "Rigidité forte = DG courte période plate : l'ajustement passe par les quantités." },
  { key: 'YstarUser', label: 'Production potentielle Y*', min: 1700, max: 2300, step: 25, format: (v) => String(v),
    hint: "Position de l'OG de long terme (droite verticale)." },
  { key: 'G', label: 'Dépenses publiques G', min: 100, max: 600, step: 10, format: (v) => String(v) },
  { key: 'M', label: 'Masse monétaire M', min: 200, max: 900, step: 10, format: (v) => String(v) },
  { key: 'horizon', label: "Horizon d'ajustement des anticipations Pe", min: 0, max: 1, step: 0.02, full: true,
    format: (v) => (v === 0 ? 'impact' : v === 1 ? 'moyen terme' : `${Math.round(v * 100)} %`),
    hint: "Fait glisser l'économie du point d'impact (Pe donné) vers l'équilibre de moyen terme (Y = Y*)." },
];

export const DEBATES = [
  {
    school: 'Keynésiens de la synthèse',
    authors: 'Hicks, Hansen, Samuelson',
    stance: 'La demande globale détermine la production à court terme : la relance est efficace quand les prix sont rigides.',
    mechanism: 'DG courte période plate (rigidité des prix) : un choc de demande déplace les quantités, pas les prix. Le multiplicateur opère pleinement tant que l\'économie est sous son potentiel.',
  },
  {
    school: 'Nouveaux Classiques',
    authors: 'R. Lucas, T. Sargent, R. Barro',
    stance: 'Seules les politiques non anticipées produisent des effets réels : la neutralité monétaire vaut même à court terme.',
    mechanism: 'Les agents anticipent la politique et révisent immédiatement Pe : la DG courte période se verticalise d\'emblée, le choc de demande ne fait que monter les prix.',
  },
  {
    school: 'Nouveaux Keynésiens (NKM)',
    authors: 'N. G. Mankiw, J. Taylor, J. Galí',
    stance: 'Les rigidités nominales sont micro-fondées (contrats, rigidité menu) : un arbitrage transitoire existe et justifie la stabilisation.',
    mechanism: 'Rigidité des prix à la Calvo : la DG courte période est pentue ; une règle de politique monétaire crédible stabilise inflation et écart de production.',
  },
  {
    school: 'Cycles réels (RBC)',
    authors: 'F. Kydland, E. Prescott',
    stance: 'Les fluctuations viennent de chocs réels de productivité, pas de la demande : la politique de stabilisation est inutile, voire nuisible.',
    mechanism: 'Le choc pétrolier est l\'archétype du choc technologique négatif : Y* recule et l\'économie se réajuste optimalement — aucune relance ne doit contrevenir.',
  },
];

export function dyn(params, solve) {
  const path = ogdgPath(params);
  return {
    data: path.map((p) => ({ step: `t${p.step}`, a: Math.round(p.Y), b: +p.P.toFixed(3) })),
    config: {
      aName: 'Production Y', aColor: '#38bdf8', aPad: 40,
      bName: 'Prix P', bColor: '#f87171', bPad: 0.05,
      caption: 'Révision progressive des anticipations de prix Pe du court terme vers le moyen terme',
    },
  };
}

export default {
  key: 'ogdg',
  label: 'OG-DG',
  sub: 'Offre & demande globales — AD-AS',
  defaults: OGDG_DEFAULTS,
  solve: ogdgSolve,
  applyShock: applyShockOGDG,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildOGDG,
  dyn,
};
