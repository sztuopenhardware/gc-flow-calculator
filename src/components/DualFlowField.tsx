import { type CSSProperties, useEffect, useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { ntpToStp, stpToNtp } from '../physics/calculator';
import { formatFixed } from '../physics/units';

interface DualFlowFieldProps {
  idPrefix: string;
  label: string;
  subLabel?: string;
  ntpLabel: string;
  stpLabel: string;
  ntpUnit: string;
  stpUnit: string;
  ntpValue: number;
  stpValue: number;
  min: number;
  max: number;
  step: number;
  decimals: number;
  onChangeNtp: (value: number) => void;
  onChangeStp: (value: number) => void;
  locked: boolean;
  onToggleLock: () => void;
  lockTooltipActive: string;
  lockTooltipInactive: string;
  lockedBadgeLabel: string;
  disabled?: boolean;
}

export function DualFlowField({
  idPrefix,
  label,
  subLabel,
  ntpLabel,
  stpLabel,
  ntpUnit,
  stpUnit,
  ntpValue,
  stpValue,
  min,
  max,
  step,
  decimals,
  onChangeNtp,
  onChangeStp,
  locked,
  onToggleLock,
  lockTooltipActive,
  lockTooltipInactive,
  lockedBadgeLabel,
  disabled = false,
}: DualFlowFieldProps) {
  const [ntpFocused, setNtpFocused] = useState(false);
  const [stpFocused, setStpFocused] = useState(false);
  const [ntpDraft, setNtpDraft] = useState(() => formatFixed(ntpValue, decimals));
  const [stpDraft, setStpDraft] = useState(() => formatFixed(stpValue, decimals));

  useEffect(() => {
    if (!ntpFocused) {
      setNtpDraft(formatFixed(ntpValue, decimals));
    }
  }, [ntpValue, decimals, ntpFocused]);

  useEffect(() => {
    if (!stpFocused) {
      setStpDraft(formatFixed(stpValue, decimals));
    }
  }, [stpValue, decimals, stpFocused]);

  const handleNtpTextChange = (raw: string) => {
    setNtpDraft(raw);
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
      return;
    }
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) {
      const clamped = Math.max(0, parsed);
      setStpDraft(formatFixed(ntpToStp(clamped), decimals));
      onChangeNtp(clamped);
    }
  };

  const handleStpTextChange = (raw: string) => {
    setStpDraft(raw);
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
      return;
    }
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) {
      const clamped = Math.max(0, parsed);
      setNtpDraft(formatFixed(stpToNtp(clamped), decimals));
      onChangeStp(clamped);
    }
  };

  const handleNtpBlur = () => {
    setNtpFocused(false);
    const parsed = Number(ntpDraft.trim());
    if (ntpDraft.trim() !== '' && Number.isFinite(parsed)) {
      const clamped = Math.max(0, parsed);
      onChangeNtp(clamped);
      setNtpDraft(formatFixed(clamped, decimals));
    } else {
      setNtpDraft(formatFixed(ntpValue, decimals));
    }
  };

  const handleStpBlur = () => {
    setStpFocused(false);
    const parsed = Number(stpDraft.trim());
    if (stpDraft.trim() !== '' && Number.isFinite(parsed)) {
      const clamped = Math.max(0, parsed);
      onChangeStp(clamped);
      setStpDraft(formatFixed(clamped, decimals));
    } else {
      setStpDraft(formatFixed(stpValue, decimals));
    }
  };

  const clampedSliderValue = Number.isFinite(ntpValue) ? Math.min(max, Math.max(min, ntpValue)) : min;
  const sliderPercent = max > min ? ((clampedSliderValue - min) / (max - min)) * 100 : 0;

  return (
    <div className={`field-card ${locked ? 'field-card-locked' : ''}`}>
      <div className="field-header">
        <div className="field-label-wrap">
          <label htmlFor={`${idPrefix}-ntp`} className="field-label">
            {label}
          </label>
          {subLabel && <span className="field-sublabel">{subLabel}</span>}
          {locked && <span className="lock-badge">{lockedBadgeLabel}</span>}
        </div>

        <div className="field-controls-right">
          <button
            type="button"
            className={`lock-btn ${locked ? 'locked' : ''}`}
            onClick={onToggleLock}
            title={locked ? lockTooltipActive : lockTooltipInactive}
            aria-label={`${label}: ${locked ? lockTooltipActive : lockTooltipInactive}`}
            aria-pressed={locked}
          >
            {locked ? <Lock size={14} aria-hidden="true" /> : <Unlock size={14} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="dual-flow-inputs">
        <div className="dual-flow-col">
          <label htmlFor={`${idPrefix}-ntp`} className="dual-flow-tag">
            {ntpLabel}
          </label>
          <div className="number-input-wrap dual-input-wrap">
            <input
              id={`${idPrefix}-ntp`}
              type="text"
              inputMode="decimal"
              className="number-input"
              value={ntpDraft}
              disabled={disabled}
              onFocus={() => {
                setNtpFocused(true);
                setNtpDraft(formatFixed(ntpValue, decimals));
              }}
              onChange={(e) => handleNtpTextChange(e.target.value)}
              onBlur={handleNtpBlur}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                if (e.key === 'Enter') {
                  e.currentTarget.blur();
                }
              }}
            />
            <span className="input-unit">{ntpUnit}</span>
          </div>
        </div>

        <div className="dual-flow-col">
          <label htmlFor={`${idPrefix}-stp`} className="dual-flow-tag dual-flow-tag-stp">
            {stpLabel}
          </label>
          <div className="number-input-wrap dual-input-wrap">
            <input
              id={`${idPrefix}-stp`}
              type="text"
              inputMode="decimal"
              className="number-input"
              value={stpDraft}
              disabled={disabled}
              onFocus={() => {
                setStpFocused(true);
                setStpDraft(formatFixed(stpValue, decimals));
              }}
              onChange={(e) => handleStpTextChange(e.target.value)}
              onBlur={handleStpBlur}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return;
                if (e.key === 'Enter') {
                  e.currentTarget.blur();
                }
              }}
            />
            <span className="input-unit">{stpUnit}</span>
          </div>
        </div>
      </div>

      <div className="slider-wrap dual-flow-slider">
        <input
          type="range"
          className="range-slider"
          min={min}
          max={max}
          step={step}
          value={clampedSliderValue}
          disabled={disabled}
          aria-label={`${label} (${ntpLabel})`}
          aria-valuetext={`${formatFixed(clampedSliderValue, decimals)} ${ntpUnit} (${ntpLabel})`}
          onChange={(e) => {
            const nextNtp = Number(e.target.value);
            if (Number.isFinite(nextNtp)) {
              setNtpDraft(formatFixed(nextNtp, decimals));
              setStpDraft(formatFixed(ntpToStp(nextNtp), decimals));
              onChangeNtp(nextNtp);
            }
          }}
          style={{ '--slider-progress': `${sliderPercent}%` } as CSSProperties}
        />
        <div className="slider-bounds">
          <span>{min}</span>
          <span>
            {max} {ntpUnit} (NTP)
          </span>
        </div>
      </div>
    </div>
  );
}
