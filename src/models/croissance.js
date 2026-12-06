export const CROISSANCE_DEFAULTS = {
  s: 0.25,
  A: 0.3,
  phi: 0.3,
  delta: 0.05,
};

export function croissanceSolve(p) {
  const g = (p.s * p.A - p.delta) / (1 - p.phi);
  const gSansExternalite = p.s * p.A - p.delta;
  const gSolow = 0;
  const path = [];
  const T = 40;
  for (let t = 0; t <= T; t++) {
    path.push({
      step: t,
      y: +(100 * Math.pow(1 + Math.max(g, -0.05), t)).toFixed(1),
      yRef: +(100 * Math.pow(1 + Math.max(gSansExternalite, -0.05), t)).toFixed(1),
    });
  }
  return {
    g, gSansExternalite, gSolow, path, T,
    effetExternalite: g - gSansExternalite,
  };
}

export function croissanceGDeS(p, s) {
  return (s * p.A - p.delta) / (1 - p.phi);
}

export function applyShockCroissance(p, type) {
  const next = { ...p };
  if (type === 'subvention') next.A = +(p.A + 0.05).toFixed(2);
  if (type === 'epargne') next.s = Math.min(0.5, +(p.s + 0.05).toFixed(2));
  return next;
}

const f0 = (v) => Math.round(v).toLocaleString('fr-FR');
const f2 = (v) => v.toFixed(2).replace('.', ',');

