import { islmSolve, islmBaseline, ISLM_DEFAULTS } from './islm.js';
import { ogdgSolve, ogdgBaseline } from './ogdg.js';
import { phillipsSolve, PHILLIPS_DEFAULTS } from './phillips.js';
import { solowSolve, solowPath, solowBaselineK, SOLOW_DEFAULTS } from './solow.js';
import { nairuSolve, nairuPath, nairuBaseline, NAIRU_DEFAULTS } from './nairu.js';
import { taylorSolve, taylorPath, TAYLOR_DEFAULTS } from './taylor.js';
import { domarSolve, domarBaselineG, DOMAR_DEFAULTS } from './domar.js';
import { akSolve, AK_DEFAULTS } from './akromer.js';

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
  if (model === 'nairu') return buildNairu(shock, params);
  if (model === 'taylor') return buildTaylor(shock, params);
  if (model === 'domar') return buildDomar(shock, params);
  if (model === 'akromer') return buildAkRomer(shock, params);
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

function buildNairu(shock, p) {
  const s = nairuSolve(p);
  const base = nairuSolve({ ...NAIRU_DEFAULTS });
  const steps = [];

  const shockName = shock === 'petrolier' ? 'hausse des marges/coûts (choc pétrolier)'
    : shock === 'emploi' ? "politique de l'emploi (réduction du pouvoir de fixation des salaires)"
    : 'progrès technique';

  if (!shock) {
    return {
      resume: `Équilibre du marché du travail : WS croise PS en u_n = ${f2(s.uN)} %, le NAIRU. Déclenchez un choc pour déplacer les courbes et lire le nouvel équilibre.`,
      steps: [
        { titre: 'Structure du modèle', texte: `La courbe WS (fixation des salaires) décroît avec le chômage : moins de tensions = moins de pouvoir de négociation. La courbe PS (fixation des prix) est horizontale au salaire réel permis par la productivité et la marge : W/P = A/(1+μ) = ${f2(s.wPS)} avec μ = ${(p.mu * 100).toFixed(0)} %.` },
        { titre: 'NAIRU', texte: `L’intersection détermine u_n = ${f2(s.uN)} % : le taux de chômage compatible avec une inflation stable. Tout u < u_n crée des tensions salariales (inflation croissante), tout u > u_n une désinflation.` },
      ],
    };
  }

  steps.push({
    titre: "1. Effet d'impact",
    texte: shock === 'petrolier'
      ? `Le choc pétrolier renchérit les coûts : les firmes relèvent leur marge (μ : ${(NAIRU_DEFAULTS.mu * 100).toFixed(0)} % → ${(p.mu * 100).toFixed(0)} %), la courbe PS glisse vers le bas (W/P : ${f2(base.wPS)} → ${f2(s.wPS)}).`
      : shock === 'emploi'
        ? `La politique de l’emploi (réforme du marché du travail, modération salariale) abaisse la courbe WS (b : ${f2(NAIRU_DEFAULTS.b)} → ${f2(p.b)}).`
        : `Le progrès technique élève la productivité (A : ${f2(NAIRU_DEFAULTS.Al)} → ${f2(p.Al)}) : la courbe PS monte (W/P : ${f2(base.wPS)} → ${f2(s.wPS)}).`,
  });
  steps.push({
    titre: '2. Déséquilibre sur les marchés',
    texte: `Au chômage initial (${f2(base.uN)} %), l’écart entre salaire exigé (WS) et salaire permis (PS) est de ${f2(Math.abs(s.ws(base.uN) - s.wPS))} : ${shock === 'emploi' || shock === 'technologie' ? 'le salaire permis excède le salaire exigé — embauches, tensions sur le marché du travail' : 'le salaire exigé excède le salaire permis — licenciements, montée du chômage'}.`,
  });
  steps.push({
    titre: "3. Mécanisme d'ajustement",
    texte: `Le chômage se déplace jusqu’à réaligner WS et PS : trajectoire de convergence de ${f2(base.uN)} % vers u_n = ${f2(s.uN)} % (${s.uN > base.uN ? 'montée du chômage d’équilibre' : 'baisse du chômage d’équilibre'}), visible dans la dynamique — la boucle salaires-prix accompagne le réalignement.`,
  });
  steps.push({
    titre: '4. Nouvel équilibre',
    texte: `Nouveau NAIRU : u_n = ${f2(base.uN)} % → ${f2(s.uN)} %. ${s.uN > base.uN ? 'Le choc a durablement dégradé le marché du travail : c’est le cas français après 1974.' : 'Le choc a durablement amélioré le NAIRU : politiques structurelles (formation, flexibilité, modération des marges) seules peuvent le déplacer.'}`,
  });

  return {
    resume: `Choc : ${shockName} — le NAIRU passe de ${f2(base.uN)} % à ${f2(s.uN)} %.`,
    steps,
  };
}

