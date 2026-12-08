export const DEFI_ETAPES = [
  "Effet d'impact",
  'Déséquilibre sur les marchés',
  "Mécanisme d'ajustement",
  'Nouvel équilibre',
];

export const SIGNS = { up: '↑', down: '↓', flat: '=' };

const signOf = (delta, ref) =>
  Math.abs(delta) < 1e-6 * Math.max(1, Math.abs(ref)) ? 'flat' : delta > 0 ? 'up' : 'down';

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const mobilityLabel = (mu) =>
  mu >= 1500 ? 'quasi parfaite' : mu >= 600 ? 'forte' : mu >= 120 ? 'intermédiaire' : 'faible';

export function defiVariables(config, params) {
  switch (config.key) {
    case 'islm': {
      const vars = [
        { label: 'Production Y', value: (s) => s.eq.Y, etape: 3 },
        { label: "Taux d'intérêt r", value: (s) => s.eq.r, etape: 3 },
      ];
      if (params.regime === 'fixe') {
        vars.push({ label: 'Masse monétaire M (endogène)', value: (s) => s.Meff, etape: 2 });
      } else {
        vars.push({ label: 'Investissement privé I', value: (s, p) => -p.b * s.eq.r, etape: 2 });
      }
      return vars;
    }
    case 'ogdg':
      return [
        { label: 'Production Y', value: (s) => s.eq.Y, etape: 3 },
        { label: 'Niveau des prix P', value: (s) => s.eq.P, etape: 3 },
        { label: 'Anticipations de prix Pe', value: (s) => s.Pe, etape: 2 },
      ];
    case 'phillips':
      return [
        { label: 'Chômage u', value: (s) => s.uEff, etape: 3 },
        { label: 'Inflation π', value: (s) => s.cur.pi, etape: 3 },
        { label: 'Anticipations π^e', value: (s) => s.cur.piE, etape: 2 },
      ];
    case 'solow':
      return [
        { label: 'Capital par tête k*', value: (s) => s.kStar, etape: 3 },
        { label: 'Production par tête y*', value: (s) => s.yStar, etape: 3 },
        { label: 'Consommation par tête c*', value: (s) => s.cStar, etape: 3 },
      ];
    case 'wsps':
      return [
        { label: 'Chômage structurel u_n', value: (s) => s.uN, etape: 3 },
        { label: 'Production potentielle Y_n', value: (s) => s.Yn, etape: 3 },
        { label: 'Salaire réel W/P', value: (s) => s.wPS, etape: 0 },
      ];
    case 'ismp':
      return [
        { label: 'Écart de production (Y − Y_n)', value: (s) => s.gap, etape: 3 },
        { label: "Taux d'intérêt réel r", value: (s) => s.r, etape: 2 },
        { label: 'Taux nominal i = r + π', value: (s) => s.nominal, etape: 3 },
      ];
    case 'dette':
      return [
        { label: 'Dette/PIB à 25 ans b₂₅', value: (s) => s.bEnd, etape: 3 },
        { label: 'Solde primaire stabilisant s_p*', value: (s) => s.spStar, etape: 0 },
        { label: 'Effet boule de neige r − g', value: (s) => s.drift, etape: 0 },
      ];
    case 'croissance':
      return [
        { label: 'Taux de croissance g', value: (s) => s.g, etape: 0 },
        { label: 'Croissance sans externalité (φ = 0)', value: (s) => s.gSansExternalite, etape: 0 },
        { label: 'Niveau de Y à 40 ans', value: (s) => s.path[s.path.length - 1].y, etape: 3 },
      ];
    case 'minsky':
      return [
        { label: "Prix des actifs P (fin d'horizon)", value: (s) => s.P, etape: 3 },
        { label: 'Levier privé L (fin d\'horizon)', value: (s) => s.L, etape: 2 },
        { label: 'Croissance g (fin d\'horizon)', value: (s) => s.g, etape: 3 },
      ];
    case 'bilan':
      return [
        { label: "PIB Y (fin d'horizon)", value: (s) => s.Y, etape: 3 },
        { label: 'PIB creux de la récession', value: (s) => s.yMin, etape: 3 },
        { label: "Absorption par le déficit public (fin d'horizon)", value: (s) => s.deficit, etape: 2 },
      ];
    case 'sfc':
      return [
        { label: "PIB Y (fin d'horizon)", value: (s) => s.Y, etape: 3 },
        { label: 'Solde public (T − G)/Y', value: (s) => s.bg, etape: 3 },
        { label: 'Balance courante (X − M)/Y', value: (s) => -s.bm, etape: 2 },
      ];
    default:
      return [];
  }
}

function defiContext(config, params) {
  if (config.key === 'islm') {
    if (params.regime === 'fixe') return 'change fixe';
    if (params.regime === 'ferme') return 'économie fermée (IS-LM)';
    return `change flottant, mobilité des capitaux ${mobilityLabel(params.mu)}`;
  }
  if (config.key === 'phillips') {
    if (params.regime === 'originelle') return 'Phillips originelle (arbitrage stable)';
    if (params.regime === 'rationnelle')
      return `anticipations rationnelles, politique ${params.anticipe ? 'anticipée' : 'non anticipée'}`;
    return 'anticipations adaptatives (Friedman-Phelps)';
  }
  if (config.key === 'ismp' && params.zlb) return 'plancher zéro (ZLB) actif';
  if (config.key === 'minsky') return `financement ${params.aversion <= 1 ? 'relâché' : 'prudent'}, réflexivité κ = ${params.kappa.toFixed(2).replace('.', ',')}`;
  if (config.key === 'bilan') return 'taux directeur à 0 %, dettes nominales';
  if (config.key === 'sfc') return `cibles : privé ${params.sp.toFixed(1).replace('.', ',')} %, extérieur ${params.ca >= 0 ? '+' : '−'}${Math.abs(params.ca).toFixed(1).replace('.', ',')} %, public ${params.gb.toFixed(1).replace('.', ',')} %`;
  return null;
}

export function makeDefi(config) {
  let params = { ...config.defaults };
  if (config.key === 'islm') {
    params.regime = pick(['flottant', 'fixe', 'ferme']);
  }
  if (config.key === 'phillips') {
    params.regime = pick(['originelle', 'adaptative', 'rationnelle']);
    if (params.regime === 'rationnelle') params.anticipe = Math.random() < 0.5;
    params.t = 12;
  }
  const shockDef = pick(config.SHOCKS);
  const shock = shockDef.type;

  const base = config.solve({ ...params });
  const shocked = config.applyShock({ ...params }, shock);
  if (config.key === 'phillips') shocked.t = 12;
  const target = config.solve(shocked);

  const items = defiVariables(config, params).map(({ label, value, etape }) => {
    const b = value(base, params);
    return { label, etape, actual: signOf(value(target, params) - b, b) };
  });

  return {
    modelKey: config.key,
    label: config.label,
    shock,
    shockLabel: shockDef.label,
    shockSub: shockDef.sub,
    params,
    context: defiContext(config, params),
    items,
  };
}

export function scoreDefi(defi, answers) {
  const wrong = [];
  defi.items.forEach((it, i) => {
    if (!answers[i] || answers[i] !== it.actual) wrong.push(i);
  });
  return { score: defi.items.length - wrong.length, wrong };
}
