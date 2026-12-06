export const DETTE_DEFAULTS = {
  r: 3,
  g: 1.5,
  sp: 0,
  b0: 100,
};

const T_HORIZON = 25;

export function detteSolve(p) {
  const drift = (p.r - p.g) / 100;
  const spStar = drift * p.b0;
  const path = [];
  let b = p.b0;
  for (let t = 0; t <= T_HORIZON; t++) {
    path.push({ step: t, b: +b.toFixed(1) });
    b = b + drift * b - p.sp;
  }
  const bEnd = path[T_HORIZON].b;
  const explosive = drift > 0 && p.sp < spStar;
  const convergent = drift < 0 || (drift === 0 && p.sp > 0);
  return {
    drift, spStar, path, T: T_HORIZON, bEnd,
    explosive, convergent,
    anneesDoublement: drift > 0.0001 ? Math.round(Math.log(2) / Math.log(1 + drift)) : null,
  };
}

export function applyShockDette(p, type) {
  const next = { ...p };
  if (type === 'taux') next.r = +(p.r + 1.5).toFixed(1);
  if (type === 'relance') next.sp = +(p.sp - 2).toFixed(1);
  if (type === 'consolidation') next.sp = +(p.sp + 2).toFixed(1);
  return next;
}

const f0 = (v) => Math.round(v).toLocaleString('fr-FR');
const f2 = (v) => v.toFixed(2).replace('.', ',');

