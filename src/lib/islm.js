export const ISLM_DEFAULTS = {
  c: 0.8,
  b: 50,
  h: 100,
  k: 0.5,
  mu: 500,
  G: 300,
  M: 500,
  oil: 1,
  regime: 'flottant',
};

export const A_BASE = 350;
export const N_IMP = 0.1;
export const X0 = 200;
export const RSTAR = 5;

const alphaOf = (c) => 1 / (1 - c);

export function islmSolve(p) {
  const alpha = alphaOf(p.c);
  const t = 1 / alpha + N_IMP;
  const P = p.oil;
  const realM = p.M / P;
  const AdNoX = A_BASE + p.G - 80 * (p.oil - 1);

  const isR = (Y, S = 0) => (AdNoX + X0 + S - t * Y) / p.b;
  const lmR = (Y) => (p.k * Y - realM) / p.h;
  const bpR = (Y) => RSTAR + (N_IMP * Y - X0) / p.mu;

  const impact = (() => {
    const Y = (AdNoX + X0 + (p.b / p.h) * realM) / (t + (p.b * p.k) / p.h);
    return { Y, r: lmR(Y) };
  })();

  let eq;
  let S = 0;
  let Meff = p.M;
  if (p.regime === 'flottant') {
    const denomF = 1 / alpha + ((p.b + p.mu) * p.k) / p.h;
    const Y = (AdNoX + p.mu * RSTAR + ((p.b + p.mu) * realM) / p.h) / denomF;
    const r = (p.k * Y - realM) / p.h;
    S = N_IMP * Y - p.mu * (r - RSTAR) - X0;
    eq = { Y, r };
  } else {
    const Y = (AdNoX + X0 * (1 + p.b / p.mu) - p.b * RSTAR) / (t + (p.b * N_IMP) / p.mu);
    const r = RSTAR + (N_IMP * Y - X0) / p.mu;
    Meff = p.k * Y - p.h * r;
    eq = { Y, r };
  }

  return { alpha, t, P, realM, AdNoX, S, Meff, impact, eq, isR, lmR, bpR };
}

export function islmBaseline() {
  return islmSolve({ ...ISLM_DEFAULTS }).impact;
}

export function islmPath(p, steps = 30) {
  const { lmR, bpR, AdNoX, realM, t } = islmSolve(p);
  const path = [];
  if (p.regime === 'flottant') {
    let S = 0;
    for (let i = 0; i <= steps; i++) {
      const Y = (AdNoX + X0 + S + (p.b / p.h) * realM) / (t + (p.b * p.k) / p.h);
      const r = lmR(Y);
      path.push({ step: i, Y, r });
      const surplus = X0 + S - N_IMP * Y + p.mu * (r - RSTAR);
      S += -0.12 * surplus;
    }
  } else {
    let M = p.M;
    for (let i = 0; i <= steps; i++) {
      const Y = (AdNoX + X0 + (p.b / p.h) * (M / p.oil)) / (t + (p.b * p.k) / p.h);
      const r = (p.k * Y - M / p.oil) / p.h;
      path.push({ step: i, Y, r });
      const surplus = X0 - N_IMP * Y + p.mu * (r - RSTAR);
      M += 0.25 * surplus * p.oil;
    }
  }
  return path;
}

export function applyShockISLM(p, type) {
  const next = { ...p };
  if (type === 'budgetaire') next.G = p.G + 60;
  if (type === 'monetaire') next.M = p.M + 60;
  if (type === 'petrolier') next.oil = +(p.oil + 0.15).toFixed(2);
  return next;
}
