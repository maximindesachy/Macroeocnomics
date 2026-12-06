export const OGDG_DEFAULTS = {
  c: 0.8,
  b: 50,
  G: 300,
  M: 500,
  oil: 1,
  rigidity: 60,
  YstarUser: 2000,
  horizon: 0,
};

const H_MONEY = 100;
const K_MONEY = 0.5;
const A_BASE = 350;

const alphaOf = (c) => 1 / (1 - c);

export function ogdgSolve(p) {
  const alpha = alphaOf(p.c);
  const denom = 1 + (alpha * p.b * K_MONEY) / H_MONEY;
  const drag = -80 * (p.oil - 1);
  const Ad = A_BASE + p.G + drag;
  const Ystar = p.YstarUser * (1 - 0.2 * (p.oil - 1));
  const PeBase = 1 + 0.9 * (p.oil - 1);
  const phi = 0.05 + 1.2 * (1 - p.rigidity / 100);

  const adY = (P) => (alpha * Ad + (alpha * p.b * p.M) / (H_MONEY * P)) / denom;

  const P_LT = (alpha * p.b * p.M) / (H_MONEY * (Ystar * denom - alpha * Ad));
  const Pe = PeBase + p.horizon * (P_LT - PeBase);

  const srasP = (Y) => Pe * (1 + (phi * (Y - Ystar)) / Ystar);

  let Y = Ystar;
  let P = Pe;
  for (let i = 0; i < 80; i++) {
    P = srasP(Y);
    const Yn = adY(P);
    Y = Y + 0.5 * (Yn - Y);
  }

  return { alpha, denom, Ad, Ystar, PeBase, Pe, phi, P_LT, adY, srasP, eq: { Y, P } };
}

export function ogdgBaseline() {
  const { YstarBase, P_LT_base } = ogdgCore({ ...OGDG_DEFAULTS });
  return { Y: YstarBase, P: P_LT_base };
}

function ogdgCore(p) {
  const alpha = alphaOf(p.c);
  const denom = 1 + (alpha * p.b * K_MONEY) / H_MONEY;
  const Ad = A_BASE + p.G;
  const YstarBase = p.YstarUser;
  const P_LT_base = (alpha * p.b * p.M) / (H_MONEY * (YstarBase * denom - alpha * Ad));
  return { YstarBase, P_LT_base };
}

export function ogdgPath(p, steps = 30) {
  const path = [];
  const probe = { ...p };
  for (let i = 0; i <= steps; i++) {
    probe.horizon = i / steps;
    const s = ogdgSolve(probe);
    path.push({ step: i, Y: s.eq.Y, P: s.eq.P, Pe: s.Pe });
  }
  return path;
}

export function applyShockOGDG(p, type) {
  const next = { ...p };
  if (type === 'budgetaire') next.G = p.G + 60;
  if (type === 'monetaire') next.M = p.M + 60;
  if (type === 'petrolier') next.oil = +(p.oil + 0.15).toFixed(2);
  return next;
}
