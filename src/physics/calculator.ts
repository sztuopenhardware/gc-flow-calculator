import {
  KELVIN_OFFSET,
  NTP_TO_STP_FACTOR,
  REFERENCE_CONDITIONS,
  SPLITLESS_PURGE_VOLUME_MULTIPLIER,
  STD_ATM_PA,
  STP_TO_NTP_FACTOR,
  type PressureUnit,
} from './constants';
import { GASES, getGasViscosityPaS, type GasId } from './gases';

/** Converts volumetric flow rate from NTP (25 °C, 101.325 kPa) to STP (0 °C, 101.325 kPa). */
export function ntpToStp(flowNtp: number): number {
  return flowNtp * NTP_TO_STP_FACTOR;
}

/** Converts volumetric flow rate from STP (0 °C, 101.325 kPa) to NTP (25 °C, 101.325 kPa). */
export function stpToNtp(flowStp: number): number {
  return flowStp * STP_TO_NTP_FACTOR;
}

export type PrimaryLockMode = 'pressure' | 'flow' | 'velocity';
export type SplitLockMode = 'ratio' | 'ventFlow';
export type OutletPressureMode = 'atm' | 'vacuum' | 'custom';
export type VelocityStatus = 'low' | 'optimal' | 'high' | 'none';

export type ValidationErrorCode =
  | 'invalid_length'
  | 'invalid_diameter'
  | 'invalid_film_thickness'
  | 'film_exceeds_radius'
  | 'invalid_oven_temp'
  | 'invalid_inlet_temp'
  | 'invalid_ambient_pressure';

export type CalculationWarningCode = 'insufficient_pressure_drop';

export interface CalculatorInputs {
  gasId: GasId;
  lengthM: number;
  idUm: number;
  filmUm: number;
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

  /** Effective inner diameter d - 2*df (µm) */
  effectiveIdUm: number;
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
  /** Average linear velocity (cm/s) */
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
  /** Suggested splitless purge time based on 2x liner volume sweep (min) */
  purgeTimeMin: number | null;
  /** Suggested splitless purge time (s) */
  purgeTimeSec: number | null;

  /** Optimal average velocity band for selected carrier gas (cm/s) */
  optimalVelocityCmS: readonly [number, number];
  velocityStatus: VelocityStatus;
}

