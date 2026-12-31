import { KELVIN_OFFSET } from './constants';

export type GasId = 'He' | 'H2' | 'N2' | 'ArMe' | 'Ar' | 'Air';

interface PowerLawModel {
  readonly kind: 'power';
  readonly eta0PaS: number; // dynamic viscosity at T0 (Pa*s)
  readonly t0K: number;
  readonly exponent: number;
}

interface SutherlandModel {
  readonly kind: 'sutherland';
  readonly eta0PaS: number; // dynamic viscosity at T0 (Pa*s)
  readonly t0K: number;
  readonly sutherlandK: number;
}

interface WilkeBinaryMixtureModel {
  readonly kind: 'wilke';
  readonly comp1: SutherlandModel;
  readonly comp2: SutherlandModel;
  readonly x1: number;
  readonly x2: number;
  readonly m1: number; // g/mol
  readonly m2: number; // g/mol
}

type ViscosityModel = PowerLawModel | SutherlandModel | WilkeBinaryMixtureModel;

export interface GasSpec {
  readonly id: GasId;
  readonly symbol: string;
  readonly optimalVelocityCmS: readonly [number, number];
  readonly model: ViscosityModel;
  readonly referenceNote: string;
}

const AR_SUTHERLAND: SutherlandModel = {
  kind: 'sutherland',
  eta0PaS: 21.01e-6,
  t0K: KELVIN_OFFSET,
  sutherlandK: 144.4,
};

const CH4_SUTHERLAND: SutherlandModel = {
  kind: 'sutherland',
  eta0PaS: 10.27e-6,
  t0K: KELVIN_OFFSET,
  sutherlandK: 164.0,
};

/**
 * Published standard literature / NIST dynamic viscosity correlations.
 * - Light gases (He, H2): power-law correlation anchored at T0 = 273.15 K
 * - Heavier gases (N2, Ar, Air): Sutherland correlation anchored at T0 = 273.15 K
 * - Ar/CH4 (95:5 molar): Wilke binary mixture rule combining Ar and CH4
 */
export const GASES: Record<GasId, GasSpec> = {
  He: {
    id: 'He',
    symbol: 'He',
    optimalVelocityCmS: [20, 40],
    model: {
      kind: 'power',
      eta0PaS: 18.69e-6,
      t0K: KELVIN_OFFSET,
      exponent: 0.692,
    },
    referenceNote: 'NIST power-law fit (T₀ = 273.15 K, η₀ = 18.69 µPa·s, x = 0.692)',
  },
  H2: {
    id: 'H2',
    symbol: 'H₂',
    optimalVelocityCmS: [35, 60],
    model: {
      kind: 'power',
      eta0PaS: 8.411e-6,
      t0K: KELVIN_OFFSET,
      exponent: 0.680,
    },
    referenceNote: 'NIST power-law fit (T₀ = 273.15 K, η₀ = 8.411 µPa·s, x = 0.680)',
  },
  N2: {
    id: 'N2',
    symbol: 'N₂',
    optimalVelocityCmS: [10, 20],
    model: {
      kind: 'sutherland',
      eta0PaS: 16.63e-6,
      t0K: KELVIN_OFFSET,
      sutherlandK: 107.0,
    },
    referenceNote: 'Sutherland (T₀ = 273.15 K, η₀ = 16.63 µPa·s, S = 107.0 K)',
  },
  ArMe: {
    id: 'ArMe',
    symbol: 'Ar/CH₄ (95:5)',
    optimalVelocityCmS: [10, 20],
    model: {
      kind: 'wilke',
      comp1: AR_SUTHERLAND,
      comp2: CH4_SUTHERLAND,
      x1: 0.95,
      x2: 0.05,
      m1: 39.948,
      m2: 16.043,
    },
    referenceNote: 'Wilke mixing rule (95% Ar + 5% CH₄ Sutherland models)',
  },
  Ar: {
    id: 'Ar',
    symbol: 'Ar',
    optimalVelocityCmS: [10, 20],
    model: AR_SUTHERLAND,
    referenceNote: 'Sutherland (T₀ = 273.15 K, η₀ = 21.01 µPa·s, S = 144.4 K)',
  },
  Air: {
    id: 'Air',
    symbol: 'Air',
    optimalVelocityCmS: [10, 20],
    model: {
      kind: 'sutherland',
      eta0PaS: 17.16e-6,
      t0K: KELVIN_OFFSET,
      sutherlandK: 110.4,
    },
    referenceNote: 'Sutherland (T₀ = 273.15 K, η₀ = 17.16 µPa·s, S = 110.4 K)',
  },
};

export const GAS_ORDER: readonly GasId[] = ['He', 'H2', 'N2', 'ArMe', 'Ar', 'Air'];

function evalPowerLaw(model: PowerLawModel, tempK: number): number {
  return model.eta0PaS * Math.pow(tempK / model.t0K, model.exponent);
}

function evalSutherland(model: SutherlandModel, tempK: number): number {
  return (
    model.eta0PaS *
    Math.pow(tempK / model.t0K, 1.5) *
    ((model.t0K + model.sutherlandK) / (tempK + model.sutherlandK))
  );
}

function evalWilkeBinary(model: WilkeBinaryMixtureModel, tempK: number): number {
  const eta1 = evalSutherland(model.comp1, tempK);
  const eta2 = evalSutherland(model.comp2, tempK);
  const { x1, x2, m1, m2 } = model;

  const phi12 =
    Math.pow(1 + Math.sqrt(eta1 / eta2) * Math.pow(m2 / m1, 0.25), 2) /
    Math.sqrt(8 * (1 + m1 / m2));
  const phi21 =
    Math.pow(1 + Math.sqrt(eta2 / eta1) * Math.pow(m1 / m2, 0.25), 2) /
    Math.sqrt(8 * (1 + m2 / m1));

  return (x1 * eta1) / (x1 + x2 * phi12) + (x2 * eta2) / (x2 + x1 * phi21);
}

/**
 * Returns carrier gas dynamic viscosity in Pa·s at the given temperature (°C).
 */
export function getGasViscosityPaS(gasId: GasId, tempC: number): number {
  const tempK = tempC + KELVIN_OFFSET;
  if (!Number.isFinite(tempK) || tempK <= 0) {
    throw new RangeError(`Temperature must be above absolute zero (-273.15 °C). Received: ${tempC}`);
  }

  const { model } = GASES[gasId];
  switch (model.kind) {
    case 'power':
      return evalPowerLaw(model, tempK);
    case 'sutherland':
      return evalSutherland(model, tempK);
    case 'wilke':
      return evalWilkeBinary(model, tempK);
  }
}
