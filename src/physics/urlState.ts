import {
  DEFAULT_INPUTS,
  stpToNtp,
  type CalculatorInputs,
  type ColumnGeometry,
  type OutletPressureMode,
  type PrimaryLockMode,
  type SplitLockMode,
} from './calculator';
import {
  DEFAULT_CIRCULAR_GEOMETRY,
  DEFAULT_MEMS_GEOMETRY,
  FILM_RANGES_BY_PHASE,
  type PressureUnit,
  type ReferenceConditionId,
  type StationaryPhaseId,
} from './constants';
import { GAS_ORDER, type GasId } from './gases';
import { PRESSURE_UNITS } from './units';

export type Language = 'zh' | 'en';

export interface ShareableState {
  inputs: CalculatorInputs;
  lang: Language;
}

const VALID_REF: readonly ReferenceConditionId[] = ['NTP', 'STP'];
const VALID_OUTLET: readonly OutletPressureMode[] = ['atm', 'vacuum', 'custom'];
const VALID_PRIMARY_LOCK: readonly PrimaryLockMode[] = ['pressure', 'flow', 'velocity'];
const VALID_SPLIT_LOCK: readonly SplitLockMode[] = ['ratio', 'ventFlow'];
const VALID_LANG: readonly Language[] = ['zh', 'en'];

