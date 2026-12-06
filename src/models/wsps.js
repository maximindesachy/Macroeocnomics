export const WSPS_DEFAULTS = {
  z: 0.9,
  mu: 0.25,
  A: 1,
};

const K_W = 0.02;
const L_STAR = 2000 / 0.95;

export function wspsSolve(p) {
  const wPS = p.A / (1 + p.mu);
  const wWS = (u) => p.A * (p.z - K_W * u);
  const uN = Math.max(0.5, (p.z - 1 / (1 + p.mu)) / K_W);
  const Yn = L_STAR * p.A * (1 - uN / 100);
  return { wPS, wWS, uN, Yn, ws: wWS, ps: () => wPS };
}

export function wspsBaseline() {
  return wspsSolve({ ...WSPS_DEFAULTS }).uN;
}

export function wspsPath(p, steps = 20) {
  const uN = wspsSolve(p).uN;
  const u0 = wspsSolve({ ...WSPS_DEFAULTS }).uN;
  const out = [];
  let u = u0;
  for (let i = 0; i <= steps; i++) {
    out.push({ step: i, u, uN });
    u += 0.25 * (uN - u);
  }
  return out;
}

export function applyShockWsps(p, type) {
  const next = { ...p };
  if (type === 'reforme') next.z = +(p.z - 0.03).toFixed(2);
  if (type === 'concurrence') next.mu = Math.max(0.05, +(p.mu - 0.05).toFixed(2));
  if (type === 'productivite') next.A = +(p.A - 0.06).toFixed(2);
  return next;
}

const f0 = (v) => Math.round(v).toLocaleString('fr-FR');
const f2 = (v) => v.toFixed(2).replace('.', ',');

