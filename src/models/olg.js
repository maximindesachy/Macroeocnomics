// Générations imbriquées (Diamond, 1965) — utilité logarithmique, Cobb-Douglas y = A·k^α.
// Loi de mouvement exacte avec cotisation retraite par répartition τ :
//   k_{t+1} = [(1−τ)(1−α)·A] / {(1+n)·[(2+ρ) + (1+ρ)·τ·(1−α)/α]} · k_t^α
// État stationnaire : k* = c^(1/(1−α)) ; Règle d'Or : k_or = (αA/(1+n))^(1/(1−α)).
// Inefficacité dynamique : k* > k_or  ⇔  f'(k*) − 1 = r* < n.
export const OLG_DEFAULTS = {
  tau: 0,
  n: 0.02,
  rho: 0.3,
  A: 3.0,
  choc: null,
};

const ALPHA = 0.30;

export function olgSolve(p) {
  const denom = (2 + p.rho) + (1 + p.rho) * p.tau * (1 - ALPHA) / ALPHA;
  const c = ((1 - p.tau) * (1 - ALPHA) * p.A) / ((1 + p.n) * denom);
  const kStar = Math.pow(c, 1 / (1 - ALPHA));
  const kOr = Math.pow((ALPHA * p.A) / (1 + p.n), 1 / (1 - ALPHA));
  const rStar = (ALPHA * p.A) / Math.pow(kStar, 1 - ALPHA) - 1; // productivité marginale nette
  const inefficace = kStar > kOr;

  // Transition de k_t vers k* (départ à un tiers de l'état stationnaire initial)
  const path = [];
  let k = kStar / 3;
  for (let t = 0; t <= 25; t++) {
    path.push({ step: t, k, kStar });
    k = c * Math.pow(k, ALPHA);
  }

  return { c, kStar, kOr, rStar, inefficace, path, alpha: ALPHA };
}

export function applyShockOlg(p, type) {
  if (type === 'repartition') return { ...p, tau: 0.15, choc: type };
  if (type === 'vieillissement') return { ...p, n: Math.max(-0.02, +(p.n - 0.03).toFixed(3)), choc: type };
  if (type === 'inefficacite') return { ...p, tau: 0, rho: 0.1, choc: type };
  return p;
}

const f2 = (v) => v.toFixed(2).replace('.', ',');
const pc = (v) => (v * 100).toFixed(1).replace('.', ',') + ' %';

