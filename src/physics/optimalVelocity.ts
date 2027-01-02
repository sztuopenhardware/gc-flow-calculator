import {
  KELVIN_OFFSET,
  STD_ATM_PA,
  STATIONARY_PHASE_LABELS,
  STATIONARY_PHASE_ORDER,
  type StationaryPhaseId,
} from './constants';
import { GAS_ORDER, getGasViscosityPaS, type GasId } from './gases';

export { STATIONARY_PHASE_LABELS, STATIONARY_PHASE_ORDER, type StationaryPhaseId };

export interface OptimalVelocityParams {
  geometry: 'circular' | 'rectangular';
  gasId: GasId;
  lengthM: number;
  /** Effective circular ID (µm), already deducting 2·df */
  effectiveIdUm: number;
  /** Effective rectangular width (µm), already deducting 2·df */
  effectiveWidthUm: number;
  /** Effective rectangular depth (µm), already deducting 2·df */
  effectiveDepthUm: number;
  /** Nominal stationary-phase film/layer thickness (µm) */
  filmUm: number;
  stationaryPhase: StationaryPhaseId;
  ovenTempC: number;
  outletPressureAbsPa: number;
}

export interface OptimalVelocityResult {
  /** Theoretical minimum-plate-height average linear velocity ū_opt (cm/s) */
  readonly optimalCmS: number;
  /** Practical optimum range [u_min, u_max] rounded to integer cm/s (low: H <= 1.04 H_min, high/OPGV: H <= 1.10 H_min) */
  readonly rangeCmS: readonly [number, number];
  /** Minimum plate height H_min (mm) */
  readonly minPlateHeightMm: number;
}

const R_GAS = 8.314462618;
const LOW_BAND_FACTOR = 1.04;
const HIGH_BAND_FACTOR = 1.1;
const GOLDEN_RATIO = (Math.sqrt(5) - 1) / 2;

const PURE_FULLER_PARAMS: Record<Exclude<GasId, 'ArMe'> | 'CH4', readonly [number, number]> = {
  He: [4.0026, 2.67],
  H2: [2.0159, 6.12],
  N2: [28.0134, 18.5],
  Ar: [39.948, 16.2],
  Air: [28.964, 19.7],
  CH4: [16.043, 25.14],
};

function clampedExp(arg: number): number {
  return Math.exp(Math.max(-40, Math.min(40, arg)));
}

/**
 * Fuller–Schettler–Giddings (1966) binary gas diffusivity at 1 atm (m²/s).
 * Combines Ar/CH4 (95:5) using Blanc's law.
 */
function getBinaryDiffusivity1AtmM2S(
  gasId: GasId,
  tempK: number,
  soluteMassGmol: number,
  soluteDiffVol: number,
): number {
  const pureDiff = (component: keyof typeof PURE_FULLER_PARAMS): number => {
    const [mB, vB] = PURE_FULLER_PARAMS[component];
    const denom = Math.cbrt(soluteDiffVol) + Math.cbrt(vB);
    const dmCm2S =
      (1.0e-3 * Math.pow(tempK, 1.75) * Math.sqrt(1 / soluteMassGmol + 1 / mB)) /
      (denom * denom);
    return dmCm2S * 1e-4;
  };

  if (gasId === 'ArMe') {
    const dAr = pureDiff('Ar');
    const dCh4 = pureDiff('CH4');
    return 1 / (0.95 / dAr + 0.05 / dCh4);
  }
  return pureDiff(gasId);
}

/**
 * Dimensionless Poiseuille permeability K / a² for a rectangular channel with aspect ratio α = b / a >= 1.
 */
function rectPermeabilityNorm(alpha: number, nTerms = 24): number {
  const pi = Math.PI;
  let series = 0;
  for (let idx = 0; idx < nTerms; idx++) {
    const n = 2 * idx + 1;
    series += Math.tanh((n * pi * alpha) / 2) / Math.pow(n, 5);
  }
  return (1 / 12) * (1 - (192 / Math.pow(pi, 5)) * (1 / alpha) * series);
}

const RECT_DISPERSION_CACHE = new Map<number, readonly [number, number, number]>();
const RECT_CACHE_MAX_SIZE = 512;

/**
 * Exact 1D-reduced Poppe (2002) / Spangler (1998) rectangular channel mobile-phase
 * dispersion coefficients (c0, c1, c2) for f_rect(α, k) = (c0 + c1·k + c2·k²) / (1 + k)².
 * α = b / a >= 1, with characteristic length a = min(w_eff, h_eff).
 */
