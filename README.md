# Macro Prépa Lab — Simulateur de macroéconomie (prépa)

Application web interactive (React + Tailwind CSS + Recharts/SVG dynamique) dédiée aux modèles de macroéconomie de classes préparatoires. En ligne : https://maximindesachy.github.io/Macroeocnomics/

## Architecture

Chaque modèle est **auto-contenu dans un fichier** `src/models/<modele>.js` qui exporte par défaut une configuration complète :

- `defaults` — paramètres initiaux ;
- `solve` — résolution du modèle (équilibres, trajectoire) ;
- `SHOCKS` — boutons de chocs déclaratifs (`{ type, label, sub, color }`), éventuellement fonction des paramètres (sous-modes) ;
- `SLIDERS` — curseurs déclaratifs (`{ key, label, min, max, step, format, hint }`), éventuellement fonction des paramètres (sous-modes) ;
- `PRESETS` / `REGIMES` — préréglages et sélecteurs de régime (facultatifs) ;
- `DEBATES` — tableau du « Clash des courants » (`{ school, authors, stance, mechanism }`) ;
- `buildAnalysis(shock, params)` — génération dynamique de la chaîne causale rédigée ;
- `dyn(params, solve)` — trajectoire d'ajustement affichée par Recharts.

`src/models/index.js` est le registre : il associe chaque modèle à sa ligne de grille et à son composant graphique (`src/components/`). `App.jsx` est piloté par ce registre : ajouter un modèle = ajouter un fichier + une ligne dans le registre.

## Modèles disponibles

### Court & moyen terme : fluctuations, emploi & inflation

**1. IS-LM-BP (Mundell-Fleming)**
- Trois modes : **changes flottants** (résolution conjointe IS-LM-BP), **changes fixes** (la BP épingle la production, Meff endogène), **économie fermée (IS-LM)** — la droite BP est masquée et l'équilibre est IS ∩ LM
- Préréglages rapides : **« Trappe à liquidité »** (LM horizontale, h = 2000 : la relance monétaire est inefficace, ΔY ≈ 5) et **« Cas classique »** (LM verticale, h = 2 : éviction budgétaire quasi totale, ~93 % du choc évaporé)
- Curseurs : `c`, `b`, `h` (sensibilité de la demande de monnaie), `G`, `M`, mobilité des capitaux `μ`
- Chocs : **budgétaire** (ΔG = +60), **monétaire** (ΔM = +60), **pétrolier** (×1,15)

**2. IS-MP-IA (règle de Taylor & Nouvelle Synthèse)**
- Graphique : écart de production (Y − Y_n) en abscisse, taux d'intérêt réel r en ordonnée ; règle r = r* + φ_π(π − π*) + φ_y·gap
- Curseurs : φ_π, φ_y, π*, π ; case **« Plancher zéro (ZLB) »** bloquant le taux nominal à 0 % (r_eff = max(règle, −π)) avec risque de spirale déflationniste
- Chocs : demande négatif, offre inflationniste, bascule ZLB
- Vérification du principe de Taylor (φ_π > 1) et de la stabilité de la Nouvelle Synthèse

**3. OG-DG (offre et demande globales)**
- OG dérivée d'IS-LM, DG courte période (rigidité des prix réglable), OG de long terme verticale en Y*
- Curseurs : `c`, `b`, rigidité des prix, `Y*`, `G`, `M`, horizon d'ajustement des anticipations Pe
- Choc pétrolier = double choc d'offre : surajustement de Pe + amputation du potentiel → **stagflation** puis désinflation

**4. WS-PS (marché du travail & NAIRU)**
- Graphique : chômage u en abscisse, salaire réel W/P en ordonnée ; courbe WS croissante A(z − 0,02·u) et droite PS horizontale A/(1+μ)
- Curseurs : pouvoir de négociation et indemnisation `z`, taux de marge `μ`, productivité `A`
- Chocs : **réforme du marché du travail** (z ↓), **politique de concurrence** (μ ↓), **choc de productivité / pétrolier** (A ↓)
- Sorties : chômage structurel u_n = (z − 1/(1+μ))/0,02 (NAIRU) et impact sur la production potentielle Y_n

