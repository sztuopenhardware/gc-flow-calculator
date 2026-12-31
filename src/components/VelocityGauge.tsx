import type { VelocityStatus } from '../physics/calculator';
import { formatFixed } from '../physics/units';
import type { Translations } from '../i18n/translations';

interface VelocityGaugeProps {
  t: Translations;
  velocityCmS: number;
  optimalRange: readonly [number, number];
  status: VelocityStatus;
  viscosityUPaS: number;
  ovenTempC: number;
}

export function VelocityGauge({
  t,
  velocityCmS,
  optimalRange,
  status,
  viscosityUPaS,
  ovenTempC,
}: VelocityGaugeProps) {
  const [optMin, optMax] = optimalRange;
  // Choose a comfortable visual scale that keeps the optimum zone centered
  const scaleMax = Math.max(80, Math.ceil((optMax * 1.8) / 10) * 10);
  const optStartPct = Math.max(0, Math.min(100, (optMin / scaleMax) * 100));
  const optWidthPct = Math.max(4, Math.min(100 - optStartPct, ((optMax - optMin) / scaleMax) * 100));
  const pointerPct = Math.max(0, Math.min(100, (Math.max(0, velocityCmS) / scaleMax) * 100));

  const statusText =
    status === 'optimal'
      ? t.velocityOptimal
      : status === 'low'
        ? t.velocityLow
        : status === 'high'
          ? t.velocityHigh
          : t.velocityNone;

  return (
    <div className="velocity-gauge">
      <div className="velocity-gauge-header">
        <div className="velocity-gauge-title">
          <span>{t.optimumVelocityRange}:</span>{' '}
          <strong className="mono">
            {optMin}–{optMax} cm/s
          </strong>
        </div>
        <span className={`status-pill status-${status}`}>{statusText}</span>
      </div>

      <div className="gauge-track" aria-hidden="true">
        <div
          className="gauge-optimal-zone"
          style={{ left: `${optStartPct}%`, width: `${optWidthPct}%` }}
        />
        {velocityCmS > 0 && (
          <div className={`gauge-marker marker-${status}`} style={{ left: `${pointerPct}%` }}>
            <span className="gauge-marker-dot" />
          </div>
        )}
      </div>

      <div className="gauge-footer">
        <span className="mono">0</span>
        <span className="gauge-viscosity">
          {t.viscosityAtTemp} ({formatFixed(ovenTempC, 0)} °C):{' '}
          <strong className="mono">{formatFixed(viscosityUPaS, 2)} µPa·s</strong>
        </span>
        <span className="mono">{scaleMax} cm/s</span>
      </div>
    </div>
  );
}
