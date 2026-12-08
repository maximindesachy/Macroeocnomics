export const SFC_DEFAULTS = {
  sp: 4,
  ca: 0,
  gb: -3,
};

const T = 15;
const G = 30;
const X = 30;

export function sfcSolve(p) {
  const tau = 0.3 + p.gb / 100;
  const m = (30 - p.ca) / 100;

  let Y = 100;
  const path = [];
  let yMin = 100;
  let yMinT = 0;
  let yMax = 100;
  let yMaxT = 0;

  for (let t = 0; t <= T; t++) {
    const tax = tau * Y;
    const deficitPts = G - tax;
    const caPts = X - m * Y;
    const bg = ((tax - G) / Y) * 100;
    const bm = ((m * Y - X) / Y) * 100;
    const bp = -bg - bm;
    path.push({
      step: t,
      Y: +Y.toFixed(1),
      bp: +bp.toFixed(2),
      bg: +bg.toFixed(2),
      bm: +bm.toFixed(2),
    });
    if (Y < yMin) { yMin = Y; yMinT = t; }
    if (Y > yMax) { yMax = Y; yMaxT = t; }

    const gap = deficitPts + caPts - p.sp;
    Y = Math.max(30, Y + 0.4 * gap);
  }

  const last = path[T];
  return {
    path, T,
    Y: last.Y, yMin: +yMin.toFixed(1), yMinT, yMax: +yMax.toFixed(1), yMaxT,
    bp: last.bp, bg: last.bg, bm: last.bm,
    tau, m,
    ecart: +(p.sp - last.bp).toFixed(2),
  };
}

export function applyShockSfc(p, type) {
  const next = { ...p };
  if (type === 'austerite') {
    next.sp = Math.min(10, p.sp + 2);
    next.gb = 0;
  }
  if (type === 'mercantilisme') {
    next.ca = Math.min(6, Math.max(4, p.ca + 4));
  }
  return next;
}

const f1 = (v) => v.toFixed(1).replace('.', ',');
const f2 = (v) => v.toFixed(2).replace('.', ',');
const sgn = (v) => (v >= 0 ? '+' : '\u2212');

