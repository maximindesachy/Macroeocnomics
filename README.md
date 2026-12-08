# Macro Prépa Lab — Simulateur de macroéconomie (prépa)

Application web interactive (React + Tailwind CSS + Recharts/SVG dynamique) dédiée aux modèles de macroéconomie de classes préparatoires. En ligne : https://maximindesachy.github.io/Macroeocnomics/

## Architecture

Chaque modèle est **auto-contenu dans un fichier** `src/models/<modele>.js` qui exporte par défaut une configuration complète :

- `defaults` — paramètres initiaux ;
- `solve` — résolution du modèle (équilibres, trajectoire) ;
- `SHOCKS` — boutons de chocs déclaratifs (`{ type, label, sub, color }`) ;
- `SLIDERS` — curseurs déclaratifs (`{ key, label, min, max, step, format, hint }`) ;
- `PRESETS` / `REGIMES` — préréglages et sélecteurs de régime (facultatifs) ;
- `DEBATES` — tableau du « Clash des courants » (`{ school, authors, stance, mechanism }`) ;
- `buildAnalysis(shock, params)` — génération dynamique de la chaîne causale rédigée ;
- `dyn(params, solve)` — trajectoire d'ajustement affichée par Recharts.

`src/models/index.js` est le registre : il associe chaque modèle à sa ligne de grille et à son composant graphique (`src/components/`). `App.jsx` est piloté par ce registre : ajouter un modèle = ajouter un fichier + une ligne dans le registre.

## Modèles disponibles

### Ligne 1 — Équilibres & fluctuations

**1. IS-LM-BP (Mundell-Fleming)**
- Trois modes : **changes flottants** (résolution conjointe IS-LM-BP), **changes fixes** (la BP épingle la production, Meff endogène), **économie fermée (IS-LM)** — la droite BP est masquée et l'équilibre est IS ∩ LM
- Préréglages rapides : **« Trappe à liquidité »** (LM horizontale, h = 2000 : la relance monétaire est inefficace, ΔY ≈ 5) et **« Cas classique »** (LM verticale, h = 2 : éviction budgétaire quasi totale, ~93 % du choc évaporé)
- Curseurs : `c`, `b`, `h` (sensibilité de la demande de monnaie), `G`, `M`, mobilité des capitaux `μ`
- Chocs : **budgétaire** (ΔG = +60), **monétaire** (ΔM = +60), **pétrolier** (×1,15)

**2. OG-DG (offre et demande globales)**
- OG dérivée d'IS-LM, DG courte période (rigidité des prix réglable), OG de long terme verticale en Y*
- Curseurs : `c`, `b`, rigidité des prix, `Y*`, `G`, `M`, horizon d'ajustement des anticipations Pe
- Choc pétrolier = double choc d'offre : surajustement de Pe + amputation du potentiel → **stagflation** puis désinflation

**3. Courbe de Phillips — 3 régimes**
- **Régime 1 — Phillips originelle** (Samuelson-Solow) : arbitrage stable π = π₀ − β(u − u_n), la politique de la demande « achète » durablement de l'inflation contre du chômage
- **Régime 2 — Anticipations adaptatives** (Friedman-Phelps) : boucle prix-salaires, révision λ des anticipations, montée le long de la flèche verticale vers u_n (accélérationnisme, ratio de sacrifice)
- **Régime 3 — Anticipations rationnelles** (Lucas) : case « Politique anticipée » — si la politique est anticipée, la courbe se verticalise immédiatement (π = π₀ + β(u_n − u_target) + ν), proposition de politique ineffective (Sargent-Wallace)
- Curseurs : u cible, β, λ, u_n, ν ; chocs : relance, rigueur/désinflation, pétrolier

**4. Solow**
- f(k) = A·k^α, s·f(k), droite (n+δ)k, état régulier k*, règle d'or
- Curseurs : s, α, n, δ, A ; chocs : épargne, démographique, **pétrolier** (A ×0,90)
- Effet de niveau (pas de taux de croissance long) vs convergence décroissante

### Ligne 2 — Structurels : travail, monnaie, dette, croissance

