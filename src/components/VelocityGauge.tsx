import type { VelocityStatus } from '../physics/calculator';
import { formatFixed } from '../physics/units';
import type { Translations } from '../i18n/translations';

interface VelocityGaugeProps {
  t: Translations;
  velocityCmS: number;
  optimalPointCmS: number;
  optimalRange: readonly [number, number];
  status: VelocityStatus;
  viscosityUPaS: number;
  ovenTempC: number;
}

export function VelocityGauge({
  t,
  velocityCmS,
  optimalPointCmS,
  optimalRange,
  status,
  viscosityUPaS,
  ovenTempC,
}: VelocityGaugeProps) {
  const [optMin, optMax] = optimalRange;
  // Choose a comfortable visual scale that keeps the optimum zone visible across heavy/light gases
  const scaleMax = Math.max(40, Math.ceil((optMax * 1.8) / 10) * 10);
  const optStartPct = Math.max(0, Math.min(100, (optMin / scaleMax) * 100));
  const optWidthPct = Math.max(4, Math.min(100 - optStartPct, ((optMax - optMin) / scaleMax) * 100));
  const optPointPct = Math.max(0, Math.min(100, (optimalPointCmS / scaleMax) * 100));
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
          {Number.isFinite(optimalPointCmS) && optimalPointCmS > 0 && (
            <span className="velocity-opt-point mono">
              {t.optimumPointShort}: {formatFixed(optimalPointCmS, 1)} cm/s
            </span>
          )}
        </div>
        <span className={`status-pill status-${status}`}>{statusText}</span>
      </div>

      <div className="gauge-track" aria-hidden="true">
        <div
          className="gauge-optimal-zone"
          style={{ left: `${optStartPct}%`, width: `${optWidthPct}%` }}
        />
        {Number.isFinite(optimalPointCmS) && optimalPointCmS > 0 && (
          <div className="gauge-opt-tick" style={{ left: `${optPointPct}%` }} />
        )}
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
