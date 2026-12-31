import { BAR_TO_PA, KPA_TO_PA, PSI_TO_PA, type PressureUnit } from './constants';

export const PRESSURE_UNITS: readonly PressureUnit[] = ['psi', 'kPa', 'bar'];

export function toPascals(value: number, unit: PressureUnit): number {
  switch (unit) {
    case 'psi':
      return value * PSI_TO_PA;
    case 'kPa':
      return value * KPA_TO_PA;
    case 'bar':
      return value * BAR_TO_PA;
  }
}

export function fromPascals(pa: number, unit: PressureUnit): number {
  switch (unit) {
    case 'psi':
      return pa / PSI_TO_PA;
    case 'kPa':
      return pa / KPA_TO_PA;
    case 'bar':
      return pa / BAR_TO_PA;
  }
}

export function getPressureUnitDecimals(unit: PressureUnit): number {
  switch (unit) {
    case 'psi':
      return 3;
    case 'kPa':
      return 2;
    case 'bar':
      return 4;
  }
}

export function getPressureUnitStep(unit: PressureUnit): number {
  switch (unit) {
    case 'psi':
      return 0.1;
    case 'kPa':
      return 0.5;
    case 'bar':
      return 0.01;
  }
}

/**
 * Formats a number with fixed decimals and strips negative zero artifacts.
 */
export function formatFixed(value: number, decimals: number): string {
  if (!Number.isFinite(value)) return '—';
  const rounded = Object.is(Number(value.toFixed(decimals)), -0) ? 0 : value;
  return rounded.toFixed(decimals);
}

/**
 * Formats a duration in minutes as mm:ss.s or m.mm min.
 */
export function formatDurationMinutesSeconds(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '—';
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds - mins * 60;
  const secsStr = secs.toFixed(1).padStart(4, '0');
  if (secs >= 59.95) {
    return `${mins + 1}:00.0`;
  }
  return `${mins}:${secsStr}`;
}