**5. WS-PS (marché du travail & NAIRU)**
- Graphique : chômage u en abscisse, salaire réel W/P en ordonnée ; courbe WS croissante A(z − 0,02·u) et droite PS horizontale A/(1+μ)
- Curseurs : pouvoir de négociation et indemnisation `z`, taux de marge `μ`, productivité `A`
- Chocs : **réforme du marché du travail** (z ↓), **politique de concurrence** (μ ↓), **choc de productivité / pétrolier** (A ↓)
- Sorties : chômage structurel u_n = (z − 1/(1+μ))/0,02 (NAIRU) et impact sur la production potentielle Y_n

**6. IS-MP-IA (règle de Taylor & Nouvelle Synthèse)**
- Graphique : écart de production (Y − Y_n) en abscisse, taux d'intérêt réel r en ordonnée ; règle r = r* + φ_π(π − π*) + φ_y·gap
- Curseurs : φ_π, φ_y, π*, π ; case **« Plancher zéro (ZLB) »** bloquant le taux nominal à 0 % (r_eff = max(règle, −π)) avec risque de spirale déflationniste
- Chocs : demande négatif, offre inflationniste, bascule ZLB
- Vérification du principe de Taylor (φ_π > 1) et de la stabilité de la Nouvelle Synthèse

**7. Dynamique de la dette publique (équation de Domar)**
- Trajectoire sur 25 ans de b_t selon Δb_t = (r − g)·b_{t−1} − s_p, avec repère de Maastricht (60 %)
- Curseurs : r, g, solde primaire s_p (en % du PIB), dette initiale b₀
- Chocs : **remontée des taux** (r +1,5 pt), **plan de relance** (s_p −2 pts), **consolidation** (s_p +2 pts)
- Sorties : solde primaire stabilisant **s_p\* = (r − g)·b₀** et diagnostic « effet boule de neige » vs « désendettement passif », horizon de doublement éventuel

**8. Croissance endogène (AK & Romer)**
- Graphique : taux de croissance g_Y en fonction du taux d'épargne s ; g = (sA − δ)/(1 − φ)
- Curseurs : `s`, productivité `A`, intensité des externalités de connaissance `φ`, dépréciation `δ`
- Chocs : **subvention R&D / éducation** (A ↑), **hausse permanente de l'épargne** (s ↑) — contrairement à Solow, la croissance de long terme s'élève durablement ; comparaison avec la courbe sans externalité (φ = 0)

### Ligne 3 — Crises financières & comptabilité nationale (INET 2010)