function buildSfc(shock, p) {
  const s = sfcSolve(p);
  const base = sfcSolve({ ...SFC_DEFAULTS });
  const steps = [];

  if (!shock) {
    return {
      resume: `Identit\u00e9 comptable : (S \u2212 I)/Y + (T \u2212 G)/Y + (M \u2212 X)/Y = 0, toujours v\u00e9rifi\u00e9e (${f2(s.bp)} ${sgn(s.bp)} ${f2(Math.abs(s.bg))} ${sgn(s.bm)} ${f2(Math.abs(s.bm))} \u2248 0). D\u00e9clenchez un sc\u00e9nario pour voir ce qui se passe quand les cibles des trois secteurs deviennent incompatibles.`,
      steps: [
        { titre: "L'identit\u00e9 comptable fondamentale", texte: `C'est une identit\u00e9, pas un comportement : la dette du secteur public est un actif du priv\u00e9, l'exc\u00e9dent ext\u00e9rieur d'un pays est le d\u00e9ficit de son partenaire. Cons\u00e9quence : un secteur ne peut \u00eatre en exc\u00e9dent financier que si un autre est en d\u00e9ficit du m\u00eame montant. Ici : priv\u00e9 ${f2(s.bp)} %, public ${f2(s.bg)} %, reste du monde ${f2(s.bm)} % (en % du PIB).` },
        { titre: 'La m\u00e9thode de lecture (Godley)', texte: `Chaque curseur fixe une cible de solde ; le PIB Y est la variable d'ajustement. Si la somme des cibles est incompatible (par ex. tout le monde veut \u00eatre en exc\u00e9dent), ce n'est pas les soldes qui se corrigent : c'est le revenu national qui se contracte jusqu'\u00e0 rendre les cibles compatibles (Y = ${f1(s.Y)} \u00e0 l'horizon).` },
      ],
    };
  }

  const nom = shock === 'austerite' ? 'd\u00e9sendettement priv\u00e9 + aust\u00e9rit\u00e9 (zone euro 2010\u20132012)' : 'mod\u00e8le mercantiliste (exc\u00e9dent ext\u00e9rieur structurel)';

  steps.push({
    titre: "1. Effet d'impact (des cibles devenues incompatibles)",
    texte: shock === 'austerite'
      ? `Le secteur priv\u00e9 rel\u00e8ve brutalement son \u00e9pargne nette cible (sp : ${f1(SFC_DEFAULTS.sp)} \u2192 ${f1(p.sp)} % du PIB) pendant que l'\u00c9tat impose le retour \u00e0 l'\u00e9quilibre budg\u00e9taire (gb : ${f1(SFC_DEFAULTS.gb)} \u2192 ${f1(p.gb)} %). Somme des cibles : ${f1(p.sp)} + ${f1(p.gb)} + ${f1(SFC_DEFAULTS.ca)} = ${f1(p.sp + p.gb + SFC_DEFAULTS.ca)} % \u2260 0 : pour que tout le monde soit en exc\u00e9dent, il faudrait que le reste du monde le soit aussi \u2014 impossible, son exc\u00e9dent est notre d\u00e9ficit.`
      : `Le pays vise un exc\u00e9dent courant structurel (ca : ${f1(SFC_DEFAULTS.ca)} \u2192 ${f1(p.ca)} % du PIB) tout en gardant un priv\u00e9 \u00e9pargnant (sp = ${f1(p.sp)} %). Somme des cibles : ${f1(p.sp)} + ${f1(p.gb)} + ${f1(p.ca)} = ${f1(p.sp + p.gb + p.ca)} % : elle ne peut \u00eatre satisfaite que si les partenaires acceptent des d\u00e9ficits miroirs.`,
  });
  steps.push({
    titre: '2. D\u00e9s\u00e9quilibre (l\'impossibilit\u00e9 comptable)',
    texte: `L'identit\u00e9 (S\u2212I)/Y + (T\u2212G)/Y + (M\u2212X)/Y = 0 interdit que les trois secteurs soient simultan\u00e9ment en exc\u00e9dent : ce que l'un pr\u00eate, un autre l'emprunte. ${shock === 'austerite' ? `Ici priv\u00e9 ET public veulent \u00eatre en exc\u00e9dent en m\u00eame temps : il faudrait un exc\u00e9dent ext\u00e9rieur de ${f1(p.sp + p.gb + SFC_DEFAULTS.ca)} % du PIB qui n'existe pas \u2014 l'exc\u00e9dent priv\u00e9 ne peut \u00eatre financ\u00e9 que par le d\u00e9ficit public ou par la contraction du revenu.` : `Si le pays courant d\u00e9gage ${f1(p.ca)} % d'exc\u00e9dent, ses partenaires s'enfoncent d'autant en d\u00e9ficit : la demande mondiale nette drain\u00e9e compense ici l'\u00e9pargne priv\u00e9e \u2014 au prix des d\u00e9ficits des autres.`}`,
  });
  steps.push({
    titre: "3. M\u00e9canisme d'ajustement (la contraction du revenu)",
    texte: shock === 'austerite'
      ? `Puisque ni le d\u00e9ficit public ni l'ext\u00e9rieur n'absorbent l'\u00e9pargne priv\u00e9e, c'est Y qui s'ajuste : chaque p\u00e9riode, l'exc\u00e8s d'\u00e9pargne non d\u00e9pens\u00e9 retire du revenu (gap = (G\u2212T) + (X\u2212M) \u2212 (S\u2212I) < 0). Le PIB glisse de 100 \u00e0 ${f1(s.yMin)} (${s.yMinT > 0 ? `minimum en p\u00e9riode ${s.yMinT}` : 'd\u00e8s le d\u00e9part'}) : la consolidation budg\u00e9taire se solde par une r\u00e9cession qui d\u00e9grade elle-m\u00eame le solde public (d\u00e9nominateur).`
      : `L'exc\u00e9dent courant drain\u00e9 (X\u2212M \u2192 ${f1(p.ca)} % de Y) ajoute de la demande \u00e0 chaque p\u00e9riode : Y monte de 100 \u00e0 ${f1(s.yMax)} en p\u00e9riode ${s.yMaxT}. Le solde public se r\u00e9tablit m\u00e9caniquement par le haut du revenu : (T\u2212G)/Y \u2192 ${f2(s.bg)} % \u2014 presque l'\u00e9quilibre budg\u00e9taire sans aucune consolidation.`,
  });
  steps.push({
    titre: '4. Nouvel \u00e9quilibre',
    texte: shock === 'austerite'
      ? `\u00c0 l'horizon : Y = ${f1(s.Y)} (\u2212${f1(100 - s.Y)} %), priv\u00e9 ${f2(s.bp)} %, public ${f2(s.bg)} %, ext\u00e9rieur ${f2(-s.bm)} % d'exc\u00e9dent (M\u2212X ${f2(s.bm)} %). Le priv\u00e9 a bien son \u00e9pargne nette, mais gr\u00e2ce \u00e0 la r\u00e9cession \u2014 c'est la le\u00e7on de Godley sur la zone euro 2010\u20132012 : la r\u00e8gle des \u22123 % uniforme ignore que le solde public d\u00e9pend du solde priv\u00e9 et de l'ext\u00e9rieur.`
      : `\u00c0 l'horizon : Y = ${f1(s.Y)} (+${f1(s.Y - 100)} %), priv\u00e9 ${f2(s.bp)} %, public ${f2(s.bg)} %, ext\u00e9rieur (X\u2212M)/Y = ${f2(-s.bm)} %. Le \u00ab mod\u00e8le mercantiliste \u00bb fonctionne comptablement \u2014 \u00e9pargne priv\u00e9e ET budget quasi \u00e9quilibr\u00e9 \u2014 mais seulement parce que les partenaires absorbent le d\u00e9ficit miroir : tous les pays ne peuvent pas jouer simultan\u00e9ment (Allemagne 2000s vs zone euro p\u00e9riph\u00e9rique).`,
  });

  return {
    resume: `Sc\u00e9nario : ${nom} \u2014 Y : 100 \u2192 ${f1(s.Y)}, priv\u00e9 ${f2(s.bp)} %, public ${f2(s.bg)} %, (M\u2212X)/Y ${f2(s.bm)} % ; somme = ${f2(s.bp + s.bg + s.bm)} (identit\u00e9).`,
    steps,
  };
}