export const DEFAULT_INPUTS: CalculatorInputs = {
  gasId: 'He',
  lengthM: 30,
  idUm: 250,
  filmUm: 0.25,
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
 * Computes reference volumetric flow rate (m^3/s) from absolute inlet & outlet pressures.
 * Singularity-free for Po = 0 (vacuum).
 */
export function flowSiFromPressures(
  piPa: number,
  poPa: number,
  lengthM: number,
  effectiveIdM: number,
  viscosityPaS: number,
  ovenTempK: number,
  refTempK: number,
  refPressurePa: number,
): number {
  if (piPa <= poPa) return 0;
  const pDiffSq = piPa * piPa - poPa * poPa;
  return (
    ((Math.PI * Math.pow(effectiveIdM, 4) * pDiffSq) /
      (256 * viscosityPaS * lengthM * refPressurePa)) *
    (refTempK / ovenTempK)
  );
}

/**
 * Computes average linear velocity (m/s) from absolute inlet & outlet pressures.
 * Singularity-free for Po = 0 (vacuum).
 */
export function velocitySiFromPressures(
  piPa: number,
  poPa: number,
  lengthM: number,
  effectiveIdM: number,
  viscosityPaS: number,
): number {
  if (piPa <= poPa) return 0;
  // Factor (Pi - Po) analytically out to preserve precision when Pi is close to Po:
  // (Pi^2 - Po^2)^2 / (Pi^3 - Po^3) = (Pi - Po) * (Pi + Po)^2 / (Pi^2 + Pi*Po + Po^2)
  const dp = piPa - poPa;
  const sum = piPa + poPa;
  const ratio = (dp * sum * sum) / (piPa * piPa + piPa * poPa + poPa * poPa);
  return (3 * effectiveIdM * effectiveIdM * ratio) / (128 * viscosityPaS * lengthM);
}

/**
 * Analytically solves absolute inlet pressure (Pa) from reference volumetric flow (m^3/s).
 */
export function inletPressureFromFlowSi(
  flowSi: number,
  poPa: number,
  lengthM: number,
  effectiveIdM: number,
  viscosityPaS: number,
  ovenTempK: number,
  refTempK: number,
  refPressurePa: number,
): number {
  if (flowSi <= 0) return poPa;
  const term =
    ((256 * viscosityPaS * lengthM * refPressurePa * flowSi) /
      (Math.PI * Math.pow(effectiveIdM, 4))) *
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
  effectiveIdM: number,
  viscosityPaS: number,
): number {
  if (velocitySi <= 0) return poPa;

  // Closed-form exact solution at vacuum outlet (Po = 0)
  const k = (128 * viscosityPaS * lengthM) / (3 * effectiveIdM * effectiveIdM);
  const piVacuum = k * velocitySi;
  if (poPa <= 0) {
    return piVacuum;
  }

  // Note: f(Pi) = (Pi^2 - Po^2)^2 / (Pi^3 - Po^3) is strictly increasing for Pi > Po
  // and satisfies f(Pi) < Pi, while f(Pi) -> Pi as Pi -> inf.
  // Also for any Pi > Po, f(Pi) >= Pi - Po (tight lower bound near Pi -> Po is (4/3)*(Pi - Po)).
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
    const den = p2 * pi - o2 * poPa; // Pi^3 - Po^3
    // d/dPi [ num^2 / den ] = (2*num*(2*Pi)*den - num^2*(3*Pi^2)) / den^2
    return (4 * pi * num * den - 3 * p2 * num * num) / (den * den);
  };

  let low = poPa;
  let high = poPa + target; // Guaranteed: since f_ratio(Pi) <= Pi and for large delta f_ratio > delta
  // Ensure upper bracket strictly satisfies f(high) >= 0
  let guard = 0;
  while (f(high) < 0 && guard < 60) {
    low = high;
    high = poPa + (high - poPa) * 2;
    guard++;
  }

  // Initial guess: midpoint or slightly above poPa + 0.75 * target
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

  if (!Number.isFinite(inputs.lengthM) || inputs.lengthM <= 0) {
    errors.push('invalid_length');
  }
  if (!Number.isFinite(inputs.idUm) || inputs.idUm <= 0) {
    errors.push('invalid_diameter');
  }
  if (!Number.isFinite(inputs.filmUm) || inputs.filmUm < 0) {
    errors.push('invalid_film_thickness');
  }
  const effectiveIdUm = inputs.idUm - 2 * inputs.filmUm;
  if (errors.length === 0 && effectiveIdUm <= 0) {
    errors.push('film_exceeds_radius');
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
    return {
      valid: false,
      errors,
      warnings,
      effectiveIdUm: Number.isFinite(effectiveIdUm) ? effectiveIdUm : 0,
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
      optimalVelocityCmS: gas.optimalVelocityCmS,
      velocityStatus: 'none',
    };
  }

  const ref = REFERENCE_CONDITIONS.NTP;
  const ovenTempK = inputs.ovenTempC + KELVIN_OFFSET;
  const inletTempK = inputs.inletTempC + KELVIN_OFFSET;
  const effectiveIdM = effectiveIdUm * 1e-6;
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
        effectiveIdM,
        viscosityPaS,
        ovenTempK,
        ref.tempK,
        ref.pressurePa,
      );
      const velSi = velocitySiFromPressures(
        inletPressureAbsPa,
        outletPressureAbsPa,
        inputs.lengthM,
        effectiveIdM,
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
      effectiveIdM,
      viscosityPaS,
      ovenTempK,
      ref.tempK,
      ref.pressurePa,
    );
    const velSi = velocitySiFromPressures(
      inletPressureAbsPa,
      outletPressureAbsPa,
      inputs.lengthM,
      effectiveIdM,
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
      effectiveIdM,
      viscosityPaS,
    );
    const flowSi = flowSiFromPressures(
      inletPressureAbsPa,
      outletPressureAbsPa,
      inputs.lengthM,
      effectiveIdM,
      viscosityPaS,
      ovenTempK,
      ref.tempK,
      ref.pressurePa,
    );
    outletFlowMlMin = flowSi * 60e6;
  }

  const inletPressureGaugePa = inletPressureAbsPa - inputs.ambientPressurePa;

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

  const [optMin, optMax] = gas.optimalVelocityCmS;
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
    effectiveIdUm,
    viscosityPaS,
    viscosityUPaS: viscosityPaS * 1e6,
    inletPressureAbsPa,
    inletPressureGaugePa,
    outletPressureAbsPa,
    outletFlowNtpMlMin: outletFlowMlMin,
    outletFlowStpMlMin: ntpToStp(outletFlowMlMin),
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
    optimalVelocityCmS: gas.optimalVelocityCmS,
    velocityStatus,
  };
}
