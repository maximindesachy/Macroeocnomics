export const SCHOOLS = {
  'islm|budgetaire': {
    keynesien: {
      verdict: 'Relance efficace sous certaines conditions',
      texte: "L'économie peut être en sous-emploi : la relance budgétaire agit via le multiplicateur. L'éviction n'est pas automatique — elle dépend de la pente de la LM (sensibilité de la monnaie au taux) et du régime de change. Sous change fixe avec forte mobilité, elle est pleinement efficace.",
    },
    monetariste: {
      verdict: "Éviction et inefficacité à terme",
      texte: "La demande de monnaie est stable : toute création monétaire pour financer le déficit est inflationniste. À long terme, la relance budgétaire évince l'investissement (taux d'intérêt) et les exportations (change) : le multiplicateur tend vers zéro.",
    },
    neoclassique: {
      verdict: "Éviction intégrale, offre à work",
      texte: "Les agents anticipent l'impôt futur (équivalence ricardienne) : la consommation recule d'autant que G progresse. Sur des marchés qui s'équilibrent vite, la relance ne crée rien — elle substitue de la consommation publique à de la consommation privée.",
    },
  },
  'islm|monetaire': {
    keynesien: {
      verdict: "Peu fiable : « pousser sur une ficelle »",
      texte: "En récession, la demande de monnaie est très élastique au taux (trappe à liquidité) : la LM est plate, la baisse de r n'incite pas à investir quand les anticipations sont pessimistes. La politique monétaire est impuissante en profonde dépression.",
    },
    monetariste: {
      verdict: "Efficace, mais seulement en termes nominaux",
      texte: "La monnaie est le premier déterminant de l'activité à court terme (mécanisme de transmission large), mais avec des délais longs et variables. À long terme, l'inflation est partout et toujours un phénomène monétaire : seule la règle de croissance stable de M garantit la stabilité.",
    },
    neoclassique: {
      verdict: "Neutre si anticipée",
      texte: "Avec des anticipations rationnelles et des marchés qui se nettoient, une politique monétaire annoncée est incorporée aux prix et aux salaires : le revenu réel ne change pas (neutralité, voire superneutralité). Seules les surprises monétaires ont des effets transitoires.",
    },
  },
  'islm|petrolier': {
    keynesien: {
      verdict: "Stagflation : soutenir la demande",
      texte: "Le choc d'offre réduit le revenu réel ; laisser faire condamne l'économie à la sous-occupation. Préconisation d'accompagnement : revenus encadrés pour casser la boucle prix-salaires et soutien ciblé de la demande.",
    },
    monetariste: {
      verdict: "Ne pas accommoder le choc",
      texte: "Toute validation monétaire de la hausse des prix ancre l'inflation et déclenche la spirale. La politique monétaire doit rester stricte : la récession est le prix transitoire du retour à l'équilibre nominal.",
    },
    neoclassique: {
      verdict: "Ajustement réel, pas de politique",
      texte: "Le choc modifie les prix relatifs : il faut une réallocation des facteurs vers les secteurs économes en énergie. Toute interception de l'ajustement des prix-salaires prolonge le déséquilibre.",
    },
  },
  'ogdg|budgetaire': {
    keynesien: {
      verdict: "Gains de court terme réels",
      texte: "Avec des prix et salaires rigides, la demande détermine la production : la relance comble l'écart de production. L'arbitrage inflation-chômage de la courbe de Phillips est exploitable à court terme.",
    },
    monetariste: {
      verdict: "Arbitrage illusoire",
      texte: "La courbe de Phillips n'est stable qu'à anticipations données ; à anticipations adaptatives, l'inflation finit par rattraper : le chômage revient à son taux naturel avec plus d'inflation (critique de Friedman-Phelps).",
    },
    neoclassique: {
      verdict: "Aucun effet réel",
      texte: "Même à court terme, des anticipations rationnelles annulent l'effet : les salaires s'ajustent immédiatement, la production reste au potentiel. La courbe d'offre agrégée est verticale, même à court terme (nouvelle école classique).",
    },
  },
  'ogdg|monetaire': {
    keynesien: {
      verdict: "Effets réels via les encaisses réelles",
      texte: "À prix rigides, l'expansion monétaire abaisse les taux réels et soutient l'investissement : la demande effective pilote l'activité. La neutralité n'est qu'une propriété de long terme (« à long terme nous sommes tous morts »).",
    },
    monetariste: {
      verdict: "Effets transitoires, inflation certaine",
      texte: "L'illusion nominale rend les effets réels possibles à court terme, mais la monnaie est neutre à long terme. L'expérience des années 1970 impose une cible monétaire : plus de M que le produit potentiel, c'est de l'inflation.",
    },
    neoclassique: {
      verdict: "Superneutralité et policy ineffectiveness",
      texte: "Anticipations rationnelles + marchés efficients : la politique monétaire systématique est anticipée et sans effet réel (Sargent-Wallace). Seule une règle crédible stabilise les prix sans distorsion.",
    },
  },
  'ogdg|petrolier': {
    keynesien: {
      verdict: "Pacte social contre la stagflation",
      texte: "Le choc dégrade simultanément prix et emploi ; la politique de la demande ne peut traiter les deux faces. Il faut une politique des revenus négociée (pacte salaires-prix) pour absorber le choc sans récession.",
    },
    monetariste: {
      verdict: "Désinflation crédible et graduelle",
      texte: "Accommoder le choc validerait la spirale. La désinflation (Volcker 1979-82) impose une récession transitoire mais ré-ancre les anticipations : le coût de désinflation décroît avec la crédibilité de la banque centrale.",
    },
    neoclassique: {
      verdict: "Laisser les prix relatifs opérer",
      texte: "Le choc pétrolier est un changement de prix relatifs : les marchés réallouent les facteurs vers les technologies économes. Toute subvention ou blocage des prix diffère l'ajustement et amplifie la perte sèche.",
    },
  },
};

