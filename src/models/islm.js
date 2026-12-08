export const ISLM_DEFAULTS = {
  c: 0.8,
  b: 50,
  h: 100,
  k: 0.5,
  mu: 500,
  G: 300,
  M: 500,
  oil: 1,
  regime: 'flottant',
};

export const A_BASE = 350;
export const N_IMP = 0.1;
export const X0 = 200;
export const RSTAR = 5;

export const ISLM_PRESETS = {
  trappe: { label: 'Trappe à liquidité', sub: 'LM horizontale — monétaire inefficace', h: 2000, values: { h: 2000, regime: 'ferme' } },
  classique: { label: 'Cas classique', sub: 'LM verticale — éviction budgétaire quasi totale', h: 2, values: { h: 2, regime: 'ferme' } },
};

const alphaOf = (c) => 1 / (1 - c);

export function islmSolve(p) {
  const alpha = alphaOf(p.c);
  const t = 1 / alpha + N_IMP;
  const P = p.oil;
  const realM = p.M / P;
  const AdNoX = A_BASE + p.G - 80 * (p.oil - 1);

  const isR = (Y, S = 0) => (AdNoX + X0 + S - t * Y) / p.b;
  const lmR = (Y) => (p.k * Y - realM) / p.h;
  const bpR = (Y) => RSTAR + (N_IMP * Y - X0) / p.mu;

  const impact = (() => {
    const Y = (AdNoX + X0 + (p.b / p.h) * realM) / (t + (p.b * p.k) / p.h);
    return { Y, r: lmR(Y) };
  })();

  let eq;
  let S = 0;
  let Meff = p.M;
  if (p.regime === 'ferme') {
    const Y = impact.Y;
    eq = { Y, r: lmR(Y) };
    S = N_IMP * Y - X0;
  } else if (p.regime === 'flottant') {
    const denomF = 1 / alpha + ((p.b + p.mu) * p.k) / p.h;
    const Y = (AdNoX + p.mu * RSTAR + ((p.b + p.mu) * realM) / p.h) / denomF;
    const r = (p.k * Y - realM) / p.h;
    S = N_IMP * Y - p.mu * (r - RSTAR) - X0;
    eq = { Y, r };
  } else {
    const Y = (AdNoX + X0 * (1 + p.b / p.mu) - p.b * RSTAR) / (t + (p.b * N_IMP) / p.mu);
    const r = RSTAR + (N_IMP * Y - X0) / p.mu;
    Meff = p.k * Y - p.h * r;
    eq = { Y, r };
  }

  return { alpha, t, P, realM, AdNoX, S, Meff, impact, eq, isR, lmR, bpR };
}

export function islmBaseline() {
  return islmSolve({ ...ISLM_DEFAULTS }).impact;
}

export function islmPath(p, steps = 30) {
  const { lmR, AdNoX, realM, t, eq } = islmSolve(p);
  const path = [];
  if (p.regime === 'ferme') {
    const Y0 = islmSolve({ ...ISLM_DEFAULTS, regime: 'ferme' }).eq.Y;
    let Y = Y0;
    for (let i = 0; i <= steps; i++) {
      path.push({ step: i, Y, r: (p.k * Y - p.M / p.oil) / p.h });
      Y += 0.35 * (eq.Y - Y);
    }
  } else if (p.regime === 'flottant') {
    let S = 0;
    for (let i = 0; i <= steps; i++) {
      const Y = (AdNoX + X0 + S + (p.b / p.h) * realM) / (t + (p.b * p.k) / p.h);
      const r = lmR(Y);
      path.push({ step: i, Y, r });
      const surplus = X0 + S - N_IMP * Y + p.mu * (r - RSTAR);
      S += -0.12 * surplus;
    }
  } else {
    let M = p.M;
    for (let i = 0; i <= steps; i++) {
      const Y = (AdNoX + X0 + (p.b / p.h) * (M / p.oil)) / (t + (p.b * p.k) / p.h);
      const r = (p.k * Y - M / p.oil) / p.h;
      path.push({ step: i, Y, r });
      const surplus = X0 - N_IMP * Y + p.mu * (r - RSTAR);
      M += 0.25 * surplus * p.oil;
    }
  }
  return path;
}

export function applyShockISLM(p, type) {
  const next = { ...p };
  if (type === 'budgetaire') next.G = p.G + 60;
  if (type === 'monetaire') next.M = p.M + 60;
  if (type === 'petrolier') next.oil = +(p.oil + 0.15).toFixed(2);
  return next;
}

