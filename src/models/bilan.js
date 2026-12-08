export const BILAN_DEFAULTS = {
  choc: 0,
  v: 3,
  sb: -4,
  mode: 'normal',
};

const T = 15;
const TAU = 0.25;
const S_BASE = 16;
const I_NORMAL = 12;
const D0 = 100;
const DTARGET = 70;

export function bilanSolve(p) {
  const bubble = p.mode === 'bilan';
  const d0 = -p.sb;

  let Y = 100;
  let D = bubble ? D0 : 80;
  let deleveraging = bubble;
  const Icut = p.v + 0.06 * p.choc;
  let I = bubble ? Math.max(3, I_NORMAL - Icut) : I_NORMAL;
  const path = [];
  let yMin = 100;
  let yMinT = 0;

  for (let t = 0; t <= T; t++) {
    const sPts = (S_BASE + 0.03 * p.choc) * (Y / 100);
    const desend = deleveraging && D > DTARGET ? Math.min(p.v, D - DTARGET) : 0;
    const absorption = d0 + TAU * (100 - Y);
    path.push({
      step: t,
      Y: +Y.toFixed(1),
      S: +sPts.toFixed(1),
      I: +I.toFixed(1),
      desend: +desend.toFixed(1),
      deficit: +absorption.toFixed(1),
    });
    yMin = Math.min(yMin, Y);
    if (Y === yMin) yMinT = t;

    if (deleveraging) {
      D = Math.max(DTARGET, D - desend);
      if (D <= DTARGET) deleveraging = false;
    }

    const gap = I + absorption - sPts;
    Y = Math.max(40, Y * (1 + (0.35 * gap) / 100));
    if (!deleveraging && I < I_NORMAL) I = Math.min(I_NORMAL, I + 0.8);
  }

  const last = path[T];
  return {
    path, T, bubble,
    Y: last.Y, yMin: +yMin.toFixed(1), yMinT,
    I: last.I, desend: last.desend, deficit: last.deficit,
    chute: +(100 - yMin).toFixed(1),
  };
}

export function applyShockBilan(p, type) {
  const next = { ...p };
  if (type === 'bulle') {
    next.mode = 'bilan';
    next.choc = Math.max(p.choc, 30);
  }
  if (type === 'austerite') {
    next.mode = 'bilan';
    next.choc = Math.max(p.choc, 30);
    next.sb = Math.max(p.sb, 0.5);
  }
  return next;
}

const f1 = (v) => v.toFixed(1).replace('.', ',');
const f2 = (v) => v.toFixed(2).replace('.', ',');

