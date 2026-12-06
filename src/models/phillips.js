export const PHILLIPS_DEFAULTS = {
  beta: 0.7,
  lambda: 0.6,
  uN: 7,
  uTarget: 7,
  nu: 0,
  t: 0,
  regime: 'adaptative',
  anticipe: true,
};

const PI0 = 2;

export const PHILLIPS_REGIMES = [
  { key: 'originelle', label: 'Originelle', sub: 'Arbitrage stable' },
  { key: 'adaptative', label: 'Anticipations adaptatives', sub: 'Friedman-Phelps' },
  { key: 'rationnelle', label: 'Anticipations rationnelles', sub: 'Lucas' },
];

export function phillipsSolve(p) {
  const gap = -p.beta * (p.uTarget - p.uN) + p.nu;
  const T = Math.round(p.t);

  if (p.regime === 'originelle') {
    const pi = PI0 + gap;
    const history = [];
    for (let i = 0; i <= Math.max(T, 1); i++) history.push({ step: i, pi, piE: PI0 });
    const pcCurve = (u) => PI0 - p.beta * (u - p.uN) + p.nu;
    return {
      gap, PI0, cur: history[T], history, pcCurve,
      pcImpact: pcCurve,
      uEff: p.uTarget,
      stable: true,
    };
  }

  if (p.regime === 'rationnelle' && p.anticipe) {
    const passthrough = PI0 + p.beta * (p.uN - p.uTarget) + p.nu;
    const pi = passthrough;
    const history = [];
    for (let i = 0; i <= Math.max(T, 1); i++) history.push({ step: i, pi, piE: passthrough });
    const pcCurve = () => passthrough;
    const vertical = (u) => (u <= p.uN ? passthrough + 12 * (p.uN - u) / p.uN : passthrough - 12 * (u - p.uN) / p.uN);
    return {
      gap, PI0, cur: history[T], history, pcCurve,
      pcImpact: pcCurve,
      pcVertical: vertical,
      uEff: p.uN,
      verticalise: true,
    };
  }

  let piE = PI0;
  let pi = PI0 + gap;
  const history = [{ step: 0, pi, piE }];
  for (let i = 1; i <= T; i++) {
    piE += p.lambda * (pi - piE);
    pi = piE + gap;
    history.push({ step: i, pi, piE });
  }
  const cur = history[T];
  const pcCurve = (u) => cur.piE - p.beta * (u - p.uN) + p.nu;
  const pcImpact = (u) => PI0 - p.beta * (u - p.uN) + p.nu;
  return { gap, PI0, cur, history, pcCurve, pcImpact, uEff: p.uTarget };
}

export function phillipsPath(p, steps = 30) {
  const probe = { ...p, t: steps };
  return phillipsSolve(probe).history;
}

export function applyShockPhillips(p, type) {
  const next = { ...p };
  if (type === 'demande') next.uTarget = Math.max(3, p.uTarget - 2);
  if (type === 'rigueur') next.uTarget = Math.min(12, p.uTarget + 2);
  if (type === 'petrolier') next.nu = +(p.nu + 2).toFixed(1);
  next.t = 0;
  return next;
}

const f0 = (v) => Math.round(v).toLocaleString('fr-FR');
const f2 = (v) => v.toFixed(2).replace('.', ',');

