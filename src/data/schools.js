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