function getRectDispersionCoeffs(alphaRaw: number): readonly [number, number, number] {
  const alpha = Math.max(1, alphaRaw);
  const cacheKey = Math.round(alpha * 1e6);
  const cached = RECT_DISPERSION_CACHE.get(cacheKey);
  if (cached) {
    return cached;
  }

  const nTerms = 18;
  const pi = Math.PI;
  const pi4 = Math.pow(pi, 4);
  const pi2 = pi * pi;
  const kNorm = rectPermeabilityNorm(alpha, 24);
  const invK = 1 / kNorm;
  const normGradPhiW2 = (alpha * alpha + 1) / (12 * (1 + alpha) * (1 + alpha));

  // Precompute odd-mode terms p = 1, 3, 5, ...
  const pVals: number[] = [];
  const ppiVals: number[] = [];
  const thPVals: number[] = [];
  const cpY0Vals: number[] = [];
  let partB = 0;

  for (let idx = 0; idx < nTerms; idx++) {
    const p = 2 * idx + 1;
    const ppi = p * pi;
    const th = Math.tanh((ppi * alpha) / 2);
    pVals.push(p);
    ppiVals.push(ppi);
    thPVals.push(th);
    cpY0Vals.push((invK * 8) / Math.pow(ppi, 5));

    const coeff = -invK * (4 / (ppi * ppi * ppi));
    const ix0 = 2 / ppi;
    const ix2 = (1 / 3 - 4 / (ppi * ppi)) / ppi;
    const iy0 = (2 / ppi) * th;
    const iy2 = ((alpha * alpha) / 3 + 4 / (ppi * ppi)) * (th / ppi) - (2 * alpha) / (ppi * ppi);
    const val = (alpha * ix2 * iy0 + (ix0 * iy2) / alpha) / (2 * (1 + alpha));
    partB += coeff * (val / alpha);
  }

  const partA = invK * (alpha / (2 * (1 + alpha))) * (-1 / 360);
  const cross = -(partA + partB);

  // Depthwise m = 0 boundary-layer integral
  const a0 = invK / 12 - 1;
  let intY0pSq = (a0 * a0 * alpha * alpha * alpha) / 12;

  for (let i = 0; i < nTerms; i++) {
    const ppi = ppiVals[i];
    const th = thPVals[i];
    intY0pSq -= 2 * a0 * cpY0Vals[i] * (alpha / ppi - (2 / (ppi * ppi)) * th);
  }

  for (let i = 0; i < nTerms; i++) {
    const p = pVals[i];
    const ppi = ppiVals[i];
    const thP = thPVals[i];
    const cp = cpY0Vals[i];
    for (let j = 0; j < nTerms; j++) {
      const q = pVals[j];
      const qpi = ppiVals[j];
      const thQ = thPVals[j];
      const cq = cpY0Vals[j];
      const val =
        p === q
          ? thP / ppi - 0.5 * alpha * (1 - thP * thP)
          : (thP + thQ) / (ppi + qpi) - (thP - thQ) / (ppi - qpi);
      intY0pSq += cp * cq * val;
    }
  }

  // Even widthwise modes m = 2, 4, ..., 2*(nTerms - 1)
  const cpArr = new Float64Array(nTerms);
  const apArr = new Float64Array(nTerms);
  let intMPos = 0;

  for (let mIdx = 1; mIdx < nTerms; mIdx++) {
    const m = 2 * mIdx;
    const mpi = m * pi;
    const thM = Math.tanh((mpi * alpha) / 2);
    const c0M = (-2 * invK) / (mpi * mpi);
    const yp0 = -c0M / (mpi * mpi);
    let slopeSum = 0;

    for (let i = 0; i < nTerms; i++) {
      const p = pVals[i];
      const ppi = ppiVals[i];
      const diffSq = p * p - m * m;
      const cp = (-invK * 16) / (pi4 * p * p * diffSq);
      const ap = cp / (diffSq * pi2);
      cpArr[i] = cp;
      apArr[i] = ap;
      slopeSum += ppi * ap * thPVals[i];
    }

    const dm = -slopeSum / (mpi * thM);
    let intYm = yp0 * alpha + dm * (2 / mpi) * thM;
    for (let i = 0; i < nTerms; i++) {
      intYm += apArr[i] * (2 / ppiVals[i]) * thPVals[i];
    }

    let termM = c0M * intYm;
    for (let i = 0; i < nTerms; i++) {
      const p = pVals[i];
      const ppi = ppiVals[i];
      const thP = thPVals[i];
      let ip =
        yp0 * (2 / ppi) * thP +
        dm * ((thP + thM) / (ppi + mpi) + (thP - thM) / (ppi - mpi));
      for (let j = 0; j < nTerms; j++) {
        const q = pVals[j];
        const qpi = ppiVals[j];
        const thQ = thPVals[j];
        const cInt =
          p === q
            ? thP / ppi + 0.5 * alpha * (1 - thP * thP)
            : (thP + thQ) / (ppi + qpi) + (thP - thQ) / (ppi - qpi);
        ip += apArr[j] * cInt;
      }
      termM += cpArr[i] * ip;
    }

    intMPos += 0.5 * -termM;
  }

  const c0 = (2 / alpha) * (intY0pSq + intMPos);
  const c1 = 2 * c0 + 4 * cross;
  const c2 = c0 + 4 * cross + 2 * normGradPhiW2;
  const result: readonly [number, number, number] = [c0, c1, c2];

  if (RECT_DISPERSION_CACHE.size >= RECT_CACHE_MAX_SIZE) {
    RECT_DISPERSION_CACHE.clear();
  }
  RECT_DISPERSION_CACHE.set(cacheKey, result);
  return result;
}