function buildWsps(shock, p) {
  const s = wspsSolve(p);
  const base = wspsSolve({ ...WSPS_DEFAULTS });
  const steps = [];

  const shockName = shock === 'reforme' ? 'réforme du marché du travail (z ↓)'
    : shock === 'concurrence' ? 'politique de concurrence (μ ↓)'
    : 'choc de productivité / pétrolier (A ↓)';

  if (!shock) {
    return {
      resume: `Équilibre du marché du travail : WS croise PS en u_n = ${f2(s.uN)} % (NAIRU), salaire réel d'équilibre W/P = ${f2(s.wPS)}. Production potentielle Y_n = ${f0(s.Yn)}. Déclenchez un choc pour déplacer les courbes.`,
      steps: [
        { titre: 'Structure du modèle', texte: `La courbe WS (fixation des salaires) croît avec l'emploi : plus le chômage est faible, plus le pouvoir de négociation des travailleurs est fort. Elle dépend de z = ${f2(p.z)} (négociation, indemnisation) : W/P = A(z − ${f2(K_W)}·u). La droite PS (fixation des prix) est horizontale : les firmes appliquent leur marge μ = ${Math.round(p.mu * 100)} % sur le coût du travail, soit W/P = A/(1+μ) = ${f2(s.wPS)}.` },
        { titre: 'NAIRU et production potentielle', texte: `L'intersection détermine u_n = (z − 1/(1+μ))/k = ${f2(s.uN)} % : le taux de chômage compatible avec une inflation stable. La production potentielle s'en déduit : Y_n = A·(1 − u_n/100)·L = ${f0(s.Yn)}. Ce modèle est le socle de la courbe de Phillips et de l'OG-DG : tout déplacement de WS ou PS déplace u_n, donc Y_n.` },
      ],
    };
  }

  if (shock === 'reforme') {
    steps.push({
      titre: "1. Effet d'impact (baisse du pouvoir de négociation)",
      texte: `La réforme (indemnisation, droit du travail, salaires d'efficience) abaisse z : ${f2(WSPS_DEFAULTS.z)} → ${f2(p.z)}. La courbe WS glisse vers le bas : à chômage inchangé, le salaire exigé excède le salaire consenti.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Au NAIRU initial (${f2(base.uN)} %), WS < PS : les firmes peuvent embaucher à salaire réel constant — l'emploi se détend, le chômage recule.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement",
      texte: `Le chômage baisse jusqu'à ce que la pression salariale redevienne compatible avec la marge : convergence de ${f2(base.uN)} % vers le nouveau u_n = ${f2(s.uN)} %, à salaire réel W/P = ${f2(s.wPS)} inchangé.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Nouveau NAIRU : u_n = ${f2(base.uN)} % → ${f2(s.uN)} %, production potentielle Y_n = ${f0(s.Yn)} (au lieu de ${f0(base.Yn)}). C'est la logique des réformes structurelles : modifier le partage z/μ déplace u_n durablement, sans inflation.`,
    });
  }

  if (shock === 'concurrence') {
    steps.push({
      titre: "1. Effet d'impact (baisse des marges)",
      texte: `La politique de concurrence réduit le taux de marge : μ : ${Math.round(WSPS_DEFAULTS.mu * 100)} % → ${Math.round(p.mu * 100)} %. La droite PS monte de W/P = ${f2(base.wPS)} à ${f2(s.wPS)} : les firmes consentent un salaire réel plus élevé à chaque niveau d'emploi.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Au NAIRU initial, le salaire permis (PS) excède le salaire exigé (WS) : l'économie est sous son seuil de rentabilité salariale — embauches, tensions sur le marché du travail.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement",
      texte: `L'emploi se détend jusqu'à ce que la WS rattrape la nouvelle PS : convergence de ${f2(base.uN)} % vers u_n = ${f2(s.uN)} % avec un salaire réel d'équilibre relevé à W/P = ${f2(s.wPS)}.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `u_n : ${f2(base.uN)} % → ${f2(s.uN)} % et Y_n : ${f0(base.Yn)} → ${f0(s.Yn)}. Double dividende de la concurrence : plus d'emploi ET salaires réels plus élevés — la marge des firmes finançait un chômage structurel plus haut.`,
    });
  }

  if (shock === 'productivite') {
    steps.push({
      titre: "1. Effet d'impact (choc de productivité)",
      texte: `La productivité chute : A : ${f2(WSPS_DEFAULTS.A)} → ${f2(p.A)}. Les deux courbes glissent vers le bas proportionnellement : le salaire réel d'équilibre passe de W/P = ${f2(base.wPS)} à ${f2(s.wPS)}.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Le cake à partager est plus petit : le revenu réel par travailleur doit baisser. La question du choc pétrolier est identique — qui absorbe la perte de revenu réel : salaires, marges, ou emploi ?`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement",
      texte: `Comme A frappe WS et PS de façon symétrique, le NAIRU reste u_n = ${f2(s.uN)} % : l'ajustement passe par le niveau du salaire réel, pas par l'emploi. C'est la leçon des années 1970 : le choc pétrolier n'a détruit de l'emploi que là où les salaires réels ont REFUSÉ de baisser.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `u_n inchangé (${f2(s.uN)} %) mais salaire réel −${Math.round((1 - p.A / WSPS_DEFAULTS.A) * 100)} % et production potentielle Y_n : ${f0(base.Yn)} → ${f0(s.Yn)}. Le potentiel est durablement amputé : pour l'analyse de la boucle inflation-chômage, enchaînez sur la courbe de Phillips.`,
    });
  }

  return {
    resume: `Choc : ${shockName} — NAIRU ${f2(base.uN)} % → ${f2(s.uN)} %, Y_n ${f0(base.Yn)} → ${f0(s.Yn)}, W/P d'équilibre ${f2(s.wPS)}.`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'reforme', label: 'Réforme du marché du travail', sub: 'z −3 pts', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'concurrence', label: 'Politique de concurrence', sub: 'μ −5 pts', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
  { type: 'productivite', label: 'Choc productivité / pétrolier', sub: 'A −6 %', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
];

export const SLIDERS = [
  { key: 'z', label: 'Pouvoir de négociation et indemnisation z', min: 0.7, max: 1.0, step: 0.01, format: (v) => v.toFixed(2),
    hint: "Positionne la WS : allocations, salaire minimum, lois du travail — z élevé déplace u_n vers le haut." },
  { key: 'mu', label: 'Taux de marge des entreprises μ', min: 0.05, max: 0.6, step: 0.01, format: (v) => `${Math.round(v * 100)} %`,
    hint: "Pouvoir de marché : μ élevé abaisse la PS et monte le NAIRU." },
  { key: 'A', label: 'Productivité du travail A', min: 0.85, max: 1.15, step: 0.01, format: (v) => v.toFixed(2),
    hint: "Déplace WS et PS ensemble : change le salaire réel d'équilibre et Y_n, pas u_n." },
];

export const DEBATES = [
  {
    school: 'Néoclassiques standards',
    authors: 'M. Friedman, E. Phelps',
    stance: 'Le chômage structurel reflète les frictions et les distorsions : seules des institutions flexibles le réduisent.',
    mechanism: 'Salaires flexibles et mobilité du travail équilibrent le marché : le NAIRU n\u2019est autre que l\u2019effet des rigidités (z) et des pouvoirs de marché (μ). Toute rigidité salariale transforme un choc en chômage durable.',
  },
  {
    school: 'Nouveaux Keynésiens',
    authors: 'R. Layard, S. Nickell, J. Stiglitz',
    stance: 'Le cadre WS-PS est précisément le leur : institutions du travail et imperfections d\u2019information structurent u_n.',
    mechanism: 'Salaires d\u2019efficience : les firmes paient au-dessus du marché pour la productivité et la fidélité (Shapiro-Stiglitz). z et μ ne sont pas de simples rigidités mais des réponses rationnelles aux asymétries d\u2019information.',
  },
  {
    school: 'Post-Keynésiens',
    authors: 'J. Robinson, M. Kalecki',
    stance: 'Le chômage vient d\u2019abord de la demande effective : u_n n\u2019est pas une donnée indépendante de la conjoncture.',
    mechanism: 'Le chômage de longue durée déqualifie et déprime la WS (hystérèse) : u_n gravite vers u effectif. Mieux vaut soutenir la demande que compresser les salaires — le choc de productivité doit être absorbé par les marges, pas par l\u2019emploi.',
  },
];

export function dyn(params, solve) {
  const path = wspsPath(params);
  return {
    data: path.map((h) => ({ step: h.step, a: +h.u.toFixed(2), b: +h.uN.toFixed(2) })),
    config: {
      aName: 'Chômage u (%)', aColor: '#38bdf8', aPad: 4,
      bName: 'NAIRU u_n (%)', bColor: '#f87171', bPad: 4,
      caption: 'Ajustement du chômage effectif vers le nouveau chômage structurel u_n après déplacement de WS ou PS',
    },
  };
}

export default {
  key: 'wsps',
  label: 'WS-PS',
  sub: 'Marché du travail & NAIRU',
  defaults: WSPS_DEFAULTS,
  solve: wspsSolve,
  applyShock: applyShockWsps,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildWsps,
  dyn,
};
