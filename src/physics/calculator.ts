import {
  DEFAULT_CIRCULAR_GEOMETRY,
  DEFAULT_MEMS_GEOMETRY,
  KELVIN_OFFSET,
  NTP_TO_STP_FACTOR,
  REFERENCE_CONDITIONS,
  SPLITLESS_PURGE_VOLUME_MULTIPLIER,
  STD_ATM_PA,
  STP_TO_NTP_FACTOR,
  type PressureUnit,
  type StationaryPhaseId,
} from './constants';
import { GASES, GAS_ORDER, getGasViscosityPaS, type GasId } from './gases';
import { computeOptimalVelocitiesForAllGases } from './optimalVelocity';

export type ColumnGeometry = 'circular' | 'rectangular';
export type PrimaryLockMode = 'pressure' | 'flow' | 'velocity';
export type SplitLockMode = 'ratio' | 'ventFlow';
export type OutletPressureMode = 'atm' | 'vacuum' | 'custom';
export type VelocityStatus = 'low' | 'optimal' | 'high' | 'none';

export type ValidationErrorCode =
  | 'invalid_length'
  | 'invalid_diameter'
  | 'invalid_width'
  | 'invalid_depth'
  | 'invalid_film_thickness'
  | 'film_exceeds_radius'
  | 'film_exceeds_channel'
  | 'invalid_oven_temp'
  | 'invalid_inlet_temp'
  | 'invalid_ambient_pressure';

export type CalculationWarningCode = 'insufficient_pressure_drop';

/** Converts volumetric flow rate from NTP (25 °C, 101.325 kPa) to STP (0 °C, 101.325 kPa). */
export function ntpToStp(flowNtp: number): number {
  return flowNtp * NTP_TO_STP_FACTOR;
}

/** Converts volumetric flow rate from STP (0 °C, 101.325 kPa) to NTP (25 °C, 101.325 kPa). */
export function stpToNtp(flowStp: number): number {
  return flowStp * STP_TO_NTP_FACTOR;
}

/**
 * Exact analytical Poiseuille permeability K (m^2) for a fully developed laminar
 * no-slip flow in a rectangular channel of dimensions w × h (m).
 *
 * K = (a^2 / 12) * [1 - (192 / pi^5) * (a / b) * sum_{k=0}^{nTerms-1} tanh((2k+1) * pi * b / (2a)) / (2k+1)^5]
 * where a = min(w, h), b = max(w, h).
 */
export function rectPermeabilityM2(wM: number, hM: number, nTerms = 20): number {
  const a = Math.min(wM, hM);
  const b = Math.max(wM, hM);
  if (a <= 0 || b <= 0 || !Number.isFinite(a) || !Number.isFinite(b)) {
    return 0;
  }
  const pi = Math.PI;
  let series = 0;
  for (let k = 0; k < nTerms; k++) {
    const n = 2 * k + 1;
    const arg = (n * pi * b) / (2 * a);
    series += Math.tanh(arg) / Math.pow(n, 5);
  }
  const shapeFactor = 1 - (192 / Math.pow(pi, 5)) * (a / b) * series;
  return (a * a / 12) * shapeFactor;
}

export interface CalculatorInputs {
  geometry: ColumnGeometry;
  gasId: GasId;
  lengthM: number;
  /** Circular capillary inner diameter (µm) */
  idUm: number;
  /** Rectangular MEMS channel width (µm) */
  widthUm: number;
  /** Rectangular MEMS channel depth (µm) */
  depthUm: number;
  /** Stationary phase film thickness (µm) — subtracted on both walls (2·df) */
  filmUm: number;
  /** Stationary phase chemistry used for dynamic optimum velocity calculation */
  stationaryPhase?: StationaryPhaseId;
  ovenTempC: number;
  pressureUnit: PressureUnit;
  outletMode: OutletPressureMode;
  customOutletPressurePa: number;
  ambientPressurePa: number;

