# Macro Prépa Lab — Simulateur de macroéconomie (prépa)

Application web interactive (React + Tailwind CSS + Recharts/SVG dynamique) dédiée aux modèles de macroéconomie de classes préparatoires.

## Modèles disponibles

### IS-LM-BP (Mundell-Fleming)
- Régime de change **fixe ou flottant** (bascule en un clic)
- **Mobilité des capitaux réglable** (μ) : la pente de la BP réagit en temps réel
- Curseurs : propension à consommer `c`, sensibilité de l'investissement au taux `b`, sensibilité de la demande de monnaie `h`, dépenses publiques `G`, masse monétaire `M`
- Chocs : **budgétaire** (ΔG = +60), **monétaire** (ΔM = +60), **pétrolier** (prix de l'énergie ×1,15)
- Résolution conjointe du système IS-LM-BP : les résultats canoniques sont reproduits (éviction totale sous flottant à forte mobilité, efficacité du budgétaire sous change fixe, inefficacité du monétaire sous change fixe…)
- Courbes en pointillé : situation initiale de référence ; point d'impact avant ajustement du change / de la monnaie

### OG-DG (offre et demande globales / AD-AS)
- Courbe OG (demande globale dérivée du modèle IS-LM), DG courte période (boucle prix-salaires, rigidité des prix réglable), OG de long terme (verticale en Y*)
- Curseurs : `c`, `b`, **rigidité des prix**, production potentielle `Y*`, `G`, `M`, **horizon d'ajustement des anticipations Pe** (du point d'impact vers l'équilibre de moyen terme)
- Choc pétrolier = double choc d'offre : hausse de Pe (surajustement) et amputation du potentiel → **stagflation** puis désinflation

### Courbe de Phillips (boucle inflation-chômage)
- PC courte période π = π^e − β(u − u_n) + ν, PC de long terme verticale en u_n
- Curseurs : chômage cible u (politique de la demande), β, vitesse de révision des anticipations λ, u_n, périodes écoulées t
- Chocs : relance de la demande (u cible −2 pts), rigueur/désinflation (+2 pts), pétrolier (ν +2 pts)
- Démonstrations : accélérationnisme (Friedman-Phelps), ratio de sacrifice, spirale prix-salaires, stagflation

### Solow (croissance & accumulation)
- Diagramme complet : f(k) = A·k^α, s·f(k), droite (n+δ)k, état régulier k*, règle d'or
- Curseurs : s, α, n, δ, A
- Chocs : épargne (s +5 pts), démographique (n +0,5 pt), pétrolier (A −5 %)
- Démonstrations : convergence décroissante, effet de niveau vs croissance, (in)efficience dynamique

## Fonctionnalités transverses
1. **Graphique en temps réel** (SVG dynamique) : courbes, équilibres initial/impact/final recalculés à chaque mouvement de curseur
2. **Dynamique d'ajustement** (Recharts) : trajectoire par tâtonnement de Y et de r (ou P) vers le nouvel équilibre
3. **Panneau « Analyse rédigée »** : génération automatique de la chaîne causale en quatre étapes (effet d'impact → déséquilibre sur les marchés → mécanisme d'ajustement → nouvel équilibre), avec les valeurs calculées
4. **Encart « Clash des courants »** : comparaison keynésiens / monétaristes / néoclassiques sur le choc sélectionné, avec **import d'un fichier Markdown personnel** (`.md`, `.markdown`, `.txt`) pour enrichir les notes

## Lancement

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production
npm run preview  # prévisualisation du build
```

## Structure

```
src/
  lib/
    islm.js        # moteur IS-LM-BP (équilibres, trajectoire, chocs)
    ogdg.js        # moteur OG-DG
    phillips.js    # moteur courbe de Phillips (spirale inflation-chômage)
    solow.js       # moteur Solow (état régulier, règle d'or)
    analysis.js    # générateur de la chaîne causale rédigée
    markdown.jsx   # moteur de rendu Markdown minimal
  data/
    schools.js     # positions des écoles par (modèle, choc)
  components/
    ISLMChart.jsx  # graphique SVG IS-LM-BP
    OGDGChart.jsx  # graphique SVG OG-DG
    PhillipsChart.jsx # graphique SVG courbe de Phillips
    SolowChart.jsx    # graphique SVG Solow
    DynamicsChart.jsx
    ControlPanel.jsx, AnalysisPanel.jsx, ClashPanel.jsx, Controls.jsx
  App.jsx          # état global, sélection de modèle, câblage
```
