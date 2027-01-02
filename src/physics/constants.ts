export type PressureUnit = 'psi' | 'kPa' | 'bar';

export type ReferenceConditionId = 'NTP' | 'STP';

export type StationaryPhaseId = 'cp-sil-5-cb' | 'poraplot-u';

export const STATIONARY_PHASE_ORDER: readonly StationaryPhaseId[] = [
  'cp-sil-5-cb',
  'poraplot-u',
];

export const STATIONARY_PHASE_LABELS: Record<StationaryPhaseId, string> = {
  'cp-sil-5-cb': 'CP-Sil 5 CB',
  'poraplot-u': 'PoraPLOT U',
};

export const FILM_RANGES_BY_PHASE: Record<
  StationaryPhaseId,
  {
    readonly min: number;
    readonly max: number;
    readonly step: number;
    readonly defaultCircularUm: number;
    readonly defaultMemsUm: number;
  }
> = {
  'cp-sil-5-cb': { min: 0, max: 10, step: 0.05, defaultCircularUm: 0.25, defaultMemsUm: 0 },
  'poraplot-u': { min: 0, max: 25, step: 0.1, defaultCircularUm: 8.0, defaultMemsUm: 13.0 },
};

export interface ReferenceConditionSpec {
  readonly id: ReferenceConditionId;
  readonly label: string;
  readonly tempC: number;
  readonly tempK: number;
  readonly pressurePa: number;
}

export const PSI_TO_PA = 6894.757293168361;
export const KPA_TO_PA = 1000;
export const BAR_TO_PA = 100000;
export const STD_ATM_PA = 101325;
export const KELVIN_OFFSET = 273.15;

/**
 * Standard reference conditions for volumetric flow rate reporting.
 * NTP: 25 °C (298.15 K), 101.325 kPa
 * STP: 0 °C (273.15 K), 101.325 kPa
 */
export const REFERENCE_CONDITIONS: Record<ReferenceConditionId, ReferenceConditionSpec> = {
  NTP: {
    id: 'NTP',
    label: 'NTP (25 °C, 101.325 kPa)',
    tempC: 25,
    tempK: 25 + KELVIN_OFFSET,
    pressurePa: STD_ATM_PA,
  },
  STP: {
    id: 'STP',
    label: 'STP (0 °C, 101.325 kPa)',
    tempC: 0,
    tempK: 0 + KELVIN_OFFSET,
    pressurePa: STD_ATM_PA,
  },
};

/** Exact ideal-gas volumetric flow conversion factors between NTP (25 °C) and STP (0 °C) at 101.325 kPa. */
export const NTP_TO_STP_FACTOR = REFERENCE_CONDITIONS.STP.tempK / REFERENCE_CONDITIONS.NTP.tempK;
export const STP_TO_NTP_FACTOR = REFERENCE_CONDITIONS.NTP.tempK / REFERENCE_CONDITIONS.STP.tempK;

export interface ColumnPreset {
  readonly id: string;
  readonly label: string;
  readonly tagKey: string;
  readonly lengthM: number;
  readonly idUm: number;
  readonly filmUm: number;
}

export const COLUMN_PRESETS: readonly ColumnPreset[] = [
  { id: '30x250x0.25', label: '30 m × 0.25 mm × 0.25 µm', tagKey: 'presetStandard', lengthM: 30, idUm: 250, filmUm: 0.25 },
  { id: '15x250x0.25', label: '15 m × 0.25 mm × 0.25 µm', tagKey: 'presetFast', lengthM: 15, idUm: 250, filmUm: 0.25 },
  { id: '60x250x0.25', label: '60 m × 0.25 mm × 0.25 µm', tagKey: 'presetHighRes', lengthM: 60, idUm: 250, filmUm: 0.25 },
  { id: '30x320x0.25', label: '30 m × 0.32 mm × 0.25 µm', tagKey: 'presetWideBore', lengthM: 30, idUm: 320, filmUm: 0.25 },
  { id: '30x530x1.00', label: '30 m × 0.53 mm × 1.00 µm', tagKey: 'presetMegabore', lengthM: 30, idUm: 530, filmUm: 1.0 },
  { id: '20x180x0.18', label: '20 m × 0.18 mm × 0.18 µm', tagKey: 'presetNarrowBore', lengthM: 20, idUm: 180, filmUm: 0.18 },
];

export interface MemsPreset {
  readonly id: string;
  readonly label: string;
  readonly tagKey: string;
  readonly lengthM: number;
  readonly widthUm: number;
  readonly depthUm: number;
  readonly filmUm: number;
}

export const MEMS_PRESETS: readonly MemsPreset[] = [
  { id: 'mems-4.5x95.6x465.6', label: '4.5 m × 95.6 × 465.6 µm', tagKey: 'memsPresetLab4p5', lengthM: 4.5, widthUm: 95.6, depthUm: 465.6, filmUm: 0 },
  { id: 'mems-4.5x120x400', label: '4.5 m × 120 × 400 µm', tagKey: 'memsPresetPlanA1', lengthM: 4.5, widthUm: 120, depthUm: 400, filmUm: 0 },
  { id: 'mems-4.5x65x400', label: '4.5 m × 65 × 400 µm', tagKey: 'memsPresetPlanA2', lengthM: 4.5, widthUm: 65, depthUm: 400, filmUm: 0 },
  { id: 'mems-3.1x94x465.6', label: '3.1 m × 94 × 465.6 µm', tagKey: 'memsPresetMed3p1', lengthM: 3.1, widthUm: 94, depthUm: 465.6, filmUm: 0 },
  { id: 'mems-2.05x94x465.6', label: '2.05 m × 94 × 465.6 µm', tagKey: 'memsPresetShort2p05', lengthM: 2.05, widthUm: 94, depthUm: 465.6, filmUm: 0 },
];

export const DEFAULT_CIRCULAR_GEOMETRY = {
  lengthM: 30,
  idUm: 250,
  filmUm: 0.25,
} as const;

export const DEFAULT_MEMS_GEOMETRY = {
  lengthM: 4.5,
  widthUm: 95.6,
  depthUm: 465.6,
  filmUm: 0,
} as const;

export const RANGES = {
  lengthM: { min: 1, max: 150, step: 0.5 },
  memsLengthM: { min: 0.2, max: 20, step: 0.05 },
  idUm: { min: 50, max: 1000, step: 10 },
  widthUm: { min: 20, max: 500, step: 1 },
  depthUm: { min: 20, max: 1000, step: 1 },
  filmUm: { min: 0, max: 10, step: 0.05 },
  ovenTempC: { min: -60, max: 450, step: 1 },
  inletTempC: { min: 20, max: 450, step: 1 },
  linerVolumeUl: { min: 50, max: 2000, step: 10 },
  flowMlMin: { min: 0.05, max: 25, step: 0.05 },
  velocityCmS: { min: 1, max: 150, step: 0.5 },
  inletPressureGaugePa: { min: 0, max: 100 * PSI_TO_PA },
  customOutletPressurePa: { min: 0, max: 100 * PSI_TO_PA },
  ambientPressurePa: { min: 50000, max: 115000 },
  splitRatio: { min: 0, max: 500, step: 1 },
  splitVentFlowMlMin: { min: 0, max: 1000, step: 1 },
} as const;

export const SPLITLESS_PURGE_VOLUME_MULTIPLIER = 2;