function buildBilan(shock, p) {
  const s = bilanSolve(p);
  const base = bilanSolve({ ...BILAN_DEFAULTS });
  const steps = [];

  if (!shock) {
    return {
      resume: `Temps normal : le PIB est stable (Y = ${f1(s.Y)}), l'épargne privée (${f1(S_BASE)} % du PIB) finance l'investissement (${f1(base.path[0].I)} %) et le déficit public (${f1(-BILAN_DEFAULTS.sb)} %). Déclenchez l'éclatement d'une bulle pour voir les entreprises basculer de la maximisation du profit à la minimisation de la dette.`,
      steps: [
        { titre: 'La thèse de Richard Koo', texte: `Après une crise financière, les entreprises voient leurs actifs s'effondrer alors que leurs dettes restent Nominales : elles cessent de maximiser le profit et minimisent la dette, quel que soit le taux d'intérêt. Le taux directeur peut être à 0 % : personne n'emprunte (« piège de la récession de bilan », Koo 2008).` },
        { titre: 'Le mécanisme de lecture', texte: `L'épargne privée S se répartit entre investissement I, remboursement net de dette et absorption par le déficit public. Tant que S > I + remboursement + absorption, l'excès d'épargne fuit la circulation et le PIB se contracte : le curseur du déficit public (sb = ${f2(p.sb)} %) détermine combien de l'épargne privée est absorbée.` },
      ],
    };
  }

  const nom = shock === 'bulle' ? 'éclatement d\u2019une bulle d\u2019actifs' : 'austérité budgétaire prématurée';

  steps.push({
    titre: "1. Effet d'impact (bascule vers la minimisation de la dette)",
    texte: `Les actifs perdent ${f1(Math.max(p.choc, 30))} % de leur valeur, les dettes restent intacts : les entreprises passent de l'endettement au remboursement forcé (v = ${f2(p.v)} % du PIB par an, cible D : ${f1(D0)} → ${f1(DTARGET)}). L'investissement privé s'effondre : I : ${f1(base.path[0].I)} → ${f1(s.path[1].I)} % du PIB, l'épargne de précaution monte (+${f1(0.03 * p.choc)} pt).`,
  });
  steps.push({
    titre: '2. Déséquilibre (l\'équation fatale)',
    texte: `Excès d'épargne privé : S = ${f1(s.path[1].S)} % du PIB, contre I + remboursement + absorption = ${f1(s.path[1].I + s.path[1].desend + s.path[1].deficit)} %${s.path[1].S > s.path[1].I + s.path[1].desend + s.path[1].deficit ? ` : l'écart (${f1(s.path[1].S - s.path[1].I - s.path[1].desend - s.path[1].deficit)} pt) fuit la demande chaque année.` : ` : à peine absorbé, le PIB s'enfonce.`} Le taux directeur ne change rien : les entreprises remboursent, ils n'empruntent pas — la politique monétaire est inopérante (taux zéro inclus).`,
  });
  steps.push({
    titre: "3. Mécanisme d'ajustement (la contraction du PIB)",
    texte: `Le PIB chute de 100 à ${f1(s.yMin)} (−${f1(s.chute)} pts, minimum en année ${s.yMinT}) : c'est le circuit du désendettement qui déprime le revenu national. ${s.bubble && p.sb <= -3 ? 'Le déficit public (stabilisateurs compris : absorption → ' + f1(s.deficit) + ' %) absorbe une partie de l\u2019épargne privée et amortit la chute — c\u2019est le rôle du déficit en récession de bilan.' : 'Avec un déficit public comprimé (sb = ' + f2(p.sb) + ' %), il ne reste presque rien pour absorber l\u2019épargne de désendettement : la contraction est bien plus profonde.'}`,
  });
  steps.push({
    titre: '4. Nouvel équilibre',
    texte: shock === 'bulle'
      ? `Une fois la dette revenue à la cible (D = ${f1(DTARGET)}), le désendettement cesse, l'investissement se rétablit et le PIB remonte vers ${f1(s.Y)}. C'est la « récession de bilan » de Koo : longue (décennie japonaise), mais survivable SI le déficit public compense l'épargne privée pendant la traversée.`
      : `L'austérité prématurée (sb = ${f2(p.sb)} %) retire au circuit la seule pompe qui fonctionnait : PIB à ${f1(s.Y)} (−${f1(s.chute)} pts), chute prolongée alors même que le taux directeur est à 0 %. C'est la leçon de 1937 (États-Unis) et de 2011 (zone euro) : consolider avant la fin du désendettement privé relance la dépression.`,
  });

  return {
    resume: `Choc : ${nom} — PIB : 100 → min ${f1(s.yMin)} (−${f1(s.chute)} pts), I : ${f1(base.path[0].I)} → ${f1(s.I)} %, absorption par le déficit : ${f1(s.deficit)} %.`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'bulle', label: 'Éclatement d\u2019une bulle d\u2019actifs', sub: 'bascule vers la minimisation de la dette', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  { type: 'austerite', label: 'Austérité budgétaire prématurée', sub: 'taux à 0 % mais consolidation quand même', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
];

export const SLIDERS = [
  { key: 'choc', label: "Ampleur du choc sur la valeur des actifs", min: 0, max: 60, step: 5, format: (v) => `−${Math.round(v)} %`,
    hint: 'Chute du prix des actifs ; les dettes, elles, restent nominales', full: false },
  { key: 'v', label: 'Vitesse de désendettement des entreprises v', min: 0, max: 6, step: 0.5, format: (v) => `${v.toFixed(1).replace('.', ',')} % du PIB / an`,
    hint: 'Flux de remboursement prioritaire sur l\u2019investissement', full: false },
  { key: 'sb', label: 'Solde budgétaire public (T − G)', min: -8, max: 2, step: 0.5, format: (v) => `${v.toFixed(1).replace('.', ',')} % du PIB`,
    hint: 'Négatif = déficit : c\u2019est lui qui absorbe l\u2019épargne privée', full: false },
];

export const DEBATES = [
  { school: 'Monétarisme / Nouvelle Synthèse', authors: 'Milton Friedman, Michael Woodford', stance: 'Une baisse suffisante des taux (voire des anticipations engages et du QE) suffit à relancer la demande : la récession vient d\u2019un choc monétaire, pas des bilans.', mechanism: 'Le canal des taux abaisse le coût du capital et relance I ; dans ce cadre, une récession prolongée à taux zéro signale une politique trop restrictive, pas une paralysie des emprunteurs.' },
  { school: 'Récession de bilan', authors: 'Richard Koo (2008)', stance: 'Après l\u2019éclatement d\u2019une bulle, les entreprises minimisent la dette au lieu de maximiser le profit : le taux directeur peut être à 0 %, aucune relance monétaire ne fonctionne ; seul le déficit public absorbe l\u2019épargne excédentaire.', mechanism: 'Les dettes étant nominales et les actifs déflatés, la rationalité même des entreprises (reconstituer les bilans) déprime la demande agrégée : c\u2019est une « chute d\u2019équilibre » durable tant que le désendettement dure.' },
  { school: 'Théorie Stock-Flux Cohérente', authors: 'Wynne Godley, Marc Lavoie', stance: 'Les flux doivent être lus comme des soldes entre stocks : le désendettement privé détruit des dépôts et contracte le revenu ; seul un déficit public (ou un excédent extérieur) peut compenser la fuite.', mechanism: 'Comptabilité à triple entrée : chaque créance a une contrepartie ; l\u2019excès d\u2019épargne privée se traduit mécaniquement par une contraction de Y sauf absorption par un autre solde.' },
];

export function dyn(params, solve) {
  return {
    data: solve.path.map((d) => ({ step: d.step, a: d.Y })),
    config: {
      aName: 'PIB (indice 100)', aColor: '#fbbf24', aPad: 10,
      caption: solve.bubble
        ? 'Récession de bilan : le PIB se contracte tant que le désendettement privé excède l\u2019absorption par le déficit public'
        : 'Temps normal : l\u2019épargne privée finance l\u2019investissement et le déficit public, le PIB est stable',
    },
  };
}

export default {
  key: 'bilan',
  label: 'Récession de bilan',
  sub: 'Richard Koo — minimisation de la dette',
  defaults: BILAN_DEFAULTS,
  solve: bilanSolve,
  applyShock: applyShockBilan,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildBilan,
  dyn,
};
