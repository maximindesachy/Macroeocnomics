import { islmSolve, islmBaseline, ISLM_DEFAULTS } from './islm.js';
import { ogdgSolve, ogdgBaseline } from './ogdg.js';
import { phillipsSolve, PHILLIPS_DEFAULTS } from './phillips.js';
import { solowSolve, solowPath, solowBaselineK, SOLOW_DEFAULTS } from './solow.js';

const pct = (v) => (v * 100).toFixed(1) + ' %';
const f0 = (v) => Math.round(v).toLocaleString('fr-FR');
const f2 = (v) => v.toFixed(2).replace('.', ',');

function muLabel(mu) {
  if (mu >= 1500) return 'quasi parfaite';
  if (mu >= 600) return 'forte';
  if (mu >= 120) return 'intermédiaire';
  return 'faible';
}

export function buildAnalysis(model, shock, params) {
  if (model === 'islm') return buildISLM(shock, params);
  if (model === 'phillips') return buildPhillips(shock, params);
  if (model === 'solow') return buildSolow(shock, params);
  return buildOGDG(shock, params);
}

function buildISLM(shock, p) {
  const s = islmSolve(p);
  const base = islmBaseline();
  const { eq, impact, S, Meff, alpha } = s;
  const regimeTxt = p.regime === 'fixe' ? 'change fixe' : 'change flottant';
  const steps = [];

  if (!shock) {
    return {
      resume: `Équilibre initial de l'économie sous ${regimeTxt} (mobilité des capitaux ${muLabel(p.mu)}). Aucun choc : sélectionnez un choc pour dérouler la chaîne causale.`,
      steps: [
        { titre: 'Structure du modèle', texte: `Le marché des biens (IS, multiplicateur ${f2(alpha)}), le marché de la monnaie (LM) et la balance des paiements (BP) se croisent en un point unique : Y = ${f0(eq.Y)}, r = ${f2(eq.r)} %, aligné sur le taux mondial r* = ${f2(p.rStar ?? 5)} %.` },
        { titre: 'Rôle du régime de change', texte: p.regime === 'fixe'
          ? 'Sous change fixe, la parité est une contrainte : la banque centrale offre ou demande des devises au taux annoncé, si bien que la masse monétaire devient endogène (la LM se déplace pour assurer l\'équilibre externe).'
          : 'Sous change flottant, la parité s\'ajuste en permanence : les écarts de taux d\'intérêt déclenchent des mouvements de capitaux qui font varier le change, donc les exportations nettes (l\'IS glisse jusqu\'à réaligner r sur r*).' },
        { titre: 'Rôle de la mobilité des capitaux', texte: `Avec une mobilité ${muLabel(p.mu)} (μ = ${p.mu}), la BP est ${p.mu >= 600 ? 'presque horizontale : le moindre écart de r provoque des flux massifs' : 'pentue : les flux de capitaux réagissent faiblement, r peut durablement s\'écarter de r*'}.` },
      ],
    };
  }

  if (shock === 'budgetaire') {
    steps.push({
      titre: '1. Effet d\'impact (marché des biens)',
      texte: `La hausse des dépenses publiques accroît la demande globale : la courbe IS se déplace vers la droite. À taux d'intérêt inchangé, le revenu passerait de ${f0(base.Y)} à ${f0(impact.Y)} (multiplicateur keynésien 1/(1-c) = ${f2(alpha)} avec c = ${p.c}).`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Au point d'impact, le revenu et le taux d'intérêt remontent (Y₁ = ${f0(impact.Y)}, r₁ = ${f2(impact.r)} %). La demande de monnaie augmentant avec le revenu, r dépasse le taux mondial r* : la balance des paiements devient excédentaire (entrées de capitaux ${p.mu >= 600 ? 'massives' : 'modérées'}).
`.trim(),
    });
    if (p.regime === 'flottant') {
      steps.push({
        titre: '3. Mécanisme d\'ajustement (change flottant)',
        texte: `L'excédent externe fait apprécier la monnaie : les exportations nettes se dégradent (X↓, M↑) et l'IS est ramené vers la gauche jusqu'à résorption de l'excédent de balance des paiements. ${p.mu >= 600 ? `Mobilité ${muLabel(p.mu)} : la contrainte extérieure s'impose immédiatement, r revient à r* — l'effet sur Y est évacué par le change.` : `Mobilité ${muLabel(p.mu)} : le réalignement sur r* n'est que partiel, r finit à ${f2(eq.r)} % et une part de la relance survit.`}`,
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: `Y passe de ${f0(base.Y)} à ${f0(eq.Y)} et r de ${f2(base.r)} % à ${f2(eq.r)} %. ${Math.abs(eq.Y - base.Y) < 40 ? 'L\'effet sur le revenu est quasi nul : la hausse de G a évincé l\'investissement et les exportations nettes (éviction par le taux de change).' : 'L\'effet sur le revenu est partiellement évincé par la dégradation des exportations nettes.'} Le solde budgétaire se dégrade.`,
      });
    } else {
      steps.push({
        titre: '3. Mécanisme d\'ajustement (change fixe)',
        texte: `L'excédent des paiements pousse à la hausse la devise sous ancrage : pour défendre la parité, la banque centrale rachète les devises offertes et abonde la base monétaire. La masse monétaire passe de ${f0(p.M)} à ${f0(Meff)} : la courbe LM glisse vers la droite jusqu'au retour de r à r*.`,
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: `Y passe de ${f0(base.Y)} à ${f0(eq.Y)} et r revient à ${f2(eq.r)} %. Sous change fixe, la politique budgétaire est ${p.mu >= 600 ? 'pleinement efficace : la monnaie endogène financera l\'expansion sans effet d\'éviction par les taux' : 'partiellement efficace : avec une mobilité faible, r reste au-dessus de r* et évince en partie l\'investissement privé'}.`,
      });
    }
  }

  if (shock === 'monetaire') {
    steps.push({
      titre: '1. Effet d\'impact (marché de la monnaie)',
      texte: `L'augmentation de la masse monétaire (M : ${f0(p.M - 60)} → ${f0(p.M)}) crée un excès d'offre de monnaie : la courbe LM se déplace vers la droite (bas). Le taux d'intérêt chute et l'investissement, sensible au taux (b = ${p.b}), repart : Y passe de ${f0(base.Y)} à ${f0(impact.Y)} au point d'impact.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Avec r₁ = ${f2(impact.r)} % < r* = 5 %, les placements domestiques deviennent moins attractifs : sorties de capitaux, la balance des paiements est déficitaire.`,
    });
    if (p.regime === 'flottant') {
      steps.push({
        titre: '3. Mécanisme d\'ajustement (change flottant)',
        texte: `Le déficit externe déprécie la monnaie : les exportations nettes s'améliorent et l'IS glisse vers la droite jusqu'à ce que r retrouve r*. C'est le canal du change de la politique monétaire.`,
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: `Y passe de ${f0(base.Y)} à ${f0(eq.Y)} avec r = ${f2(eq.r)} % ≈ r*. Sous change flottant, la politique monétaire est efficace : la dépréciation amplifie la relance via les exportations nettes.`,
      });
    } else {
      steps.push({
        titre: '3. Mécanisme d\'ajustement (change fixe)',
        texte: `Le déficit des paiements exerce une pression à la baisse sur la devise : pour défendre la parité, la banque centrale vend ses réserves et stérilise la monnaie. La masse monétaire effective revient de ${f0(p.M)} à ${f0(Meff)} : la LM retourne à sa position initiale.`,
      });
      steps.push({
        titre: '4. Nouvel équilibre',
        texte: `Y = ${f0(eq.Y)} et r = ${f2(eq.r)} % : ni le revenu ni le taux n'ont changé. Sous change fixe, la politique monétaire est inefficace (elle est « accaparée » par l'objectif de change) : c'est l'argument de l'assignation des instruments.`,
      });
    }
  }

  if (shock === 'petrolier') {
    steps.push({
      titre: '1. Effet d\'impact (choc d\'offre)',
      texte: `La flambée du prix des énergies importées (indice pétrole ×${f2(p.oil)}) élève le niveau général des prix : les encaisses réelles M/P se contractent, la courbe LM se déplace vers la gauche (haut). Dans le même temps, le pouvoir d'achat recule et l'IS est légèrement poussé vers la gauche.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Au point d'impact, le revenu recule (Y₁ = ${f0(impact.Y)}) pendant que les prix montent : configuration de stagflation. Le modèle IS-LM, purement demandeur, ne peut représenter la boucle prix-salaires à l'œuvre.`,
    });
    if (p.regime === 'flottant') {
      steps.push({
        titre: '3. Mécanisme d\'ajustement (change flottant)',
        texte: `Le taux d'intérêt remonte (r₁ = ${f2(impact.r)} %), attirant des capitaux : la monnaie a tendance à s'apprécier, ce qui amortit partiellement l'inflation importée mais aggrave la contraction du revenu.`,
      });
    } else {
      steps.push({
        titre: '3. Mécanisme d\'ajustement (change fixe)',
        texte: `La contraction du revenu détend la demande de monnaie ; la défense de la parité interdit toute dépréciation qui absorberait le choc : l'inflation importée se répercute pleinement sur les prix intérieurs.`,
      });
    }
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Y = ${f0(eq.Y)} et r = ${f2(eq.r)} % sous ${regimeTxt} : production plus faible et prix plus élevés. Pour analyser l'offre, l'arbitrage inflation-chômage et l'ajustement de long terme, passez au modèle OG-DG.`,
    });
  }

  return {
    resume: `Choc ${shock === 'budgetaire' ? 'budgétaire' : shock === 'monetaire' ? 'monétaire' : 'pétrolier'} en économie ouverte sous ${regimeTxt}, mobilité des capitaux ${muLabel(p.mu)} : ${steps[steps.length - 1].texte.split('.')[0].toLowerCase()}.`,
    steps,
  };
}

