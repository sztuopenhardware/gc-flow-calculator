import { type CSSProperties, type ReactNode, useEffect, useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { formatFixed } from '../physics/units';

interface SliderNumberFieldProps {
  id: string;
  label: string;
  subLabel?: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  decimals: number;
  onChange: (value: number) => void;
  prefix?: string;
  showSlider?: boolean;
  /** Optional explicit lock state for coupled parameters */
  lockable?: boolean;
  locked?: boolean;
  onToggleLock?: () => void;
  lockTooltipActive?: string;
  lockTooltipInactive?: string;
  lockedBadgeLabel?: string;
  secondaryReadout?: string;
  headerControl?: ReactNode;
  disabled?: boolean;
}

export function SliderNumberField({
  id,
  label,
  subLabel,
  unit,
  value,
  min,
  max,
  step,
  decimals,
  onChange,
  prefix,
  showSlider = true,
  lockable = false,
  locked = false,
  onToggleLock,
  lockTooltipActive,
  lockTooltipInactive,
  lockedBadgeLabel,
  secondaryReadout,
  headerControl,
  disabled = false,
}: SliderNumberFieldProps) {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(() => formatFixed(value, decimals));

  useEffect(() => {
    if (!focused) {
      setDraft(formatFixed(value, decimals));
    }
  }, [value, decimals, focused]);

  const handleTextChange = (raw: string) => {
    setDraft(raw);
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
      return;
    }
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) {
      onChange(parsed);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = Number(draft.trim());
    if (draft.trim() !== '' && Number.isFinite(parsed)) {
      onChange(parsed);
      setDraft(formatFixed(parsed, decimals));
    } else {
      setDraft(formatFixed(value, decimals));
    }
  };

  const clampedSliderValue = Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
  const sliderPercent = max > min ? ((clampedSliderValue - min) / (max - min)) * 100 : 0;

  return (
    <div className={`field-card ${lockable && locked ? 'field-card-locked' : ''}`}>
      <div className="field-header">
        <div className="field-label-wrap">
          <label htmlFor={id} className="field-label">
            {label}
          </label>
          {subLabel && <span className="field-sublabel">{subLabel}</span>}
          {lockable && locked && lockedBadgeLabel && (
            <span className="lock-badge">{lockedBadgeLabel}</span>
          )}
        </div>

        <div className="field-controls-right">
          {headerControl}
          {secondaryReadout && <span className="field-secondary">{secondaryReadout}</span>}
          {lockable && (
            <button
              type="button"
              className={`lock-btn ${locked ? 'locked' : ''}`}
              onClick={onToggleLock}
              title={locked ? lockTooltipActive : lockTooltipInactive}
              aria-label={`${label}: ${locked ? (lockTooltipActive ?? '') : (lockTooltipInactive ?? '')}`}
              aria-pressed={locked}
            >
              {locked ? <Lock size={14} aria-hidden="true" /> : <Unlock size={14} aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>

      <div className={`field-body ${showSlider ? 'with-slider' : ''}`}>
        {showSlider && (
          <div className="slider-wrap">
            <input
              type="range"
              className="range-slider"
              min={min}
              max={max}
              step={step}
              value={clampedSliderValue}
              disabled={disabled}
              aria-label={label}
              aria-valuetext={
                unit ? `${formatFixed(clampedSliderValue, decimals)} ${unit}` : formatFixed(clampedSliderValue, decimals)
              }
              onChange={(e) => {
                const next = Number(e.target.value);
                if (Number.isFinite(next)) {
                  setDraft(formatFixed(next, decimals));
                  onChange(next);
                }
              }}
              style={{ '--slider-progress': `${sliderPercent}%` } as CSSProperties}
            />
            <div className="slider-bounds">
              <span>{min}</span>
              <span>{max}</span>
            </div>
          </div>
        )}

        <div className="number-input-wrap">
          {prefix && <span className="input-prefix">{prefix}</span>}
          <input
            id={id}
            type="text"
            inputMode="decimal"
            className="number-input"
            value={draft}
            disabled={disabled}
            onFocus={() => {
              setFocused(true);
              setDraft(formatFixed(value, decimals));
            }}
            onChange={(e) => handleTextChange(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              }
            }}
          />
          {unit && <span className="input-unit">{unit}</span>}
        </div>
      </div>
    </div>
  );
}
