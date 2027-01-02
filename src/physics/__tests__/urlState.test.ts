import { describe, expect, it } from 'vitest';
import { DEFAULT_INPUTS, stpToNtp, type CalculatorInputs } from '../calculator';
import { decodeStateFromSearchParams, encodeStateToSearchParams } from '../urlState';

describe('URL state serialization', () => {
  it('round-trips full calculator state and language without redundant ref param', () => {
    const custom: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      gasId: 'ArMe',
      lengthM: 60,
      idUm: 320,
      filmUm: 0.5,
      ovenTempC: 185,
      pressureUnit: 'kPa',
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
    expect(params.has('ref')).toBe(false);
    expect(params.has('geo')).toBe(false);
    expect(params.has('sp')).toBe(false);

    const decoded = decodeStateFromSearchParams(params.toString(), 'zh');

    expect(decoded.lang).toBe('en');
    expect(decoded.inputs.gasId).toBe('ArMe');
    expect(decoded.inputs.stationaryPhase).toBe('cp-sil-5-cb');
    expect(decoded.inputs.lengthM).toBe(60);
    expect(decoded.inputs.idUm).toBe(320);
    expect(decoded.inputs.filmUm).toBe(0.5);
    expect(decoded.inputs.ovenTempC).toBe(185);
    expect(decoded.inputs.pressureUnit).toBe('kPa');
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

  it('converts legacy ref=STP flow query params into canonical NTP', () => {
    const decoded = decodeStateFromSearchParams(
      '?ref=STP&lock=flow&F=1&slock=ventFlow&sv=18.323',
      'zh',
    );
    expect(decoded.inputs.outletFlowMlMin).toBeCloseTo(stpToNtp(1), 8);
    expect(decoded.inputs.splitVentFlowMlMin).toBeCloseTo(stpToNtp(18.323), 8);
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
    expect(decoded.inputs.outletFlowMlMin).toBe(DEFAULT_INPUTS.outletFlowMlMin);
    expect(decoded.inputs.ovenTempC).toBe(150);
  });

  it('round-trips rectangular MEMS geometry parameters cleanly', () => {
    const mems: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      lengthM: 4.5,
      widthUm: 95.6,
      depthUm: 465.6,
      filmUm: 0,
      ovenTempC: 60,
      pressureUnit: 'kPa',
      outletFlowMlMin: 4.912,
    };

    const params = encodeStateToSearchParams(mems, 'zh');
    expect(params.get('geo')).toBe('rect');
    expect(params.get('w')).toBe('95.6');
    expect(params.get('h')).toBe('465.6');
    expect(params.has('id')).toBe(false);

    const decoded = decodeStateFromSearchParams(params.toString(), 'en');
    expect(decoded.inputs.geometry).toBe('rectangular');
    expect(decoded.inputs.lengthM).toBe(4.5);
    expect(decoded.inputs.widthUm).toBe(95.6);
    expect(decoded.inputs.depthUm).toBe(465.6);
    expect(decoded.inputs.filmUm).toBe(0);
    expect(decoded.inputs.ovenTempC).toBe(60);
    expect(decoded.inputs.pressureUnit).toBe('kPa');
  });

  it('encodes and decodes PoraPLOT U stationary phase via sp=ppu and defaults legacy URLs to CP-Sil 5 CB', () => {
    const legacy = decodeStateFromSearchParams('?geo=rect&L=4&w=73&h=500&df=1.8', 'zh');
    expect(legacy.inputs.stationaryPhase).toBe('cp-sil-5-cb');

    const ppu: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      lengthM: 2.5,
      widthUm: 120,
      depthUm: 500,
      filmUm: 13.0,
      stationaryPhase: 'poraplot-u',
      ovenTempC: 60,
    };
    const params = encodeStateToSearchParams(ppu, 'zh');
    expect(params.get('sp')).toBe('ppu');

    const decoded = decodeStateFromSearchParams(params.toString(), 'zh');
    expect(decoded.inputs.stationaryPhase).toBe('poraplot-u');
    expect(decoded.inputs.filmUm).toBe(13);

    const ppuNoDf = decodeStateFromSearchParams('?geo=rect&sp=ppu', 'zh');
    expect(ppuNoDf.inputs.stationaryPhase).toBe('poraplot-u');
    expect(ppuNoDf.inputs.filmUm).toBe(13);
  });
});