function buildOGDG(shock, p) {
  const s = ogdgSolve(p);
  const base = ogdgBaseline();
  const { eq, Ystar, Pe, P_LT, phi, alpha } = s;
  const rigid = p.rigidity;
  const steps = [];

  const impactY = (() => {
    const probe = { ...p, horizon: 0 };
    return ogdgSolve(probe).eq;
  })();

  if (!shock) {
    return {
      resume: `Économie en équilibre de long terme : Y = Y* = ${f0(Ystar)}, P = ${f2(P_LT)}. Déplacez le curseur « horizon d'ajustement » pour visualiser la transition court terme → long terme.`,
      steps: [
        { titre: 'Structure du modèle', texte: `La demande globale OG décroît avec les prix (effet Keynes, rendement du capital). L'offre globale DG courte période dépend de la rigidité des prix : ${rigid >= 70 ? 'forte rigidité, DG très plate — les quantités s\'ajustent en premier' : rigid >= 40 ? 'rigidité intermédiaire' : 'prix flexibles, DG pentue — les prix s\'ajustent vite'}.` },
        { titre: 'Équilibre de long terme', texte: `À l'horizon long, les anticipations Pe convergent vers le niveau garantissant Y = Y* = ${f0(Ystar)} avec P = ${f2(P_LT)} : la production est à son potentiel, seule la monnaie fixe le niveau des prix (neutralité monétaire).` },
      ],
    };
  }

  const shockName = shock === 'budgetaire' ? 'budgétaire' : shock === 'monetaire' ? 'monétaire' : 'pétrolier';

  if (shock === 'budgetaire' || shock === 'monetaire') {
    const instru = shock === 'budgetaire' ? `les dépenses publiques (G : ${f0(p.G - 60)} → ${f0(p.G)})` : `la masse monétaire (M : ${f0(p.M - 60)} → ${f0(p.M)})`;
    steps.push({
      titre: '1. Effet d\'impact (demande globale)',
      texte: `La hausse de ${instru} déplace la courbe OG vers la droite. Avec les prix brièvement rigides, la production bondit de ${f0(base.Y)} à ${f0(impactY.Y)} : c'est le cœur de la lecture keynésienne de court terme.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Y = ${f0(impactY.Y)} > Y* = ${f0(Ystar)} : l'économie fonctionne au-dessus de son potentiel. Sur le marché du travail, l'emploi excédentaire tire les salaires ; les firmes répercutent leurs coûts dans les prix et révisent à la hausse leurs anticipations Pe.`,
    });
    steps.push({
      titre: '3. Mécanisme d\'ajustement (boucle prix-salaires)',
      texte: `La courbe DG courte période glisse vers le haut au fil des révisions de Pe : les prix montent, les encaisses réelles se contractent et la demande effective recule. ${rigid >= 70 ? `Avec une rigidité forte (${rigid} %), cet ajustement par les prix est lent : l'écart de production persiste plusieurs périodes.` : `Avec des prix relativement flexibles (rigidité ${rigid} %), l'ajustement est rapide : l'inflation corrige vite le déséquilibre.`}`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `À l'horizon long, Y = Y* = ${f0(Ystar)} et P = ${f2(P_LT)} (contre ${f2(base.P)} initialement) : la relance ${shock === 'monetaire' ? 'monétaire est neutre à long terme — elle ne laisse que de l\'inflation' : 'budgétaire ne soutient l\'activité qu\'à court terme — elle laisse un niveau de prix plus élevé et un solde public dégradé'}.`,
    });
  }

  if (shock === 'petrolier') {
    steps.push({
      titre: '1. Effet d\'impact (double choc d\'offre)',
      texte: `La flambée pétrolière (×${f2(p.oil)}) renchérit les coûts de production : la courbe DG courte période se déplace vers le haut (Pe : ${f2(base.P)} → ${f2(Pe)}). Le choc détruit aussi une part du potentiel : Y* recule de ${f0(2000)} à ${f0(Ystar)}. Simultanément, le pouvoir d'achat recule : l'OG se contracte légèrement.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Résultat : production en recul (Y = ${f0(eq.Y)} contre ${f0(base.Y)}) et prix en hausse (P = ${f2(eq.P)} contre ${f2(base.P)}) : la stagflation. Le trade-off inflation-chômage des années 1960 est rompu — la courbe de Phillips se dégrade.`,
    });
    steps.push({
      titre: '3. Mécanisme d\'ajustement (boucle prix-salaires)',
      texte: `Au point d'impact, le coût de l'énergie fait bondir les anticipations Pe au-delà de leur niveau de moyen terme (${f2(P_LT)}) : la production chute sous le potentiel. La récession entamée détend ensuite la boucle prix-salaires : Pe redescend, la DG courte période glisse vers le bas et l'économie regagne progressivement son nouveau potentiel. ${rigid >= 70 ? `La rigidité des prix (${rigid} %) prolonge la convalescence : le retour à l'équilibre est lent et coûteux en output.` : `Des prix relativement flexibles (rigidité ${rigid} %) accélèrent la résorption du déséquilibre.`}`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `À l'horizon long : Y = Y* = ${f0(Ystar)} (potentiel durablement amputé) et P = ${f2(P_LT)}. La perte de production est structurelle : aucune politique de demande ne peut la combler. Reste l'arbitrage — accommoder (valider l'inflation) ou désinflater (accepter une récession supplémentaire).`,
    });
  }

  return {
    resume: `Choc ${shockName} dans le modèle OG-DG (rigidité des prix ${rigid} %) : ${steps[steps.length - 1].texte.split('.')[0].toLowerCase()}.`,
    steps,
  };
}