function buildDette(shock, p) {
  const s = detteSolve(p);
  const base = detteSolve({ ...DETTE_DEFAULTS });
  const steps = [];

  const shockName = shock === 'taux' ? 'remontée des taux (r ↑)'
    : shock === 'relance' ? 'plan de relance (s_p ↓)'
    : 'consolidation budgétaire (s_p ↑)';

  if (!shock) {
    return {
      resume: `Trajectoire de la dette : r = ${f2(p.r)} %, g = ${f2(p.g)} %, solde primaire s_p = ${f2(p.sp)} % du PIB, b₀ = ${f0(p.b0)} % → b₂₅ = ${f0(s.bEnd)} %. ${s.explosive ? 'Effet boule de neige' : s.convergent ? 'Désendettement passif' : 'Trajectoire contrôlée par le solde primaire'}.`,
      steps: [
        { titre: "L'équation de Domar de la dette", texte: `Δb = (r − g)·b₋₁ − s_p : le ratio dette/PIB dérive du différentiel taux-croissance, corrigé du solde primaire. Ici r − g = ${f2(p.r - p.g)} pt, si bien que chaque année la dette dérive de ${(s.drift * 100).toFixed(2)} pt du PIB (hors solde primaire).` },
        { titre: 'Le solde primaire stabilisant', texte: `Pour figer b à b₀ = ${f0(p.b0)} %, il faut s_p* = (r − g)·b₀ = ${f2(s.spStar)} % du PIB. ${s.spStar > 0 ? `Comme r > g, un excédent primaire est nécessaire : le service de la dette croît plus vite que le PIB.` : `Comme r ≤ g, la croissance finance la dette : même un déficit primaire modéré est soutenable.`}` },
      ],
    };
  }

  if (shock === 'taux') {
    steps.push({
      titre: "1. Effet d'impact (taux d'intérêt)",
      texte: `Les taux réels remontent : r : ${f2(DETTE_DEFAULTS.r)} % → ${f2(p.r)} %. Le différentiel r − g passe de ${f2(DETTE_DEFAULTS.r - DETTE_DEFAULTS.g)} à ${f2(p.r - p.g)} pt : le coût du service de la dette bondit à chaque refinancement.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Le solde primaire stabilisant monte à s_p* = ${f2(s.spStar)} % du PIB ${s.spStar > DETTE_DEFAULTS.spStar ? "(contre " + f2(DETTE_DEFAULTS.spStar) + " % avant le choc)" : ""} : sans effort budgétaire, la dette s'auto-alimente.`,
    });
    steps.push({
      titre: "3. Mécanisme (effet boule de neige)",
      texte: `Δb = (r − g)b − s_p avec r > g et s_p < s_p* : la dette croît géométriquement, b₂₅ ≈ ${f0(s.bEnd)} % du PIB ${s.anneesDoublement ? `(doublement en ~${s.anneesDoublement} ans au rythme actuel)` : ""}. Chaque point de dette supplémentaire alourdit demain le service d'intérêt : la dynamique s'auto-entretient.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: s.explosive
        ? `Trajectoire explosive : il faut soit un excédent primaire s_p ≥ ${f2(s.spStar)} % (consolidation), soit restaurer g (réformes de croissance), soit compter sur l'inflation (taxe implicite sur les créanciers). C'est le dilemme des dettes souveraines depuis Domar (1944).`
        : `Avec r − g = ${f2(p.r - p.g)} pt et s_p = ${f2(p.sp)} %, la trajectoire reste maîtrisée : b₂₅ = ${f0(s.bEnd)} %.`,
    });
  }

  if (shock === 'relance') {
    steps.push({
      titre: "1. Effet d'impact (déficit primaire)",
      texte: `Le plan de relance dégrade le solde primaire : s_p : ${f2(DETTE_DEFAULTS.sp)} % → ${f2(p.sp)} % du PIB. La dette financée s'ajoute au stock : b dérive d'autant plus vite.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Le solde primaire s'écarte du stabilisant (s_p* = ${f2(s.spStar)} %) de ${f2(s.spStar - p.sp)} pt : l'écart se cumule chaque année dans le stock de dette.`,
    });
    steps.push({
      titre: "3. Mécanisme (cumul des déficits)",
      texte: `Trajectoire : b₀ = ${f0(p.b0)} % → b₂₅ ≈ ${f0(s.bEnd)} % du PIB. ${s.drift > 0 ? 'Avec r > g, la relance cumule deux effets : déficit courant ET boule de neige sur un stock croissant.' : 'Avec r < g, la croissance absorbe une partie du déficit : la relance coûte moins cher à financer que dans le cas inverse.'}`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `La soutenabilité dépend de l'usage de la relance : si elle relève g durablement, r − g se resserre et s_p* baisse (auto-financement partiel) ; sinon, b₂₅ ≈ ${f0(s.bEnd)} % devra être consolidé plus tard — c'est l'arbitrage intertemporel du keynésianisme.`,
    });
  }

  if (shock === 'consolidation') {
    steps.push({
      titre: "1. Effet d'impact (effort primaire)",
      texte: `La consolidation porte le solde primaire à s_p = ${f2(p.sp)} % du PIB (contre s_p* = ${f2(s.spStar)} % pour stabiliser) : l'écart de ${f2(p.sp - s.spStar)} pt se traduit chaque année en désendettement.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `${p.sp > s.spStar ? `Le surplus primaire excède le besoin de stabilisation : la dette décroît de ${f2((p.sp - s.spStar))} pt de PIB par an (hors effet boule de neige).` : `L'effort reste en deçà du stabilisant (${f2(s.spStar)} %) : la dette continue de dériver, seulement plus lentement.`}`,
    });
    steps.push({
      titre: "3. Mécanisme (désendettement)",
      texte: `Trajectoire : b₀ = ${f0(p.b0)} % → b₂₅ ≈ ${f0(s.bEnd)} % du PIB. ${s.convergent && s.drift < 0 ? `Avec r < g, une partie du désendettement est « passive » : la croissance fait le travail à solde donné.` : `Avec r ≥ g, chaque point de désendettement est un choix budgétaire explicite : la consolidation « active » porte tout le poids.`}`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Levier de politique : le point mort est s_p = s_p* = (r − g)·b₀. Toute consolidation doit aussi protéger g : trop brusque, elle déprime la croissance, aggrave r − g et se contredit — c'est l'objection keynésienne aux consolidations procycliques.`,
    });
  }

  return {
    resume: `Choc : ${shockName} — b₂₅ : ${f0(base.bEnd)} % → ${f0(s.bEnd)} % du PIB (s_p* = ${f2(s.spStar)} %, r − g = ${f2(p.r - p.g)} pt).`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'taux', label: "Remontée des taux", sub: 'r +1,5 pt', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  { type: 'relance', label: 'Plan de relance', sub: 's_p −2 pts', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'consolidation', label: 'Consolidation budgétaire', sub: 's_p +2 pts', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
];

export const SLIDERS = [
  { key: 'r', label: "Taux d'intérêt réel r", min: 0, max: 8, step: 0.25, format: (v) => `${v.toFixed(2).replace('.', ',')} %`,
    hint: 'Coût du refinancement : pilote le terme (r − g)·b de la dynamique.' },
  { key: 'g', label: 'Croissance du PIB réel g', min: 0, max: 5, step: 0.25, format: (v) => `${v.toFixed(2).replace('.', ',')} %`,
    hint: 'Dilue la dette : g élevé rend le désendettement passif possible.' },
  { key: 'sp', label: 'Solde budgétaire primaire s_p (% PIB)', min: -6, max: 6, step: 0.5, format: (v) => `${v.toFixed(1).replace('.', ',')} %`,
    hint: 'Positif = excédent primaire (désendettement actif) ; négatif = déficit financé.' },
  { key: 'b0', label: 'Dette initiale b₀ (% PIB)', min: 0, max: 250, step: 5, format: (v) => `${Math.round(v)} %`,
    hint: 'Stock de départ : plus il est élevé, plus s_p* est sensible à r − g.' },
];

export const DEBATES = [
  {
    school: 'Keynésiens / Finance fonctionnelle',
    authors: 'A. Lerner, A. Hansen',
    stance: 'La dette est un instrument : ce qui compte, c’est le plein emploi, pas le solde. « Nous nous devons la dette à nous-mêmes ».',
    mechanism: 'Domar lui-même : si g > r, la soutenabilité se fait toute seule. L’État émet en monnaie souveraine, ne fait jamais défaut dans sa devise : le budget équilibre l’économie, pas lui-même.',
  },
  {
    school: 'Néoclassiques / Ordolibéraux',
    authors: 'R. Musgrave, W. Eucken',
    stance: 'La discipline budgétaire protège la politique monétaire et les générations futures : règles d’or et limites constitutionnelles.',
    mechanism: 'Déficit public = rationnement du capital privé + pressions sur les taux : la consolidation préserve r bas et la confiance. Les règles (Maastricht, frein à l’endettement) ancrent les anticipations.',
  },
  {
    school: 'Nouveaux Classiques',
    authors: 'R. Barro',
    stance: 'Équivalence ricardienne : la dette est un impôt différé, la politique budgétaire est neutre.',
    mechanism: 'Les ménages anticipent les prélèvements futurs qui serviront la dette et augmentent leur épargne à l’identique : b n’affecte ni la consommation ni les taux — seule la taille de l’État compte, pas son financement.',
  },
];

export function dyn(params, solve) {
  return {
    data: solve.path.map((d) => ({ step: `an ${d.step}`, a: d.b })),
    config: {
      aName: 'Dette / PIB b (%)', aColor: '#fbbf24', aPad: 40,
      caption: solve.explosive
        ? 'Effet boule de neige : r > g et solde primaire insuffisant — la dette dérive géométriquement'
        : solve.convergent
        ? 'Désendettement : la croissance et/ou l’excédent primaire ramènent b vers le bas'
        : 'Trajectoire contrôlée : le solde primaire compense (ou non) le différentiel r − g',
    },
  };
}

export default {
  key: 'dette',
  label: 'Dette publique',
  sub: 'Équation de Domar — soutenabilité',
  defaults: DETTE_DEFAULTS,
  solve: detteSolve,
  applyShock: applyShockDette,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildDette,
  dyn,
};
