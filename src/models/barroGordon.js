// Incohérence temporelle (Kydland-Prescott 1977 ; Barro & Gordon 1983).
// Plan (u, π) : Phillips augmentée u = u_n − α(π − π^e) ;
// perte sociale L = ½π² + (b/2)(u − k·u_n)², cible d'emploi ambitieuse k < 1.
// Trois équilibres :
//   Engagement (règle crédible) : π = 0, u = u_n
//   Discrétion (Nash)          : π_discr = α·b·(1−k)·u_n > 0, u = u_n
//   Conservateur (Rogoff 1985) : π_Rogoff = α·b_c·(1−k)·u_n  avec b_c < b
export const BG_DEFAULTS = {
  b: 1.0,
  k: 0.75,
  bcRatio: 0.4,
  choc: null,
};

const ALPHA = 0.5;   // pente de la Phillips augmentée
const UN = 7;        // chômage naturel (en %)

export function bgSolve(p) {
  const piDiscr = ALPHA * p.b * (1 - p.k) * UN;
  const piRogoff = ALPHA * (p.bcRatio * p.b) * (1 - p.k) * UN;
  const perteEngagement = (p.b / 2) * Math.pow((1 - p.k) * UN, 2);
  const perteDiscr = perteEngagement + 0.5 * piDiscr * piDiscr;
  const perteRogoff = perteEngagement + 0.5 * piRogoff * piRogoff;
  // Équilibre actif selon le scénario
  const piEq = p.choc === 'discretion' ? piDiscr : p.choc === 'rogoff' ? piRogoff : 0;
  return { alpha: ALPHA, uN: UN, piDiscr, piRogoff, perteEngagement, perteDiscr, perteRogoff, piEq };
}

export function applyShockBg(p, type) {
  if (type === 'discretion') return { ...p, choc: type };
  if (type === 'rogoff') return { ...p, choc: type };
  if (type === 'regle') return { ...p, k: 1, choc: type };
  return p;
}

const f2 = (v) => v.toFixed(2).replace('.', ',');
const pc = (v) => v.toFixed(2).replace('.', ',') + ' %';