function buildPhillips(shock, p) {
  const s = phillipsSolve(p);
  const base = phillipsSolve({ ...PHILLIPS_DEFAULTS });
  const cur = s.cur;
  const accel = p.beta * (p.uN - p.uTarget);
  const ecart = p.uN - p.uTarget;
  const steps = [];

  if (!shock) {
    return {
      resume: `Situation initiale : u = u_n = ${f0(p.uN)} % et π = π^e = ${f0(s.PI0)} % — l'économie est sur sa courbe de Phillips de long terme. Abaissez le chômage cible ou déclenchez un choc pour dérouler la boucle prix-salaires.`,
      steps: [
        { titre: 'Structure du modèle', texte: `Courbe de Phillips : π = π^e − β(u − u_n) + ν, avec β = ${f2(p.beta)}, taux naturel u_n = ${f0(p.uN)} %. La PC de long terme est verticale en u_n : il n'existe pas d'arbitrage permanent entre inflation et chômage.` },
        { titre: 'Anticipations adaptatives', texte: `π^e est révisée au rythme λ = ${f2(p.lambda)} : π^e_{t+1} = π^e_t + λ(π_t − π^e_t). Plus λ est élevé, plus les agents apprennent vite et plus l'arbitrage de court terme s'érode rapidement. Faites glisser le curseur « périodes écoulées » pour animer la dynamique.` },
      ],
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
      texte: `Les anticipations sont adaptatives (λ = ${f2(p.lambda)}) : π^e est révisée de +${f2(p.lambda * accel)} pt par période. La PC glisse vers le haut : à chômage maintenu à ${f0(p.uTarget)} %, l'inflation accélère — ${f2(cur.pi)} % après ${p.t} période(s). C'est l'accélérationnisme de Friedman-Phelps : l'arbitrage n'est qu'un mirage entre deux révisions.`,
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
      texte: `π^e recule de ${f2(p.lambda * Math.abs(accel))} pt par période : la PC glisse vers le bas. Chaque point d'inflation enlevé coûte environ 1/β = ${f2(1 / p.beta)} point-année de sur-chômage (ratio de sacrifice) — ${f2(cur.pi)} % après ${p.t} période(s) au prix d'un chômage maintenu à ${f0(p.uTarget)} %.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Une fois π^e réancrée plus bas, l'économie peut revenir à u_n = ${f0(p.uN)} % avec une inflation durablement plus faible. C'est la démonstration du coût de désinflation : transitoire mais réel, et d'autant plus faible que la crédibilité de la politique est forte (le débat Sargent sur la désinflation « sans douleur »).`,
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
      texte: `Si la banque centrale valide le choc, π^e s'ancre au niveau supérieur et la spirale prix-salaires s'installe (${f2(cur.pi)} % après ${p.t} période(s) à chômage maintenu). Si elle refuse, il faut accepter un sur-chômage de ${f2(Math.max(0, p.uTarget - p.uN))} pt qui déprime π^e jusqu'à résorber le choc.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `À long terme, retour à u_n = ${f0(p.uN)} % mais le niveau d'inflation dépend du choix de politique : accommoder (π plus élevée de façon permanente) ou désinfler (sur-chômage transitoire). Le trade-off inflation-chômage des années 1960 est rompu — c'est la leçon des années 1970.`,
    });
  }

  return {
    resume: `Scénario à partir de π = π^e = ${f0(s.PI0)} %, u = u_n = ${f0(p.uN)} % : ${steps[steps.length - 1].titre.replace(/^4\. /, '')} — π = ${f2(cur.pi)} % après ${p.t} période(s).`,
    steps,
  };
}

function buildSolow(shock, p) {
  const s = solowSolve(p);
  const base = solowSolve({ ...SOLOW_DEFAULTS });
  const k0 = solowBaselineK();
  const pathEnd = solowPath(p, k0)[30].k;
  const steps = [];

  const shockName = shock === 'epargne' ? "hausse du taux d'épargne" : shock === 'demographique' ? 'accélération démographique' : 'choc pétrolier (productivité)';

  if (!shock) {
    return {
      resume: `Économie à l'état régulier : k* = ${f2(s.kStar)}, y* = ${f2(s.yStar)} par tête. Modifiez l'épargne, la démographie ou la productivité pour déplacer l'équilibre et suivre la convergence.`,
      steps: [
        { titre: 'Structure du modèle', texte: `La capital par tête suit k_{t+1} = s·f(k_t) − (n+δ)·k_t, avec s = ${(p.s * 100).toFixed(0)} %, α = ${f2(p.alpha)}, n = ${(p.n * 100).toFixed(1)} %, δ = ${(p.delta * 100).toFixed(0)} %. À l'état régulier, l'investissement est exactement égal au montant nécessaire pour équiper les nouveaux travailleurs et remplacer le capital usé.` },
        { titre: "Règle d'or", texte: `Le capital qui maximise la consommation de long terme est k_or = ${f2(s.kGold)} (atteint quand la productivité marginale du capital f'(k) = n+δ), soit un taux d'épargne optimal s_or = α = ${f2(p.alpha)}. Le taux actuel s = ${(p.s * 100).toFixed(0)} % ${p.s < p.alpha ? 'est inférieur : l\u2019économie sous-épargne' : 'est supérieur : l\u2019économie sur-épargne (inefficience dynamique)'}.` },
      ],
    };
  }

  if (shock === 'epargne') {
    steps.push({
      titre: "1. Effet d'impact (taux d'investissement)",
      texte: `Le taux d'épargne passe de ${(base.s * 100).toFixed(0)} % à ${(p.s * 100).toFixed(0)} % : à capital donné, l'investissement s·f(k) excède désormais le besoin d'équipement (n+δ)k de ${f2(s.inv(k0) - s.breakeven(k0))} par tête. La courbe s·f(k) pivote vers le haut.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Le stock de capital (${f2(k0)}) est inférieur au nouvel état régulier k* = ${f2(s.kStar)} : l'épargne dépense ce qui est nécessaire pour entretenir le capital — le surplus s'accumule sous forme de machines nouvelles.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (accumulation du capital)",
      texte: `Le capital s'accumule mais les rendements décroissants (α = ${f2(p.alpha)}) freinent progressivement l'accumulation : k passe de ${f2(k0)} vers ${f2(pathEnd)} en 30 périodes, à raison d'un rythme qui ralentit — la moitié du chemin demande déjà une dizaine de périodes. Suivez la trajectoire dans le graphique de dynamique.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Nouvel état régulier : k* : ${f2(base.kStar)} → ${f2(s.kStar)}, y* : ${f2(base.yStar)} → ${f2(s.yStar)}, c* : ${f2(base.cStar)} → ${f2(s.cStar)}. ${s.cStar > base.cStar ? 'La consommation de long terme progresse : l\u2019économie était sous s_or.' : 'La consommation de long terme recule : au-delà de la règle d\u2019or (s > α), épargner plus appauvrit les générations futures en consommation.'} Effet de niveau permanent, mais pas de croissance permanente : seule l'innovation alimente la croissance de long terme.`,
    });
  }

  if (shock === 'demographique') {
    steps.push({
      titre: "1. Effet d'impact (croissance de la population)",
      texte: `La croissance démographique passe de ${(base.n * 100).toFixed(1)} % à ${(p.n * 100).toFixed(1)} % par an : la droite (n+δ)k pivote vers le haut — chaque génération nouvelle doit être équipée en capital, ce qui absorbe une part croissante de l'épargne.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Au capital actuel k = ${f2(k0)}, l'investissement ne suffit plus à maintenir l'intensité capitalistique : la dilution du capital entre plus d'actifs fait reculer k à chaque période (besoin d'équipement ${f2(s.breakeven(k0))} contre investissement ${f2(s.inv(k0))}).`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (dilution du capital)",
      texte: `Le capital par tête recule vers le nouvel état régulier k* = ${f2(s.kStar)} (contre ${f2(base.kStar)}) : trajectoire de convergence décroissante visible dans la dynamique. La production totale croît plus vite (n+) mais la production par tête recule.`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `État régulier dégradé : y* : ${f2(base.yStar)} → ${f2(s.yStar)} par tête, c* : ${f2(base.cStar)} → ${f2(s.cStar)}. Le niveau de vie d'équilibre baisse : dans le modèle de Solow, une démographie rapide dilue l'épargne — la transition démographique est l'une des conditions de la rattrapage des pays en développement.`,
    });
  }

  if (shock === 'petrolier') {
    steps.push({
      titre: "1. Effet d'impact (productivité)",
      texte: `La productivité A chute de ${f2(base.A)} à ${f2(p.A)} (−${Math.round((1 - p.A / base.A) * 100)} %) : la fonction de production f(k) = A·k^α et la courbe d'investissement s·f(k) baissent ensemble, tandis que la droite (n+δ)k reste en place.`,
    });
    steps.push({
      titre: '2. Déséquilibre sur les marchés',
      texte: `Au capital actuel k = ${f2(k0)}, l'épargne générée par une production appauvrie (${f2(s.inv(k0))}) ne couvre plus le besoin d'équipement (${f2(s.breakeven(k0))}) : le capital se dégrade plus vite qu'il n'est remplacé.`,
    });
    steps.push({
      titre: "3. Mécanisme d'ajustement (décumulation)",
      texte: `Le capital par tête se déprécie vers le nouvel état régulier k* = ${f2(s.kStar)} : double effet du choc — moins de production par unité de capital ET moins de capital. La convergence vers le nouvel équilibre est progressive (rendements décroissants).`,
    });
    steps.push({
      titre: '4. Nouvel équilibre',
      texte: `Le niveau de vie d'équilibre recule de ${f2(base.yStar)} à ${f2(s.yStar)} : un choc de productivité permanent ampute durablement le PIB par tête. Dans le modèle de Solow, seule la reprise du progrès technique (hausse de A) peut restaurer la trajectoire — d'où le poids des politiques d'innovation et d'efficacité énergétique face aux chocs énergétiques.`,
    });
  }

  return {
    resume: `Choc : ${shockName} (α = ${f2(p.alpha)}, s = ${(p.s * 100).toFixed(0)} %) — l'économie converge de k = ${f2(k0)} vers k* = ${f2(s.kStar)}.`,
    steps,
  };
}
