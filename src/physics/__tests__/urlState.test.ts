import { describe, expect, it } from 'vitest';
import { DEFAULT_INPUTS, type CalculatorInputs } from '../calculator';
import { decodeStateFromSearchParams, encodeStateToSearchParams } from '../urlState';

describe('URL state serialization', () => {
  it('round-trips full calculator state and language', () => {
    const custom: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      gasId: 'ArMe',
      lengthM: 60,
      idUm: 320,
      filmUm: 0.5,
      ovenTempC: 185,
      pressureUnit: 'kPa',
      referenceCondition: 'STP',
      ambientPressurePa: 85000,
      outletMode: 'custom',
      customOutletPressurePa: 120000,
      primaryLock: 'velocity',
      averageVelocityCmS: 18.5,
      splitLock: 'ventFlow',
      splitVentFlowMlMin: 42.5,
      inletTempC: 280,
      linerVolumeUl: 400,
    };

    const params = encodeStateToSearchParams(custom, 'en');
    const decoded = decodeStateFromSearchParams(params.toString(), 'zh');

    expect(decoded.lang).toBe('en');
    expect(decoded.inputs.gasId).toBe('ArMe');
    expect(decoded.inputs.lengthM).toBe(60);
    expect(decoded.inputs.idUm).toBe(320);
    expect(decoded.inputs.filmUm).toBe(0.5);
    expect(decoded.inputs.ovenTempC).toBe(185);
    expect(decoded.inputs.pressureUnit).toBe('kPa');
    expect(decoded.inputs.referenceCondition).toBe('STP');
    expect(decoded.inputs.ambientPressurePa).toBe(85000);
    expect(decoded.inputs.outletMode).toBe('custom');
    expect(decoded.inputs.customOutletPressurePa).toBe(120000);
    expect(decoded.inputs.primaryLock).toBe('velocity');
    expect(decoded.inputs.averageVelocityCmS).toBe(18.5);
    expect(decoded.inputs.splitLock).toBe('ventFlow');
    expect(decoded.inputs.splitVentFlowMlMin).toBe(42.5);
    expect(decoded.inputs.inletTempC).toBe(280);
    expect(decoded.inputs.linerVolumeUl).toBe(400);
  });

  it('gracefully falls back on corrupted or partial query parameters', () => {
    const decoded = decodeStateFromSearchParams(
      '?lang=jp&gas=Xe&L=abc&id=-5&u=mmHg&lock=invalid&ref=XYZ&T=150',
      'zh',
    );
    expect(decoded.lang).toBe('zh');
    expect(decoded.inputs.gasId).toBe(DEFAULT_INPUTS.gasId);
    expect(decoded.inputs.lengthM).toBe(DEFAULT_INPUTS.lengthM);
    expect(decoded.inputs.idUm).toBe(DEFAULT_INPUTS.idUm);
    expect(decoded.inputs.pressureUnit).toBe(DEFAULT_INPUTS.pressureUnit);
    expect(decoded.inputs.primaryLock).toBe(DEFAULT_INPUTS.primaryLock);
    expect(decoded.inputs.referenceCondition).toBe(DEFAULT_INPUTS.referenceCondition);
    expect(decoded.inputs.ovenTempC).toBe(150);
  });
});
