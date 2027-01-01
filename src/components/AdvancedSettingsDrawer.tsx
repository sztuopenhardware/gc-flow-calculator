import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { STD_ATM_PA, type PressureUnit } from '../physics/constants';
import { fromPascals, getPressureUnitDecimals, getPressureUnitStep, toPascals } from '../physics/units';
import { SliderNumberField } from './SliderNumberField';
import type { Translations } from '../i18n/translations';

interface AdvancedSettingsDrawerProps {
  t: Translations;
  ambientPressurePa: number;
  pressureUnit: PressureUnit;
  onChangeAmbientPa: (pa: number) => void;
}

export function AdvancedSettingsDrawer({
  t,
  ambientPressurePa,
  pressureUnit,
  onChangeAmbientPa,
}: AdvancedSettingsDrawerProps) {
  const unitDecimals = getPressureUnitDecimals(pressureUnit);
  const unitStep = getPressureUnitStep(pressureUnit);

  return (
    <details className="card collapsible-card">
      <summary className="collapsible-trigger">
        <span className="section-title-inline">
          <SlidersHorizontal size={16} aria-hidden="true" />
          <span>{t.advancedSettings}</span>
        </span>
        <ChevronDown size={18} className="disclosure-chevron" aria-hidden="true" />
      </summary>

      <div className="collapsible-body">
        <div className="adv-group">
          <SliderNumberField
            id="ambient-pressure"
            label={t.ambientPressure}
            unit={pressureUnit}
            value={fromPascals(ambientPressurePa, pressureUnit)}
            min={Number(fromPascals(50000, pressureUnit).toFixed(unitDecimals))}
            max={Number(fromPascals(115000, pressureUnit).toFixed(unitDecimals))}
            step={unitStep}
            decimals={unitDecimals}
            showSlider={false}
            onChange={(val) => onChangeAmbientPa(Math.max(1000, toPascals(val, pressureUnit)))}
          />
          <div className="quick-chip-row">
            <button
              type="button"
              className={`quick-chip ${Math.abs(ambientPressurePa - STD_ATM_PA) < 10 ? 'active' : ''}`}
              aria-pressed={Math.abs(ambientPressurePa - STD_ATM_PA) < 10}
              onClick={() => onChangeAmbientPa(STD_ATM_PA)}
            >
              {t.seaLevelBtn}
            </button>
            <button
              type="button"
              className={`quick-chip ${Math.abs(ambientPressurePa - 85000) < 10 ? 'active' : ''}`}
              aria-pressed={Math.abs(ambientPressurePa - 85000) < 10}
              onClick={() => onChangeAmbientPa(85000)}
            >
              {t.plateauBtn}
            </button>
          </div>
        </div>
      </div>
    </details>
  );
}
