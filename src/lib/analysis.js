import { islmSolve, islmBaseline, ISLM_DEFAULTS } from './islm.js';
import { ogdgSolve, ogdgBaseline } from './ogdg.js';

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