export const SHOCKS = [
  { type: 'austerite', label: 'D\u00e9sendettement priv\u00e9 + Aust\u00e9rit\u00e9', sub: 'zone euro 2010\u20132012', color: 'border-rose-600/60 bg-rose-600/20 text-rose-200' },
  { type: 'mercantilisme', label: 'Mod\u00e8le mercantiliste', sub: 'exc\u00e9dent ext\u00e9rieur structurel', color: 'border-emerald-600/60 bg-emerald-600/20 text-emerald-200' },
];

export const SLIDERS = [
  { key: 'sp', label: "\u00c9pargne nette priv\u00e9e cible (S \u2212 I)/Y", min: 0, max: 10, step: 0.5, format: (v) => `${f1(v)} % du PIB`,
    hint: "Ce que le secteur priv\u00e9 veut accumuler net en cr\u00e9ances", full: false },
  { key: 'ca', label: 'Solde de la balance courante (X \u2212 M)/Y', min: -6, max: 6, step: 0.2, format: (v) => `${sgn(v)}${f1(Math.abs(v))} % du PIB`,
    hint: "Exc\u00e9dent = demande drain\u00e9e chez les partenaires", full: false },
  { key: 'gb', label: 'Cible de solde budg\u00e9taire (T \u2212 G)/Y', min: -6, max: 2, step: 0.5, format: (v) => `${sgn(v)}${f1(Math.abs(v))} % du PIB`,
    hint: 'La cible de Maastricht est \u22123 % pour tous, quel que soit le solde priv\u00e9', full: false },
];