  primaryLock: PrimaryLockMode;
  /** Gauge pressure in Pa (used when primaryLock === 'pressure') */
  inletPressureGaugePa: number;
  /** Canonical reference column flow at NTP (25 °C, 101.325 kPa) in mL/min (fixed molar flow basis) */
  outletFlowMlMin: number;
  /** Average linear velocity in cm/s (used when primaryLock === 'velocity') */
  averageVelocityCmS: number;

  splitLock: SplitLockMode;
  /** Split ratio (vent flow / column flow), unitless */
  splitRatio: number;
  /** Canonical split vent flow at NTP (25 °C, 101.325 kPa) in mL/min */
  splitVentFlowMlMin: number;

  inletTempC: number;
  linerVolumeUl: number;
}

export interface CalculatorOutputs {
  valid: boolean;
  errors: ValidationErrorCode[];
  warnings: CalculationWarningCode[];
  geometry: ColumnGeometry;

  /** Effective circular inner diameter d - 2·df (µm) */
  effectiveIdUm: number;
  /** Effective rectangular width w - 2·df (µm) */
  effectiveWidthUm: number;
  /** Effective rectangular depth h - 2·df (µm) */
  effectiveDepthUm: number;
  /** Flow-resistance equivalent circular inner diameter (128·K·A/π)^(1/4) (µm) */
  equivalentIdUm: number;
  /** Rectangular depth-to-width ratio h_eff / w_eff (1 for circular) */
  aspectRatioHW: number;
  /** Gauge pressure / NTP flow ratio (Pa / (mL/min)), null when flow <= 0 */
  pressureFlowRatioNtpPaPerMlMin: number | null;
  /** Gauge pressure / STP flow ratio (Pa / sccm), null when flow <= 0 */
  pressureFlowRatioStpPaPerSccm: number | null;

  /** Dynamic viscosity at oven temperature (Pa·s) */
  viscosityPaS: number;
  /** Dynamic viscosity at oven temperature (µPa·s) */
  viscosityUPaS: number;

  /** Inlet absolute pressure (Pa) */
  inletPressureAbsPa: number;
  /** Inlet gauge pressure relative to ambientPressurePa (Pa) */
  inletPressureGaugePa: number;
  /** Outlet absolute pressure (Pa) */
  outletPressureAbsPa: number;

  /** Volumetric column flow at NTP (25 °C, 101.325 kPa) in mL/min */
  outletFlowNtpMlMin: number;
  /** Volumetric column flow at STP (0 °C, 101.325 kPa) in sccm */
  outletFlowStpMlMin: number;
  /** Average linear velocity (cm/s) using true cross-sectional area A */
  averageVelocityCmS: number;
  /** Holdup (dead) time (min), null when velocity <= 0 */
  holdupTimeMin: number | null;
  /** Holdup (dead) time (s), null when velocity <= 0 */
  holdupTimeSec: number | null;

  /** Split ratio (vent flow / column flow) */
  splitRatio: number;
  /** Split vent flow at NTP (25 °C, 101.325 kPa) in mL/min */
  splitVentFlowNtpMlMin: number;
  /** Split vent flow at STP (0 °C, 101.325 kPa) in sccm */
  splitVentFlowStpMlMin: number;
  /** Total flow (column + split vent) at NTP (25 °C, 101.325 kPa) in mL/min */
  totalFlowNtpMlMin: number;
  /** Total flow (column + split vent) at STP (0 °C, 101.325 kPa) in sccm */
  totalFlowStpMlMin: number;
  /** Column flow at inlet temperature & inlet absolute pressure (mL/min) */
  columnFlowAtInletMlMin: number;
  /** Actual total volumetric flow inside the inlet liner (mL/min) */
  inletLinerFlowMlMin: number;
  /** Suggested splitless purge time based on 2× liner volume sweep (min) */
  purgeTimeMin: number | null;
  /** Suggested splitless purge time (s) */
  purgeTimeSec: number | null;

  /** Active stationary phase chemistry */
  stationaryPhase: StationaryPhaseId;
  /** Theoretical optimum average linear velocity ū_opt (cm/s) */
  optimalVelocityPointCmS: number;
  /** Optimal average velocity band for selected carrier gas (cm/s) */
  optimalVelocityCmS: readonly [number, number];
  /** Dynamic optimal velocity bands for all 6 carrier gases (cm/s) */
  optimalVelocityByGasCmS: Record<GasId, readonly [number, number]>;
  /** Minimum theoretical plate height H_min (mm), null when invalid */
  minPlateHeightMm: number | null;
  velocityStatus: VelocityStatus;
}