function buildOlg(shock, p) {
  const s = olgSolve(p);
  const base = olgSolve({ ...OLG_DEFAULTS });
  const statusTxt = `k* = ${f2(s.kStar)} ${s.inefficace ? '>' : '<'} k_or = ${f2(s.kOr)} — ${s.inefficace ? 'INEFFICACE dynamiquement (r* = ' + pc(s.rStar) + ' < n = ' + pc(p.n) + ')' : 'EFFICACE dynamiquement (r* = ' + pc(s.rStar) + ' > n = ' + pc(p.n) + ')'}`;

  if (!shock) {
    return {
      resume: `Loi d'accumulation k_{t+1} = c·k_t^α avec c = ${f2(s.c)} : état stationnaire k* = ${f2(s.kStar)}, Règle d'Or k_or = ${f2(s.kOr)}. ${statusTxt}.`,
      steps: [
        { titre: 'Structure du modèle', texte: `Deux générations se succèdent : les jeunes épargnent s = w/(2+ρ) (utilité log, préférence pour le présent ρ = ${f2(p.rho)}), les vieux désépargnent. Avec y = A·k^α (α = ${f2(ALPHA)}, A = ${f2(p.A)}) et croissance n = ${pc(p.n)}, l'équilibre des marchés donne la loi exacte k_{t+1} = [(1−τ)(1−α)A] / {(1+n)[(2+ρ) + (1+ρ)τ(1−α)/α]} · k_t^α, ici c = ${f2(s.c)}.` },
        { titre: 'État stationnaire et Règle d\u2019Or', texte: `La courbe concave k_{t+1} = c·k_t^α croise la droite à 45° en k* = c^(1/(1−α)) = ${f2(s.kStar)}. La Règle d'Or maximise la consommation par tête : f'(k_or) = 1 + n, soit k_or = (αA/(1+n))^(1/(1−α)) = ${f2(s.kOr)}. ${statusTxt}. ${s.inefficace ? "L'économie accumule trop : une éponge budgétaire (répartition ou dette) améliorerait le bien-être de toutes les générations." : "Le marché décentralisé ne sur-accumule pas ici."}` },
      ],
    };
  }

  const steps = [];

  if (shock === 'repartition') {
    steps.push({ titre: "1. Effet d'impact (cotisation sur les salaires)", texte: `Un système par répartition est instauré : τ = ${pc(p.tau)} de la masse salariale finance les retraites courantes. Le revenu disponible des jeunes chute : w(1−τ) = ${f2((1 - p.tau) * (1 - ALPHA) * p.A * Math.pow(s.kStar, ALPHA))} au lieu de ${f2((1 - ALPHA) * p.A * Math.pow(base.kStar, ALPHA))}. Leur épargne s = (1−τ)w/(2+ρ) baisse mécaniquement.` });
    steps.push({ titre: '2. Déséquilibre sur le marché des fonds prêtables', texte: `L'épargne privée alimentait l'investissement : son recul fait monter r et freine l'accumulation. La courbe de transition k_{t+1}(k_t) glisse vers le bas (coefficient c : ${f2(base.c)} → ${f2(s.c)}), tandis que la Règle d'Or k_or = ${f2(s.kOr)} reste inchangée (elle ne dépend pas de τ).` });
    steps.push({ titre: "3. Mécanisme d'ajustement", texte: `Génération après génération, k converge de ${f2(base.kStar)} vers le nouveau k* = ${f2(s.kStar)} (−${Math.round((1 - s.kStar / base.kStar) * 100)} %). Le taux d'intérêt remonte à r* = ${pc(s.rStar)}, désormais supérieur à n : l'économie quitte ${base.inefficace ? 'l\u2019inefficience' : 'sa position'} dynamique antérieure.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `k* = ${f2(s.kStar)} < k_or : l'économie est efficacement dynamique. Bilan de la répartition : elle soulage la génération initiale de vieux (transfert quasi gratuit) mais réduit durablement le capital et les salaires futurs (salaires ∝ k^α : −${Math.round((1 - Math.pow(s.kStar / base.kStar, ALPHA)) * 100)} %). Arbitrage intergénérationnel au cœur du débat Feldstein.` });
  }

  if (shock === 'vieillissement') {
    steps.push({ titre: "1. Effet d'impact (baisse de n)", texte: `Le vieillissement fait chuter la croissance démographique : n = ${pc(p.n)} au lieu de ${pc(OLG_DEFAULTS.n)}. La fraction de jeunes (épargnants) se réduit par rapport aux vieux (désépargnants).` });
    steps.push({ titre: '2. Déséquilibre', texte: `Moins d'épargne agrégée par unité de travail : le capital par tête doit remonter pour maintenir l'intensité capitalistique. La courbe de transition se redresse (c : ${f2(base.c)} → ${f2(s.c)}) et k* glisse de ${f2(base.kStar)} vers ${f2(s.kStar)}.` });
    steps.push({ titre: "3. Mécanisme d'ajustement", texte: `Fait remarquable : le rapport k*/k_or = [(1−τ)(1−α)] / [α(2+ρ) + (1+ρ)τ(1−α)] ne dépend PAS de n. Le vieillissement déplace k* et k_or dans le même rapport : le classement efficace/inefficace est inchangé (${s.inefficace ? 'toujours inefficace' : 'toujours efficace'}), mais r* = ${pc(s.rStar)} se rapproche de n = ${pc(p.n)}.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `k* = ${f2(s.kStar)}, k_or = ${f2(s.kOr)}. Le vieillissement densifie le capital par tête mais pèse sur la croissance du PIB total (facteur 1/(1+n)). Si de plus r* passe durablement sous n, une dette publique ou une répartition devient souhaitable — c'est l'argument Avrin-Turnovsky appliqué aux sociétés vieillissantes.` });
  }

  if (shock === 'inefficacite') {
    steps.push({ titre: "1. Effet d'impact (agents très patients)", texte: `Scénario d'inefficacité dynamique : préférence pour le présent ρ = ${f2(p.rho)} et τ = ${pc(p.tau)}. Les jeunes épargnent une grande part de leur salaire : s = w/(2+ρ) avec 2+ρ = ${f2(2 + p.rho)} seulement.` });
    steps.push({ titre: '2. Déséquilibre (sur-accumulation)', texte: `L'épargne abondante pousse le capital au-delà de la Règle d'Or : k* = ${f2(s.kStar)} > k_or = ${f2(s.kOr)}. La productivité marginale nette du capital s'effondre à r* = ${pc(s.rStar)}, inférieure à la croissance n = ${pc(p.n)}.` });
    steps.push({ titre: "3. Mécanisme d'ajustement", texte: `Avec r* < n, rembourser une dette croissant au taux n coûte moins que ce que rapporte le capital désinvesti : un schéma de répartition ou de dette publique peut financer la consommation des vieux tout en relâchant l'épargne excédentaire — amélioration pareto-améliorante intergénérationnelle (Samuelson 1958, Diamond 1965).` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `L'économie est dans le cas k* > k_or ⇔ r* < n : consommer une partie du capital (ou créer une dette pérenne) augmente la consommation de TOUTES les générations futures. C'est le fondement théorique des systèmes de retraite par répartition dans les économies à forte épargne et faible croissance.` });
  }

  return {
    resume: `Choc : ${shock === 'repartition' ? 'répartition τ = 15 %' : shock === 'vieillissement' ? 'vieillissement démographique' : 'inefficacité dynamique'} — ${statusTxt}.`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'repartition', label: 'Retraite par répartition', sub: 'τ = 15 %', color: 'border-sky-600/60 bg-sky-600/20 text-sky-200' },
  { type: 'vieillissement', label: 'Vieillissement démographique', sub: 'n −3 pts', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
  { type: 'inefficacite', label: "Cas d'inefficacité dynamique", sub: 'ρ = 0,10 — k* > k_or', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
];

export const SLIDERS = [
  { key: 'tau', label: 'Cotisation retraite par répartition τ', min: 0, max: 0.3, step: 0.01, format: pc,
    hint: "Prélève sur le salaire des jeunes : réduit l'épargne privée et k*, sans toucher k_or." },
  { key: 'n', label: 'Croissance démographique n', min: -0.02, max: 0.05, step: 0.005, format: (v) => (v * 100).toFixed(1).replace('.', ',') + ' %',
    hint: "Baisse de n (vieillissement) : relève k* et k_or dans le même rapport." },
  { key: 'rho', label: 'Préférence pour le présent ρ', min: 0.1, max: 0.8, step: 0.01, format: f2,
    hint: "ρ faible (patients) : forte épargne, k* élevé — conditions de l'inefficacité dynamique." },
  { key: 'A', label: 'Productivité A', min: 1, max: 5, step: 0.1, format: f2,
    hint: "Déplace k* et k_or proportionnellement : ne change pas leur rapport." },
];

export const DEBATES = [
  {
    school: 'Générations imbriquées & inefficacité dynamique',
    authors: 'P. Samuelson (1958), P. Diamond (1965)',
    stance: "Le marché décentralisé peut sur-accumuler le capital : k* > k_or (r* < n) justifie l'intervention publique intergénérationnelle.",
    mechanism: "Avec des générations finies, l'épargne n'est pas dictée par une dynastie : rien ne garantit la Règle d'Or. Quand r* < n, une dette publique perpétuelle ou un schéma de répartition est un « actif buoyant » qui améliore le bien-être de toutes les générations.",
  },
  {
    school: 'Répartition vs capitalisation',
    authors: 'M. Feldstein',
    stance: 'La répartition évince le capital privé et réduit le bien-être de long terme ; la capitalisation préserve k*.',
    mechanism: "Estimation du « Feldstein wedge » : la sécurité sociale réduirait l'épargne privée américaine de 30-50 %. Dans le modèle, τ fait chuter k* de façon permanente (ici k* : " + f2(olgSolve({ ...OLG_DEFAULTS }).kStar) + " → " + f2(olgSolve({ ...OLG_DEFAULTS, tau: 0.15 }).kStar) + ") : le rendement de la répartition (n) est comparé à celui de la capitalisation (r*).",
  },
  {
    school: 'Équivalence ricardienne dynastique',
    authors: 'R. Barro (1974)',
    stance: "Si les générations sont liées par des transferts volontaires (dynasties), la dette et la répartition sont neutres sur k*.",
    mechanism: "Avec altruisme intergénérationnel, le taux de cotisation τ est compensé par des legs accrus : l'épargne privée totale ne bouge pas, k* est inchangé. La neutralité des transferts intergénérationnels annule les effets de la répartition — sauf si la contrainte de non-négativité des legs mord.",
  },
];

export function dyn(params, solve) {
  return {
    data: solve.path.map((h) => ({ step: h.step, a: +h.k.toFixed(3), b: +h.kStar.toFixed(3) })),
    config: {
      aName: 'Capital k_t', aColor: '#38bdf8', aPad: 4,
      bName: 'État stationnaire k*', bColor: '#fbbf24', bPad: 4,
      caption: 'Transition du capital par tête vers le nouvel état stationnaire k* après modification de τ, n, ρ ou A',
    },
  };
}

export default {
  key: 'olg',
  label: 'Générations imbriquées (OLG)',
  sub: 'Diamond 1965 — épargne, retraite, Règle d\u2019Or',
  defaults: OLG_DEFAULTS,
  solve: olgSolve,
  applyShock: applyShockOlg,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildOlg,
  dyn,
};
