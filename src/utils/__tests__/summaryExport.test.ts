import { describe, expect, it } from 'vitest';
import { DEFAULT_INPUTS, calculateGC, type CalculatorInputs } from '../../physics/calculator';
import { formatFixed } from '../../physics/units';
import { TRANSLATIONS } from '../../i18n/translations';
import {
  DEFAULT_MEMS_SUMMARY_ORDER,
  applySummaryOrder,
  buildSummaryModel,
  isDefaultOrder,
  reorderKeys,
} from '../summaryExport';

describe('buildSummaryModel', () => {
  it('builds exact 9-item single-line MEMS summary using effective dims and STP mL/min only', () => {
    const inputs: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 4,
      widthUm: 73,
      depthUm: 500,
      filmUm: 1.8,
      ovenTempC: 60,
      pressureUnit: 'kPa',
      outletMode: 'atm',
      primaryLock: 'pressure',
      inletPressureGaugePa: 100_000,
    };
    const outputs = calculateGC(inputs);
    const model = buildSummaryModel(inputs, outputs, TRANSLATIONS.zh);

    expect(model.valid).toBe(true);
    expect(model.shortRefBadge).toBe('STP 0 °C · CP-Sil 5 CB');
    expect(model.refBadge).toBe('STP 0 °C · 101.325 kPa · CP-Sil 5 CB');
    expect(model.items.map((item) => item.key)).toEqual([
      'gas',
      'ovenTemp',
      'inletPressure',
      'outletFlowStp',
      'length',
      'width',
      'depth',
      'film',
      'equivId',
    ]);

    const flow = model.items.find((i) => i.key === 'outletFlowStp')!;
    expect(flow.label).toBe('流量');
    expect(flow.value).toBe(formatFixed(outputs.outletFlowStpMlMin, 3));
    expect(flow.unit).toBe('mL/min');

    // Ensure NTP never appears and no subtext exists
    expect(model.refBadge).not.toContain('NTP');
    expect(model.shortRefBadge).not.toContain('NTP');
    for (const item of model.items) {
      expect(item.label).not.toContain('NTP');
      expect(item.unit ?? '').not.toContain('NTP');
      expect('subtext' in item).toBe(false);
    }

    const width = model.items.find((i) => i.key === 'width')!;
    const depth = model.items.find((i) => i.key === 'depth')!;
    const equivId = model.items.find((i) => i.key === 'equivId')!;

    expect(width.label).toBe('有效宽');
    expect(width.value).toBe('69.4');
    expect(width.unit).toBe('µm');
    expect(depth.label).toBe('有效深');
    expect(depth.value).toBe('496.4');
    expect(depth.unit).toBe('µm');
    expect(equivId.label).toBe('等效ID');
    expect(equivId.value).toBe(formatFixed(outputs.equivalentIdUm, 2));
    expect(model.filename).toBe('GC-MEMS-He-60C-100kPa-4m.png');
  });

  it('uses nominal labels and values when film thickness is zero', () => {
    const inputs: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      widthUm: 130,
      depthUm: 500,
      filmUm: 0,
      lengthM: 4,
      ovenTempC: 60,
      pressureUnit: 'kPa',
      primaryLock: 'pressure',
      inletPressureGaugePa: 100_000,
    };
    const outputs = calculateGC(inputs);
    const model = buildSummaryModel(inputs, outputs, TRANSLATIONS.zh);

    expect(model.shortRefBadge).toBe('STP 0 °C');
    expect(model.refBadge).toBe('STP 0 °C · 101.325 kPa');
    expect(model.items.find((i) => i.key === 'width')).toMatchObject({
      label: '宽度',
      value: '130.0',
      unit: 'µm',
    });
    expect(model.items.find((i) => i.key === 'depth')).toMatchObject({
      label: '深度',
      value: '500.0',
      unit: 'µm',
    });
  });

  it('builds 7-item Circular Capillary summary switching between effective and nominal ID', () => {
    const coatedInputs: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      geometry: 'circular',
      gasId: 'He',
      lengthM: 10,
      idUm: 150,
      filmUm: 2.0,
      ovenTempC: 60,
      pressureUnit: 'kPa',
      primaryLock: 'pressure',
      inletPressureGaugePa: 180_000,
    };
    const coatedModel = buildSummaryModel(
      coatedInputs,
      calculateGC(coatedInputs),
      TRANSLATIONS.zh,
    );

    expect(coatedModel.valid).toBe(true);
    expect(coatedModel.items.map((item) => item.key)).toEqual([
      'gas',
      'ovenTemp',
      'inletPressure',
      'outletFlowStp',
      'length',
      'id',
      'film',
    ]);
    expect(coatedModel.items.find((i) => i.key === 'id')).toMatchObject({
      label: '有效ID',
      value: '146.00',
      unit: 'µm',
    });
    expect(coatedModel.filename).toBe('GC-Capillary-He-60C-180kPa-10m.png');

    const bareInputs: CalculatorInputs = { ...coatedInputs, filmUm: 0 };
    const bareModel = buildSummaryModel(
      bareInputs,
      calculateGC(bareInputs),
      TRANSLATIONS.zh,
    );
    expect(bareModel.items.find((i) => i.key === 'id')).toMatchObject({
      label: '内径',
      value: '150.0',
      unit: 'µm',
    });
  });

  it('switches compact labels and badges cleanly to English', () => {
    const inputs: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'ArMe',
      lengthM: 4,
      widthUm: 73,
      depthUm: 500,
      filmUm: 1.8,
      ovenTempC: 60,
      outletMode: 'vacuum',
      pressureUnit: 'kPa',
      primaryLock: 'pressure',
      inletPressureGaugePa: 100_000,
    };
    const model = buildSummaryModel(inputs, calculateGC(inputs), TRANSLATIONS.en);

    expect(model.title).toBe('MEMS Summary');
    expect(model.refBadge).toBe('STP 0 °C · 101.325 kPa · Vacuum · CP-Sil 5 CB');
    expect(model.shortRefBadge).toBe('STP 0 °C · Vacuum · CP-Sil 5 CB');
    expect(model.items.find((i) => i.key === 'outletFlowStp')?.label).toBe('Flow');
    expect(model.items.find((i) => i.key === 'width')?.label).toBe('Eff.W');
    expect(model.items.find((i) => i.key === 'depth')?.label).toBe('Eff.H');
    expect(model.items.find((i) => i.key === 'equivId')?.label).toBe('d_eq');
    expect(model.filename).toBe('GC-MEMS-ArCH4-60C-100kPa-4m.png');
  });

  it('masks computed values and film-adjusted dims with em dash when invalid', () => {
    const inputs: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      widthUm: 73,
      depthUm: 500,
      filmUm: 40,
      lengthM: 4,
      ovenTempC: 60,
      pressureUnit: 'kPa',
      primaryLock: 'pressure',
      inletPressureGaugePa: 100_000,
    };
    const model = buildSummaryModel(inputs, calculateGC(inputs), TRANSLATIONS.zh);

    expect(model.valid).toBe(false);
    expect(model.items.find((i) => i.key === 'inletPressure')?.value).toBe('—');
    expect(model.items.find((i) => i.key === 'outletFlowStp')?.value).toBe('—');
    expect(model.items.find((i) => i.key === 'equivId')?.value).toBe('—');
    expect(model.items.find((i) => i.key === 'width')?.value).toBe('—');
    expect(model.items.find((i) => i.key === 'depth')?.value).toBe('—');
  });

  it('reorders keys accurately and ignores no-op or out-of-bounds moves', () => {
    const base = ['a', 'b', 'c', 'd'];
    expect(reorderKeys(base, 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(reorderKeys(base, 3, 1)).toEqual(['a', 'd', 'b', 'c']);
    expect(reorderKeys(base, 1, 1)).toEqual(['a', 'b', 'c', 'd']);
    expect(reorderKeys(base, -1, 2)).toEqual(['a', 'b', 'c', 'd']);
    expect(reorderKeys(base, 0, 10)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('applies custom order in buildSummaryModel, deduplicating and appending missing keys', () => {
    const inputs: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 4,
      widthUm: 73,
      depthUm: 500,
      filmUm: 1.8,
      ovenTempC: 60,
      pressureUnit: 'kPa',
      primaryLock: 'pressure',
      inletPressureGaugePa: 100_000,
    };
    const customOrder = ['equivId', 'outletFlowStp', 'unknownKey', 'equivId', 'gas'];
    const model = buildSummaryModel(inputs, calculateGC(inputs), TRANSLATIONS.zh, customOrder);

    expect(model.items.map((item) => item.key)).toEqual([
      'equivId',
      'outletFlowStp',
      'gas',
      'ovenTemp',
      'inletPressure',
      'length',
      'width',
      'depth',
      'film',
    ]);
    expect(isDefaultOrder(model.items.map((i) => i.key), DEFAULT_MEMS_SUMMARY_ORDER)).toBe(false);
    expect(isDefaultOrder(DEFAULT_MEMS_SUMMARY_ORDER, DEFAULT_MEMS_SUMMARY_ORDER)).toBe(true);

    const applied = applySummaryOrder(model.items, undefined);
    expect(applied.map((i) => i.key)).toEqual(model.items.map((i) => i.key));
  });

  it('displays PoraPLOT U in header badges when film thickness is positive', () => {
    const inputs: CalculatorInputs = {
      ...DEFAULT_INPUTS,
      geometry: 'rectangular',
      gasId: 'He',
      lengthM: 2.5,
      widthUm: 120,
      depthUm: 500,
      filmUm: 13.0,
      stationaryPhase: 'poraplot-u',
      ovenTempC: 60,
      pressureUnit: 'kPa',
      primaryLock: 'pressure',
      inletPressureGaugePa: 100_000,
    };
    const model = buildSummaryModel(inputs, calculateGC(inputs), TRANSLATIONS.zh);
    expect(model.shortRefBadge).toBe('STP 0 °C · PoraPLOT U');
    expect(model.refBadge).toBe('STP 0 °C · 101.325 kPa · PoraPLOT U');
  });
});