interface PhaseKinetics {
  readonly soluteMassGmol: number;
  readonly soluteDiffVol: number;
  readonly retentionFactorK: number;
  readonly csSeconds: number;
}

function getPhaseKinetics(
  stationaryPhase: StationaryPhaseId,
  tempK: number,
  filmUm: number,
): PhaseKinetics {
  const dfM = Math.max(0, filmUm) * 1e-6;

  if (stationaryPhase === 'poraplot-u') {
    const k = 4.0;
    const gk = (2 * k) / (3 * (1 + k) * (1 + k));
    const dPore =
      1.0e-8 * Math.sqrt(tempK / 333.15) * clampedExp(-(8000 / R_GAS) * (1 / tempK - 1 / 333.15));
    const tAds = 0.8e-3 * clampedExp((16000 / R_GAS) * (1 / tempK - 1 / 333.15));
    // C1 smoothstep ramp over 0–1 µm so adsorption resistance vanishes continuously at df = 0
    const s = Math.min(1, Math.max(0, filmUm / 1.0));
    const adsCoverage = s * s * (3 - 2 * s);
    const csSeconds =
      dfM > 0
        ? (gk * dfM * dfM) / dPore + ((2 * k) / ((1 + k) * (1 + k))) * tAds * adsCoverage
        : 0;
    return {
      soluteMassGmol: 46.0,
      soluteDiffVol: 52.0,
      retentionFactorK: k,
      csSeconds,
    };
  }

  // CP-Sil 5 CB (100% PDMS rubbery WCOT liquid film)
  const k = 5.0;
  const gk = (2 * k) / (3 * (1 + k) * (1 + k));
  const ds = 1.25e-9 * clampedExp(-(14000 / R_GAS) * (1 / tempK - 1 / 373.15));
  const csSeconds = dfM > 0 ? (gk * dfM * dfM) / ds : 0;
  return {
    soluteMassGmol: 142.28,
    soluteDiffVol: 208.56,
    retentionFactorK: k,
    csSeconds,
  };
}

/**
 * Solves the singularity-free compressible Golay–Giddings plate-height equation
 * for the theoretical optimum average linear velocity and asymmetric practical band.
 */
