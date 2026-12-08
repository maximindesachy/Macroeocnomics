// Surréaction du taux de change (Dornbusch, 1976).
// Prix rigides à court terme (ajustement à la vitesse θ), change parfaitement flexible :
// à t = 0 le taux de change SAUTE pour satisfaire la PTINC, puis les prix montent
// lentement et le change s'apprécie vers son nouvel équilibre de PPA.
// Formules analytiques fermées après une expansion monétaire permanente Δm :
//   e(0) − ē₀ = Δm(1 + 1/(θλ))  >  Δm   (surréaction)
//   e(t) = ē_nouveau + (Δm/(θλ))·e^(−θt)
//   p(t) = p̄₀ + Δm(1 − e^(−θt))
//   i(t) = i* − (Δm/λ)·e^(−θt)          (PTINC : anticipation d'appréciation)
export const DORNBUSCH_DEFAULTS = {
  theta: 0.15,
  lambda: 1.5,
  choc: null,
};

const T = 20;      // trimestres
const E0 = 0;      // parité initiale (écarts en %, indice de référence)
const P0 = 0;      // niveau des prix initial
const ISTAR = 5;   // taux d'intérêt mondial i* (en %)

export function dornbuschSolve(p) {
  const dm = p.choc === 'expansion' ? 5 : p.choc === 'contraction' ? -5 : 0;
  const thetaLambda = p.theta * p.lambda;
  const jump = dm * (1 + 1 / thetaLambda);      // e(0) − ē₀
  const eNew = E0 + dm;                          // ē_nouveau (PPA de long terme)
  const path = [];
  for (let t = 0; t <= T; t++) {
    const decay = Math.exp(-p.theta * t);
    path.push({
      step: t,
      e: eNew + (dm / thetaLambda) * decay,
      p: P0 + dm * (1 - decay),
      i: ISTAR - (dm / p.lambda) * decay,
    });
  }
  return {
    dm, jump, eNew, T,
    overshoot: dm === 0 ? 0 : jump - eNew,       // amplitude de la surréaction au-dessus de ē_nouveau
    surreaction: thetaLambda < 1,                // surréaction au sens strict si θλ < 1
    path,
  };
}

export function applyShockDornbusch(p, type) {
  return { ...p, choc: type };
}

const f1 = (v) => v.toFixed(1).replace('.', ',');
const f2 = (v) => v.toFixed(2).replace('.', ',');