export const DEFAULT_INPUTS: CalculatorInputs = {
  geometry: 'circular',
  gasId: 'He',
  lengthM: DEFAULT_CIRCULAR_GEOMETRY.lengthM,
  idUm: DEFAULT_CIRCULAR_GEOMETRY.idUm,
  widthUm: DEFAULT_MEMS_GEOMETRY.widthUm,
  depthUm: DEFAULT_MEMS_GEOMETRY.depthUm,
  filmUm: DEFAULT_CIRCULAR_GEOMETRY.filmUm,
  stationaryPhase: 'cp-sil-5-cb',
  ovenTempC: 100,
  pressureUnit: 'psi',
  outletMode: 'atm',
  customOutletPressurePa: STD_ATM_PA,
  ambientPressurePa: STD_ATM_PA,

  primaryLock: 'flow',
  inletPressureGaugePa: 101812,
  outletFlowMlMin: 1.0,
  averageVelocityCmS: 27.38,

  splitLock: 'ratio',
  splitRatio: 20,
  splitVentFlowMlMin: 20.0,

  inletTempC: 250,
  linerVolumeUl: 900,
};

/**
 * Computes reference volumetric flow rate (m^3/s) from absolute inlet & outlet pressures
 * using unified hydraulic conductance KA (m^4). Singularity-free for Po = 0 (vacuum).
 */
export function flowSiFromPressures(
  piPa: number,
  poPa: number,
  lengthM: number,
  conductanceM4: number,
  viscosityPaS: number,
  ovenTempK: number,
  refTempK: number,
  refPressurePa: number,
): number {
  if (piPa <= poPa) return 0;
  const pDiffSq = piPa * piPa - poPa * poPa;
  return (
    ((conductanceM4 * pDiffSq) / (2 * viscosityPaS * lengthM * refPressurePa)) *
    (refTempK / ovenTempK)
  );
}

/**
 * Computes average linear velocity (m/s) from absolute inlet & outlet pressures
 * using hydraulic permeability K (m^2). Singularity-free for Po = 0 (vacuum)
 * and reflects the TRUE cross-sectional area A (since u = Q / A and Q ~ K*A).
 */
export function velocitySiFromPressures(
  piPa: number,
  poPa: number,
  lengthM: number,
  permeabilityM2: number,
  viscosityPaS: number,
): number {
  if (piPa <= poPa) return 0;
  // (Pi^2 - Po^2)^2 / (Pi^3 - Po^3) = (Pi - Po) * (Pi + Po)^2 / (Pi^2 + Pi*Po + Po^2)
  const dp = piPa - poPa;
  const sum = piPa + poPa;
  const ratio = (dp * sum * sum) / (piPa * piPa + piPa * poPa + poPa * poPa);
  return (3 * permeabilityM2 * ratio) / (4 * viscosityPaS * lengthM);
}

/**
 * Analytically solves absolute inlet pressure (Pa) from reference volumetric flow (m^3/s).
 */
export function inletPressureFromFlowSi(
  flowSi: number,
  poPa: number,
  lengthM: number,
  conductanceM4: number,
  viscosityPaS: number,
  ovenTempK: number,
  refTempK: number,
  refPressurePa: number,
): number {
  if (flowSi <= 0) return poPa;
  const term =
    ((2 * viscosityPaS * lengthM * refPressurePa * flowSi) / conductanceM4) *
    (ovenTempK / refTempK);
  return Math.sqrt(poPa * poPa + term);
}

/**
 * Solves absolute inlet pressure (Pa) from average linear velocity (m/s).
 * Uses closed-form solution for vacuum (Po = 0) and safeguarded Newton-bisection for Po > 0.
 */
