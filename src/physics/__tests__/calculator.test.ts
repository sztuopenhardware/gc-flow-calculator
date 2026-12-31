import { describe, expect, it } from 'vitest';
import {
  DEFAULT_INPUTS,
  calculateGC,
  ntpToStp,
  stpToNtp,
  type CalculatorInputs,
  type OutletPressureMode,
} from '../calculator';
import { NTP_TO_STP_FACTOR, PSI_TO_PA, STD_ATM_PA, STP_TO_NTP_FACTOR } from '../constants';
import { fromPascals, toPascals } from '../units';

function relError(a: number, b: number): number {
  return Math.abs(a - b) / Math.max(1e-15, Math.abs(b));
}

describe('GC pressure/flow physics calculator (dual NTP/STP)', () => {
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
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });

    expect(out.valid).toBe(true);
    expect(out.errors).toHaveLength(0);
    expect(out.warnings).toHaveLength(0);
    expect(out.outletFlowNtpMlMin).toBeCloseTo(1.0, 10);
    expect(out.outletFlowStpMlMin).toBeCloseTo(273.15 / 298.15, 10);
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

  it('maintains exact NTP/STP ratio across outlet modes and lock modes', () => {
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
      expect(fromFlow.outletFlowStpMlMin / fromFlow.outletFlowNtpMlMin).toBeCloseTo(
        NTP_TO_STP_FACTOR,
        12,
      );

      const fromPressure = calculateGC({
        ...base,
        primaryLock: 'pressure',
        inletPressureGaugePa: fromFlow.inletPressureGaugePa,
      });
      expect(relError(fromPressure.outletFlowNtpMlMin, fromFlow.outletFlowNtpMlMin)).toBeLessThan(1e-8);
      expect(relError(fromPressure.outletFlowStpMlMin, fromFlow.outletFlowStpMlMin)).toBeLessThan(1e-8);
      expect(relError(fromPressure.averageVelocityCmS, fromFlow.averageVelocityCmS)).toBeLessThan(1e-8);

      const fromVelocity = calculateGC({
        ...base,
        primaryLock: 'velocity',
        averageVelocityCmS: fromFlow.averageVelocityCmS,
      });
      expect(relError(fromVelocity.inletPressureAbsPa, fromFlow.inletPressureAbsPa)).toBeLessThan(1e-8);
      expect(relError(fromVelocity.outletFlowNtpMlMin, fromFlow.outletFlowNtpMlMin)).toBeLessThan(1e-8);
      expect(relError(fromVelocity.outletFlowStpMlMin, fromFlow.outletFlowStpMlMin)).toBeLessThan(1e-8);
    }
  });

  it('supports bidirectional NTP <-> STP conversion accurately', () => {
    const fromNtp = calculateGC({
      ...DEFAULT_INPUTS,
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });
    expect(fromNtp.outletFlowNtpMlMin).toBeCloseTo(1.0, 10);
    expect(fromNtp.outletFlowStpMlMin).toBeCloseTo(0.9161495891329867, 10);

    // Entering 1.000 sccm STP corresponds to 298.15 / 273.15 = 1.0915248 mL/min NTP
    const fromStp = calculateGC({
      ...DEFAULT_INPUTS,
      primaryLock: 'flow',
      outletFlowMlMin: stpToNtp(1.0),
    });
    expect(fromStp.outletFlowStpMlMin).toBeCloseTo(1.0, 10);
    expect(fromStp.outletFlowNtpMlMin).toBeCloseTo(STP_TO_NTP_FACTOR, 10);
    expect(fromStp.inletPressureGaugePa).toBeGreaterThan(fromNtp.inletPressureGaugePa);
    expect(stpToNtp(ntpToStp(3.456))).toBeCloseTo(3.456, 12);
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

    // Constant flow: flow stays fixed (both NTP & STP), inlet pressure rises
    const constFlow250 = calculateGC({
      ...DEFAULT_INPUTS,
      ovenTempC: 250,
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
    });
    expect(constFlow250.outletFlowNtpMlMin).toBeCloseTo(1.0, 10);
    expect(constFlow250.outletFlowStpMlMin).toBeCloseTo(base100.outletFlowStpMlMin, 10);
    expect(constFlow250.inletPressureGaugePa).toBeGreaterThan(base100.inletPressureGaugePa);

    // Constant pressure: gauge pressure stays fixed, flow drops
    const constPres250 = calculateGC({
      ...DEFAULT_INPUTS,
      ovenTempC: 250,
      primaryLock: 'pressure',
      inletPressureGaugePa: base100.inletPressureGaugePa,
    });
    expect(constPres250.inletPressureGaugePa).toBeCloseTo(base100.inletPressureGaugePa, 8);
    expect(constPres250.outletFlowNtpMlMin).toBeLessThan(base100.outletFlowNtpMlMin);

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

  it('computes dual NTP/STP split vent, total flow, invariant liner flow, and purge time', () => {
    const byRatio = calculateGC({
      ...DEFAULT_INPUTS,
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
      splitLock: 'ratio',
      splitRatio: 20,
      inletTempC: 250,
      linerVolumeUl: 900,
    });
    expect(byRatio.splitVentFlowNtpMlMin).toBeCloseTo(20, 10);
    expect(byRatio.splitVentFlowStpMlMin).toBeCloseTo(20 * NTP_TO_STP_FACTOR, 10);
    expect(byRatio.totalFlowNtpMlMin).toBeCloseTo(21, 10);
    expect(byRatio.totalFlowStpMlMin).toBeCloseTo(21 * NTP_TO_STP_FACTOR, 10);
    expect(byRatio.inletLinerFlowMlMin).toBeGreaterThan(0);
    expect(byRatio.inletLinerFlowMlMin).toBeLessThan(byRatio.totalFlowNtpMlMin);
    expect(byRatio.purgeTimeMin).not.toBeNull();
    expect(byRatio.purgeTimeMin!).toBeCloseTo(
      (2 * 0.9) / byRatio.columnFlowAtInletMlMin,
      10,
    );

    // Entering split vent directly in STP (18.323 sccm -> 20.000 mL/min NTP)
    const ventStpInput = 18.322991782659734;
    const byVentStp = calculateGC({
      ...DEFAULT_INPUTS,
      primaryLock: 'flow',
      outletFlowMlMin: 1.0,
      splitLock: 'ventFlow',
      splitVentFlowMlMin: stpToNtp(ventStpInput),
    });
    expect(byVentStp.splitVentFlowStpMlMin).toBeCloseTo(ventStpInput, 8);
    expect(byVentStp.splitVentFlowNtpMlMin).toBeCloseTo(20, 8);
    expect(byVentStp.splitRatio).toBeCloseTo(20, 8);
    expect(byVentStp.inletLinerFlowMlMin).toBeCloseTo(byRatio.inletLinerFlowMlMin, 8);
    expect(byVentStp.columnFlowAtInletMlMin).toBeCloseTo(byRatio.columnFlowAtInletMlMin, 8);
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
    expect(noDrop.outletFlowNtpMlMin).toBe(0);
    expect(noDrop.outletFlowStpMlMin).toBe(0);
    expect(noDrop.averageVelocityCmS).toBe(0);
    expect(noDrop.holdupTimeMin).toBeNull();
  });
});