function buildDornbusch(shock, p) {
  const s = dornbuschSolve(p);

  if (!shock) {
    return {
      resume: `Change initial e₀ = ${E0.toFixed(0)}, prix p̄₀ = ${P0.toFixed(0)}, i* = ${ISTAR.toFixed(0)} %. Prix rigides (vitesse θ = ${f2(p.theta)}), demande de monnaie λ = ${f2(p.lambda)}. Déclenchez une expansion ou une contraction monétaire permanente pour visualiser la surréaction.`,
      steps: [
        { titre: 'Structure du modèle', texte: `Deux blocs : (1) la demande de monnaie m − p = −λ·i relie le taux d'intérêt au niveau des prix — les prix sont rigides à court terme et n'ajustent qu'à la vitesse θ ; (2) la PTINC i = i* + (ē−e attendu)/λ... soit i(t) = i* − dē/dt attendu : le change saute instantanément pour anticiper correctement sa trajectoire future. À long terme, la PPA impose Δē = Δp̄ = Δm.` },
        { titre: "Pourquoi un saut initial ?", texte: `Si les prix ne bougent pas, une expansion monétaire fait chuter i sous i*. Pour que les agents acceptent de détenir la monnaie nationale, il faut anticiper une APPRÉCIATION future du change : e doit donc d'abord monter AU-DESSUS de son nouvel équilibre de long terme. L'amplitude du dépassement vaut Δm/(θλ) : plus les prix sont rigides (θ faible) ou la monnaie sensible au taux (λ élevé), plus la surréaction est violente.` },
      ],
    };
  }

  const expand = shock === 'expansion';
  const dmTxt = expand ? '+5 %' : '−5 %';

  const steps = [];

  steps.push({
    titre: expand ? "1. Effet d'impact (saut instantané du change)" : "1. Effet d'impact (chute brutale du change)",
    texte: `La masse monétaire change de ${dmTxt} de façon permanente. Les prix sont rigides : p̄ reste ${P0.toFixed(0)} à t = 0, donc le taux d'intérêt saute à i(0) = i* − Δm/λ = ${f1(s.path[0].i)} % ${expand ? '(sous' : '(au-dessus de'} i* = ${ISTAR.toFixed(0)} %). La PTINC exige alors un saut du change : e(0) = Δm·(1 + 1/(θλ)) = ${f1(s.jump)}, soit bien AU-DESSUS du nouvel équilibre de PPA ē = ${f1(s.eNew)}. C'est la surréaction : le change bouge plus que la monnaie.`,
  });
  steps.push({
    titre: '2. Déséquilibre (surajustement du change)',
    texte: `Avec e(0) = ${f1(s.jump)} alors que l'équilibre de long terme est ${f1(s.eNew)}, le change est ${expand ? 'surévalué en dépréciation' : 'sous-évalué en appréciation'} de ${f1(s.overshoot)} points : ${expand ? "la compétitivité-prix est excessivement favorable, la demande agrégée excède le produit potentiel — pressions inflationnistes" : "les produits nationaux deviennent trop chers, la demande agrégée s'effondre — pressions déflationnistes"}. Les marchés savent pourtant que ce niveau n'est pas soutenable : ils anticipent une ${expand ? 'appréciation' : 'dépréciation'} progressive, ce qui justifie un i ${expand ? 'anormalement bas' : 'anormalement haut'} (PTINC).`,
  });
  steps.push({
    titre: "3. Mécanisme d'ajustement (prix lents, change rapide)",
    texte: `Les prix dérivent lentement : p(t) = Δm·(1 − e^(−θt)) avec θ = ${f2(p.theta)}. ${expand ? "La hausse des prix réduit la masse monétaire réelle, la demande de monnaie se resserre et i remonte vers i*" : "La baisse des prix accroît la monnaie réelle, i redescend vers i*"} : i(t) = i* − (Δm/λ)·e^(−θt). Mécaniquement, la dépréciation attendue (PTINC) s'amenuise, donc le change se ${expand ? 'rapproche de son équilibre par le haut (appréciation graduelle)' : 'rapproche de son équilibre par le bas (dépréciation graduelle)'} : e(t) = ē + (Δm/(θλ))·e^(−θt).`,
  });
  steps.push({
    titre: '4. Nouvel équilibre (neutralité de long terme)',
    texte: `À l'horizon de ${T} trimestres : e → ${f1(s.eNew)}, p → ${f1(s.eNew)} (PPA restaurée : le change et les prix ont varié comme M, soit ${dmTxt}), i → ${ISTAR.toFixed(0)} % = i*. Le long terme est neutre, MAIS la transition aura traversé un cycle de change complet : dépassement de ${f1(s.overshoot)} points puis retour. Amplitude gouvernée par 1/(θλ) = ${f2(1 / (p.theta * p.lambda))} — c'est toute la leçon de Dornbusch : la volatilité des changes naît de la lenteur des prix.`,
  });

  return {
    resume: `Choc : ${expand ? 'expansion' : 'contraction'} monétaire permanente ${dmTxt} — e saute à ${f1(s.jump)} (au-delà de ē = ${f1(s.eNew)}), puis s'ajuste graduellement ; p → ${f1(s.eNew)}, i → ${ISTAR.toFixed(0)} %.`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'expansion', label: 'Expansion monétaire permanente', sub: '+5 % M', color: 'border-sky-600/60 bg-sky-600/20 text-sky-200' },
  { type: 'contraction', label: 'Contraction monétaire', sub: '−5 % M', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
];

export const SLIDERS = [
  { key: 'theta', label: "Vitesse d'ajustement des prix θ", min: 0.05, max: 0.5, step: 0.01, format: (v) => v.toFixed(2),
    hint: "Prix rigides (θ faible) : le change doit davantage sauter — surréaction violente." },
  { key: 'lambda', label: 'Semi-élasticité de la demande de monnaie λ', min: 0.5, max: 3, step: 0.1, format: (v) => v.toFixed(1),
    hint: "λ élevé : i réagit peu à M, donc e doit sauter davantage pour équilibrer la PTINC." },
];

export const DEBATES = [
  {
    school: 'Surréaction à prix rigides',
    authors: 'R. Dornbusch (1976)',
    stance: 'Le change est volatil parce que les prix sont lents : les marchés d\'actifs équilibrent instantanément ce que les marchés de biens ajustent lentement.',
    mechanism: "À court terme la PTINC remplace la PPA : e saute de Δm(1 + 1/(θλ)) puis converge vers ē. Le dépassement n'est pas une bulle mais une conséquence rationnelle de la rigidité nominale — les années 1980 (dollar fort) illustrent ces surajustements.",
  },
  {
    school: 'Approche monétaire à prix flexibles',
    authors: 'J. Frenkel, M. Mussa',
    stance: 'Si les prix étaient flexibles, la PPA tiendrait en continu : le change suivrait les fondamentaux monétaires sans surréaction.',
    mechanism: "Dans le modèle monétaire pur, e = m − m* − (y − y*) + termes d'anticipations : le change varie comme les écarts d'offre de monnaie, sans transition cyclique. La surréaction est donc un artefact de la rigidité nominale, non une défaillance des marchés.",
  },
  {
    school: "Triangle d'incompatibilité",
    authors: 'R. Mundell, M. Fleming',
    stance: 'Change fixe, autonomie monétaire et libre circulation des capitaux sont mutuellement exclusifs : le choix du régime détermine qui subit le choc.',
    mechanism: "En changes fixes, la banque centrale défend la parité : M devient endogène et l'expansion monétaire est impossible — la surréaction de Dornbusch ne peut apparaître. En changes flottants, M est autonome mais e absorbe seule les chocs, d'où sa volatilité.",
  },
];

export function dyn(params, solve) {
  return {
    data: solve.path.map((h) => ({ step: h.step, a: +h.e.toFixed(2), b: +h.p.toFixed(2) })),
    config: {
      aName: 'Taux de change e (%)', aColor: '#38bdf8', aPad: 4,
      bName: 'Niveau des prix p (%)', bColor: '#fbbf24', bPad: 4,
      caption: 'Surréaction : le change saute au-delà de son nouvel équilibre puis converge ; les prix montent lentement jusqu\u2019à restaurer la PPA',
    },
  };
}

export default {
  key: 'dornbusch',
  label: 'Surréaction du change',
  sub: 'Dornbusch 1976 — prix rigides, PTINC',
  defaults: DORNBUSCH_DEFAULTS,
  solve: dornbuschSolve,
  applyShock: applyShockDornbusch,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildDornbusch,
  dyn,
};