function buildCroissance(shock, p) {
  const s = croissanceSolve(p);
  const base = croissanceSolve({ ...CROISSANCE_DEFAULTS });
  const steps = [];

  const shockName = shock === 'subvention' ? 'subvention publique à la R&D / éducation' : 'hausse permanente du taux d’épargne';

  if (!shock) {
    return {
      resume: `Croissance endogène : g = (sA − δ)/(1 − φ) = ${(s.g * 100).toFixed(1)} %/an, dont ${(s.effetExternalite * 100).toFixed(1)} pt venant des externalités de connaissance (φ = ${f2(p.phi)}). Modifiez s, A, φ, δ — ou comparez avec Solow.`,
      steps: [
        { titre: 'Le modèle AK avec externalités', texte: `Y = A(φ)·K : les rendements du capital agrégé sont croissants parce que l'accumulation produit des idées (learning-by-doing, Romer 1986). L'externalité de connaissance φ = ${f2(p.phi)} amplifie le rendement privé : g = (sA − δ)/(1 − φ) = ${f2((p.s * p.A - p.delta))}/(1 − ${f2(p.phi)}) = ${(s.g * 100).toFixed(1)} %/an.` },
        { titre: 'Contraste avec Solow', texte: `Dans Solow, les rendements décroissants éteignent l'accumulation : la croissance de long terme par tête y est nulle (progrès technique exogène). Ici, s et les politiques qui relèvent A ou φ agissent directement sur le taux de croissance — de façon PERMANENTE. La courbe du graphique montre g comme fonction de s : sa pente vaut A/(1 − φ).` },
      ],
    };
  }

  if (shock === 'subvention') {
    steps.push({
      titre: "1. Effet d'impact (investissement en savoir)",
      texte: `La subvention à la R&D et à l'éducation relève la productivité de la fonction AK : A : ${f2(CROISSANCE_DEFAULTS.A)} → ${f2(p.A)}. Le taux de croissance passe de ${(base.g * 100).toFixed(1)} % à ${(s.g * 100).toFixed(1)} %/an — effet de PENTE, pas de niveau.`,
    });
    steps.push({
      titre: '2. Divergence des trajectoires',
      texte: `L'écart de croissance (${f2((s.g - base.g) * 100)} pt/an) se cumule : après ${s.T} périodes, le PIB est multiplié par ${f2(s.path[s.T].y / 100)} contre ${f2(base.path[base.T].y / 100)} en l'absence de politique. L'écart explose avec le temps : il n'y a ni état régulier ni convergence.`,
    });
    steps.push({
      titre: "3. Mécanisme (boucle des idées)",
      texte: `Plus de savoir ⇒ productivité A plus forte ⇒ production plus élevée ⇒ davantage de ressources pour la recherche ⇒ encore plus d'idées. Les idées étant non rivales, l'externalité profite à tous : c'est le cercle vertueux de Romer, que le marché sous-produit seul (externalités non internalisées).`,
    });
    steps.push({
      titre: '4. Implications de politique économique',
      texte: `Contrairement à Solow où toute politique finit en effet de niveau, ici le multiplicateur 1/(1 − φ) = ${f2(1 / (1 - p.phi))} rend chaque point de productivité gagné durablement plus rentable. Subventions à la R&D, enseignement supérieur, brevets : le débat porte désormais sur leur rendement social comparé.`,
    });
  }

  if (shock === 'epargne') {
    steps.push({
      titre: "1. Effet d'impact (taux d'épargne)",
      texte: `Le taux d'épargne passe de ${Math.round(CROISSANCE_DEFAULTS.s * 100)} % à ${Math.round(p.s * 100)} % : dans le modèle AK, sans rendements décroissants pour l'éponger, ce surplus élève le taux de croissance lui-même : ${(base.g * 100).toFixed(1)} % → ${(s.g * 100).toFixed(1)} %/an, de façon PERMANENTE.`,
    });
    steps.push({
      titre: '2. Divergence des trajectoires',
      texte: `Après ${s.T} périodes : PIB multiplié par ${f2(s.path[s.T].y / 100)} contre ${f2(base.path[base.T].y / 100)} pour les paramètres initiaux. En Solow, le même choc aurait seulement déplacé k* (effet de niveau) avant de s'éteindre : c'est LA différence testable entre les deux théories.`,
    });
    steps.push({
      titre: "3. Mécanisme (accumulation auto-entretenue)",
      texte: `Plus de capital ⇒ plus de production ⇒ plus d'épargne investie ⇒ encore plus de capital : l'externalité de connaissance (φ = ${f2(p.phi)}) empêche le rendement marginal de s'effondrer. Le multiplicateur 1/(1 − φ) amplifie l'effet de s au-delà du simple produit sA.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre (il n\u2019y en a pas)',
      texte: `Croissance durablement ${(s.g * 100).toFixed(1)} %/an : dans la famille des modèles de croissance endogène, les choix d'aujourd'hui (épargne, innovation, éducation) déterminent le taux de croissance de demain — la politique économique ne peut pas se réfugier derrière un état régulier. Attention toutefois : si s dépasse la règle d'or de consommation, la croissance s'achète au prix du bien-être présent.`,
    });
  }

  return {
    resume: `Choc : ${shockName} — g : ${(base.g * 100).toFixed(1)} % → ${(s.g * 100).toFixed(1)} %/an (effet PERMANENT sur le taux de croissance, contrairement à Solow).`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'subvention', label: 'Subvention R&D / éducation', sub: 'A +0,05', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'epargne', label: "Hausse permanente de l'épargne", sub: 's +5 pts', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
];

export const SLIDERS = [
  { key: 's', label: "Taux d'épargne s", min: 0.05, max: 0.5, step: 0.01, format: (v) => `${Math.round(v * 100)} %`,
    hint: 'Effet de niveau dans Solow, effet de croissance DURABLE dans AK : le contraste clé.' },
  { key: 'A', label: 'Productivité globale A', min: 0.2, max: 0.5, step: 0.01, format: (v) => v.toFixed(2),
    hint: 'Rendement privé du capital : pilote la pente de g(s) via A/(1 − φ).' },
  { key: 'phi', label: 'Externalités de connaissance φ', min: 0, max: 0.8, step: 0.05, format: (v) => v.toFixed(2),
    hint: 'Learning-by-doing et non-rivalité des idées : multiplicateur 1/(1 − φ) sur la croissance.' },
  { key: 'delta', label: 'Taux de dépréciation δ', min: 0.02, max: 0.1, step: 0.01, format: (v) => `${Math.round(v * 100)} %/an`,
    hint: 'Usure du capital : retranche terme à terme de g.' },
];

export const DEBATES = [
  {
    school: 'Néoclassiques',
    authors: 'R. Solow (convergence conditionnelle)',
    stance: 'Sans progrès technique exogène, la croissance par tête s\u2019éteint : rendements décroissants obligent.',
    mechanism: 'Les économies convergent vers leur état régulier conditionné par s, n et les institutions : les politiques n\u2019ont qu\u2019un effet de niveau. La preuve empirique avancée : la convergence des économies de l\u2019OCDE.',
  },
  {
    school: 'Croissance endogène',
    authors: 'P. Romer, R. Lucas',
    stance: 'Le taux de croissance est déterminé à l\u2019intérieur du modèle : par l\u2019épargne, la R&D et le capital humain.',
    mechanism: 'Idées non rivales (Romer) et capital humain (Lucas) : rendements croissants agrégés, externalités de connaissance — g dépend durablement des choix publics et privés. C\u2019est exactement le rôle de φ dans ce modèle.',
  },
  {
    school: 'Schumpétériens',
    authors: 'P. Aghion, P. Howitt',
    stance: 'La croissance passe par la destruction créatrice : l\u2019innovation remplace les technologies anciennes et leurs rentes.',
    mechanism: 'La R&D est une course : chaque innovation crée une rente temporaire détruite par la suivante. Le bon niveau de protection (brevets) et de concurrence arbitre entre incitation à innover et vitesse de diffusion.',
  },
];

export function dyn(params, solve) {
  return {
    data: solve.path.map((h) => ({ step: h.step, a: h.y, b: h.yRef })),
    config: {
      aName: 'PIB (scénario courant)', aColor: '#34d399', aPad: 10,
      bName: 'PIB (paramètres initiaux)', bColor: '#fbbf24', bPad: 10,
      caption: 'Croissance endogène : avec des rendements constants (amplifiés par φ), l\u2019écart de croissance s\u2019accumule au lieu de s\u2019épuiser',
    },
  };
}

export default {
  key: 'croissance',
  label: 'Croissance endogène',
  sub: 'Modèles AK & Romer',
  defaults: CROISSANCE_DEFAULTS,
  solve: croissanceSolve,
  applyShock: applyShockCroissance,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildCroissance,
  dyn,
};