function buildBg(shock, p) {
  const s = bgSolve(p);

  if (!shock) {
    return {
      resume: `Perte sociale L = ½π² + (b/2)(u − k·u_n)² avec b = ${f2(p.b)}, k = ${f2(p.k)}. Trois équilibres : engagement π = 0 ; discrétion π_discr = α·b·(1−k)·u_n = ${pc(s.piDiscr)} ; conservateur (Rogoff, b_c/b = ${f2(p.bcRatio)}) π_Rogoff = ${pc(s.piRogoff)}. Dans tous les cas u = u_n = ${UN.toFixed(0)} %.`,
      steps: [
        { titre: 'Structure du jeu', texte: `La banque centrale minimise L = ½π² + (b/2)(u − k·u_n)² avec une cible d'emploi ambitieuse k·u_n = ${f2(p.k * UN)} % < u_n (k = ${f2(p.k)}). Or les salaires sont fixés AVANT sur π^e : la Phillips augmentée u = u_n − α(π − π^e) laisse croire qu'une surprise inflationniste peut pousser u sous u_n.` },
        { titre: 'Trois équilibres possibles', texte: `(1) ENGAGEMENT sur une règle crédible : π^e = π = 0, u = u_n, perte ${f2(s.perteEngagement)}. (2) DISCRÉTION : le biais inflationniste π_discr = α·b·(1−k)·u_n = ${pc(s.piDiscr)} est parfaitement anticipé, u = u_n quand même — perte ${f2(s.perteDiscr)}, strictement supérieure. (3) BANQUIER CONSERVATEUR (Rogoff) : poids b_c = ${f2(p.bcRatio * p.b)} sur l'emploi, biais réduit à ${pc(s.piRogoff)}.` },
      ],
    };
  }

  const steps = [];

  if (shock === 'discretion') {
    steps.push({ titre: "1. Effet d'impact (tentation discrétionnaire)", texte: `Le gouvernement annonce π = 0 ; les salaires sont contractés sur π^e = 0 (courbe de Phillips en position basse). Une fois les salaires figés, la tentation surgit : créer une surprise inflationniste pour pousser u vers k·u_n = ${f2(p.k * UN)} %. L'optimum discrétionnaire met en balance ½π² et le gain d'emploi (b/2)(u − k·u_n)².` });
    steps.push({ titre: '2. Déséquilibre (surprise partielle)', texte: `L'équilibre de Nash du jeu séquentiel : π_discr = α·b·(1−k)·u_n = ${pc(s.piDiscr)} sur la courbe π^e = 0, soit u = u_n − α·π_discr = ${f2(UN - ALPHA * s.piDiscr)} % < u_n. L'inflation produit un gain d'emploi transitoire : la promesse d'inflation nulle n'était pas crédible.` });
    steps.push({ titre: "3. Mécanisme d'ajustement (révision des anticipations)", texte: `Les agents observent l'écart et révisent : π^e passe à π_discr, la courbe de Phillips remonte. Toute nouvelle surprise coûterait plus qu'elle ne rapporte : à l'équilibre, π = π^e = π_discr et le chômage revient à u_n.` });
    steps.push({ titre: '4. Nouvel équilibre (biais inflationniste pur)', texte: `Équilibre discrétionnaire : π = ${pc(s.piDiscr)}, u = u_n = ${UN.toFixed(0)} %, perte ${f2(s.perteDiscr)} contre ${f2(s.perteEngagement)} sous engagement. L'économie porte une inflation permanente SANS aucun gain d'emploi : c'est le coût de l'incohérence temporelle (Kydland-Prescott, Barro-Gordon).` });
  }

  if (shock === 'rogoff') {
    steps.push({ titre: "1. Effet d'impact (nomination d'un conservateur)", texte: `Solution de Rogoff (1985) : confier la politique monétaire à un banquier « conservateur » qui pondère l'emploi par b_c = ${f2(p.bcRatio * p.b)} au lieu de b = ${f2(p.b)}, sans rien changer à la cible k = ${f2(p.k)}.` });
    steps.push({ titre: '2. Déséquilibre (tentation réduite)', texte: `La tentation discrétionnaire est proportionnelle au poids mis sur l'emploi : elle tombe à π_Rogoff = α·b_c·(1−k)·u_n = ${pc(s.piRogoff)} contre ${pc(s.piDiscr)} sous discrétion pure.` });
    steps.push({ titre: "3. Mécanisme d'ajustement", texte: `Les anticipations intègrent le nouveau biais : π^e = π_Rogoff, la courbe de Phillips se place à ce niveau. Le compromis crédibilité/flexibilité : le conservateur n'élimine pas toute politique contracyclique (il réagirait encore aux chocs d'offre), il supprime surtout le biais moyen.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `π = ${pc(s.piRogoff)}, u = u_n, perte ${f2(s.perteRogoff)} < ${f2(s.perteDiscr)} (discrétion) mais > ${f2(s.perteEngagement)} (règle stricte). Le biais résiduel est le « prix de l'assurance » contre les chocs : fondement théorique de l'indépendance des banques centrales (BCE, cibles d'inflation).` });
  }

  if (shock === 'regle') {
    steps.push({ titre: "1. Effet d'impact (règle monétaire stricte)", texte: `Règle d'inflation zéro, engageante et vérifiable : avec k = 1, la cible d'emploi coïncide avec u_n — la tentation de surprise disparaît mécaniquement : π_discr = α·b·(1−k)·u_n = ${pc(bgSolve({ ...p, k: 1 }).piDiscr)}.` });
    steps.push({ titre: '2. Déséquilibre (aucun gain à dévier)', texte: `Dévier de la règle rapporterait un gain d'emploi nul (les salaires anticipent déjà π^e = π = 0) mais coûterait ½π² : l'équilibre d'engagement est incitation-compatible. La crédibilité se substitue au conservatisme.` });
    steps.push({ titre: "3. Mécanisme d'ajustement", texte: `Les anticipations convergent vers π^e = 0 : la Phillips de court terme se cale en (u_n, 0). Plus de biais à anticiper, plus de remontée de courbe : le cycle inflation-anticipations s'éteint.` });
    steps.push({ titre: '4. Nouvel équilibre', texte: `π = 0, u = u_n = ${UN.toFixed(0)} %, perte ${f2(bgSolve({ ...p, k: 1 }).perteEngagement)} — minimale. Limite : en renonçant à k < 1, on abandonne toute tentative de piloter u sous u_n, y compris face aux chocs de demande. Le débat règle vs discrétion devient un arbitrage crédibilité / stabilisation.` });
  }

  return {
    resume: `Choc : ${shock === 'discretion' ? 'tentation discrétionnaire' : shock === 'rogoff' ? 'banquier central conservateur' : 'règle monétaire stricte (k = 1)'} — π d'équilibre = ${pc(s.piEq)}, u = u_n = ${UN.toFixed(0)} %.`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'discretion', label: 'Tentation discrétionnaire', sub: 'surprise inflationniste', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
  { type: 'rogoff', label: 'Banquier central conservateur', sub: 'Rogoff — b_c/b réduit', color: 'border-violet-600/60 bg-violet-600/20 text-violet-200' },
  { type: 'regle', label: 'Règle monétaire stricte', sub: 'k = 1 — biais nul', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
];

export const SLIDERS = [
  { key: 'b', label: "Poids de l'emploi dans la perte b", min: 0.2, max: 2, step: 0.05, format: f2,
    hint: "Société keynésienne (b élevé) : biais inflationniste plus fort." },
  { key: 'k', label: "Ambition de la cible d'emploi k (cible = k·u_n)", min: 0.5, max: 1, step: 0.01, format: f2,
    hint: "k < 1 : le gouvernement vise u_n − (1−k)u_n — source de l'incohérence temporelle." },
  { key: 'bcRatio', label: 'Conservatisme du banquier central (b_c / b)', min: 0.1, max: 1, step: 0.05, format: f2,
    hint: "Rogoff 1985 : un poids réduit sur l'emploi réduit le biais sans l'annuler." },
];

export const DEBATES = [
  {
    school: 'Incohérence temporelle & biais inflationniste',
    authors: 'F. Kydland & E. Prescott (1977), R. Barro & D. Gordon (1983)',
    stance: 'La discrétion conduit à une inflation positive sans gain d\u2019emploi : seule une règle crédible atteint l\u2019optimum.',
    mechanism: "Jeu séquentiel : salaires fixés avant la politique. L'optimum annoncé (π = 0) n'est pas incitation-compatible ; l'équilibre discrétionnaire porte le biais α·b·(1−k)·u_n. La solution passe par des mécanismes d'engagement (règles, réputation, contrats de banquier central).",
  },
  {
    school: 'Indépendance et conservatisme',
    authors: 'K. Rogoff (1985)',
    stance: "Déléguer la monnaie à un conservateur (poids b_c < b sur l'emploi) réduit le biais tout en conservant une marge de stabilisation.",
    mechanism: "Le compromis optimal pèse biais résiduel α·b_c·(1−k)·u_n contre réactivité aux chocs d'offre. Corollaires institutionnels : indépendance légale, mandat de stabilité des prix, contrats incitatifs (Walsh) — architecture des banques centrales modernes.",
  },
  {
    school: 'Critique post-keynésienne',
    authors: 'N. Kaldor, O. Blanchard & L. Summers (hystérèse)',
    stance: 'u_n n\u2019est pas invariant à la politique : la neutralité de long terme est un postulat, pas un fait.',
    mechanism: "Hystérèse : le chômage de longue durée déqualifie (effet Blanchard-Summers sur la WS), si bien qu'une politique expansionniste persistante fait DESCENDRE u_n lui-même. La cible k·u_n < u_n n'est alors pas absurde : l'engagement sur u_n fige un chômage que la demande pourrait réduire.",
  },
];

export function dyn(params, solve) {
  // Convergence adaptative de π vers le biais d'équilibre après le choc
  const target = solve.piEq;
  const data = [];
  let pi = 0;
  for (let t = 0; t <= 15; t++) {
    data.push({ step: t, a: +pi.toFixed(3), b: +target.toFixed(3) });
    pi += 0.35 * (target - pi);
  }
  return {
    data,
    config: {
      aName: 'Inflation π (%)', aColor: '#38bdf8', aPad: 4,
      bName: 'Biais d\u2019équilibre (%)', bColor: '#fbbf24', bPad: 4,
      caption: 'Révision des anticipations : l\u2019inflation converge vers le biais d\u2019équilibre, sans effet durable sur u',
    },
  };
}

export default {
  key: 'barrogordon',
  label: 'Incohérence temporelle',
  sub: 'Barro-Gordon 1983 — règles vs discrétion',
  defaults: BG_DEFAULTS,
  solve: bgSolve,
  applyShock: applyShockBg,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildBg,
  dyn,
};