function buildTaylor(shock, p) {
  const s = taylorSolve(p);
  const base = taylorSolve({ ...TAYLOR_DEFAULTS });
  const steps = [];

  const shockName = shock === 'demande' ? 'choc de demande négatif' : shock === 'petrolier' ? 'choc pétrolier (inflation)' : 'désinflation';

  if (!shock) {
    return {
      resume: `La règle prescrit i = ${f2(s.iEff)} % (taux réel ${f2(s.r)} %) pour π = ${f2(p.pi)} %, aligné sur la cible. Déclenchez un choc pour voir la réaction de la banque centrale — et ses limites au ZLB.`,
      steps: [
        { titre: 'Structure de la règle', texte: `i = r* + π + φ_π(π − π*) + φ_y(y − y*), avec r* = ${f2(p.rStar)} %, π* = ${f2(p.piStar)} %, φ_π = ${f2(p.phiPi)} > 1 (principe de Taylor : le taux réel doit monter quand l’inflation monte) et φ_y = ${f2(p.phiY)}.` },
        { titre: 'ZLB (zero lower bound)', texte: `Le taux nominal ne peut pas descendre sous 0 : pour π < π_ZLB = ${f2(s.piZLB)} %, la règle voudrait des taux négatifs — la politique monétaire est contrainte et le taux réel reste trop élevé.` },
      ],
    };
  }

  steps.push({
    titre: "1. Effet d'impact",
    texte: shock === 'demande'
      ? `Le choc de demande creuse l’écart de production (y − y* = ${f2(p.gap)} pts) : la règle prescrirait i = ${f2(s.i0)} %.`
      : shock === 'petrolier'
        ? `Le choc pétrolier porte l’inflation à π = ${f2(p.pi)} % (cible ${f2(p.piStar)} %) : la règle prescrit i = ${f2(s.iEff)} %, soit un taux réel r = ${f2(s.r)} %.`
        : `La désinflation porte π à ${f2(p.pi)} % : la règle prescrirait i = ${f2(s.i0)} %.`,
  });
  steps.push({
    titre: '2. Déséquilibre',
    texte: s.zlbBind
      ? `La valeur prescrite (${f2(s.i0)} %) est négative : impossible. Le taux est bloqué à 0 et le taux réel r = i − π = ${f2(s.r)} % reste bien trop élevé pour la situation — la politique monétaire perd son canal principal.`
      : `Le taux réel obtenue (r = ${f2(s.r)} %) ${s.r > base.r ? 'restreint' : 'stimule'} la demande : la politique monétaire joue son rôle contra-cyclique.`,
  });
  steps.push({
    titre: "3. Mécanisme d'ajustement",
    texte: s.zlbBind
      ? `Sans baisse des taux possible, l’économie risque la spirale déflationniste (π ↓ ⇒ r réel ↑ ⇒ y ↓ ⇒ π ↓…). La banque centrale doit recourir aux instruments non conventionnels : forward guidance, QE, taux négatifs (dans la limite du cash).`
      : `Le canal des taux opère : i ${s.iEff > base.iEff ? '↑' : '↓'} ⇒ investissement et consommation durables ${s.iEff > base.iEff ? 'se contractent' : 'reprennent'} ⇒ l’écart de production se referme et π converge vers π* = ${f2(p.piStar)} %.`,
  });
  steps.push({
    titre: '4. Nouvel équilibre',
    texte: s.zlbBind
      ? `Tant que π < π_ZLB = ${f2(s.piZLB)} %, la banque centrale est en incapacité de respecter sa propre règle : c’est la situation de la zone euro et du Japon après 2014 — d’où le débat sur le relèvement de la cible d’inflation ou sur la coordination avec le budgétaire.`
      : `Retour programmé à la cible : i convergera vers le niveau neutre r* + π* = ${f2(p.rStar + p.piStar)} % quand π = π* et y = y*. La règle discipline les anticipations — c’est son principal mérite (crédibilité, prévisibilité).`,
  });

  return {
    resume: `Choc : ${shockName} — i prescrit ${s.zlbBind ? `BLOQUÉ au ZLB (règle : ${f2(s.i0)} %)` : `= ${f2(s.iEff)} %`} pour π = ${f2(p.pi)} %.`,
    steps,
  };
}