export const SCHOOL_LABELS = [
  { key: 'keynesien', nom: 'Keynésiens', couleur: 'text-sky-300', bord: 'border-sky-500/40', fond: 'bg-sky-500/10', ref: 'J. M. Keynes — Théorie générale (1936), synthèse néo-keynésienne' },
  { key: 'monetariste', nom: 'Monétaristes', couleur: 'text-amber-300', bord: 'border-amber-500/40', fond: 'bg-amber-500/10', ref: 'M. Friedman — « The Role of Monetary Policy » (1968)' },
  { key: 'neoclassique', nom: 'Néoclassiques / Nouveaux classiques', couleur: 'text-emerald-300', bord: 'border-emerald-500/40', fond: 'bg-emerald-500/10', ref: 'Lucas (1976), Sargent & Wallace — anticipations rationnelles' },
];

Object.assign(SCHOOLS, {
  'phillips|demande': {
    keynesien: {
      verdict: 'Arbitrage exploitable à court terme',
      texte: "La courbe de Phillips est une réalité de court terme : en sous-emploi, la relance réduit le chômage sans inflation immédiate. Le taux de chômage est le prix du combat contre l'inflation — le choisir est une décision de société, pas une fatalité naturelle.",
    },
    monetariste: {
      verdict: 'Pas de trade-off de long terme',
      texte: "Il n'existe qu'un taux de chômage naturel : toute tentative de le maintenir sous ce niveau accélère l'inflation (Friedman-Phelps). La politique de demande doit suivre une règle stable — la discrimination entre chocs de demande et d'offre est impossible à vue, d'où la cible d'agrégats monétaires.",
    },
    neoclassique: {
      verdict: 'Même pas à court terme si annoncée',
      texte: "Avec des anticipations rationnelles, une politique prévisible est incorporée à π^e dès l'annonce : la PC courte période elle-même est verticale pour les chocs anticipés (Sargent). Seules les surprises ont des effets réels — et ils sont aléatoires, donc indésirables.",
    },
  },
  'phillips|rigueur': {
    keynesien: {
      verdict: 'Désinflation coûteuse : négocier',
      texte: "Le ratio de sacrifice est élevé quand les salaires sont rigides : chaque point d'inflation enlevé coûte des point-années de chômage. Préférence pour des politiques des revenus négociées qui déplacent la PC sans récession.",
    },
    monetariste: {
      verdict: 'Désinflation graduelle et crédible',
      texte: "La désinflation est inévitable et transitoirement coûteuse ; elle doit être conduite avec constance (règle monétaire annoncée) pour ancrer π^e au plus vite et limiter le coût. L'expérience Volcker valide l'approche.",
    },
    neoclassique: {
      verdict: 'Annonce crédible : coût quasi nul',
      texte: "Si l'engagement de désinflation est cru, π^e saute immédiatement à la nouvelle cible : retour à u_n sans récession (Sargent, « The Ends of Four Big Inflations »). Le coût observé traduit surtout l'incrédibilité des gouvernements.",
    },
  },
  'phillips|petrolier': {
    keynesien: {
      verdict: 'Pacte social contre la stagflation',
      texte: "Aucune politique de demande ne traite seule un choc d'offre. Il faut un pacte revenus-prix pour partager la perte de revenu réel, complété d'un accompagnement de la demande — sinon la boucle prix-salaires s'installe.",
    },
    monetariste: {
      verdict: 'Ne jamais accommoder le choc',
      texte: "Valider la hausse des prix par la monnaie ancre π^e au niveau supérieur et transforme le choc transitoire en inflation permanente. La rigueur monétaire est le prix du ré-ancrage des anticipations.",
    },
    neoclassique: {
      verdict: 'Laisser les prix relatifs opérer',
      texte: "Le choc pétrolier est un changement de prix relatifs : les salaires réels doivent baisser. Bloquer cet ajustement (indexation généralisée) prolonge la stagflation ; la flexibilité accélère la réallocation vers les secteurs économes en énergie.",
    },
  },
  'solow|epargne': {
    keynesien: {
      verdict: "L'épargne seule ne suffit pas",
      texte: "L'accumulation dépend aussi de l'investissement effectif — donc de la demande anticipée : une épargne thésaurisée ne construit rien (paradoxe de l'épargne à court terme). L'État a un rôle : investissement public, grands programmes, garantie de débouchés.",
    },
    monetariste: {
      verdict: 'Effet de niveau, jamais de croissance',
      texte: "Une hausse de s élève k* et y* mais le taux de croissance de long terme reste celui du progrès technique : pousser l'épargne est politiquement coûteux (renoncement présent) pour un gain de niveau limité — la discipline budgétaire prime.",
    },
    neoclassique: {
      verdict: 'Respecter la règle d\u2019or',
      texte: "L'optimum est s = α : au-delà, la société sur-épargne et sacrifie la consommation de toutes les générations futures à un y* plus gros mais d'une consommation plus faible (inefficience dynamique). Le marché financier alloue l'épargne mieux que l'État.",
    },
  },
  'solow|demographique': {
    keynesien: {
      verdict: 'Investir pour équiper les nouveaux actifs',
      texte: "Une démographie rapide impose un effort d'investissement massif (équipement des entrants) : sans politique active de formation de capital, le chômage et le sous-emploi structurels s'installent — d'où le rôle des investissements publics et de l'aide au développement.",
    },
    monetariste: {
      verdict: 'Stabilité macro pour attirer le capital',
      texte: "La dilution du capital est un problème de niveau, pas de politique de demande : la réponse est un environnement stable (monnaie saine, droits de propriété) qui attire l'épargne et l'investissement, y compris étranger, plutôt que des politiques populatives.",
    },
    neoclassique: {
      verdict: 'Transition démographique et rendement du capital',
      texte: "Une natalité forte abaisse k* et le salaire réel d'équilibre ; la transition démographique (baisse de n) est mécaniquement enrichissante en capital par tête. Les flux de capitaux internationaux, s'ils sont libres, atténuent la dilution en finançant l'équipement.",
    },
  },
  'solow|petrolier': {
    keynesien: {
      verdict: 'Protéger l\u2019investissement',
      texte: "Le choc baisse A et donc l'épargne investissable : sans politique, le capital par tête recule durablement. Soutenir l'investissement (public et privé) et accélérer la substitution énergétique limite l'amputation du potentiel.",
    },
    monetariste: {
      verdict: 'Absorber le choc, ne pas le financer',
      texte: "Subventionner les prix de l'énergie transfère le choc sur les finances publiques et l'inflation future sans restaurer A. Accepter la baisse transitoire du revenu réel et laisser les prix relatifs orienter l'économie d'énergie.",
    },
    neoclassique: {
      verdict: 'Innovation : la vraie réponse',
      texte: "Seule une hausse de A restaure la trajectoire : le choc doit accélérer la réallocation des facteurs et l'innovation (substitution capital-énergie). Toute entrave à l'ajustement des prix et des salaires transforme le choc de niveau en stagnation prolongée.",
    },
  },
});