**5. Courbe de Phillips — 3 régimes**
- **Régime 1 — Phillips originelle** (Samuelson-Solow) : arbitrage stable π = π₀ − β(u − u_n), la politique de la demande « achète » durablement de l'inflation contre du chômage
- **Régime 2 — Anticipations adaptatives** (Friedman-Phelps) : boucle prix-salaires, révision λ des anticipations, montée le long de la flèche verticale vers u_n (accélérationnisme, ratio de sacrifice)
- **Régime 3 — Anticipations rationnelles** (Lucas) : case « Politique anticipée » — si la politique est anticipée, la courbe se verticalise immédiatement (π = π₀ + β(u_n − u_target) + ν), proposition de politique ineffective (Sargent-Wallace)
- Curseurs : u cible, β, λ, u_n, ν ; chocs : relance, rigueur/désinflation, pétrolier

**6. Cycles réels (RBC — Kydland & Prescott)**
- Graphique : fonctions de réponse impulsionnelle sur 25 trimestres, en écart relatif à l'état stationnaire (%), de 4 variables — PIB Y, Consommation C, Investissement I (bien plus volatil que Y) et Heures travaillées N
- Curseurs : persistance du choc technologique ρ (0,50–0,98), élasticité de Frisch η (0,2–2), part du capital α (0,25–0,45) ; solution à anticipations rationnelles par résolution d'un système linéaire (condition terminale sur le sentier d'équilibre)
- Chocs : **choc technologique positif** (+1 % PGF : N ↑ par substitution intertemporelle, I ↑ fortement, C lissée), **choc technologique négatif** (récession d'offre pure), **choc monétaire expansif** (test de neutralité : toutes les courbes réelles restent strictement plates à 0 % — super-neutralité)
- Débats : Nouveaux Classiques/RBC (Kydland-Prescott), Nouveaux Keynésiens (Mankiw, Woodford), Post-Keynésiens (primat de la demande effective)

**7. TANK / Tractable HANK (à la Bilbiie)**
- Emboîtement RANK → TANK → Tractable HANK avec multiplicateur d'amplification borné et stable m = 1/(1 − 0,85·λ − 0,25·σ) ∈ [1 ; 4,17] ; économie sur 20 trimestres
- Graphique : consommation C décomposée en **canal direct** (substitution intertemporelle des ménages ricardiens, ∝ 1−λ) et **canal indirect** (effet revenu d'équilibre général via emploi/salaires, ∝ λ·m — nul en RANK, dominant dès que λ et σ montent), plus l'inflation π
- Préréglages : **Mode RANK** (λ = 0, σ = 0), **Mode TANK** (λ = 0,35, σ = 0), **Mode Tractable HANK** (λ = 0,35, σ = 0,60)
- Curseurs : part de ménages Hand-to-Mouth λ (0–0,60), risque de chômage / épargne de précaution σ (0–1), pente NKPC κ (0,05–0,50), réaction de Taylor φ_π (1,10–3,00)
- Chocs : **monétaire expansif** (−100 pdb), **transfert budgétaire ciblé** (effet rigoureusement nul en RANK, multiplicateur élevé en TANK/HANK), **choc d'incertitude** (contraction par épargne de précaution dès que σ > 0)
- Débats : RANK/Nouvelle Synthèse (Woodford, Galí), TANK (Galí, López-Salido & Vallés), Tractable & Quantitative HANK (Bilbiie ; Kaplan, Moll & Violante)

**8. Surréaction du taux de change (Dornbusch, 1976)**
- Formules analytiques fermées sur 20 trimestres après une expansion/contraction monétaire permanente Δm : saut initial e(0) − ē₀ = Δm·(1 + 1/(θλ)) > Δm, puis e(t) = ē + (Δm/(θλ))·e^(−θt), p(t) = Δm·(1 − e^(−θt)) et i(t) = i* − (Δm/λ)·e^(−θt) (PTINC)
- Curseurs : vitesse d'ajustement des prix θ (0,05–0,50), semi-élasticité de la demande de monnaie λ (0,5–3,0)
- Chocs : **expansion monétaire permanente** (+5 % M : le change saute au-dessus de son nouvel équilibre de PPA puis s'apprécie graduellement), **contraction monétaire** (−5 % M)
- Lecture : amplitude de surréaction = 1/(θλ) ; plus les prix sont rigides, plus le change est volatil
- Débats : Dornbusch (surréaction à prix rigides), Frenkel & Mussa (approche monétaire à prix flexibles), Mundell-Fleming (triangle d'incompatibilité)

### Long terme : croissance, démographie & dette

**9. Solow**
- f(k) = A·k^α, s·f(k), droite (n+δ)k, état régulier k*, règle d'or
- Curseurs : s, α, n, δ, A ; chocs : épargne, démographique, **pétrolier** (A ×0,90)
- Effet de niveau (pas de taux de croissance long) vs convergence décroissante

**10. Croissance endogène (AK & Romer)**
- Graphique : taux de croissance g_Y en fonction du taux d'épargne s ; g = (sA − δ)/(1 − φ)
- Curseurs : `s`, productivité `A`, intensité des externalités de connaissance `φ`, dépréciation `δ`
- Chocs : **subvention R&D / éducation** (A ↑), **hausse permanente de l'épargne** (s ↑) — contrairement à Solow, la croissance de long terme s'élève durablement ; comparaison avec la courbe sans externalité (φ = 0)

**11. Générations imbriquées (OLG — Diamond, 1965)**
- Diagramme à 45° de la loi de mouvement exacte (utilité log, Cobb-Douglas y = A·k^α, cotisation retraite τ) : k_{t+1} = [(1−τ)(1−α)A] / {(1+n)[(2+ρ) + (1+ρ)τ(1−α)/α]} · k_t^α, avec toile d'araignée de convergence, état stationnaire k* et repère de Règle d'Or k_or = (αA/(1+n))^(1/(1−α))
- Badge dynamique : **inefficacité dynamique** k* > k_or ⇔ r* < n (le rapport k*/k_or ne dépend que de α, ρ et τ — pas de n ni A)
- Curseurs : cotisation répartition τ (0–0,30), croissance démographique n (−2 % à +5 %), préférence pour le présent ρ (0,10–0,80), productivité A
- Chocs : **instauration d'une retraite par répartition** (τ = 15 % : l'épargne privée et k* chutent), **vieillissement démographique** (n −3 pts), **cas d'inefficacité dynamique** (ρ = 0,10 : k* > k_or, r* < n)
- Débats : Samuelson-Diamond (inefficacité dynamique), Feldstein (répartition vs capitalisation), Barro (équivalence ricardienne dynastique)

**12. Dynamique de la dette publique (équation de Domar)**
- Trajectoire sur 25 ans de b_t selon Δb_t = (r − g)·b_{t−1} − s_p, avec repère de Maastricht (60 %)
- Curseurs : r, g, solde primaire s_p (en % du PIB), dette initiale b₀
- Chocs : **remontée des taux** (r +1,5 pt), **plan de relance** (s_p −2 pts), **consolidation** (s_p +2 pts)
- Sorties : solde primaire stabilisant **s_p\* = (r − g)·b₀** et diagnostic « effet boule de neige » vs « désendettement passif », horizon de doublement éventuel

### Macroéconomie financière & déséquilibres sectoriels

Trois modèles inspirés de la conférence INET « Economics in Crisis » (King's College, 2010) : la finance comme source endogène d'instabilité, puis la lecture comptable des crises.

**13. Cycle de Minsky (instabilité financière endogène)**
- Simulation sur 30 périodes du prix des actifs P, du levier privé L et de la croissance g ; classification hedge → spéculatif → Ponzi par la couverture cash-flow/service de la dette, ligne verticale rouge au « Moment Minsky » (krach endogène)
- Curseurs : aversion initiale au risque `a`, réflexivité crédit ↔ prix des actifs `κ`, taux directeur `i`
- Chocs : **période de calme prolongé** (euphorie financière : la stabilité fait migrer le financement vers le Ponzi jusqu'au krach), **prêteur en dernier ressort** (krach amorti, mais aléa moral)
- Débats : Fama (efficience) vs Minsky/Kindleberger (cycles endogènes) vs Soros (réflexivité)

**14. Récession de bilan (Richard Koo)**
- Graphique double : affectation de l'épargne privée S entre investissement I, désendettement des bilans et absorption par le déficit public (barres empilées) + trajectoire du PIB
- Curseurs : ampleur du choc sur la valeur des actifs, vitesse de désendettement `v`, solde budgétaire (T − G)
- Chocs : **éclatement d'une bulle d'actifs** (bascule vers la minimisation de la dette : I s'effondre quel que soit le taux, l'épargne fuit la circulation), **austérité budgétaire prématurée** (effondrement du PIB même à taux 0 %, leçon de 1937 et 2011)
- Débats : Monétarisme / Nouvelle Synthèse vs Koo vs SFC (Godley-Lavoie)

**15. Soldes sectoriels & SFC (Wynne Godley)**
- Identité comptable fondamentale (S − I)/Y + (T − G)/Y + (M − X)/Y = 0 : barres empilées signées des trois soldes (somme identiquement nulle) + courbe d'ajustement du PIB Y quand les cibles des secteurs sont incompatibles
- Curseurs : épargne nette privée cible (S − I)/Y, solde courant (X − M)/Y, cible de solde budgétaire (T − G)/Y
- Scénarios : **désendettement privé + austérité (zone euro 2010–2012)** — l'impossibilité comptable d'avoir tous les secteurs en excédent se règle par la contraction du revenu (Y ≈ −10 %) ; **modèle mercantiliste** — l'excédent courant permet budget quasi équilibré et épargne privée positive, au détriment des partenaires
- Débats : SFC (Godley) vs Ordolibéralisme / Maastricht (norme uniforme −3 %) vs équivalence ricardienne (Barro)


### Fondements microéconomiques & crédibilité

**16. Incohérence temporelle (Barro & Gordon, 1983)**
- Plan (u, π) : courbes de Phillips de court terme (π^e = 0 et π^e = π_discr), droite verticale u = u_n et ellipses d'iso-perte L = ½π² + (b/2)(u − k·u_n)² centrées sur le point de bliss (k·u_n, 0)
- Trois équilibres calculés et affichés : **A — Engagement** (π = 0, u = u_n), **B — Discrétion** (biais inflationniste π_discr = α·b·(1−k)·u_n, u = u_n : l'inflation sans gain d'emploi), **C — Banquier conservateur** (Rogoff : π_Rogoff = α·b_c·(1−k)·u_n)
- Curseurs : poids de l'emploi b (0,2–2,0), ambition de la cible d'emploi k (0,50–1,00), conservatisme b_c/b (0,1–1,0)
- Chocs : **tentation discrétionnaire** (surprise puis révision des anticipations), **nomination d'un banquier central conservateur**, **règle monétaire stricte** (k = 1 : biais rigoureusement nul)
- Débats : Kydland-Prescott / Barro-Gordon (biais inflationniste), Rogoff (indépendance et conservatisme), post-keynésiens (hystérèse, critique de la neutralité de long terme)

**17. Briques micro & Appariement (3 sous-modèles)**
- **A — Consommation intertemporelle (Fisher / Friedman)** : plan (C₁, C₂), droite de budget C₂ = (1+r)(Y₁ − C₁) + Y₂, courbes d'indifférence, dotation et case **contrainte de liquidité (C₁ ≤ Y₁)** ; chocs **revenu transitoire** (ΔC₁/ΔY₁ = 0,5 : forte épargne) vs **revenu permanent** (ΔC₁/ΔY₁ ≈ 1 : consommation immédiate)
- **B — Investissement & q de Tobin** : droite I/K = δ + γ(q − 1), seuil critique q = 1 et repère du simple remplacement (δ) ; chocs **euphorie boursière** (q = 1,8 : boom de l'investissement net) et **resserrement financier** (q = 0,6 : désinvestissement)
- **C — Appariement & courbe de Beveridge (DMP)** : plan (u, v) avec courbe de Beveridge v = m₀/u^η et droite de création d'emplois v = θ·u ; chocs **récession conjoncturelle** (déplacement le long de la courbe : u↑, v↓ — relance utile) vs **mismatch** (courbe déplacée vers le haut : u↑ et v↑ — réformes structurelles)
- Sélecteur de sous-modèle au-dessus du graphique ; chaque sous-mode a ses propres curseurs et chocs
- Débats : Fisher-Friedman (revenu permanent), Tobin / Minsky (q et finance), Mortensen-Pissarides (appariement, prix Nobel 2010)

## Fonctionnalités transverses

1. **Graphique en temps réel** (SVG dynamique) : courbes, équilibres initial/impact/final recalculés à chaque mouvement de curseur ; courbes fantômes en pointillés pour la situation initiale
2. **Dynamique d'ajustement** (Recharts) : trajectoire de Y, r ou π vers le nouvel équilibre
3. **Panneau « Analyse rédigée »** : chaîne causale en quatre étapes (effet d'impact → déséquilibre sur les marchés → mécanisme d'ajustement → nouvel équilibre), générée par `buildAnalysis` avec les valeurs calculées
4. **« Clash des courants »** : pour chaque modèle, un tableau de débats `DEBATES` (`{ school, authors, stance, mechanism }`) restitue la position de chaque école sur le choc sélectionné (4 écoles pour IS-LM-BP, OG-DG et Phillips, 3 pour les autres), avec **import d'un fichier Markdown personnel** (`.md`, `.markdown`, `.txt`) pour enrichir les notes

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
    dornbusch.js     # surréaction du taux de change (Dornbusch 1976)
    olg.js           # générations imbriquées (Diamond 1965)
    barroGordon.js   # incohérence temporelle (Barro & Gordon 1983)
    microFondations.js # Fisher / q de Tobin / Beveridge (3 sous-modèles)
    croissance.js    # croissance endogène AK/Romer
    minsky.js        # cycle de Minsky (instabilité financière endogène)
    bilan.js         # récession de bilan (Richard Koo)
    sfc.js           # soldes sectoriels & SFC (Wynne Godley)
    rbc.js           # cycles réels (Kydland & Prescott)
    hank.js          # TANK / Tractable HANK (Bilbiie)
    linalg.js        # solveur linéaire (anticipations rationnelles)
  components/
    ISLMChart.jsx, OGDGChart.jsx, PhillipsChart.jsx, SolowChart.jsx
    WspsChart.jsx, IsmpChart.jsx, DetteChart.jsx, CroissanceChart.jsx
    MinskyChart.jsx, BilanChart.jsx, SfcChart.jsx
    RbcChart.jsx, HankChart.jsx
    DornbuschChart.jsx, OlgChart.jsx, BarroGordonChart.jsx, MicroChart.jsx
    DynamicsChart.jsx
    ControlPanel.jsx (curseurs + chocs + régimes + presets + sous-modes, déclaratifs)
    AnalysisPanel.jsx, ClashPanel.jsx, Controls.jsx, ErrorBoundary.jsx
  lib/
    markdown.jsx     # moteur de rendu Markdown minimal
  App.jsx            # état par modèle, câblage piloté par le registre
```
