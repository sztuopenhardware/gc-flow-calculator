import { describe, expect, it } from 'vitest';
import { GAS_ORDER, getGasViscosityPaS, type GasId } from '../gases';

describe('gas viscosity models', () => {
  it('strictly increases with temperature for all 6 carrier gases', () => {
    const temps = [-60, 0, 25, 100, 200, 300, 450];
    for (const gasId of GAS_ORDER) {
      let prev = -Infinity;
      for (const t of temps) {
        const mu = getGasViscosityPaS(gasId, t);
        expect(Number.isFinite(mu)).toBe(true);
        expect(mu).toBeGreaterThan(prev);
        prev = mu;
      }
    }
  });

  it('matches NIST reference viscosities within 2% across 0–300 °C', () => {
    // Reference NIST values in µPa·s
    const nistRef: Partial<Record<GasId, Array<[number, number]>>> = {
      He: [
        [0, 18.69],
        [25, 19.86],
        [100, 23.17],
        [300, 31.02],
      ],
      H2: [
        [0, 8.41],
        [25, 8.90],
        [100, 10.37],
        [300, 13.86],
      ],
      N2: [
        [0, 16.63],
        [25, 17.76],
        [100, 21.11],
        [300, 28.60],
      ],
      Ar: [
        [0, 21.01],
        [25, 22.62],
        [100, 27.27],
        [300, 37.65],
      ],
      Air: [
        [0, 17.16],
        [25, 18.37],
        [100, 21.89],
        [300, 29.74],
      ],
    };

    for (const [gasId, points] of Object.entries(nistRef) as Array<[GasId, Array<[number, number]>]>) {
      for (const [tempC, expectedUPaS] of points) {
        const actualUPaS = getGasViscosityPaS(gasId, tempC) * 1e6;
        const relErr = Math.abs(actualUPaS - expectedUPaS) / expectedUPaS;
        expect(relErr).toBeLessThan(0.02);
      }
    }
  });

  it('places Ar/CH4 (95:5) mixture viscosity below pure Ar and close to Ar', () => {
    for (const tempC of [0, 25, 100, 250, 350]) {
      const ar = getGasViscosityPaS('Ar', tempC);
      const arMe = getGasViscosityPaS('ArMe', tempC);
      expect(arMe).toBeLessThan(ar);
      expect(arMe).toBeGreaterThan(ar * 0.94);
    }
  });

  it('throws on temperatures at or below absolute zero', () => {
    expect(() => getGasViscosityPaS('He', -273.15)).toThrow(RangeError);
    expect(() => getGasViscosityPaS('N2', -300)).toThrow(RangeError);
  });
});