export function inletPressureFromVelocitySi(
  velocitySi: number,
  poPa: number,
  lengthM: number,
  permeabilityM2: number,
  viscosityPaS: number,
): number {
  if (velocitySi <= 0) return poPa;

  // Closed-form exact solution at vacuum outlet (Po = 0)
  const k = (4 * viscosityPaS * lengthM) / (3 * permeabilityM2);
  const piVacuum = k * velocitySi;
  if (poPa <= 0) {
    return piVacuum;
  }

  const target = k * velocitySi;
  const f = (pi: number): number => {
    const dp = pi - poPa;
    const sum = pi + poPa;
    return (dp * sum * sum) / (pi * pi + pi * poPa + poPa * poPa) - target;
  };
  const df = (pi: number): number => {
    const p2 = pi * pi;
    const o2 = poPa * poPa;
    const num = p2 - o2;
    const den = p2 * pi - o2 * poPa;
    return (4 * pi * num * den - 3 * p2 * num * num) / (den * den);
  };

  let low = poPa;
  let high = poPa + target;
  let guard = 0;
  while (f(high) < 0 && guard < 60) {
    low = high;
    high = poPa + (high - poPa) * 2;
    guard++;
  }

  let x = Math.min(high, Math.max(low, poPa + 0.75 * target));
  const relTol = 1e-12;

  for (let i = 0; i < 80; i++) {
    const fx = f(x);
    if (Math.abs(fx) <= relTol * Math.max(1, target)) {
      return x;
    }
    if (fx < 0) {
      low = x;
    } else {
      high = x;
    }
    if (high - low <= relTol * Math.max(1, x)) {
      return 0.5 * (low + high);
    }

    const dfx = df(x);
    if (Number.isFinite(dfx) && dfx > 0) {
      const candidate = x - fx / dfx;
      if (candidate > low && candidate < high) {
        x = candidate;
        continue;
      }
    }
    x = 0.5 * (low + high);
  }

  return 0.5 * (low + high);
}

export function getOutletPressureAbsPa(inputs: CalculatorInputs): number {
  switch (inputs.outletMode) {
    case 'atm':
      return inputs.ambientPressurePa;
    case 'vacuum':
      return 0;
    case 'custom':
      return Math.max(0, Number.isFinite(inputs.customOutletPressurePa) ? inputs.customOutletPressurePa : 0);
  }
}