function buildDomar(shock, p) {
  const s = domarSolve(p);
  const base = domarSolve({ ...DOMAR_DEFAULTS });
  const steps = [];

  const shockName = shock === 'epargne' ? "hausse du taux d'épargne" : shock === 'productif' ? "gain d'efficacité de l'investissement" : 'relance de la demande';

  if (!shock) {
    return {
      resume: `Croissance de la capacité : g = s·σ = ${(s.gC * 100).toFixed(1)} %/an contre demande ${f2(s.gd * 100)} %/an. Déclenchez un choc pour rompre — ou rapprocher — les deux trajectoires.`,
      steps: [
        { titre: "L'équation de Domar", texte: `Pour maintenir le plein emploi, la croissance de la demande doit égaler la croissance de la capacité : g = s·σ, avec s = ${(p.s * 100).toFixed(0)} % (taux d’épargne) et σ = ${f2(p.sigma)} (productivité du capital investi : production supplémentaire par unité d’investissement). Ici g = ${(s.gC * 100).toFixed(1)} %/an.` },
        { titre: "Le rasoir de Domar", texte: `L’équilibre est « au fil du rasoir » : g_d = ${(s.gd * 100).toFixed(1)} % ${s.gap === 0 ? '= g_c : équilibre exact.' : s.gap > 0 ? `> g_c : écart de +${f2(s.gap * 100)} pt/an — tensions inflationnistes croissantes.` : `< g_c : écart de ${f2(s.gap * 100)} pt/an — sous-utilisation croissante (paradoxe de l’épargne).`}` },
      ],
    };
  }

  steps.push({
    titre: "1. Effet d'impact",
    texte: shock === 'epargne'
      ? `Le taux d’épargne passe de ${(DOMAR_DEFAULTS.s * 100).toFixed(0)} % à ${(p.s * 100).toFixed(0)} % : la capacité croît désormais de ${(s.gC * 100).toFixed(1)} %/an (contre ${(base.gC * 100).toFixed(1)} %), sans que la demande suive.`
      : shock === 'productif'
        ? `L’efficacité de l’investissement passe à σ = ${f2(p.sigma)} : la capacité croît désormais de ${(s.gC * 100).toFixed(1)} %/an (contre ${(base.gC * 100).toFixed(1)} %), à épargne inchangée.`
        : `La relance porte la croissance de la demande à ${f2(s.gd * 100)} %/an (contre ${f2(base.gd * 100)} %), sans toucher à la capacité (${(s.gC * 100).toFixed(1)} %/an).`,
  });
  steps.push({
    titre: '2. Déséquilibre sur les marchés',
    texte: `L’écart annuel entre demande et capacité est désormais de ${f2(s.gap * 100)} pt : ${s.gap > 0 ? 'la demande dépasse la capacité — inflation, importations, pression sur les facteurs.' : 'la demande est insuffisante — capacités inutilisées, chômage, découragement de l’investissement.'}`,
  });
  steps.push({
    titre: "3. Mécanisme d'ajustement",
    texte: `Les deux trajectoires divergent exponentiellement (${Math.abs(s.gap * 100).toFixed(1)} pt d’écart qui se cumule chaque année) : ${s.gap > 0 ? 'la hausse des prix et les importations corrigent transitoirement, mais au prix d’un déséquilibre extérieur.' : 'l’insuffisance de demande décourage l’investissement, ce qui réduit encore la croissance de la capacité — spirale récessive (Harrod).'}`,
  });
  steps.push({
    titre: '4. Nouvel équilibre',
    texte: `Condition de Domar : il faut g_d = s·σ = ${(s.gC * 100).toFixed(1)} %/an. ${s.gap > 0 ? 'C’est l’anti-keynéianisme paradoxal : trop d’épargne crée un besoin de demande toujours plus forte — l’économie doit « courir pour rester sur place ».' : 'La relance doit être calibrée exactement sur la croissance de la capacité : ni plus (inflation), ni moins (récession) — d’où le pessimisme de Domar sur la stabilité du capitalisme.'}`,
  });

  return {
    resume: `Choc : ${shockName} — écart demande/capacité : ${f2(s.gap * 100)} pt/an (g_c = ${(s.gC * 100).toFixed(1)} %, g_d = ${f2(s.gd * 100)} %).`,
    steps,
  };
}