function buildPhillips(shock, p) {
  const s = phillipsSolve(p);
  const cur = s.cur;
  const ecart = p.uN - p.uTarget;
  const steps = [];
  const accel = p.beta * ecart;

  const regimeTitre = p.regime === 'originelle'
    ? 'Phillips originelle (arbitrage stable)'
    : p.regime === 'rationnelle'
    ? `Anticipations rationnelles (Lucas)${p.anticipe ? ' — politique anticipée' : ' — politique non anticipée'}`
    : 'Anticipations adaptatives (Friedman-Phelps)';

  if (!shock) {
    return {
      resume: `Régime : ${regimeTitre}. Situation initiale u = u_n = ${f0(p.uN)} %, π = ${f0(s.PI0)} %. Abaissez le chômage cible ou déclenchez un choc pour comparer les trois lectures de la courbe.`,
      steps: [
        { titre: 'Structure du modèle', texte: `Courbe de Phillips : π = π^e − β(u − u_n) + ν, avec β = ${f2(p.beta)}, u_n = ${f0(p.uN)} %. ${p.regime === 'originelle' ? 'Dans la version originelle (Phillips 1958, Samuelson-Solow 1960), la courbe est STABLE : π^e ne se révise pas, l\u2019arbitrage inflation-chômage est durable et la politique peut le choisir en permanence.' : p.regime === 'rationnelle' ? 'Avec des anticipations rationnelles, les agents intègrent la politique annoncée dans π^e : si la politique est anticipée, la courbe se verticalise immédiatement — aucun gain d\u2019emploi, seulement de l\u2019inflation.' : 'Avec des anticipations adaptatives, π^e est révisée au rythme λ : l\u2019arbitrage existe à court terme mais s\u2019érode — la PC de long terme est verticale en u_n.'}` },
        { titre: 'Ce que change le régime', texte: p.regime === 'originelle'
          ? `π^e fixe : la PC ne glisse jamais. Faites glisser le curseur de chômage cible : l'économie se déplace LE LONG d'une courbe immobile — c'est le trade-off permanent des années 1960.`
          : p.regime === 'rationnelle'
          ? `Politique ${p.anticipe ? 'anticipée : verticalisation immédiate — tout relance anticipée se traduit en inflation, u reste à u_n (critique de Lucas).' : 'non anticipée : à l\u2019impact, l\u2019économie croit à un effet réel transitoire (comme en adaptatif), mais les agents corrigent leur erreur dès la période suivante — l\u2019illusion ne dure pas.'}`
          : `π^e est révisée au rythme λ = ${f2(p.lambda)} : π^e_{t+1} = π^e_t + λ(π_t − π^e_t). Faites glisser le curseur « périodes écoulées » pour animer la spirale ou la désinflation.` },
      ],
    };
  }

  const shockName = shock === 'demande' ? 'relance de la demande' : shock === 'rigueur' ? 'rigueur / désinflation' : 'choc pétrolier';

  if (p.regime === 'originelle') {
    const sens = shock === 'rigueur' ? -1 : 1;
    steps.push({
      titre: "1. Effet d'impact (déplacement le long de la PC)",
      texte: shock === 'petrolier'
        ? `Le choc d'offre ajoute ν = +${f2(p.nu)} pt : la PC se décale vers le haut de façon exogène, mais reste stable ensuite. L'inflation bondit à ${f2(cur.pi)} % sans que l'arbitrage structurel ne change.`
        : `La politique porte le chômage à ${f0(p.uTarget)} % (écart de ${f2(-ecart * sens)} pt) : l'économie remonte (ou descend) le long d'une PC immobile. π s'établit à ${f2(cur.pi)} % et y reste.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Dans ce régime, il n'y a pas de déséquilibre auto-entretenu : π^e ne se révise pas, aucune boucle prix-salaires ne s'emballe. Le trade-off inflation-chômage est une donnée de politique économique stable — c'est la lecture des années 1960.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (aucune révision)",
      texte: `π = ${f2(cur.pi)} % quelle que soit la période : la courbe est stable parce que les anticipations ne s'ajustent pas (π^e = ${f0(s.PI0)} % fixe). La politique choisit son point sur la courbe comme on choisit sur un menu.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre (l\u2019arbitrage choisi)',
      texte: `Équilibre : u = ${f0(p.uTarget)} %, π = ${f2(cur.pi)} % — un point durable de l'arbitrage. ${p.regime === 'originelle' ? 'C\u2019est précisément cette conclusion que Friedman-Phelps puis Lucas démoliront : dès que π^e bouge, l\u2019arbitrage disparaît (basculez le sélecteur de régime).' : 'Basculez vers « anticipations adaptatives » pour voir l\u2019arbitrage s\u2019éroder.'}`,
    });
    return {
      resume: `Choc : ${shockName} — Phillips originelle : nouveau point d'arbitrage durable u = ${f0(p.uTarget)} %, π = ${f2(cur.pi)} %.`,
      steps,
    };
  }

  if (p.regime === 'rationnelle' && p.anticipe) {
    steps.push({
      titre: "1. Effet d'impact (politique anticipée)",
      texte: shock === 'petrolier'
        ? `Le choc pétrolier (+${f2(p.nu)} pt) est immédiatement intégré aux anticipations : π saute d'emblée à ${f2(cur.pi)} %, sans période transitoire.`
        : `La politique (${shock === 'demande' ? 'relance' : 'désinflation'}) est annoncée et crue : tous les contrats (salaires, prix) intègrent d'emblée l'écart de ${f2(-ecart)} pt. π passe immédiatement à ${f2(cur.pi)} % — sans étape intermédiaire.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés : aucun',
      texte: `u reste à u_n = ${f0(s.uEff)} % : les agents ont ajusté salaires et prix nominaux proportionnellement à la politique attendue. La demande réelle ne change pas — la monnaie est neutre même à court terme.`,
    });
    steps.push({
      titre: "3. Mécanisme (verticalisation immédiate)",
      texte: `Avec des anticipations rationnelles, la PC est verticale à chaque instant quand la politique est anticipée : π^e = π = π anticipée de la politique. Il n'existe aucun arbitrage exploitable — même transitoire. C'est la « proposition de politique ineffective » (Sargent-Wallace).`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: shock === 'petrolier'
        ? `π = ${f2(cur.pi)} % durablement tant que ν n'est pas résorbé : seul un choc de coût non anticipé peut troubler transitoirement l'économie.`
        : `Résultat : ${shock === 'demande' ? `π = ${f2(cur.pi)} % sans aucun gain d'emploi — la relance anticipée est purement inflationniste.` : `π = ${f2(cur.pi)} % sans aucune récession — la désinflation crédible et annoncée est « sans douleur » (Sargent).`} Basculez sur « politique non anticipée » (case à cocher) pour voir apparaître un effet réel transitoire.`,
    });
    return {
      resume: `Choc : ${shockName} — rationnelles, politique anticipée : π = ${f2(cur.pi)} % immédiatement, u inchangé à u_n = ${f0(p.uN)} %.`,
      steps,
    };
  }

  if (shock === 'demande') {
    steps.push({
      titre: "1. Effet d'impact (politique de la demande)",
      texte: `La relance abaisse le chômage de ${f0(p.uN)} % à ${f0(p.uTarget)} % : l'écart de demande (${f2(ecart)} pt) porte l'inflation à π = ${f2(s.history[0].pi)} % dès la première période, au-dessus de l'inflation attendue (${f0(s.PI0)} %). L'économie remonte le long de la PC.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `u = ${f0(p.uTarget)} % < u_n = ${f0(p.uN)} % : le marché du travail est en surchauffe. Les salaires progressent plus vite que la productivité, les firmes répercutent leurs coûts : π > π^e. À court terme, l'arbitrage semble favorable — c'est l'illusion qui fonde la courbe de Phillips originale.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (révision des anticipations)",
      texte: p.regime === 'rationnelle'
        ? `Les agents n'ont pas anticipé la politique : ils corrigent leur erreur dès la période suivante, plus vite que le schéma adaptatif ne le permettrait. π^e rattrape π presque instantanément : l'illusion ne dure qu'une période — ${f2(cur.pi)} % après ${p.t} période(s).`
        : `Les anticipations sont adaptatives (λ = ${f2(p.lambda)}) : π^e est révisée de +${f2(p.lambda * accel)} pt par période. La PC glisse vers le haut : à chômage maintenu à ${f0(p.uTarget)} %, l'inflation accélère — ${f2(cur.pi)} % après ${p.t} période(s). C'est l'accélérationnisme de Friedman-Phelps : l'arbitrage n'est qu'un mirage entre deux révisions.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `À long terme, la PC de long terme est verticale en u_n = ${f0(p.uN)} % : maintenir u < u_n produit une inflation croissante sans gain d'emploi durable. Seul u = u_n stabilise l'inflation (au niveau atteint par les anticipations) : la politique de demande ne choisit que le taux d'inflation de long terme, jamais le chômage.`,
    });
  }

  if (shock === 'rigueur') {
    steps.push({
      titre: "1. Effet d'impact (politique de rigueur)",
      texte: `Le relèvement du chômage cible à ${f0(p.uTarget)} % (au-dessus de u_n = ${f0(p.uN)} %) crée un écart de demande défavorable (${f2(ecart)} pt) : l'inflation tombe à π = ${f2(s.history[0].pi)} %, sous l'inflation attendue (${f0(s.PI0)} %).`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Le sur-chômage détend le marché du travail : les hausses de salaires s'essoufflent, les coûts et les prix ralentissent. Mais π < π^e : les travailleurs subiront des révisions à la baisse de leurs anticipations.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (désinflation)",
      texte: p.regime === 'rationnelle'
        ? `La politique n'était pas anticipée : l'illusion monétaire produit un effet réel transitoire (sur-chômage), mais les agents révisent immédiatement π^e à la baisse. La désinflation s'accomplit en une à deux périodes — ${f2(cur.pi)} % après ${p.t} période(s).`
        : `π^e recule de ${f2(p.lambda * Math.abs(accel))} pt par période : la PC glisse vers le bas. Chaque point d'inflation enlevé coûte environ 1/β = ${f2(1 / p.beta)} point-année de sur-chômage (ratio de sacrifice) — ${f2(cur.pi)} % après ${p.t} période(s) au prix d'un chômage maintenu à ${f0(p.uTarget)} %.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: p.regime === 'rationnelle'
        ? `La désinflation non anticipée passe par un coût transitoire inévitable ; annoncée et crédible, elle serait immédiate et sans douleur. Tout le débat Lucas-Sargent sur le « sacrifice » se joue dans cette case à cocher.`
        : `Une fois π^e réancrée plus bas, l'économie peut revenir à u_n = ${f0(p.uN)} % avec une inflation durablement plus faible. C'est la démonstration du coût de désinflation : transitoire mais réel, et d'autant plus faible que la crédibilité de la politique est forte (le débat Sargent sur la désinflation « sans douleur »).`,
    });
  }

  if (shock === 'petrolier') {
    steps.push({
      titre: "1. Effet d'impact (choc d'offre)",
      texte: `Le choc pétrolier ajoute ν = +${f2(p.nu)} pt à l'équation : la PC saute verticalement de ${f2(p.nu)} pt. Même à chômage naturel (${f0(p.uTarget)} %), l'inflation bondit de ${f0(s.PI0)} % à ${f2(s.history[0].pi)} % : stagflation — l'arbitrage se dégrade simultanément sur les deux variables.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Le choc dégrade les termes de l'échange : le revenu réel doit baisser. La question est de savoir qui l'absorbe — les salaires (chômage), les marges, ou la monnaie (inflation). Tant que π^e n'a pas intégré le choc, l'économie est hors de sa trajectoire naturelle.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (boucle prix-salaires)",
      texte: p.regime === 'rationnelle'
        ? `Les agents identifient immédiatement la nature du choc : π^e intègre +ν dès la période suivante — ${f2(cur.pi)} % après ${p.t} période(s). La question de politique devient binaire : accommoder (valider l'inflation plus haute) ou compresser la demande.`
        : `Si la banque centrale valide le choc, π^e s'ancre au niveau supérieur et la spirale prix-salaires s'installe (${f2(cur.pi)} % après ${p.t} période(s) à chômage maintenu). Si elle refuse, il faut accepter un sur-chômage de ${f2(Math.max(0, p.uTarget - p.uN))} pt qui déprime π^e jusqu'à résorber le choc.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `À long terme, retour à u_n = ${f0(p.uN)} % mais le niveau d'inflation dépend du choix de politique : accommoder (π plus élevée de façon permanente) ou désinfler (sur-chômage transitoire). Le trade-off inflation-chômage des années 1960 est rompu — c'est la leçon des années 1970.`,
    });
  }

  return {
    resume: `Choc : ${shockName} (${regimeTitre}) — π = ${f2(cur.pi)} % après ${p.t} période(s), u = ${f0(s.uEff ?? p.uTarget)} %.`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'demande', label: 'Relance de la demande', sub: 'chômage cible −2 pts', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
  { type: 'rigueur', label: 'Rigueur / désinflation', sub: 'chômage cible +2 pts', color: 'border-amber-600/60 bg-amber-600/20 text-amber-200' },
  { type: 'petrolier', label: 'Choc pétrolier', sub: 'ν = +2 pts', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
];

export const SLIDERS = [
  { key: 'uTarget', label: 'Politique de la demande : chômage cible u', min: 3, max: 12, step: 0.5, format: (v) => `${v} %`,
    hint: 'Le curseur central du modèle : positionner u sous ou sur u_n crée la dynamique.' },
  { key: 'beta', label: "Sensibilité de l'inflation au chômage β", min: 0.2, max: 1.5, step: 0.05, format: (v) => v.toFixed(2),
    hint: "Pente de la PC : plus β est grand, plus l'arbitrage est raide et le ratio de sacrifice faible." },
  { key: 'lambda', label: 'Vitesse de révision des anticipations λ', min: 0.05, max: 1, step: 0.05, format: (v) => v.toFixed(2),
    hint: 'λ = 1 : révision immédiate (pas d\u2019arbitrage durable) ; λ faible : illusion prolongée.' },
  { key: 'uN', label: 'Taux de chômage naturel u_n', min: 5, max: 10, step: 0.5, format: (v) => `${v} %`,
    hint: 'Position de la PC de long terme (verticale).' },
  { key: 't', label: 'Périodes écoulées depuis le choc t', min: 0, max: 30, step: 1, full: true, format: (v) => `t = ${v}`,
    hint: 'Fait avancer la boucle prix-salaires : observez la spirale inflationniste ou la désinflation.' },
];

export const DEBATES = [
  {
    school: 'Keynésiens originels',
    authors: 'P. Samuelson, R. Solow (1960)',
    stance: 'La courbe de Phillips est un menu stable : la société choisit son couple inflation-chômage.',
    mechanism: 'π^e est supposée donnée : la politique de demande se déplace le long d\u2019une courbe immobile. Une inflation modérée « achète » durablement du plein-emploi.',
  },
  {
    school: 'Monétaristes',
    authors: 'M. Friedman, E. Phelps (1967-68)',
    stance: 'Il n\u2019existe pas d\u2019arbitrage permanent : la PC de long terme est verticale au taux naturel.',
    mechanism: 'Anticipations adaptatives : toute tentative de maintenir u < u_n accélère l\u2019inflation (π^e rattrape π). À long terme, la politique ne choisit que le taux d\u2019inflation.',
  },
  {
    school: 'Nouveaux Classiques',
    authors: 'R. Lucas, T. Sargent, N. Wallace',
    stance: 'Avec des anticipations rationnelles, même l\u2019arbitrage de court terme disparaît si la politique est anticipée.',
    mechanism: 'Seules les surprises de politique ont des effets réels : une désinflation annoncée et crédible est sans coût (Sargent), la relance anticipée est purement inflationniste.',
  },
  {
    school: 'Nouveaux Keynésiens',
    authors: 'O. Blanchard, L. Summers',
    stance: 'L\u2019hystérèse ruine le concept même de taux naturel fixe : le chômage d\u2019aujourd\u2019hui devient structurel demain.',
    mechanism: 'Le chômage prolongé déqualifie et décroche les travailleurs (effets d\u2019hystérèse) : u_n gravite vers u effectif. La politique de demande a alors des effets durables — dans les deux sens.',
  },
];

export function dyn(params, solve) {
  const path = phillipsPath(params);
  const vertical = params.regime === 'rationnelle' && params.anticipe;
  return {
    data: path.map((h) => ({ step: h.step, a: +h.pi.toFixed(2), b: +h.piE.toFixed(2) })),
    config: {
      aName: 'Inflation π (%)', aColor: '#f87171', aPad: 5,
      bName: 'Anticipations π^e (%)', bColor: '#a78bfa', bPad: 5,
      caption: vertical
        ? 'Anticipations rationnelles, politique anticipée : π et π^e sautent immédiatement — aucune dynamique transitoire'
        : params.regime === 'originelle'
        ? 'Phillips originelle : π reste fixé sur la courbe stable — pas de dérive des anticipations'
        : 'Boucle prix-salaires : l\u2019inflation et les anticipations dérivent tant que u ≠ u_n',
    },
  };
}

export default {
  key: 'phillips',
  label: 'Courbe de Phillips',
  sub: 'Boucle inflation-chômage',
  defaults: PHILLIPS_DEFAULTS,
  solve: phillipsSolve,
  applyShock: applyShockPhillips,
  SHOCKS,
  SLIDERS,
  REGIMES: PHILLIPS_REGIMES,
  DEBATES,
  buildAnalysis: buildPhillips,
  dyn,
};