describe('rectangular MEMS GC channel physics', () => {
  it('matches the 4.5m x 95.6um x 465.6um He 60C 4.5 sccm STP reference benchmark', () => {
    const out = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 4.5,
      widthUm: 95.6,
      depthUm: 465.6,
      filmUm: 0,
      ovenTempC: 60,
      outletMode: 'atm',
      ambientPressurePa: STD_ATM_PA,
      primaryLock: 'flow',
      outletFlowMlMin: stpToNtp(4.5),
    });

    expect(out.valid).toBe(true);
    expect(out.errors).toHaveLength(0);
    expect(out.geometry).toBe('rectangular');
    expect(out.equivalentIdUm).toBeCloseTo(186.217, 2);
    expect(out.aspectRatioHW).toBeCloseTo(465.6 / 95.6, 6);
    expect(out.outletFlowStpMlMin).toBeCloseTo(4.5, 10);
    expect(out.outletFlowNtpMlMin).toBeCloseTo(stpToNtp(4.5), 10);

    // NIST He viscosity yields ~164.7 kPa(g) (23.89 psi) and t_M ~4.24 s
    const gaugeKpa = out.inletPressureGaugePa / 1000;
    expect(gaugeKpa).toBeGreaterThan(164.0);
    expect(gaugeKpa).toBeLessThan(165.5);
    expect(out.holdupTimeSec).not.toBeNull();
    expect(out.holdupTimeSec!).toBeGreaterThan(4.15);
    expect(out.holdupTimeSec!).toBeLessThan(4.35);

    expect(out.pressureFlowRatioStpPaPerSccm).not.toBeNull();
    expect(out.pressureFlowRatioStpPaPerSccm! / 1000).toBeCloseTo(gaugeKpa / 4.5, 8);
    expect(out.pressureFlowRatioNtpPaPerMlMin! / 1000).toBeCloseTo(
      gaugeKpa / out.outletFlowNtpMlMin,
      8,
    );
  });

  it('computes exact equivalent circular IDs for w = 94 / 84 / 74 um at h = 465.6 um', () => {
    const expected: Array<[number, number]> = [
      [94, 183.99],
      [84, 169.76],
      [74, 154.95],
    ];
    for (const [w, dEq] of expected) {
      const out = calculateGC({
        ...DEFAULT_INPUTS,
        geometry: 'rectangular',
        lengthM: 4.5,
        widthUm: w,
        depthUm: 465.6,
        filmUm: 0,
      });
      expect(out.valid).toBe(true);
      expect(Math.abs(out.equivalentIdUm - dEq)).toBeLessThan(0.02);
    }
  });

  it('achieves < 1e-8 round-trip consistency across atm, vacuum, and custom outlets', () => {
    const outletModes: OutletPressureMode[] = ['atm', 'vacuum', 'custom'];
    for (const outletMode of outletModes) {
      const base: CalculatorInputs = {
        ...DEFAULT_INPUTS,
        geometry: 'rectangular',
        gasId: 'He',
        lengthM: 4.5,
        widthUm: 95.6,
        depthUm: 465.6,
        filmUm: 0,
        ovenTempC: 60,
        outletMode,
        customOutletPressurePa: 50000,
        primaryLock: 'flow',
        outletFlowMlMin: 4.5,
      };

      const fromFlow = calculateGC(base);
      const fromPressure = calculateGC({
        ...base,
        primaryLock: 'pressure',
        inletPressureGaugePa: fromFlow.inletPressureGaugePa,
      });
      expect(relError(fromPressure.outletFlowNtpMlMin, fromFlow.outletFlowNtpMlMin)).toBeLessThan(1e-8);
      expect(relError(fromPressure.averageVelocityCmS, fromFlow.averageVelocityCmS)).toBeLessThan(1e-8);

      const fromVelocity = calculateGC({
        ...base,
        primaryLock: 'velocity',
        averageVelocityCmS: fromFlow.averageVelocityCmS,
      });
      expect(relError(fromVelocity.inletPressureAbsPa, fromFlow.inletPressureAbsPa)).toBeLessThan(1e-8);
      expect(relError(fromVelocity.outletFlowNtpMlMin, fromFlow.outletFlowNtpMlMin)).toBeLessThan(1e-8);
    }
  });

  it('is symmetric under swapping width and depth and applies 4-wall film thickness deduction', () => {
    const a = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      lengthM: 4.5,
      widthUm: 95.6,
      depthUm: 465.6,
      filmUm: 5,
    });
    const b = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      lengthM: 4.5,
      widthUm: 465.6,
      depthUm: 95.6,
      filmUm: 5,
    });

    expect(a.effectiveWidthUm).toBeCloseTo(85.6, 10);
    expect(a.effectiveDepthUm).toBeCloseTo(455.6, 10);
    expect(a.equivalentIdUm).toBeCloseTo(b.equivalentIdUm, 10);
    expect(a.inletPressureGaugePa).toBeCloseTo(b.inletPressureGaugePa, 8);
    expect(a.averageVelocityCmS).toBeCloseTo(b.averageVelocityCmS, 10);
    expect(a.holdupTimeMin).toBeCloseTo(b.holdupTimeMin!, 10);

    const tooThick = calculateGC({
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      widthUm: 95.6,
      depthUm: 465.6,
      filmUm: 50,
    });
    expect(tooThick.valid).toBe(false);
    expect(tooThick.errors).toContain('film_exceeds_channel');
  });
});