export function calculateGC(inputs: CalculatorInputs): CalculatorOutputs {
  const errors: ValidationErrorCode[] = [];
  const warnings: CalculationWarningCode[] = [];
  const gas = GASES[inputs.gasId];
  const stationaryPhase: StationaryPhaseId = inputs.stationaryPhase ?? 'cp-sil-5-cb';

  if (!Number.isFinite(inputs.lengthM) || inputs.lengthM <= 0) {
    errors.push('invalid_length');
  }
  if (!Number.isFinite(inputs.filmUm) || inputs.filmUm < 0) {
    errors.push('invalid_film_thickness');
  }

  let effectiveIdUm = 0;
  let effectiveWidthUm = 0;
  let effectiveDepthUm = 0;
  let equivalentIdUm = 0;
  let aspectRatioHW = 1;
  let permeabilityM2 = 0;
  let conductanceM4 = 0;

  if (inputs.geometry === 'circular') {
    if (!Number.isFinite(inputs.idUm) || inputs.idUm <= 0) {
      errors.push('invalid_diameter');
    }
    effectiveIdUm = inputs.idUm - 2 * inputs.filmUm;
    if (errors.length === 0 && effectiveIdUm <= 0) {
      errors.push('film_exceeds_radius');
    }
    if (errors.length === 0) {
      const dEffM = effectiveIdUm * 1e-6;
      const areaM2 = (Math.PI * dEffM * dEffM) / 4;
      permeabilityM2 = (dEffM * dEffM) / 32;
      conductanceM4 = permeabilityM2 * areaM2; // pi * d^4 / 128
      equivalentIdUm = effectiveIdUm;
      aspectRatioHW = 1;
    }
  } else {
    if (!Number.isFinite(inputs.widthUm) || inputs.widthUm <= 0) {
      errors.push('invalid_width');
    }
    if (!Number.isFinite(inputs.depthUm) || inputs.depthUm <= 0) {
      errors.push('invalid_depth');
    }
    effectiveWidthUm = inputs.widthUm - 2 * inputs.filmUm;
    effectiveDepthUm = inputs.depthUm - 2 * inputs.filmUm;
    if (errors.length === 0 && (effectiveWidthUm <= 0 || effectiveDepthUm <= 0)) {
      errors.push('film_exceeds_channel');
    }
    if (errors.length === 0) {
      const wEffM = effectiveWidthUm * 1e-6;
      const hEffM = effectiveDepthUm * 1e-6;
      const areaM2 = wEffM * hEffM;
      permeabilityM2 = rectPermeabilityM2(wEffM, hEffM);
      conductanceM4 = permeabilityM2 * areaM2;
      equivalentIdUm = Math.pow((128 * conductanceM4) / Math.PI, 0.25) * 1e6;
      effectiveIdUm = equivalentIdUm;
      aspectRatioHW = effectiveDepthUm / effectiveWidthUm;
    }
  }

  if (!Number.isFinite(inputs.ovenTempC) || inputs.ovenTempC <= -KELVIN_OFFSET) {
    errors.push('invalid_oven_temp');
  }
  if (!Number.isFinite(inputs.inletTempC) || inputs.inletTempC <= -KELVIN_OFFSET) {
    errors.push('invalid_inlet_temp');
  }
  if (!Number.isFinite(inputs.ambientPressurePa) || inputs.ambientPressurePa <= 0) {
    errors.push('invalid_ambient_pressure');
  }

  const outletPressureAbsPa = Math.max(0, getOutletPressureAbsPa(inputs));

  if (errors.length > 0) {
    const fallbackRanges = {} as Record<GasId, readonly [number, number]>;
    for (const gId of GAS_ORDER) {
      fallbackRanges[gId] = GASES[gId].optimalVelocityCmS;
    }
    return {
      valid: false,
      errors,
      warnings,
      geometry: inputs.geometry,
      effectiveIdUm: Number.isFinite(effectiveIdUm) ? effectiveIdUm : 0,
      effectiveWidthUm: Number.isFinite(effectiveWidthUm) ? effectiveWidthUm : 0,
      effectiveDepthUm: Number.isFinite(effectiveDepthUm) ? effectiveDepthUm : 0,
      equivalentIdUm: Number.isFinite(equivalentIdUm) ? equivalentIdUm : 0,
      aspectRatioHW: Number.isFinite(aspectRatioHW) ? aspectRatioHW : 1,
      pressureFlowRatioNtpPaPerMlMin: null,
      pressureFlowRatioStpPaPerSccm: null,
      viscosityPaS: 0,
      viscosityUPaS: 0,
      inletPressureAbsPa: 0,
      inletPressureGaugePa: 0,
      outletPressureAbsPa,
      outletFlowNtpMlMin: 0,
      outletFlowStpMlMin: 0,
      averageVelocityCmS: 0,
      holdupTimeMin: null,
      holdupTimeSec: null,
      splitRatio: Math.max(0, inputs.splitRatio || 0),
      splitVentFlowNtpMlMin: Math.max(0, inputs.splitVentFlowMlMin || 0),
      splitVentFlowStpMlMin: ntpToStp(Math.max(0, inputs.splitVentFlowMlMin || 0)),
      totalFlowNtpMlMin: 0,
      totalFlowStpMlMin: 0,
      columnFlowAtInletMlMin: 0,
      inletLinerFlowMlMin: 0,
      purgeTimeMin: null,
      purgeTimeSec: null,
      stationaryPhase,
      optimalVelocityPointCmS: 0.5 * (gas.optimalVelocityCmS[0] + gas.optimalVelocityCmS[1]),
      optimalVelocityCmS: gas.optimalVelocityCmS,
      optimalVelocityByGasCmS: fallbackRanges,
      minPlateHeightMm: null,
      velocityStatus: 'none',
    };
  }

  const ref = REFERENCE_CONDITIONS.NTP;
  const ovenTempK = inputs.ovenTempC + KELVIN_OFFSET;
  const inletTempK = inputs.inletTempC + KELVIN_OFFSET;
  const viscosityPaS = getGasViscosityPaS(inputs.gasId, inputs.ovenTempC);

  let inletPressureAbsPa: number;
  let outletFlowMlMin: number;
  let averageVelocityCmS: number;

  if (inputs.primaryLock === 'pressure') {
    const gaugePa = Number.isFinite(inputs.inletPressureGaugePa) ? inputs.inletPressureGaugePa : 0;
    inletPressureAbsPa = Math.max(0, inputs.ambientPressurePa + gaugePa);
    if (inletPressureAbsPa <= outletPressureAbsPa) {
      warnings.push('insufficient_pressure_drop');
      outletFlowMlMin = 0;
      averageVelocityCmS = 0;
    } else {
      const flowSi = flowSiFromPressures(
        inletPressureAbsPa,
        outletPressureAbsPa,
        inputs.lengthM,
        conductanceM4,
        viscosityPaS,
        ovenTempK,
        ref.tempK,
        ref.pressurePa,
      );
      const velSi = velocitySiFromPressures(
        inletPressureAbsPa,
        outletPressureAbsPa,
        inputs.lengthM,
        permeabilityM2,
        viscosityPaS,
      );
      outletFlowMlMin = flowSi * 60e6;
      averageVelocityCmS = velSi * 100;
    }
  } else if (inputs.primaryLock === 'flow') {
    const targetFlowMlMin = Math.max(0, Number.isFinite(inputs.outletFlowMlMin) ? inputs.outletFlowMlMin : 0);
    outletFlowMlMin = targetFlowMlMin;
    const flowSi = targetFlowMlMin / 60e6;
    inletPressureAbsPa = inletPressureFromFlowSi(
      flowSi,
      outletPressureAbsPa,
      inputs.lengthM,
      conductanceM4,
      viscosityPaS,
      ovenTempK,
      ref.tempK,
      ref.pressurePa,
    );
    const velSi = velocitySiFromPressures(
      inletPressureAbsPa,
      outletPressureAbsPa,
      inputs.lengthM,
      permeabilityM2,
      viscosityPaS,
    );
    averageVelocityCmS = velSi * 100;
  } else {
    const targetVelCmS = Math.max(0, Number.isFinite(inputs.averageVelocityCmS) ? inputs.averageVelocityCmS : 0);
    averageVelocityCmS = targetVelCmS;
    const velSi = targetVelCmS / 100;
    inletPressureAbsPa = inletPressureFromVelocitySi(
      velSi,
      outletPressureAbsPa,
      inputs.lengthM,
      permeabilityM2,
      viscosityPaS,
    );
    const flowSi = flowSiFromPressures(
      inletPressureAbsPa,
      outletPressureAbsPa,
      inputs.lengthM,
      conductanceM4,
      viscosityPaS,
      ovenTempK,
      ref.tempK,
      ref.pressurePa,
    );
    outletFlowMlMin = flowSi * 60e6;
  }

  const inletPressureGaugePa = inletPressureAbsPa - inputs.ambientPressurePa;
  const outletFlowStpMlMin = ntpToStp(outletFlowMlMin);

  const pressureFlowRatioNtpPaPerMlMin =
    outletFlowMlMin > 0 ? inletPressureGaugePa / outletFlowMlMin : null;
  const pressureFlowRatioStpPaPerSccm =
    outletFlowStpMlMin > 0 ? inletPressureGaugePa / outletFlowStpMlMin : null;

  const holdupTimeSec =
    averageVelocityCmS > 0 ? inputs.lengthM / (averageVelocityCmS / 100) : null;
  const holdupTimeMin = holdupTimeSec !== null ? holdupTimeSec / 60 : null;

  // Split module
  let splitRatio: number;
  let splitVentFlowMlMin: number;
  if (inputs.splitLock === 'ratio') {
    splitRatio = Math.max(0, Number.isFinite(inputs.splitRatio) ? inputs.splitRatio : 0);
    splitVentFlowMlMin = outletFlowMlMin * splitRatio;
  } else {
    splitVentFlowMlMin = Math.max(0, Number.isFinite(inputs.splitVentFlowMlMin) ? inputs.splitVentFlowMlMin : 0);
    splitRatio = outletFlowMlMin > 0 ? splitVentFlowMlMin / outletFlowMlMin : 0;
  }

  const totalReferenceFlowMlMin = outletFlowMlMin + splitVentFlowMlMin;

  // Ideal gas conversion from reference conditions (T_ref, P_ref) to inlet liner (T_inlet, P_i)
  const inletFactor =
    inletPressureAbsPa > 0 ? (ref.pressurePa / inletPressureAbsPa) * (inletTempK / ref.tempK) : 0;
  const columnFlowAtInletMlMin = outletFlowMlMin * inletFactor;
  const inletLinerFlowMlMin = totalReferenceFlowMlMin * inletFactor;

  // Suggested splitless purge time: 2 * liner volume / column flow at inlet conditions
  const linerVolumeMl = Math.max(0, Number.isFinite(inputs.linerVolumeUl) ? inputs.linerVolumeUl : 0) / 1000;
  const purgeTimeMin =
    columnFlowAtInletMlMin > 0 && linerVolumeMl > 0
      ? (SPLITLESS_PURGE_VOLUME_MULTIPLIER * linerVolumeMl) / columnFlowAtInletMlMin
      : null;
  const purgeTimeSec = purgeTimeMin !== null ? purgeTimeMin * 60 : null;

  const optimalByGas = computeOptimalVelocitiesForAllGases({
    geometry: inputs.geometry,
    lengthM: inputs.lengthM,
    effectiveIdUm,
    effectiveWidthUm,
    effectiveDepthUm,
    filmUm: inputs.filmUm,
    stationaryPhase,
    ovenTempC: inputs.ovenTempC,
    outletPressureAbsPa,
  });
  const optimalVelocityByGasCmS = {} as Record<GasId, readonly [number, number]>;
  for (const gId of GAS_ORDER) {
    optimalVelocityByGasCmS[gId] = optimalByGas[gId].rangeCmS;
  }
  const activeOptimal = optimalByGas[inputs.gasId];
  const [optMin, optMax] = activeOptimal.rangeCmS;
  let velocityStatus: VelocityStatus;
  if (averageVelocityCmS <= 0) {
    velocityStatus = 'none';
  } else if (averageVelocityCmS < optMin) {
    velocityStatus = 'low';
  } else if (averageVelocityCmS > optMax) {
    velocityStatus = 'high';
  } else {
    velocityStatus = 'optimal';
  }

  return {
    valid: true,
    errors,
    warnings,
    geometry: inputs.geometry,
    effectiveIdUm,
    effectiveWidthUm,
    effectiveDepthUm,
    equivalentIdUm,
    aspectRatioHW,
    pressureFlowRatioNtpPaPerMlMin,
    pressureFlowRatioStpPaPerSccm,
    viscosityPaS,
    viscosityUPaS: viscosityPaS * 1e6,
    inletPressureAbsPa,
    inletPressureGaugePa,
    outletPressureAbsPa,
    outletFlowNtpMlMin: outletFlowMlMin,
    outletFlowStpMlMin,
    averageVelocityCmS,
    holdupTimeMin,
    holdupTimeSec,
    splitRatio,
    splitVentFlowNtpMlMin: splitVentFlowMlMin,
    splitVentFlowStpMlMin: ntpToStp(splitVentFlowMlMin),
    totalFlowNtpMlMin: totalReferenceFlowMlMin,
    totalFlowStpMlMin: ntpToStp(totalReferenceFlowMlMin),
    columnFlowAtInletMlMin,
    inletLinerFlowMlMin,
    purgeTimeMin,
    purgeTimeSec,
    stationaryPhase,
    optimalVelocityPointCmS: activeOptimal.optimalCmS,
    optimalVelocityCmS: activeOptimal.rangeCmS,
    optimalVelocityByGasCmS,
    minPlateHeightMm: activeOptimal.minPlateHeightMm,
    velocityStatus,
  };
}