export function computeOptimalVelocity(params: OptimalVelocityParams): OptimalVelocityResult {
  const tempK = params.ovenTempC + KELVIN_OFFSET;
  const po = Math.max(0, params.outletPressureAbsPa);
  const lengthM = params.lengthM;
  const eta = getGasViscosityPaS(params.gasId, params.ovenTempC);
  const phase = getPhaseKinetics(params.stationaryPhase, tempK, params.filmUm);
  const k = phase.retentionFactorK;
  const cs = phase.csSeconds;

  const dm1Atm = getBinaryDiffusivity1AtmM2S(
    params.gasId,
    tempK,
    phase.soluteMassGmol,
    phase.soluteDiffVol,
  );
  const dpConst = dm1Atm * STD_ATM_PA;

  let kPerm: number;
  let charLenSq: number;

  if (params.geometry === 'circular') {
    const dEffM = params.effectiveIdUm * 1e-6;
    kPerm = (dEffM * dEffM) / 32;
    const fk = (1 + 6 * k + 11 * k * k) / (96 * (1 + k) * (1 + k));
    charLenSq = fk * dEffM * dEffM;
  } else {
    const wEffM = params.effectiveWidthUm * 1e-6;
    const hEffM = params.effectiveDepthUm * 1e-6;
    const a = Math.min(wEffM, hEffM);
    const b = Math.max(wEffM, hEffM);
    const alpha = b / a;
    kPerm = a * a * rectPermeabilityNorm(alpha, 24);
    const [c0, c1, c2] = getRectDispersionCoeffs(alpha);
    const fRect = (c0 + c1 * k + c2 * k * k) / ((1 + k) * (1 + k));
    charLenSq = fRect * a * a;
  }

  const cU = (3 * kPerm) / (4 * eta * lengthM);
  const cW = kPerm / (2 * eta * lengthM * dpConst);

  const evalHAndU = (dp: number): readonly [number, number] => {
    const pi = po + dp;
    const s1 = pi + po;
    const s2 = pi * pi + pi * po + po * po;
    const s1SqOverS2 = (s1 * s1) / s2;
    const ubar = cU * dp * s1SqOverS2;
    const f1 = 1.125 * s1SqOverS2 * ((pi * pi + po * po) / s2);
    const w = cW * dp * s1;
    const h = f1 * (2 / w + charLenSq * w) + cs * ubar;
    return [h, ubar];
  };

  // Golden-section search in ln(dp) over [1e-4 Pa, 1e10 Pa]
  let aLn = Math.log(1e-4);
  let bLn = Math.log(1e10);
  let x1 = bLn - GOLDEN_RATIO * (bLn - aLn);
  let x2 = aLn + GOLDEN_RATIO * (bLn - aLn);
  let f1Val = evalHAndU(Math.exp(x1))[0];
  let f2Val = evalHAndU(Math.exp(x2))[0];

  for (let i = 0; i < 100; i++) {
    if (f1Val < f2Val) {
      bLn = x2;
      x2 = x1;
      f2Val = f1Val;
      x1 = bLn - GOLDEN_RATIO * (bLn - aLn);
      f1Val = evalHAndU(Math.exp(x1))[0];
    } else {
      aLn = x1;
      x1 = x2;
      f1Val = f2Val;
      x2 = aLn + GOLDEN_RATIO * (bLn - aLn);
      f2Val = evalHAndU(Math.exp(x2))[0];
    }
  }

  const dpOpt = Math.exp(0.5 * (aLn + bLn));
  const [hMin, uOptMs] = evalHAndU(dpOpt);

  // Low-velocity bound: H(dp_low) = 1.04 * H_min
  const hLowTarget = LOW_BAND_FACTOR * hMin;
  let loLow = dpOpt * 0.5;
  let hiLow = dpOpt;
  let guard = 0;
  while (evalHAndU(loLow)[0] < hLowTarget && loLow > 1e-12 && guard < 80) {
    loLow *= 0.25;
    guard++;
  }
  for (let i = 0; i < 64; i++) {
    const mid = Math.sqrt(loLow * hiLow);
    if (evalHAndU(mid)[0] > hLowTarget) {
      loLow = mid;
    } else {
      hiLow = mid;
    }
  }
  const uLowMs = evalHAndU(Math.sqrt(loLow * hiLow))[1];

  // High-velocity OPGV bound: H(dp_high) = 1.10 * H_min
  const hHighTarget = HIGH_BAND_FACTOR * hMin;
  let loHigh = dpOpt;
  let hiHigh = dpOpt * 2;
  guard = 0;
  while (evalHAndU(hiHigh)[0] < hHighTarget && hiHigh < 1e14 && guard < 80) {
    hiHigh *= 4;
    guard++;
  }
  for (let i = 0; i < 64; i++) {
    const mid = Math.sqrt(loHigh * hiHigh);
    if (evalHAndU(mid)[0] < hHighTarget) {
      loHigh = mid;
    } else {
      hiHigh = mid;
    }
  }
  const uHighMs = evalHAndU(Math.sqrt(loHigh * hiHigh))[1];

  const optimalCmS = uOptMs * 100;
  const optMin = Math.max(1, Math.round(uLowMs * 100));
  const optMax = Math.max(optMin + 1, Math.round(uHighMs * 100));

  return {
    optimalCmS,
    rangeCmS: [optMin, optMax],
    minPlateHeightMm: hMin * 1000,
  };
}

/**
 * Computes dynamic optimum velocity results for all 6 supported carrier gases.
 */
export function computeOptimalVelocitiesForAllGases(
  params: Omit<OptimalVelocityParams, 'gasId'>,
): Record<GasId, OptimalVelocityResult> {
  const results = {} as Record<GasId, OptimalVelocityResult>;
  for (const gasId of GAS_ORDER) {
    results[gasId] = computeOptimalVelocity({ ...params, gasId });
  }
  return results;
}
