import { useState } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-react';
import { REFERENCE_CONDITIONS, STD_ATM_PA, type PressureUnit, type ReferenceConditionId } from '../physics/constants';
import { fromPascals, getPressureUnitDecimals, getPressureUnitStep, toPascals } from '../physics/units';
import { SliderNumberField } from './SliderNumberField';
import type { Translations } from '../i18n/translations';

interface AdvancedSettingsDrawerProps {
  t: Translations;
  referenceCondition: ReferenceConditionId;
  ambientPressurePa: number;
  pressureUnit: PressureUnit;
  onChangeReference: (ref: ReferenceConditionId) => void;
  onChangeAmbientPa: (pa: number) => void;
}

export function AdvancedSettingsDrawer({
  t,
  referenceCondition,
  ambientPressurePa,
  pressureUnit,
  onChangeReference,
  onChangeAmbientPa,
}: AdvancedSettingsDrawerProps) {
  const [open, setOpen] = useState(false);
  const unitDecimals = getPressureUnitDecimals(pressureUnit);
  const unitStep = getPressureUnitStep(pressureUnit);

  return (
    <section className="card collapsible-card">
      <button
        type="button"
        className="collapsible-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="section-title-inline">
          <SlidersHorizontal size={16} />
          <span>{t.advancedSettings}</span>
        </span>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && (
        <div className="collapsible-body">
          <div className="adv-group">
            <div className="field-label">{t.referenceCondition}</div>
            <div className="segmented-grid two-col">
              {(['NTP', 'STP'] as const).map((refId) => {
                const spec = REFERENCE_CONDITIONS[refId];
                const isActive = referenceCondition === refId;
                return (
                  <button
                    key={refId}
                    type="button"
                    className={`seg-btn-card ${isActive ? 'active' : ''}`}
                    onClick={() => onChangeReference(refId)}
                  >
                    <span className="seg-btn-title">{spec.id}</span>
                    <span className="seg-btn-sub">
                      {refId === 'NTP' ? t.refNtpDesc : t.refStpDesc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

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
                onClick={() => onChangeAmbientPa(STD_ATM_PA)}
              >
                {t.seaLevelBtn}
              </button>
              <button
                type="button"
                className={`quick-chip ${Math.abs(ambientPressurePa - 85000) < 10 ? 'active' : ''}`}
                onClick={() => onChangeAmbientPa(85000)}
              >
                {t.plateauBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
