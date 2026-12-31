import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INPUTS,
  calculateGC,
  type CalculatorInputs,
  type OutletPressureMode,
} from '../calculator';
import { PSI_TO_PA, STD_ATM_PA } from '../constants';
import { fromPascals, toPascals } from '../units';

function relError(a: number, b: number): number {
  return Math.abs(a - b) / Math.max(1e-15, Math.abs(b));
}

describe('GC pressure/flow physics calculator', () => {
  it('matches classic GC reference point (30m x 250um x 0.25um, He, 100C, 1.0 mL/min NTP, 1 Atm)', () => {
    const out = calculateGC({
      ...DEFAULT_INPUTS,
      gasId: 'He',
      lengthM: 30,
      idUm: 250,
      filmUm: 0.25,
      ovenTempC: 100,
      outletMode: 'atm',
      ambientPressurePa: STD_ATM_PA,
      referenceCondition: 'NTP',
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });

    expect(out.valid).toBe(true);
    expect(out.errors).toHaveLength(0);
    expect(out.warnings).toHaveLength(0);
    expect(out.inletPressureGaugePa / 1000).toBeGreaterThan(100);
    expect(out.inletPressureGaugePa / 1000).toBeLessThan(103);
    expect(fromPascals(out.inletPressureGaugePa, 'psi')).toBeGreaterThan(14.5);
    expect(fromPascals(out.inletPressureGaugePa, 'psi')).toBeLessThan(15.0);
    expect(out.averageVelocityCmS).toBeGreaterThan(26.5);
    expect(out.averageVelocityCmS).toBeLessThan(28.5);
    expect(out.holdupTimeMin).not.toBeNull();
    expect(out.holdupTimeMin!).toBeGreaterThan(1.75);
    expect(out.holdupTimeMin!).toBeLessThan(1.90);
    expect(out.velocityStatus).toBe('optimal');
  });

  it('achieves < 1e-8 round-trip consistency across flow, pressure, and velocity modes', () => {
    const outletModes: OutletPressureMode[] = ['atm', 'vacuum', 'custom'];

    for (const outletMode of outletModes) {
      const base: CalculatorInputs = {
        ...DEFAULT_INPUTS,
        gasId: 'He',
        outletMode,
        customOutletPressurePa: 50000,
        primaryLock: 'flow',
        outletFlowMlMin: 1.25,
      };

      const fromFlow = calculateGC(base);
      expect(fromFlow.valid).toBe(true);

      const fromPressure = calculateGC({
        ...base,
        primaryLock: 'pressure',
        inletPressureGaugePa: fromFlow.inletPressureGaugePa,
      });
      expect(relError(fromPressure.outletFlowMlMin, fromFlow.outletFlowMlMin)).toBeLessThan(1e-8);
      expect(relError(fromPressure.averageVelocityCmS, fromFlow.averageVelocityCmS)).toBeLessThan(1e-8);

      const fromVelocity = calculateGC({
        ...base,
        primaryLock: 'velocity',
        averageVelocityCmS: fromFlow.averageVelocityCmS,
      });
      expect(relError(fromVelocity.inletPressureAbsPa, fromFlow.inletPressureAbsPa)).toBeLessThan(1e-8);
      expect(relError(fromVelocity.outletFlowMlMin, fromFlow.outletFlowMlMin)).toBeLessThan(1e-8);
    }
  });

  it('handles very small and very large velocity targets in Po > 0 solver', () => {
    for (const targetVel of [0.2, 5, 25, 80, 200]) {
      const fromVel = calculateGC({
        ...DEFAULT_INPUTS,
        outletMode: 'atm',
        primaryLock: 'velocity',
        averageVelocityCmS: targetVel,
      });
      const check = calculateGC({
        ...DEFAULT_INPUTS,
        outletMode: 'atm',
        primaryLock: 'pressure',
        inletPressureGaugePa: fromVel.inletPressureGaugePa,
      });
      expect(relError(check.averageVelocityCmS, targetVel)).toBeLessThan(1e-8);
    }
  });

  it('handles GC-MS vacuum outlet without NaN or Infinity and lowers required pressure', () => {
    const atm = calculateGC({
      ...DEFAULT_INPUTS,
      outletMode: 'atm',
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });
    const vac = calculateGC({
      ...DEFAULT_INPUTS,
      outletMode: 'vacuum',
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });

    expect(Number.isFinite(vac.inletPressureAbsPa)).toBe(true);
    expect(Number.isFinite(vac.inletPressureGaugePa)).toBe(true);
    expect(Number.isFinite(vac.averageVelocityCmS)).toBe(true);
    expect(vac.holdupTimeMin).not.toBeNull();
    expect(Number.isFinite(vac.holdupTimeMin!)).toBe(true);
    expect(vac.outletPressureAbsPa).toBe(0);
    expect(vac.inletPressureGaugePa).toBeLessThan(atm.inletPressureGaugePa);
    expect(vac.averageVelocityCmS).toBeGreaterThan(atm.averageVelocityCmS);
  });

  it('honors explicit lock mode when ramping oven temperature from 100 °C to 250 °C', () => {
    const base100 = calculateGC({
      ...DEFAULT_INPUTS,
      ovenTempC: 100,
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });

    // Constant flow: flow stays fixed, inlet pressure rises
    const constFlow250 = calculateGC({
      ...DEFAULT_INPUTS,
      ovenTempC: 250,
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });
    expect(constFlow250.outletFlowMlMin).toBeCloseTo(1.0, 10);
    expect(constFlow250.inletPressureGaugePa).toBeGreaterThan(base100.inletPressureGaugePa);

    // Constant pressure: gauge pressure stays fixed, flow drops
    const constPres250 = calculateGC({
      ...DEFAULT_INPUTS,
      ovenTempC: 250,
      primaryLock: 'pressure',
      inletPressureGaugePa: base100.inletPressureGaugePa,
    });
    expect(constPres250.inletPressureGaugePa).toBeCloseTo(base100.inletPressureGaugePa, 8);
    expect(constPres250.outletFlowMlMin).toBeLessThan(base100.outletFlowMlMin);

    // Constant velocity: velocity stays fixed, inlet pressure rises
    const constVel250 = calculateGC({
      ...DEFAULT_INPUTS,
      ovenTempC: 250,
      primaryLock: 'velocity',
      averageVelocityCmS: base100.averageVelocityCmS,
    });
    expect(constVel250.averageVelocityCmS).toBeCloseTo(base100.averageVelocityCmS, 10);
    expect(constVel250.inletPressureGaugePa).toBeGreaterThan(base100.inletPressureGaugePa);
  });

  it('scales volumetric flow exactly by 273.15 / 298.15 between NTP and STP at fixed pressure', () => {
    const ntp = calculateGC({
      ...DEFAULT_INPUTS,
      primaryLock: 'pressure',
      inletPressureGaugePa: 100000,
      referenceCondition: 'NTP',
    });
    const stp = calculateGC({
      ...DEFAULT_INPUTS,
      primaryLock: 'pressure',
      inletPressureGaugePa: 100000,
      referenceCondition: 'STP',
    });

    expect(stp.outletFlowMlMin / ntp.outletFlowMlMin).toBeCloseTo(273.15 / 298.15, 10);
    // Physical linear velocity is independent of volumetric reporting condition
    expect(stp.averageVelocityCmS).toBeCloseTo(ntp.averageVelocityCmS, 10);
  });

  it('adjusts gauge pressure correctly for high-altitude ambient pressure', () => {
    const sea = calculateGC({
      ...DEFAULT_INPUTS,
      ambientPressurePa: 101325,
      outletMode: 'custom',
      customOutletPressurePa: 101325,
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });
    const plateau = calculateGC({
      ...DEFAULT_INPUTS,
      ambientPressurePa: 85000,
      outletMode: 'custom',
      customOutletPressurePa: 101325,
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });

    expect(plateau.inletPressureAbsPa).toBeCloseTo(sea.inletPressureAbsPa, 8);
    expect(plateau.inletPressureGaugePa - sea.inletPressureGaugePa).toBeCloseTo(101325 - 85000, 6);
  });

  it('preserves physical state under pressure unit conversions', () => {
    const kpaVal = 123.45;
    const pa = toPascals(kpaVal, 'kPa');
    expect(fromPascals(toPascals(fromPascals(pa, 'psi'), 'psi'), 'bar')).toBeCloseTo(
      fromPascals(pa, 'bar'),
      12,
    );
    expect(toPascals(1, 'psi')).toBeCloseTo(PSI_TO_PA, 10);
  });

  it('computes split ratio / vent flow bidirectional lock, liner flow, and purge time', () => {
    const byRatio = calculateGC({
      ...DEFAULT_INPUTS,
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
      splitLock: 'ratio',
      splitRatio: 50,
      inletTempC: 250,
      linerVolumeUl: 900,
    });
    expect(byRatio.splitVentFlowMlMin).toBeCloseTo(50, 10);
    expect(byRatio.totalReferenceFlowMlMin).toBeCloseTo(51, 10);
    expect(byRatio.inletLinerFlowMlMin).toBeGreaterThan(0);
    expect(byRatio.inletLinerFlowMlMin).toBeLessThan(byRatio.totalReferenceFlowMlMin);
    expect(byRatio.purgeTimeMin).not.toBeNull();
    expect(byRatio.purgeTimeMin!).toBeCloseTo(
      (2 * 0.9) / byRatio.columnFlowAtInletMlMin,
      10,
    );

    const byVent = calculateGC({
      ...DEFAULT_INPUTS,
      primaryLock: 'flow',
      outletFlowMlMin: 2.0,
      splitLock: 'ventFlow',
      splitVentFlowMlMin: 40,
    });
    expect(byVent.splitRatio).toBeCloseTo(20, 10);
  });

  it('flags invalid geometry and insufficient pressure drop cleanly', () => {
    const badFilm = calculateGC({
      ...DEFAULT_INPUTS,
      idUm: 100,
      filmUm: 50,
    });
    expect(badFilm.valid).toBe(false);
    expect(badFilm.errors).toContain('film_exceeds_radius');

    const zeroLen = calculateGC({
      ...DEFAULT_INPUTS,
      lengthM: 0,
    });
    expect(zeroLen.valid).toBe(false);
    expect(zeroLen.errors).toContain('invalid_length');

    const noDrop = calculateGC({
      ...DEFAULT_INPUTS,
      outletMode: 'custom',
      customOutletPressurePa: 250000,
      primaryLock: 'pressure',
      inletPressureGaugePa: 100000, // abs = 201325 < 250000
    });
    expect(noDrop.valid).toBe(true);
    expect(noDrop.warnings).toContain('insufficient_pressure_drop');
    expect(noDrop.outletFlowMlMin).toBe(0);
    expect(noDrop.averageVelocityCmS).toBe(0);
    expect(noDrop.holdupTimeMin).toBeNull();
  });
});