export const DEBATES = [
  { school: 'Stock-Flux Coh\u00e9rente (SFC)', authors: 'Wynne Godley, Marc Lavoie', stance: "Les soldes sectoriels sont une identit\u00e9 : aucun gouvernement ne contr\u00f4le son seul solde budg\u00e9taire, puisque (T\u2212G) = (S\u2212I) + (X\u2212M). Viser l'\u00e9quilibre public sans regarder le priv\u00e9 et l'ext\u00e9rieur, c'est imposer une contraction du revenu.", mechanism: "Comptabilit\u00e9 \u00e0 triple entr\u00e9e : chaque actif d'un secteur est la dette d'un autre ; le PIB s'ajuste pour rendre compatibles des cibles de flux incompatibles (d'o\u00f9 les pr\u00e9visions de crise de Godley d\u00e8s 1999 sur le d\u00e9ficit priv\u00e9 am\u00e9ricain)." },
  { school: 'Ordolib\u00e9ralisme / R\u00e8gles de Maastricht', authors: 'Eucken, Commission europ\u00e9enne (PSC)', stance: 'La norme uniforme de \u22123 % du PIB (et 60 % de dette) disciplinde les \u00c9tats ind\u00e9pendamment de la conjoncture : elle garantit la soutenance mon\u00e9taire et \u00e9vite l\u2019al\u00e9a moral entre membres de l\u2019union.', mechanism: 'R\u00e8gle plut\u00f4t que discr\u00e9tion : des seuils simples et v\u00e9rifiables ancrent les anticipations ; le solde sectoriel priv\u00e9 est suppos\u00e9 s\u2019ajuster de lui-m\u00eame par les march\u00e9s.' },
  { school: '\u00c9quivalence ricardienne', authors: 'Robert Barro (1974)', stance: 'Le d\u00e9ficit public est neutre : les m\u00e9nages anticipent les imp\u00f4ts futurs et augmentent leur \u00e9pargne d\u2019autant, si bien que (S\u2212I) compense (T\u2212G) sans effet sur Y.', mechanism: 'Contrainte intertemporelle du gouvernement : la dette est un imp\u00f4t diff\u00e9r\u00e9 ; l\u2019\u00e9pargne priv\u00e9e cible r\u00e9agit donc m\u00e9caniquement au solde public \u2014 ce que la SFC r\u00e9fute empiriquement (les secteurs d\u00e9rivent ind\u00e9pendamment, cf. Godley).' },
];

export function dyn(params, solve) {
  return {
    data: solve.path.map((d) => ({ step: d.step, a: d.Y })),
    config: {
      aName: 'PIB Y (indice 100)', aColor: '#fbbf24', aPad: 15,
      caption: solve.Y < 99
        ? "Les cibles des secteurs \u00e9tant incompatibles, c'est le revenu national qui se contracte jusqu'\u00e0 r\u00e9tablir l'identit\u00e9"
        : solve.Y > 101
        ? "L'exc\u00e9dent courant drain\u00e9 ajoute de la demande : le revenu national monte jusqu'\u00e0 rendre les soldes compatibles"
        : 'Les cibles des trois secteurs sont compatibles : le revenu reste proche de son niveau initial',
    },
  };
}

export default {
  key: 'sfc',
  label: 'Soldes sectoriels & SFC',
  sub: 'Wynne Godley \u2014 identit\u00e9 comptable',
  defaults: SFC_DEFAULTS,
  solve: sfcSolve,
  applyShock: applyShockSfc,
  SHOCKS,
  SLIDERS,
  DEBATES,
  buildAnalysis: buildSfc,
  dyn,
};
