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