function buildAkRomer(shock, p) {
  const s = akSolve(p);
  const base = akSolve({ ...AK_DEFAULTS });
  const steps = [];

  const shockName = shock === 'epargne' ? "hausse du taux d'épargne" : shock === 'innovation' ? 'progrès technologique (A)' : 'effort de R&D (Romer)';

  if (!shock) {
    return {
      resume: `Croissance endogène : g = sA − δ + θ·s_R = ${(s.g * 100).toFixed(1)} %/an, en progression constante — l’épargne et la recherche affectent le taux de croissance lui-même, pas seulement son niveau.`,
      steps: [
        { titre: 'Le modèle AK', texte: `Y = A·K : rendements constants du capital (pas de décroissance) — l’accumulation auto-entretient la croissance. Taux de croissance : g = sA − δ = ${f2(s.gSolowTerm * 100)} %/an ici, auquel s’ajoute le terme de Romer.` },
        { titre: 'Le terme de Romer', texte: `Les idées produites par le secteur de R&D (part s_R = ${(p.sR * 100).toFixed(0)} % de la population, productivité θ = ${f2(p.theta)}) ajoutent θ·s_R = ${f2(s.gRomerTerm * 100)} pt de croissance permanente. Les idées sont non rivales : une découverte profite à tous — source de rendements croissants agrégés.` },
      ],
    };
  }

  steps.push({
    titre: "1. Effet d'impact",
    texte: shock === 'epargne'
      ? `Le taux d’épargne passe de ${(AK_DEFAULTS.s * 100).toFixed(0)} % à ${(p.s * 100).toFixed(0)} % : dans AK, sans rendements décroissants pour l’éponger, ce surplus accroît le taux de croissance lui-même : g : ${(base.g * 100).toFixed(1)} % → ${(s.g * 100).toFixed(1)} %/an, de façon PERMANENTE.`
      : shock === 'innovation'
        ? `La productivité du modèle AK monte (A : ${f2(AK_DEFAULTS.A)} → ${f2(p.A)}) : g passe de ${(base.g * 100).toFixed(1)} % à ${(s.g * 100).toFixed(1)} %/an de façon permanente — chaque unité de capital produit davantage pour toujours.`
        : `L’effort de R&D monte (s_R : ${(AK_DEFAULTS.sR * 100).toFixed(0)} % → ${(p.sR * 100).toFixed(0)} %) : le terme de Romer porte g de ${(base.g * 100).toFixed(1)} % à ${(s.g * 100).toFixed(1)} %/an — un investissement en idées, non en machines.`,
  });
  steps.push({
    titre: '2. Divergence des trajectoires',
    texte: `L’écart de croissance (${f2((s.g - base.g) * 100)} pt/an) se cumule : après 40 périodes, le PIB est multiplié par ${f2(s.path[s.T].y / 100)} contre ${f2(base.path[base.T].y / 100)} pour l’économie de référence. Contrairement à Solow, il n’y a ni convergence ni plafond.`,
  });
  steps.push({
    titre: "3. Mécanisme d'auto-entretien",
    texte: shock === 'rd'
      ? `La boucle Romer : plus de chercheurs ⇒ plus d’idées ⇒ A monte ⇒ production plus forte ⇒ davantage de ressources pour la recherche — cercle vertueux de la croissance endogène (non-rivalité des idées, externalités de savoir).`
      : `La boucle AK : plus de capital ⇒ plus de production ⇒ plus d’épargne investie — sans rendements décroissants pour briser la boucle. ${shock === 'epargne' ? 'C’est la différence fondamentale avec Solow : ici l’épargne change la PENTE de la trajectoire.' : 'Le choc de productivité change la pente, pas seulement le niveau.'}`,
  });
  steps.push({
    titre: '4. Nouvel équilibre — implications',
    texte: `Croissance durablement ${(s.g * 100).toFixed(1)} %/an. Implication de politique économique : ${shock === 'rd' ? 'les externalités de la recherche justifient subventions à la R&D, brevets, enseignement supérieur — le marché sous-investit en idées.' : 'dans AK/Romer, les choix d’aujourd’hui (épargne, innovation, éducation) déterminent le taux de croissance de demain — il n’y a pas d’état régulier qui absolve la politique économique.'}`,
  });

  return {
    resume: `Choc : ${shockName} — g : ${(base.g * 100).toFixed(1)} % → ${(s.g * 100).toFixed(1)} %/an (effet PERMANENT sur le taux de croissance).`,
    steps,
  };
}