function parseFiniteNumber(raw: string | null, fallback: number, min?: number, max?: number): number {
  if (raw === null || raw.trim() === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  if (min !== undefined && n < min) return fallback;
  if (max !== undefined && n > max) return fallback;
  return n;
}

function parseEnum<T extends string>(raw: string | null, allowed: readonly T[], fallback: T): T {
  if (raw !== null && (allowed as readonly string[]).includes(raw)) {
    return raw as T;
  }
  return fallback;
}

function roundParam(value: number, decimals = 6): string {
  if (!Number.isFinite(value)) return '0';
  return Number(value.toFixed(decimals)).toString();
}

export function encodeStateToSearchParams(inputs: CalculatorInputs, lang: Language): URLSearchParams {
  const params = new URLSearchParams();
  params.set('lang', lang);
  if (inputs.geometry === 'rectangular') {
    params.set('geo', 'rect');
  }
  params.set('gas', inputs.gasId);
  params.set('L', roundParam(inputs.lengthM, 3));
  if (inputs.geometry === 'rectangular') {
    params.set('w', roundParam(inputs.widthUm, 2));
    params.set('h', roundParam(inputs.depthUm, 2));
  } else {
    params.set('id', roundParam(inputs.idUm, 2));
  }
  params.set('df', roundParam(inputs.filmUm, 4));
  if ((inputs.stationaryPhase ?? 'cp-sil-5-cb') === 'poraplot-u') {
    params.set('sp', 'ppu');
  }
  params.set('T', roundParam(inputs.ovenTempC, 2));
  params.set('u', inputs.pressureUnit);
  params.set('atm', roundParam(inputs.ambientPressurePa, 1));
  params.set('om', inputs.outletMode);
  if (inputs.outletMode === 'custom') {
    params.set('op', roundParam(inputs.customOutletPressurePa, 1));
  }
  params.set('lock', inputs.primaryLock);
  if (inputs.primaryLock === 'pressure') {
    params.set('pg', roundParam(inputs.inletPressureGaugePa, 1));
  } else if (inputs.primaryLock === 'flow') {
    // Canonical internal storage is NTP (25 °C, 101.325 kPa)
    params.set('F', roundParam(inputs.outletFlowMlMin, 5));
  } else {
    params.set('v', roundParam(inputs.averageVelocityCmS, 4));
  }
  params.set('slock', inputs.splitLock);
  if (inputs.splitLock === 'ratio') {
    params.set('sr', roundParam(inputs.splitRatio, 3));
  } else {
    params.set('sv', roundParam(inputs.splitVentFlowMlMin, 4));
  }
  params.set('Ti', roundParam(inputs.inletTempC, 2));
  params.set('lv', roundParam(inputs.linerVolumeUl, 1));
  return params;
}

export function decodeStateFromSearchParams(
  search: string | URLSearchParams,
  defaultLang: Language = 'zh',
): ShareableState {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;

  const lang = parseEnum<Language>(params.get('lang'), VALID_LANG, defaultLang);
  const geometry: ColumnGeometry = params.get('geo') === 'rect' ? 'rectangular' : 'circular';
  const gasId = parseEnum<GasId>(params.get('gas'), GAS_ORDER, DEFAULT_INPUTS.gasId);
  const pressureUnit = parseEnum<PressureUnit>(params.get('u'), PRESSURE_UNITS, DEFAULT_INPUTS.pressureUnit);
  const legacyRef = parseEnum<ReferenceConditionId>(params.get('ref'), VALID_REF, 'NTP');
  const outletMode = parseEnum<OutletPressureMode>(params.get('om'), VALID_OUTLET, DEFAULT_INPUTS.outletMode);
  const primaryLock = parseEnum<PrimaryLockMode>(
    params.get('lock'),
    VALID_PRIMARY_LOCK,
    DEFAULT_INPUTS.primaryLock,
  );
  const splitLock = parseEnum<SplitLockMode>(params.get('slock'), VALID_SPLIT_LOCK, DEFAULT_INPUTS.splitLock);

  const rawSp = params.get('sp');
  const stationaryPhase: StationaryPhaseId =
    rawSp === 'ppu' || rawSp === 'poraplot-u' ? 'poraplot-u' : 'cp-sil-5-cb';

  const defaultGeoLen =
    geometry === 'rectangular' ? DEFAULT_MEMS_GEOMETRY.lengthM : DEFAULT_CIRCULAR_GEOMETRY.lengthM;
  const defaultGeoFilm =
    geometry === 'rectangular'
      ? FILM_RANGES_BY_PHASE[stationaryPhase].defaultMemsUm
      : FILM_RANGES_BY_PHASE[stationaryPhase].defaultCircularUm;

  const rawOutletFlow = parseFiniteNumber(params.get('F'), DEFAULT_INPUTS.outletFlowMlMin, 0, 1000);
  const rawSplitVentFlow = parseFiniteNumber(
    params.get('sv'),
    DEFAULT_INPUTS.splitVentFlowMlMin,
    0,
    100000,
  );

  // Backward compatibility: legacy links with ref=STP encoded flow values at STP (0 °C)
  const hasExplicitF = params.get('F') !== null && params.get('F')!.trim() !== '';
  const hasExplicitSv = params.get('sv') !== null && params.get('sv')!.trim() !== '';
  const outletFlowMlMin = legacyRef === 'STP' && hasExplicitF ? stpToNtp(rawOutletFlow) : rawOutletFlow;
  const splitVentFlowMlMin =
    legacyRef === 'STP' && hasExplicitSv ? stpToNtp(rawSplitVentFlow) : rawSplitVentFlow;

  const inputs: CalculatorInputs = {
    geometry,
    gasId,
    lengthM: parseFiniteNumber(params.get('L'), defaultGeoLen, 0.01, 1000),
    idUm: parseFiniteNumber(params.get('id'), DEFAULT_CIRCULAR_GEOMETRY.idUm, 1, 10000),
    widthUm: parseFiniteNumber(params.get('w'), DEFAULT_MEMS_GEOMETRY.widthUm, 1, 10000),
    depthUm: parseFiniteNumber(params.get('h'), DEFAULT_MEMS_GEOMETRY.depthUm, 1, 10000),
    filmUm: parseFiniteNumber(params.get('df'), defaultGeoFilm, 0, 5000),
    stationaryPhase,
    ovenTempC: parseFiniteNumber(params.get('T'), DEFAULT_INPUTS.ovenTempC, -270, 1000),
    pressureUnit,
    outletMode,
    customOutletPressurePa: parseFiniteNumber(
      params.get('op'),
      DEFAULT_INPUTS.customOutletPressurePa,
      0,
      1e7,
    ),
    ambientPressurePa: parseFiniteNumber(
      params.get('atm'),
      DEFAULT_INPUTS.ambientPressurePa,
      1000,
      1e6,
    ),
    primaryLock,
    inletPressureGaugePa: parseFiniteNumber(
      params.get('pg'),
      DEFAULT_INPUTS.inletPressureGaugePa,
      -1e6,
      1e7,
    ),
    outletFlowMlMin,
    averageVelocityCmS: parseFiniteNumber(params.get('v'), DEFAULT_INPUTS.averageVelocityCmS, 0, 5000),
    splitLock,
    splitRatio: parseFiniteNumber(params.get('sr'), DEFAULT_INPUTS.splitRatio, 0, 100000),
    splitVentFlowMlMin,
    inletTempC: parseFiniteNumber(params.get('Ti'), DEFAULT_INPUTS.inletTempC, -270, 1000),
    linerVolumeUl: parseFiniteNumber(params.get('lv'), DEFAULT_INPUTS.linerVolumeUl, 0, 100000),
  };

  return { inputs, lang };
}