Object.assign(SCHOOLS, {
  'nairu|petrolier': {
    keynesien: {
      verdict: 'Le choc pétrolier monte le chômage structurel',
      texte: "Une hausse des marges μ abaisse le salaire réel consenti par les firmes : la PS descend, u_n monte. La demande ne peut pas corriger un choc de partage des profits : tenter de relancer avant la baisse des marges ne crée que de l'inflation.",
    },
    monetariste: {
      verdict: 'Neutralité de la demande, flexibilité des salaires',
      texte: "À long terme la PS et la WS déterminent seules u_n : la politique monétaire ne peut pas se substituer à l'ajustement des salaires réels. Laisser les prix relatifs faire leur travail restaure plus vite l'équilibre du marché du travail.",
    },
    neoclassique: {
      verdict: 'Flexibiliser le marché du travail',
      texte: "Le chômage structurel est un artefact des rigidités : marges excessives, salaire minimum, coût du travail. Baisser les prélèvements sur les bas salaires et renforcer la concurrence fait descendre la WS et compense la montée de μ.",
    },
  },
  'nairu|emploi': {
    keynesien: {
      verdict: 'La demande soutient la négociation',
      texte: "Un b plus faible (dévaluation salariale) réduit mécaniquement u_n, mais l'école souligne que la contraction de la demande qui accompagne souvent ces réformes peut annuler le gain : il faut accompagner la baisse de WS d'un soutien de l'emploi.",
    },
    monetariste: {
      verdict: 'Réformer le côté offre',
      texte: "Seule une baisse du salaire d'ancrage b (dévaluation salariale, réformes du marché du travail) déplace durablement la WS vers le bas : la politique de la demande ne fait que circuler autour de u_n.",
    },
    neoclassique: {
      verdict: 'Moins de rigidités, plus d\u2019emplois',
      texte: "La croisade est claire : flexibiliser les salaires et l'embauche fait baisser la WS et le chômage structurel avec elle. Les politiques de l'emploi actives (formation, allocation dégressive) aident, mais l'ajustement des coûts reste central.",
    },
  },
  'nairu|technologie': {
    keynesien: {
      verdict: 'Le progrès technique doit être absorbé par la demande',
      texte: "La PS monte et u_n baisse, mais encore faut-il que la demande suive le potentiel : sinon le gain de productivité se traduit en chômage keynésien plutôt qu'en baisse du chômage structurel.",
    },
    monetariste: {
      verdict: 'L\u2019offre pilote le long terme',
      texte: "Une hausse de A élève le salaire réel d'équilibre et fait tomber u_n sans aucune politique de demande : c'est la démonstration que la croissance de long terme est un phénomène d'offre.",
    },
    neoclassique: {
      verdict: 'Innovation et compétitivité',
      texte: "Le progrès technique est le levier vertueux par excellence : il enrichit les travailleurs et réduit simultanément le chômage structurel. Favoriser l'innovation plutôt que subventionner l'emploi existant.",
    },
  },
  'taylor|demande': {
    keynesien: {
      verdict: 'La règle aide mais ne remplace pas la politique budgétaire',
      texte: "Un gap négatif appelle une baisse de taux via φ_y, mais au ZLB la relance monétaire est bloquée : le multiplicateur keynésien retrouve toute sa pertinence et la politique budgétaire doit prendre le relais.",
    },
    monetariste: {
      verdict: 'Une règle crédible amortit le choc',
      texte: "La règle de Taylor ancre les anticipations : la banque centrale baisse son taux de manière prévisible et l'économie retourne à π* sans dérive inflationniste, contrairement au discrétionnarisme.",
    },
    neoclassique: {
      verdict: 'Laisser les prix s\u2019ajuster',
      texte: "Le gap se referme de lui-même si les prix et salaires sont flexibles ; une réaction trop agressive de la banque centrale risquerait de prolonger la récession. La règle doit rester simple et crédible.",
    },
  },
  'taylor|petrolier': {
    keynesien: {
      verdict: 'Tolérer la hausse transitoire de π',
      texte: "Le choc pétrolier est un choc d'offre : resserrer la règle pour combattre une inflation importée amplifie la récession. Une banque centrale pragmatique tolère le dépassement transitoire de π* et regarde la boucle salaires-prix.",
    },
    monetariste: {
      verdict: 'Ancrage des anticipations avant tout',
      texte: "Le danger n'est pas le choc lui-même mais sa seconde vague : si π^e se désancre, la spirale s'auto-entretient. Réagir fermement via φ_π > 1 coûte moins cher que de devoir désinfler plus tard.",
    },
    neoclassique: {
      verdict: 'Ne pas neutraliser un choc de prix relatifs',
      texte: "L'inflation importée est un changement de prix relatifs : la monnaie doit rester neutre. Une règle stricte évite que le choc de coût ne dégénère en inflation généralisée par les anticipations.",
    },
  },
  'taylor|desinflation': {
    keynesien: {
      verdict: 'Le coût de la désinflation est réel',
      texte: "Descendre π sous π* impose un taux réel élevé et un gap de production négatif durable : le ratio de sacrifice n'est pas une abstraction. Mieux vaut une désinflation graduelle qui préserve l'emploi.",
    },
    monetariste: {
      verdict: 'Désinfler vite pour payer moins',
      texte: "Plus la désinflation est crédible et rapide, plus les anticipations s'ajustent vite et plus le ratio de sacrifice est faible : l'expérience Volcker montre qu'une détermination affichée raccourcit la douleur.",
    },
    neoclassique: {
      verdict: 'La crédibilité suffit presque',
      texte: "Si les agents sont rationnels et la banque centrale crédible, l'annonce de la désinflation déplace immédiatement les anticipations : le passage par la récession est un artefact de la rigidité des salaires nominaux.",
    },
  },
  'domar|epargne': {
    keynesien: {
      verdict: 'Le paradoxe de l\u2019épargne en croissance',
      texte: "Élever s accélère la capacité mais rien ne garantit que la demande suive : Domar himself insistait sur le fil du rasoir. Sans croissance de la demande, l'épargne supplémentaire crée la sous-utilisation qu'elle prétend éviter.",
    },
    monetariste: {
      verdict: 'L\u2019épargne finance l\u2019accumulation',
      texte: "g_capacité = s·σ : plus l'épargne est haute, plus la capacité croît vite et plus l'écart avec la demande se referme si celle-ci est tirée par l'investissement lui-même.",
    },
    neoclassique: {
      verdict: 'Mobiliser l\u2019épargne efficacement',
      texte: "Le levier est le produit s·σ : épargner ne suffit pas, il faut que l'épargne finance les investissements les plus productifs. L'approfondissement financier et l'efficacité de l'allocation dominent le niveau brut de s.",
    },
  },
  'domar|productif': {
    keynesien: {
      verdict: 'L\u2019efficacité ne remplace pas la demande',
      texte: "Une hausse de σ déplace la capacité vers le haut, mais l'économie reste sur le fil : si la demande stagne, la capacité accrue se traduit en chômage et en capacity output non vendu, pas en croissance.",
    },
    monetariste: {
      verdict: 'La productivité du capital est le bon levier',
      texte: "À s donné, σ est le multiplicateur de la croissance de capacité : améliorer l'efficacité de l'investissement (infrastructures, capital humain) relève g sans taxer la consommation.",
    },
    neoclassique: {
      verdict: 'Améliorer l\u2019allocation du capital',
      texte: "σ élevé signifie peu de capital par unité produite : libérer les marchés, orienter l'épargne vers les secteurs à forte productivité marginale et éviter les investissements de prestige sont les vraies politiques.",
    },
  },
  'domar|relance': {
    keynesien: {
      verdict: 'Aligner la demande sur la capacité',
      texte: "C'est le cœur keynésien de Domar : g_d est la variable de politique économique. Relancer la demande pour l'aligner sur g_capacité évite la sous-utilisation, l'investisseur ne maintient l'investissement que si la demande le justifie.",
    },
    monetariste: {
      verdict: 'La demande ne crée pas la capacité',
      texte: "Pousser g_d au-dessus de g_capacité ne crée que de l'inflation dès que le plein-emploi est atteint : la croissance de long terme est bornée par l'offre, pas par la demande.",
    },
    neoclassique: {
      verdict: 'Ne pas surchauffer',
      texte: "Forcer la demande au-delà de la capacité distord les prix relatifs et décourage l'épargne productive : mieux vaut un équilibre où g_d suit g_capacité déterminé par les fondamentaux.",
    },
  },
  'akromer|epargne': {
    keynesien: {
      verdict: 'L\u2019épargne redevient un moteur',
      texte: "Avec des rendements constants, s relève g durablement et non plus seulement le niveau de revenu : la politique d'investissement public et la mobilisation de l'épargne retrouvent une efficacité de long terme que Solow leur refusait.",
    },
    monetariste: {
      verdict: 'Attention à la soutenabilité',
      texte: "g = sA − δ + θ·s_R ne tient que si l'épargne est effectivement investie en capital productif : forcer s sans améliorer A conduit à des bulles d'accumulation non rentables plutôt qu'à une croissance durable.",
    },
    neoclassique: {
      verdict: 'Le rendement du capital reste le juge',
      texte: "AK suppose des rendements constants au capital agrégé, hypothèse contestée : tant que les rendements décroissent, la hausse de s ne fait que retarder la convergence, et la règle d'or reste la référence.",
    },
  },
  'akromer|innovation': {
    keynesien: {
      verdict: 'Coordonner innovation et demande',
      texte: "Une hausse de A relève g terme à terme : c'est l'argument pour des politiques industrielles actives, à condition que la demande globale absorbe le surcroît de production sans que l'économie ne bute sur ses débouchés.",
    },
    monetariste: {
      verdict: 'L\u2019innovation est le vrai moteur',
      texte: "Le terme sA dans l'équation de croissance montre que la productivité et l'efficacité du système productif, pas la quantité brute de capital, déterminent la trajectoire de long terme.",
    },
    neoclassique: {
      verdict: 'Choc de technologie, pas de capital',
      texte: "A relève le rendement marginal du capital et rend la croissance auto-entretenue sans hausse de s : c'est la voie optimale, contrastant avec la voie Solow où plus de capital rapporte de moins en moins.",
    },
  },
  'akromer|rd': {
    keynesien: {
      verdict: 'La R&D est un bien public à financer',
      texte: "Le terme θ·s_R justifie l'investissement public en recherche : les externalités de connaissance que le marché sous-produit nécessitent un engagement budgétaire de long terme, avec la demande pour l'absorber.",
    },
    monetariste: {
      verdict: 'Un déterminant de l\u2019offre de long terme',
      texte: "s_R agit sur g sans effet sur la demande de court terme : c'est une politique d'offre pure. Son efficacité dépend de θ, donc des institutions qui transforment la recherche en productivité.",
    },
    neoclassique: {
      verdict: 'Romer contre Solow',
      texte: "C'est la contribution Romer : contrairement à Solow, la croissance ne s'arrête pas faute de capital mais dépend des idées, qui ne sont pas sujettes aux rendements décroissants. Financer s_R, c'est acheter de la croissance permanente.",
    },
  },
});