Trois modèles inspirés de la conférence INET « Economics in Crisis » (King's College, 2010) : la finance comme source endogène d'instabilité, puis la lecture comptable des crises.

**9. Cycle de Minsky (instabilité financière endogène)**
- Simulation sur 30 périodes du prix des actifs P, du levier privé L et de la croissance g ; classification hedge → spéculatif → Ponzi par la couverture cash-flow/service de la dette, ligne verticale rouge au « Moment Minsky » (krach endogène)
- Curseurs : aversion initiale au risque `a`, réflexivité crédit ↔ prix des actifs `κ`, taux directeur `i`
- Chocs : **période de calme prolongé** (euphorie financière : la stabilité fait migrer le financement vers le Ponzi jusqu'au krach), **prêteur en dernier ressort** (krach amorti, mais aléa moral)
- Débats : Fama (efficience) vs Minsky/Kindleberger (cycles endogènes) vs Soros (réflexivité)

**10. Récession de bilan (Richard Koo)**
- Graphique double : affectation de l'épargne privée S entre investissement I, désendettement des bilans et absorption par le déficit public (barres empilées) + trajectoire du PIB
- Curseurs : ampleur du choc sur la valeur des actifs, vitesse de désendettement `v`, solde budgétaire (T − G)
- Chocs : **éclatement d'une bulle d'actifs** (bascule vers la minimisation de la dette : I s'effondre quel que soit le taux, l'épargne fuit la circulation), **austérité budgétaire prématurée** (effondrement du PIB même à taux 0 %, leçon de 1937 et 2011)
- Débats : Monétarisme / Nouvelle Synthèse vs Koo vs SFC (Godley-Lavoie)

**11. Soldes sectoriels & SFC (Wynne Godley)**
- Identité comptable fondamentale (S − I)/Y + (T − G)/Y + (M − X)/Y = 0 : barres empilées signées des trois soldes (somme identiquement nulle) + courbe d'ajustement du PIB Y quand les cibles des secteurs sont incompatibles
- Curseurs : épargne nette privée cible (S − I)/Y, solde courant (X − M)/Y, cible de solde budgétaire (T − G)/Y
- Scénarios : **désendettement privé + austérité (zone euro 2010–2012)** — l'impossibilité comptable d'avoir tous les secteurs en excédent se règle par la contraction du revenu (Y ≈ −10 %) ; **modèle mercantiliste** — l'excédent courant permet budget quasi équilibré et épargne privée positive, au détriment des partenaires
- Débats : SFC (Godley) vs Ordolibéralisme / Maastricht (norme uniforme −3 %) vs équivalence ricardienne (Barro)

## Fonctionnalités transverses

1. **Graphique en temps réel** (SVG dynamique) : courbes, équilibres initial/impact/final recalculés à chaque mouvement de curseur ; courbes fantômes en pointillés pour la situation initiale
2. **Dynamique d'ajustement** (Recharts) : trajectoire de Y, r ou π vers le nouvel équilibre
3. **Panneau « Analyse rédigée »** : chaîne causale en quatre étapes (effet d'impact → déséquilibre sur les marchés → mécanisme d'ajustement → nouvel équilibre), générée par `buildAnalysis` avec les valeurs calculées
4. **« Clash des courants »** : pour chaque modèle, un tableau de débats `DEBATES` (`{ school, authors, stance, mechanism }`) restitue la position de chaque école sur le choc sélectionné (4 écoles pour IS-LM-BP, OG-DG et Phillips, 3 pour les autres), avec **import d'un fichier Markdown personnel** (`.md`, `.markdown`, `.txt`) pour enrichir les notes
5. **🎯 Défi khôlle** (discret, bouton en haut à droite) : tirage aléatoire d'un modèle (régime compris), d'un choc et de 3 variables clés ; graphique et chaîne causale masqués, vous cochez ↑ / ↓ / = pour chaque variable, puis la correction s'affiche avec score, verdict par variable et surlignage rouge de l'étape de la chaîne causale où le signe est erroné (logique dans `src/models/defi.js`)
6. **📊 Onglet « Ordres de grandeur »** : quiz de calibrage en 8 questions (croissance, inflation, chômage, FBCF, R&D, exportations, courant, industrie) alimenté **en direct par l'API publique de la Banque mondiale** (`api.worldbank.org`, sans clé) pour France / Zone Euro / États-Unis, avec cache `sessionStorage`, curseur d'estimation, révélation de la valeur officielle et de son année, graphique comparatif en barres, phrase prête à citer copiable en Markdown et bilan d'écart moyen en points

## Lancement

```bash
npm install
npm run dev      # serveur de développement
npm run build    # build de production
npm run preview  # prévisualisation du build
```

## Déploiement

GitHub Pages via `.github/workflows/deploy.yml` (build Vite + `BASE_PATH=/Macroeocnomics`), déclenché à chaque push sur `main`.

## Structure

```
src/
  models/            # un fichier auto-contenu par modèle
    index.js         # registre : MODELS (row + chart), ROW_LABELS, MODEL_MAP
    islm.js          # IS-LM-BP + économie fermée + presets trappe/classique
    ogdg.js          # OG-DG
    phillips.js      # Phillips (3 régimes)
    solow.js         # Solow
    wsps.js          # WS-PS & NAIRU
    ismp.js          # IS-MP-IA, règle de Taylor & ZLB
    dette.js         # dette publique (équation de Domar)
    croissance.js    # croissance endogène AK/Romer
    minsky.js        # cycle de Minsky (instabilité financière endogène)
    bilan.js         # récession de bilan (Richard Koo)
    sfc.js           # soldes sectoriels & SFC (Wynne Godley)
  components/
    ISLMChart.jsx, OGDGChart.jsx, PhillipsChart.jsx, SolowChart.jsx
    WspsChart.jsx, IsmpChart.jsx, DetteChart.jsx, CroissanceChart.jsx
    MinskyChart.jsx, BilanChart.jsx, SfcChart.jsx
    DynamicsChart.jsx
    ControlPanel.jsx (curseurs + chocs + régimes + presets, déclaratifs)
    AnalysisPanel.jsx, ClashPanel.jsx, Controls.jsx, ErrorBoundary.jsx
    DefiOverlay.jsx (mode Défi khôlle), OrdresDeGrandeur.jsx (quiz API Banque mondiale)
  lib/
    markdown.jsx     # moteur de rendu Markdown minimal
  App.jsx            # état par modèle, câblage piloté par le registre
```
