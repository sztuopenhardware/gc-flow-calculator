import { describe, expect, it } from 'vitest';
import { DEFAULT_INPUTS, calculateGC } from '../calculator';
import { STD_ATM_PA } from '../constants';
import { computeOptimalVelocity } from '../optimalVelocity';

describe('dynamic compressible Golay–Giddings optimum velocity', () => {
  it('matches standard 30 m × 0.25 mm × 0.25 µm CP-Sil 5 CB benchmarks at 100 °C, 1 Atm', () => {
    const he = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'circular',
      gasId: 'He',
      lengthM: 30,
      idUm: 250,
      filmUm: 0.25,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 100,
      outletMode: 'atm',
    });
    expect(he.valid).toBe(true);
    expect(he.optimalVelocityPointCmS).toBeCloseTo(32.8, 0);
    expect(he.optimalVelocityCmS).toEqual([27, 44]);
    expect(he.optimalVelocityByGasCmS.H2).toEqual([39, 66]);
    expect(he.optimalVelocityByGasCmS.N2).toEqual([11, 19]);

    const h2 = computeOptimalVelocity({
      geometry: 'circular',
      gasId: 'H2',
      lengthM: 30,
      effectiveIdUm: 249.5,
      effectiveWidthUm: 0,
      effectiveDepthUm: 0,
      filmUm: 0.25,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 100,
      outletPressureAbsPa: STD_ATM_PA,
    });
    expect(h2.optimalCmS).toBeCloseTo(48.2, 0);

    const n2 = computeOptimalVelocity({
      geometry: 'circular',
      gasId: 'N2',
      lengthM: 30,
      effectiveIdUm: 249.5,
      effectiveWidthUm: 0,
      effectiveDepthUm: 0,
      filmUm: 0.25,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 100,
      outletPressureAbsPa: STD_ATM_PA,
    });
    expect(n2.optimalCmS).toBeCloseTo(13.5, 0);
  });

  it('increases optimal velocity cleanly under GC-MS vacuum outlet without singularities', () => {
    const vac = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'circular',
      gasId: 'He',
      lengthM: 30,
      idUm: 250,
      filmUm: 0.25,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 100,
      outletMode: 'vacuum',
    });
    expect(vac.valid).toBe(true);
    expect(Number.isFinite(vac.optimalVelocityPointCmS)).toBe(true);
    expect(vac.optimalVelocityPointCmS).toBeGreaterThan(40);
    expect(vac.optimalVelocityPointCmS).toBeCloseTo(42.6, 0);
    expect(vac.minPlateHeightMm).not.toBeNull();
    expect(Number.isFinite(vac.minPlateHeightMm!)).toBe(true);
  });

  it('penalizes thick-film CP-Sil 5 CB (CP7682 10 m × 0.15 mm × 2.0 µm vs thin film)', () => {
    const thick = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'circular',
      gasId: 'He',
      lengthM: 10,
      idUm: 150,
      filmUm: 2.0,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 60,
      outletMode: 'atm',
    });
    const thin = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'circular',
      gasId: 'He',
      lengthM: 10,
      idUm: 150,
      filmUm: 0.15,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 60,
      outletMode: 'atm',
    });
    expect(thick.optimalVelocityPointCmS).toBeCloseTo(26.0, 0);
    expect(thin.optimalVelocityPointCmS).toBeGreaterThan(40);
    expect(thick.optimalVelocityPointCmS).toBeLessThan(thin.optimalVelocityPointCmS);
  });

  it('models 2D rectangular MEMS dispersion symmetrically with temperature dependence and film=0 continuity', () => {
    const hot = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 4.0,
      widthUm: 73,
      depthUm: 500,
      filmUm: 1.8,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 60,
      outletMode: 'atm',
    });
    const swapped = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 4.0,
      widthUm: 500,
      depthUm: 73,
      filmUm: 1.8,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 60,
      outletMode: 'atm',
    });
    const room = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 4.0,
      widthUm: 73,
      depthUm: 500,
      filmUm: 1.8,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 25,
      outletMode: 'atm',
    });
    const bare = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 4.0,
      widthUm: 73,
      depthUm: 500,
      filmUm: 0,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 60,
      outletMode: 'atm',
    });
    const nearBare = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 4.0,
      widthUm: 73,
      depthUm: 500,
      filmUm: 0.001,
      stationaryPhase: 'cp-sil-5-cb',
      ovenTempC: 60,
      outletMode: 'atm',
    });

    expect(hot.optimalVelocityPointCmS).toBeCloseTo(30.6, 0);
    expect(room.optimalVelocityPointCmS).toBeCloseTo(21.8, 0);
    expect(hot.optimalVelocityPointCmS).toBeGreaterThan(room.optimalVelocityPointCmS);
    expect(hot.optimalVelocityPointCmS).toBeCloseTo(swapped.optimalVelocityPointCmS, 10);
    expect(hot.optimalVelocityCmS).toEqual(swapped.optimalVelocityCmS);
    expect(Math.abs(bare.optimalVelocityPointCmS - nearBare.optimalVelocityPointCmS)).toBeLessThan(0.1);
  });

  it('captures strong layer-thickness sensitivity for PoraPLOT U columns and MEMS chips', () => {
    const cp7579 = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'circular',
      gasId: 'He',
      lengthM: 25,
      idUm: 250,
      filmUm: 8.0,
      stationaryPhase: 'poraplot-u',
      ovenTempC: 60,
      outletMode: 'atm',
    });
    expect(cp7579.optimalVelocityPointCmS).toBeCloseTo(28.8, 0);
    expect(cp7579.minPlateHeightMm).toBeCloseTo(0.555, 2);

    const megabore = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'circular',
      gasId: 'He',
      lengthM: 30,
      idUm: 530,
      filmUm: 20.0,
      stationaryPhase: 'poraplot-u',
      ovenTempC: 60,
      outletMode: 'atm',
    });
    expect(megabore.optimalVelocityPointCmS).toBeCloseTo(14.4, 0);

    const mems8 = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 2.5,
      widthUm: 120,
      depthUm: 500,
      filmUm: 8.0,
      stationaryPhase: 'poraplot-u',
      ovenTempC: 60,
      outletMode: 'atm',
    });
    const mems13 = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 2.5,
      widthUm: 120,
      depthUm: 500,
      filmUm: 13.0,
      stationaryPhase: 'poraplot-u',
      ovenTempC: 60,
      outletMode: 'atm',
    });
    const mems172 = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 2.5,
      widthUm: 120,
      depthUm: 500,
      filmUm: 17.2,
      stationaryPhase: 'poraplot-u',
      ovenTempC: 60,
      outletMode: 'atm',
    });

    expect(mems13.optimalVelocityPointCmS).toBeLessThan(mems8.optimalVelocityPointCmS);
    expect(mems172.optimalVelocityPointCmS).toBeLessThan(mems13.optimalVelocityPointCmS);
  });

  it('transitions smoothly near zero film thickness for PoraPLOT U', () => {
    const base = {
      ...DEFAULT_INPUTS,
      geometry: 'rectangular' as const,
      gasId: 'He' as const,
      lengthM: 2.5,
      widthUm: 120,
      depthUm: 500,
      stationaryPhase: 'poraplot-u' as const,
      ovenTempC: 25,
      outletMode: 'atm' as const,
    };
    const df0 = calculateGC({ ...base, filmUm: 0 });
    const df0001 = calculateGC({ ...base, filmUm: 0.001 });
    const df01 = calculateGC({ ...base, filmUm: 0.1 });

    expect(Math.abs(df0.optimalVelocityPointCmS - df0001.optimalVelocityPointCmS)).toBeLessThan(0.05);
    expect(df0.optimalVelocityPointCmS - df01.optimalVelocityPointCmS).toBeLessThan(
      df0.optimalVelocityPointCmS * 0.1,
    );
  });

  it('stays finite and positive across extreme slider bounds', () => {
    for (const tempC of [-60, 450]) {
      for (const [w, h] of [
        [20, 1000],
        [500, 20],
        [50, 50],
      ] as const) {
        const out = calculateGC({
          ...DEFAULT_INPUTS,
          geometry: 'rectangular',
          gasId: 'ArMe',
          lengthM: 0.2,
          widthUm: w,
          depthUm: h,
          filmUm: 2,
          stationaryPhase: 'poraplot-u',
          ovenTempC: tempC,
          outletMode: 'vacuum',
        });
        expect(out.valid).toBe(true);
        expect(Number.isFinite(out.optimalVelocityPointCmS)).toBe(true);
        expect(out.optimalVelocityPointCmS).toBeGreaterThan(0);
        expect(out.optimalVelocityCmS[1]).toBeGreaterThan(out.optimalVelocityCmS[0]);
      }
    }
  });
});
