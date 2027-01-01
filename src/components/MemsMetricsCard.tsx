import { Ruler } from 'lucide-react';
import type { CalculatorOutputs } from '../physics/calculator';
import type { PressureUnit } from '../physics/constants';
import { formatFixed, fromPascals } from '../physics/units';
import type { Translations } from '../i18n/translations';

interface PressureFlowRatioBoxProps {
  t: Translations;
  outputs: CalculatorOutputs;
  pressureUnit: PressureUnit;
}

export function PressureFlowRatioBox({ t, outputs, pressureUnit }: PressureFlowRatioBoxProps) {
  const ratioDecimals = pressureUnit === 'bar' ? 4 : pressureUnit === 'psi' ? 3 : 2;
  const ratioNtp =
    outputs.valid && outputs.pressureFlowRatioNtpPaPerMlMin !== null
      ? fromPascals(outputs.pressureFlowRatioNtpPaPerMlMin, pressureUnit)
      : null;
  const ratioStp =
    outputs.valid && outputs.pressureFlowRatioStpPaPerSccm !== null
      ? fromPascals(outputs.pressureFlowRatioStpPaPerSccm, pressureUnit)
      : null;

  return (
    <div className="mems-ratio-tile">
      <span className="metric-tile-label">{t.memsPressureFlowRatio}</span>
      <div className="mems-ratio-values mono">
        <span className="total-chip" data-testid="mems-ratio-ntp">
          <strong>{ratioNtp !== null ? formatFixed(ratioNtp, ratioDecimals) : '—'}</strong>{' '}
          {pressureUnit}/(mL/min) <span className="total-chip-tag">NTP</span>
        </span>
        <span className="total-chip total-chip-stp" data-testid="mems-ratio-stp">
          <strong>{ratioStp !== null ? formatFixed(ratioStp, ratioDecimals) : '—'}</strong>{' '}
          {pressureUnit}/sccm <span className="total-chip-tag">STP</span>
        </span>
      </div>
    </div>
  );
}

interface MemsMetricsCardProps {
  t: Translations;
  outputs: CalculatorOutputs;
  pressureUnit: PressureUnit;
}

export function MemsMetricsCard({ t, outputs, pressureUnit }: MemsMetricsCardProps) {
  return (
    <section className="card mems-card" data-testid="mems-metrics-card">
      <div className="card-header-row">
        <h2 className="section-title">
          <Ruler size={17} aria-hidden="true" />
          <span>{t.memsCardTitle}</span>
        </h2>
        <span className="ref-pill mono">
          {outputs.valid
            ? `${formatFixed(outputs.effectiveWidthUm, 1)} × ${formatFixed(outputs.effectiveDepthUm, 1)} µm`
            : '—'}
        </span>
      </div>

      <div className="mems-metrics-grid">
        <div className="metric-tile">
          <span className="metric-tile-label">{t.memsEquivId}</span>
          <span className="metric-tile-value mono" data-testid="mems-deq">
            {outputs.valid ? formatFixed(outputs.equivalentIdUm, 2) : '—'}
            <span className="metric-tile-unit">µm</span>
          </span>
          <span className="metric-tile-sub mono">
            {outputs.valid ? `(${formatFixed(outputs.equivalentIdUm / 1000, 4)} mm)` : '—'}
          </span>
        </div>

        <div className="metric-tile">
          <span className="metric-tile-label">{t.memsAspectRatio}</span>
          <span className="metric-tile-value mono" data-testid="mems-aspect">
            {outputs.valid ? formatFixed(outputs.aspectRatioHW, 2) : '—'}
            <span className="metric-tile-unit">: 1</span>
          </span>
          <span className="metric-tile-sub">
            {outputs.valid ? t.memsEffectiveSection : '—'}
          </span>
        </div>
      </div>

      <PressureFlowRatioBox t={t} outputs={outputs} pressureUnit={pressureUnit} />
    </section>
  );
}