const f0 = (v) => Math.round(v).toLocaleString('fr-FR');
const f2 = (v) => v.toFixed(2).replace('.', ',');

function muLabel(mu) {
  if (mu >= 1500) return 'quasi parfaite';
  if (mu >= 600) return 'forte';
  if (mu >= 120) return 'intermédiaire';
  return 'faible';
}

function regimeLabel(regime) {
  return regime === 'fixe' ? 'change fixe' : regime === 'ferme' ? 'économie fermée (IS-LM)' : 'change flottant';
}

function buildISLM(shock, p) {
  const s = islmSolve(p);
  const base = islmSolve({ ...ISLM_DEFAULTS, regime: p.regime, h: p.h }).impact;
  const { eq, impact, S, Meff, alpha } = s;
  const steps = [];

  if (!shock) {
    return {
      resume: `Équilibre initial en ${regimeLabel(p.regime)}${p.regime === 'ferme' ? '' : ` (mobilité des capitaux ${muLabel(p.mu)})`}. Aucun choc : sélectionnez un choc ou un préréglage (trappe à liquidité, cas classique) pour dérouler la chaîne causale.`,
      steps: [
        { titre: 'Structure du modèle', texte: p.regime === 'ferme'
          ? `En économie fermée, seuls le marché des biens (IS, multiplicateur ${f2(alpha)}) et le marché de la monnaie (LM) déterminent l'équilibre : Y = ${f0(eq.Y)}, r = ${f2(eq.r)} %. Pas de contrainte extérieure ni de BP — la politique monétaire et budgétaire n'y font face qu'au dilemme interne éviction/stimulation.`
          : `Le marché des biens (IS, multiplicateur ${f2(alpha)}), le marché de la monnaie (LM) et la balance des paiements (BP) se croisent en un point unique : Y = ${f0(eq.Y)}, r = ${f2(eq.r)} %, aligné sur le taux mondial r* = ${f2(RSTAR)} %.` },
        { titre: 'Rôle du régime de change', texte: p.regime === 'fixe'
          ? "Sous change fixe, la parité est une contrainte : la banque centrale offre ou demande des devises au taux annoncé, si bien que la masse monétaire devient endogène (la LM se déplace pour assurer l'équilibre externe)."
          : p.regime === 'ferme'
          ? "En économie fermée, il n'y a ni change ni balance des paiements : la LM reflète la politique monétaire discrétionnaire de la banque centrale, seule maîtresse de M."
          : "Sous change flottant, la parité s'ajuste en permanence : les écarts de taux d'intérêt déclenchent des mouvements de capitaux qui font varier le change, donc les exportations nettes (l'IS glisse jusqu'à réaligner r sur r*)." },
        { titre: 'Pente de la LM', texte: `Avec h = ${p.h}, la LM est ${p.h >= 1000 ? 'quasi horizontale (trappe à liquidité) : la demande de monnaie absorbe toute variation, r est bloqué et la politique monétaire perd son canal' : p.h <= 10 ? 'verticale (cas classique) : la demande de monnaie ne dépend pas du taux, tout choc budgétaire évince intégralement l\u2019investissement' : 'de pente intermédiaire : les deux politiques ont des effets partiels'}.` },
      ],
    };
  }

  const shockName = shock === 'budgetaire' ? 'budgétaire' : shock === 'monetaire' ? 'monétaire' : 'pétrolier';

  if (shock === 'budgetaire') {
    steps.push({
      titre: "1. Effet d'impact (marché des biens)",
      texte: `La hausse des dépenses publiques accroît la demande globale : la courbe IS se déplace vers la droite. À taux d'intérêt inchangé, le revenu passerait de ${f0(base.Y)} à ${f0(impact.Y)} (multiplicateur keynésien 1/(1-c) = ${f2(alpha)} avec c = ${p.c}).`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: p.regime === 'ferme'
        ? `Au point d'impact, Y et r remontent (Y₁ = ${f0(impact.Y)}, r₁ = ${f2(impact.r)} %) : la demande de monnaie croît avec le revenu et fait monter r. L'investissement privé, sensible au taux (b = ${p.b}), commence à être évincé.`
        : `Au point d'impact, le revenu et le taux d'intérêt remontent (Y₁ = ${f0(impact.Y)}, r₁ = ${f2(impact.r)} %). La demande de monnaie augmentant avec le revenu, r dépasse le taux mondial r* : la balance des paiements devient excédentaire (entrées de capitaux ${p.mu >= 600 ? 'massives' : 'modérées'}).`,
    });
    if (p.regime === 'flottant') {
      steps.push({
        titre: "3. Mécanisme d'ajustement (change flottant)",
        texte: `L'excédent externe fait apprécier la monnaie : les exportations nettes se dégradent (X↓, M↑) et l'IS est ramené vers la gauche jusqu'à résorption de l'excédent de balance des paiements. ${p.mu >= 600 ? `Mobilité ${muLabel(p.mu)} : la contrainte extérieure s'impose immédiatement, r revient à r* — l'effet sur Y est évacué par le change.` : `Mobilité ${muLabel(p.mu)} : le réalignement sur r* n'est que partiel, r finit à ${f2(eq.r)} % et une part de la relance survit.`}`,
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: `Y passe de ${f0(base.Y)} à ${f0(eq.Y)} et r de ${f2(base.r)} % à ${f2(eq.r)} %. ${Math.abs(eq.Y - base.Y) < 40 ? "L'effet sur le revenu est quasi nul : la hausse de G a évincé l'investissement et les exportations nettes (éviction par le taux de change)." : "L'effet sur le revenu est partiellement évincé par la dégradation des exportations nettes."} Le solde budgétaire se dégrade.`,
      });
    } else if (p.regime === 'fixe') {
      steps.push({
        titre: "3. Mécanisme d'ajustement (change fixe)",
        texte: `L'excédent des paiements pousse à la hausse la devise sous ancrage : pour défendre la parité, la banque centrale rachète les devises offertes et abonde la base monétaire. La masse monétaire passe de ${f0(p.M)} à ${f0(Meff)} : la courbe LM glisse vers la droite jusqu'au retour de r à r*.`,
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: `Y passe de ${f0(base.Y)} à ${f0(eq.Y)} et r revient à ${f2(eq.r)} %. Sous change fixe, la politique budgétaire est ${p.mu >= 600 ? "pleinement efficace : la monnaie endogène financera l'expansion sans effet d'éviction par les taux" : "partiellement efficace : avec une mobilité faible, r reste au-dessus de r* et évince en partie l'investissement privé"}.`,
      });
    } else {
      steps.push({
        titre: "3. Mécanisme d'ajustement (marché de la monnaie)",
        texte: `En économie fermée, rien ne ramène r vers un taux mondial : la LM impose son arbitrage. ${p.h <= 10 ? 'LM verticale (cas classique) : r absorbe toute la relance, le revenu ne bouge pas — éviction totale de l\u2019investissement privé.' : p.h >= 1000 ? 'LM quasi horizontale (trappe à liquidité) : r reste bloqué, la relance budgétaire opère pleinement via le multiplicateur.' : `r s'établit à ${f2(eq.r)} % : l'éviction est partielle, le revenu monte à ${f0(eq.Y)}.`}`,
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: `Y passe de ${f0(base.Y)} à ${f0(eq.Y)} et r de ${f2(base.r)} % à ${f2(eq.r)} %. ${Math.abs(eq.Y - base.Y) < 40 ? 'Éviction totale : à LM verticale, seule la composition de la demande change (G remplace I).' : `Éviction de l'investissement d'autant plus forte que b = ${p.b} est grand et h = ${p.h} petit.`}`,
      });
    }
  }

  if (shock === 'monetaire') {
    steps.push({
      titre: "1. Effet d'impact (marché de la monnaie)",
      texte: `L'augmentation de la masse monétaire (M : ${f0(p.M - 60)} → ${f0(p.M)}) crée un excès d'offre de monnaie : la courbe LM se déplace vers la droite (bas). Le taux d'intérêt chute et l'investissement, sensible au taux (b = ${p.b}), repart : Y passe de ${f0(base.Y)} à ${f0(impact.Y)} au point d'impact.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: p.regime === 'ferme'
        ? `Avec r₁ = ${f2(impact.r)} %, l'écart de taux stimule l'investissement et la demande de biens : l'économie se déplace le long de sa nouvelle LM vers un revenu plus élevé.`
        : `Avec r₁ = ${f2(impact.r)} % < r* = 5 %, les placements domestiques deviennent moins attractifs : sorties de capitaux, la balance des paiements est déficitaire.`,
    });
    if (p.regime === 'flottant') {
      steps.push({
        titre: "3. Mécanisme d'ajustement (change flottant)",
        texte: "Le déficit externe déprécie la monnaie : les exportations nettes s'améliorent et l'IS glisse vers la droite jusqu'à ce que r retrouve r*. C'est le canal du change de la politique monétaire.",
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: `Y passe de ${f0(base.Y)} à ${f0(eq.Y)} avec r = ${f2(eq.r)} % ≈ r*. Sous change flottant, la politique monétaire est efficace : la dépréciation amplifie la relance via les exportations nettes.`,
      });
    } else if (p.regime === 'fixe') {
      steps.push({
        titre: "3. Mécanisme d'ajustement (change fixe)",
        texte: `Le déficit des paiements exerce une pression à la baisse sur la devise : pour défendre la parité, la banque centrale vend ses réserves et stérilise la monnaie. La masse monétaire effective revient de ${f0(p.M)} à ${f0(Meff)} : la LM retourne à sa position initiale.`,
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: `Y = ${f0(eq.Y)} et r = ${f2(eq.r)} % : ni le revenu ni le taux n'ont changé. Sous change fixe, la politique monétaire est inefficace (elle est « accaparée » par l'objectif de change) : c'est l'argument de l'assignation des instruments.`,
      });
    } else {
      steps.push({
        titre: "3. Mécanisme d'ajustement (marché des biens)",
        texte: p.h >= 1000
          ? 'LM quasi horizontale (trappe à liquidité) : le taux ne peut pratiquement pas descendre, l\u2019excès de monnaie est thésaurisé — la relance monétaire est impuissante, c\u2019est le diagnostic keynésien de 1936 et celui du Japon des années 2000.'
          : `La baisse de r stimule l'investissement jusqu'à ce que le marché des biens s'équilibre à nouveau : Y passe à ${f0(eq.Y)} avec r = ${f2(eq.r)} %. ${p.h <= 10 ? 'À LM verticale, la monnaie ne contrôle que les prix : Y ne bouge pas (neutralité monétaire).' : 'Le canal des taux opère pleinement en économie fermée.'}`,
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: p.h >= 1000
          ? `Y ≈ ${f0(eq.Y)} et r ≈ ${f2(eq.r)} % : la trappe à liquidité neutralise la politique monétaire — d'où la préférence keynésienne pour le budgétaire dans cette configuration.`
          : `Y passe de ${f0(base.Y)} à ${f0(eq.Y)} et r de ${f2(base.r)} % à ${f2(eq.r)} % ${p.h <= 10 ? '(revenu inchangé : neutralité monétaire à LM verticale)' : ''}.`,
      });
    }
  }

  if (shock === 'petrolier') {
    steps.push({
      titre: "1. Effet d'impact (choc d'offre)",
      texte: `La flambée du prix des énergies importées (indice pétrole ×${f2(p.oil)}) élève le niveau général des prix : les encaisses réelles M/P se contractent, la courbe LM se déplace vers la gauche (haut). ${p.regime === 'ferme' ? "En économie fermée, pas de terme d'exportations nettes : le choc passe surtout par la LM." : "Dans le même temps, le pouvoir d'achat recule et l'IS est légèrement poussé vers la gauche."}`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Au point d'impact, le revenu recule (Y₁ = ${f0(impact.Y)}) pendant que les prix montent : configuration de stagflation. Le modèle IS-LM, purement demandeur, ne peut représenter la boucle prix-salaires à l'œuvre.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement",
      texte: p.regime === 'flottant'
        ? `Le taux d'intérêt remonte (r₁ = ${f2(impact.r)} %), attirant des capitaux : la monnaie a tendance à s'apprécier, ce qui amortit partiellement l'inflation importée mais aggrave la contraction du revenu.`
        : p.regime === 'fixe'
        ? "La contraction du revenu détend la demande de monnaie ; la défense de la parité interdit toute dépréciation qui absorberait le choc : l'inflation importée se répercute pleinement sur les prix intérieurs."
        : `La remontée de r (r₁ = ${f2(impact.r)} %) contracte l'investissement : l'ajustement est intégralement interne, sans amortissement par le change.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Y = ${f0(eq.Y)} et r = ${f2(eq.r)} % en ${regimeLabel(p.regime)} : production plus faible et prix plus élevés. Pour analyser l'offre, l'arbitrage inflation-chômage et l'ajustement de long terme, passez au modèle OG-DG.`,
    });
  }

  return {
    resume: `Choc ${shockName} en ${regimeLabel(p.regime)}${p.regime === 'ferme' ? '' : `, mobilité des capitaux ${muLabel(p.mu)}`} : ${steps[steps.length - 1].texte.split('.')[0].toLowerCase()}.`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'budgetaire', label: 'Choc budgétaire', sub: 'ΔG = +60', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'monetaire', label: 'Choc monétaire', sub: 'ΔM = +60', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
  { type: 'petrolier', label: 'Choc pétrolier', sub: 'P énergie ×1,15', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
];

export const SLIDERS = [
  { key: 'c', label: 'Propension à consommer c', min: 0.5, max: 0.95, step: 0.01, format: (v) => v.toFixed(2),
    hint: "Pilote le multiplicateur keynésien 1/(1−c) et la pente de l'IS." },
  { key: 'b', label: "Sensibilité de l'investissement au taux b", min: 10, max: 150, step: 5, format: (v) => String(v),
    hint: "Plus b est élevé, plus l'IS est plate et forte l'éviction par les taux." },
  { key: 'h', label: 'Sensibilité de la demande de monnaie h', min: 2, max: 2000, step: 1, format: (v) => String(v),
    hint: 'h faible = LM verticale (monétarisme) ; h très élevé = trappe à liquidité (LM plate).' },
  { key: 'mu', label: 'Mobilité des capitaux μ', min: 30, max: 2000, step: 10, format: (v) => String(v),
    hint: 'μ grand = BP horizontale en r* ; μ faible = BP pentue.' },
  { key: 'G', label: 'Dépenses publiques G', min: 100, max: 600, step: 10, format: (v) => String(v) },
  { key: 'M', label: 'Masse monétaire M', min: 200, max: 900, step: 10, format: (v) => String(v) },
];

export const DEBATES = [
  {
    school: 'Keynésiens de la synthèse',
    authors: 'J. Hicks, P. Samuelson, R. Solow',
    stance: 'Le modèle IS-LM est le cœur de la synthèse : la politique budgétaire et la politique monétaire peuvent stabiliser la demande effective.',
    mechanism: 'Tout dépend des pentes : LM plate (trappe) → privilégier le budgétaire ; IS plate → privilégier le monétaire. Le multiplicateur est opérant tant que r ne monte pas trop.',
  },
  {
    school: 'Monétaristes',
    authors: 'M. Friedman, D. Patinkin',
    stance: 'La LM est quasi verticale (demande de monnaie stable, insensible au taux) : la politique monétaire domine, le budgétaire évince.',
    mechanism: 'À h faible, un choc budgétaire fait monter r sans créer de revenu durable (éviction totale) ; seul M pilote Y de façon stable à long terme — la règle de croissance monétaire remplace le discrétionnarisme.',
  },
  {
    school: 'Nouveaux Classiques',
    authors: 'R. Barro',
    stance: "L'équivalence ricardienne vide le budgétaire de son contenu : financer G par l'emprunt ou l'impôt est neutre pour la consommation.",
    mechanism: 'Les agents anticipent l\u2019impôt futur qui remboursera la dette et épargnent le déficit : l\u2019IS ne se déplace pas. Seules les surprises monétaires non anticipées ont des effets réels transitoires.',
  },
  {
    school: 'Post-Keynésiens',
    authors: 'B. Moore, M. Lavoie',
    stance: 'La monnaie est endogène : la banque centrale accommode la demande de crédits, la causalité va des crédits aux dépôts — la LM verticale est inversée.',
    mechanism: 'La banque centrale fixe le taux (LM horizontale au taux directeur) et la masse monétaire s\u2019adapte : c\u2019est l\u2019IS (la demande de crédit) qui pilote le financement, et le budgétaire n\u2019est pas contraint par un stock de monnaie donné.',
  },
];

export function dyn(params, solve) {
  const path = islmPath(params);
  return {
    data: path.map((p) => ({ step: `t${p.step}`, a: Math.round(p.Y), b: +p.r.toFixed(2) })),
    config: {
      aName: 'Revenu Y', aColor: '#38bdf8', aPad: 40,
      bName: 'Taux r (%)', bColor: '#fbbf24', bPad: 0.4,
      caption: params.regime === 'ferme'
        ? "Ajustement instantané des marchés internes : l'équilibre IS-LM est atteint sans contrainte extérieure"
        : params.regime === 'flottant'
        ? "Trajectoire par tâtonnement : ajustement du change (l'IS glisse) jusqu'au retour de r vers r*"
        : 'Trajectoire par tâtonnement : ajustement de la masse monétaire par la banque centrale',
    },
  };
}

export default {
  key: 'islm',
  label: 'IS-LM-BP',
  sub: 'Économie ouverte — Mundell-Fleming',
  defaults: ISLM_DEFAULTS,
  solve: islmSolve,
  applyShock: applyShockISLM,
  SHOCKS,
  SLIDERS,
  PRESETS: ISLM_PRESETS,
  DEBATES,
  buildAnalysis: buildISLM,
  dyn,
};
