import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, AlertTriangle, Clock, Flame, GitBranch, Wind } from 'lucide-react';
import {
  DEFAULT_INPUTS,
  calculateGC,
  stpToNtp,
  type CalculatorInputs,
  type OutletPressureMode,
  type PrimaryLockMode,
  type SplitLockMode,
} from './physics/calculator';
import { RANGES, type ColumnPreset, type PressureUnit } from './physics/constants';
import { GASES, GAS_ORDER, type GasId } from './physics/gases';
import {
  PRESSURE_UNITS,
  formatDurationMinutesSeconds,
  formatFixed,
  fromPascals,
  getPressureUnitDecimals,
  getPressureUnitStep,
  toPascals,
} from './physics/units';
import {
  decodeStateFromSearchParams,
  encodeStateToSearchParams,
  type Language,
} from './physics/urlState';
import { TRANSLATIONS, detectDefaultLanguage } from './i18n/translations';
import { HeaderBar } from './components/HeaderBar';
import { ColumnPresetsBar } from './components/ColumnPresetsBar';
import { SliderNumberField } from './components/SliderNumberField';
import { DualFlowField } from './components/DualFlowField';
import { VelocityGauge } from './components/VelocityGauge';
import { AdvancedSettingsDrawer } from './components/AdvancedSettingsDrawer';
import { FormulaReferenceCard } from './components/FormulaReferenceCard';

function getInitialState() {
  const defaultLang = detectDefaultLanguage();
  if (typeof window === 'undefined') {
    return { inputs: DEFAULT_INPUTS, lang: defaultLang };
  }
  return decodeStateFromSearchParams(window.location.search, defaultLang);
}

export function App() {
  const initial = useMemo(() => getInitialState(), []);
  const [inputs, setInputs] = useState<CalculatorInputs>(initial.inputs);
  const [lang, setLang] = useState<Language>(initial.lang);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[lang];
  const outputs = useMemo(() => calculateGC(inputs), [inputs]);

  // Keep HTML lang attribute & title in sync
  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t.appTitle;
  }, [lang, t.appTitle]);

  // Debounced URL query sync so sharing the address bar preserves full state
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = encodeStateToSearchParams(inputs, lang);
      const nextUrl = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
      window.history.replaceState(null, '', nextUrl);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [inputs, lang]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const unitDecimals = getPressureUnitDecimals(inputs.pressureUnit);
  const unitStep = getPressureUnitStep(inputs.pressureUnit);

  const pressureGaugeDisplay = outputs.valid
    ? fromPascals(outputs.inletPressureGaugePa, inputs.pressureUnit)
    : fromPascals(inputs.inletPressureGaugePa, inputs.pressureUnit);
  const pressureAbsDisplay = fromPascals(outputs.inletPressureAbsPa, inputs.pressureUnit);
  const outletAbsDisplay = fromPascals(outputs.outletPressureAbsPa, inputs.pressureUnit);

  const pressureSliderMax = Number(
    fromPascals(RANGES.inletPressureGaugePa.max, inputs.pressureUnit).toFixed(unitDecimals),
  );
  const effectivePressureSliderMax = Math.max(
    pressureSliderMax,
    Math.ceil(Math.max(0, pressureGaugeDisplay) / 10) * 10 || pressureSliderMax,
  );

  // Switch primary lock cleanly by snapping all three stored primary values to current outputs
  const handleSelectPrimaryLock = useCallback(
    (nextLock: PrimaryLockMode) => {
      setInputs((prev) => {
        const currentOut = calculateGC(prev);
        if (!currentOut.valid) {
          return { ...prev, primaryLock: nextLock };
        }
        return {
          ...prev,
          primaryLock: nextLock,
          inletPressureGaugePa: currentOut.inletPressureGaugePa,
          outletFlowMlMin: currentOut.outletFlowNtpMlMin,
          averageVelocityCmS: currentOut.averageVelocityCmS,
        };
      });
    },
    [],
  );

  const handleEditPressureGauge = useCallback(
    (displayVal: number) => {
      const pa = toPascals(displayVal, inputs.pressureUnit);
      setInputs((prev) => ({
        ...prev,
        primaryLock: 'pressure',
        inletPressureGaugePa: pa,
      }));
    },
    [inputs.pressureUnit],
  );

  const handleEditFlowNtp = useCallback((flowNtpMlMin: number) => {
    setInputs((prev) => ({
      ...prev,
      primaryLock: 'flow',
      outletFlowMlMin: Math.max(0, flowNtpMlMin),
    }));
  }, []);

  const handleEditFlowStp = useCallback((flowStpSccm: number) => {
    setInputs((prev) => ({
      ...prev,
      primaryLock: 'flow',
      outletFlowMlMin: Math.max(0, stpToNtp(flowStpSccm)),
    }));
  }, []);

  const handleEditVelocity = useCallback((velCmS: number) => {
    setInputs((prev) => ({
      ...prev,
      primaryLock: 'velocity',
      averageVelocityCmS: Math.max(0, velCmS),
    }));
  }, []);

  const handleSelectSplitLock = useCallback((nextLock: SplitLockMode) => {
    setInputs((prev) => {
      const currentOut = calculateGC(prev);
      return {
        ...prev,
        splitLock: nextLock,
        splitRatio: currentOut.splitRatio,
        splitVentFlowMlMin: currentOut.splitVentFlowNtpMlMin,
      };
    });
  }, []);

  const handleEditSplitRatio = useCallback((ratio: number) => {
    setInputs((prev) => ({
      ...prev,
      splitLock: 'ratio',
      splitRatio: Math.max(0, ratio),
    }));
  }, []);

  const handleEditSplitVentFlowNtp = useCallback((ventNtpMlMin: number) => {
    setInputs((prev) => ({
      ...prev,
      splitLock: 'ventFlow',
      splitVentFlowMlMin: Math.max(0, ventNtpMlMin),
    }));
  }, []);

  const handleEditSplitVentFlowStp = useCallback((ventStpSccm: number) => {
    setInputs((prev) => ({
      ...prev,
      splitLock: 'ventFlow',
      splitVentFlowMlMin: Math.max(0, stpToNtp(ventStpSccm)),
    }));
  }, []);

  const handleSelectPreset = useCallback((preset: ColumnPreset) => {
    setInputs((prev) => ({
      ...prev,
      lengthM: preset.lengthM,
      idUm: preset.idUm,
      filmUm: preset.filmUm,
    }));
  }, []);

  const handleOutletModeChange = useCallback((mode: OutletPressureMode) => {
    setInputs((prev) => ({
      ...prev,
      outletMode: mode,
      customOutletPressurePa:
        mode === 'custom' && prev.outletMode === 'atm'
          ? prev.ambientPressurePa
          : prev.customOutletPressurePa,
    }));
  }, []);

  const handleUnitChange = useCallback((unit: PressureUnit) => {
    setInputs((prev) => ({ ...prev, pressureUnit: unit }));
  }, []);

  const handleAmbientChange = useCallback((nextAmbientPa: number) => {
    setInputs((prev) => {
      // Preserve physical absolute inlet pressure if locked to gauge pressure
      if (prev.primaryLock === 'pressure') {
        const currentAbsPa = prev.ambientPressurePa + prev.inletPressureGaugePa;
        return {
          ...prev,
          ambientPressurePa: nextAmbientPa,
          inletPressureGaugePa: currentAbsPa - nextAmbientPa,
        };
      }
      return { ...prev, ambientPressurePa: nextAmbientPa };
    });
  }, []);

  const handleCopyShareLink = useCallback(async () => {
    const params = encodeStateToSearchParams(inputs, lang);
    const shareUrl = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
  }, [inputs, lang]);

  const handleReset = useCallback(() => {
    setInputs(DEFAULT_INPUTS);
  }, []);

  const effectiveIdLabel = outputs.valid
    ? `${t.effectiveDiameterHint}: ${formatFixed(outputs.effectiveIdUm, 2)} µm`
    : undefined;

  return (
    <div className="page-shell">
      <div className="app-container">
        <HeaderBar
          t={t}
          copied={copied}
          onToggleLanguage={() => setLang((prev) => (prev === 'zh' ? 'en' : 'zh'))}
          onCopyShareLink={handleCopyShareLink}
          onReset={handleReset}
        />

        <ColumnPresetsBar
          t={t}
          lengthM={inputs.lengthM}
          idUm={inputs.idUm}
          filmUm={inputs.filmUm}
          onSelect={handleSelectPreset}
        />

        {outputs.errors.length > 0 && (
          <div className="alert alert-error" role="alert">
            <AlertCircle size={18} />
            <div>
              <strong>{t.errorPrefix}: </strong>
              {outputs.errors.map((code) => t.errors[code]).join(' ')}
            </div>
          </div>
        )}

        {outputs.warnings.length > 0 && outputs.errors.length === 0 && (
          <div className="alert alert-warning" role="status">
            <AlertTriangle size={18} />
            <div>
              <strong>{t.warningPrefix}: </strong>
              {outputs.warnings.map((code) => t.warnings[code]).join(' ')}
            </div>
          </div>
        )}

        <main className="main-grid">
          {/* LEFT COLUMN: Carrier Gas, Column Geometry, Pressure/Flow/Velocity */}
          <div className="grid-col">
            <section className="card">
              <div className="card-header-row">
                <h2 className="section-title">
                  <Wind size={17} />
                  <span>{t.carrierGasSection}</span>
                </h2>
                <span className="ref-pill mono">{t.dualRefPill}</span>
              </div>

              <div className="gas-grid" role="radiogroup" aria-label={t.carrierGas}>
                {GAS_ORDER.map((gasId: GasId) => {
                  const gas = GASES[gasId];
                  const active = inputs.gasId === gasId;
                  return (
                    <button
                      key={gasId}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`gas-btn ${active ? 'active' : ''}`}
                      onClick={() => setInputs((prev) => ({ ...prev, gasId }))}
                    >
                      <span className="gas-symbol">{gas.symbol}</span>
                      <span className="gas-range mono">
                        {gas.optimalVelocityCmS[0]}–{gas.optimalVelocityCmS[1]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <VelocityGauge
                t={t}
                velocityCmS={outputs.averageVelocityCmS}
                optimalRange={outputs.optimalVelocityCmS}
                status={outputs.velocityStatus}
                viscosityUPaS={outputs.viscosityUPaS}
                ovenTempC={inputs.ovenTempC}
              />
            </section>

            <section className="card">
              <h2 className="section-title">{t.columnSection}</h2>
              <div className="fields-stack">
                <SliderNumberField
                  id="col-length"
                  label={t.columnLength}
                  unit="m"
                  value={inputs.lengthM}
                  min={RANGES.lengthM.min}
                  max={RANGES.lengthM.max}
                  step={RANGES.lengthM.step}
                  decimals={1}
                  onChange={(lengthM) => setInputs((prev) => ({ ...prev, lengthM }))}
                />

                <SliderNumberField
                  id="col-id"
                  label={t.innerDiameter}
                  secondaryReadout={effectiveIdLabel}
                  unit="µm"
                  value={inputs.idUm}
                  min={RANGES.idUm.min}
                  max={RANGES.idUm.max}
                  step={RANGES.idUm.step}
                  decimals={0}
                  onChange={(idUm) => setInputs((prev) => ({ ...prev, idUm }))}
                />

                <SliderNumberField
                  id="col-film"
                  label={t.filmThickness}
                  unit="µm"
                  value={inputs.filmUm}
                  min={RANGES.filmUm.min}
                  max={RANGES.filmUm.max}
                  step={RANGES.filmUm.step}
                  decimals={2}
                  onChange={(filmUm) => setInputs((prev) => ({ ...prev, filmUm }))}
                />

                <SliderNumberField
                  id="oven-temp"
                  label={t.ovenTemp}
                  unit="°C"
                  value={inputs.ovenTempC}
                  min={RANGES.ovenTempC.min}
                  max={RANGES.ovenTempC.max}
                  step={RANGES.ovenTempC.step}
                  decimals={1}
                  onChange={(ovenTempC) => setInputs((prev) => ({ ...prev, ovenTempC }))}
                />
              </div>
            </section>

            <section className="card">
              <h2 className="section-title">{t.pneumaticsSection}</h2>

              <div className="pneumatics-toolbar">
                <div className="toolbar-group">
                  <span className="toolbar-label">{t.pressureUnits}</span>
                  <div className="segmented-inline" role="radiogroup" aria-label={t.pressureUnits}>
                    {PRESSURE_UNITS.map((u) => (
                      <button
                        key={u}
                        type="button"
                        role="radio"
                        aria-checked={inputs.pressureUnit === u}
                        className={`seg-btn ${inputs.pressureUnit === u ? 'active' : ''}`}
                        onClick={() => handleUnitChange(u)}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="toolbar-group">
                  <span className="toolbar-label">{t.outletPressure}</span>
                  <div className="segmented-inline" role="radiogroup" aria-label={t.outletPressure}>
                    {([
                      ['atm', t.outletAtm],
                      ['vacuum', t.outletVacuum],
                      ['custom', t.outletCustom],
                    ] as const).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        role="radio"
                        aria-checked={inputs.outletMode === mode}
                        className={`seg-btn ${inputs.outletMode === mode ? 'active' : ''}`}
                        onClick={() => handleOutletModeChange(mode)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {inputs.outletMode === 'custom' && (
                <div className="custom-outlet-wrap">
                  <SliderNumberField
                    id="custom-outlet-pressure"
                    label={t.outletAbsLabel}
                    unit={inputs.pressureUnit}
                    value={fromPascals(inputs.customOutletPressurePa, inputs.pressureUnit)}
                    min={0}
                    max={Number(
                      fromPascals(RANGES.customOutletPressurePa.max, inputs.pressureUnit).toFixed(
                        unitDecimals,
                      ),
                    )}
                    step={unitStep}
                    decimals={unitDecimals}
                    onChange={(val) =>
                      setInputs((prev) => ({
                        ...prev,
                        customOutletPressurePa: Math.max(0, toPascals(val, prev.pressureUnit)),
                      }))
                    }
                  />
                </div>
              )}

              <div className="outlet-readout-bar mono">
                <span>
                  Pₒ: <strong>{formatFixed(outletAbsDisplay, unitDecimals)} {inputs.pressureUnit}</strong>{' '}
                  ({t.inletPressureAbsReadout})
                </span>
                <span>
                  Pₐₜₘ: <strong>{formatFixed(fromPascals(inputs.ambientPressurePa, inputs.pressureUnit), unitDecimals)} {inputs.pressureUnit}</strong>
                </span>
              </div>

              <div className="fields-stack">
                <SliderNumberField
                  id="inlet-pressure"
                  label={t.inletPressureGauge}
                  secondaryReadout={`${t.inletPressureAbsReadout}: ${formatFixed(pressureAbsDisplay, unitDecimals)} ${inputs.pressureUnit}`}
                  unit={inputs.pressureUnit}
                  value={pressureGaugeDisplay}
                  min={0}
                  max={effectivePressureSliderMax}
                  step={unitStep}
                  decimals={unitDecimals}
                  lockable
                  locked={inputs.primaryLock === 'pressure'}
                  onToggleLock={() => handleSelectPrimaryLock('pressure')}
                  lockTooltipActive={t.lockTooltipActive}
                  lockTooltipInactive={t.lockTooltipInactive}
                  lockedBadgeLabel={t.lockedBadge}
                  onChange={handleEditPressureGauge}
                />

                <DualFlowField
                  idPrefix="outlet-flow"
                  label={t.outletFlow}
                  ntpLabel={t.ntpTag}
                  stpLabel={t.stpTag}
                  ntpUnit={t.ntpUnit}
                  stpUnit={t.stpUnit}
                  ntpValue={outputs.outletFlowNtpMlMin}
                  stpValue={outputs.outletFlowStpMlMin}
                  min={RANGES.flowMlMin.min}
                  max={Math.max(RANGES.flowMlMin.max, Math.ceil(outputs.outletFlowNtpMlMin / 5) * 5)}
                  step={RANGES.flowMlMin.step}
                  decimals={3}
                  locked={inputs.primaryLock === 'flow'}
                  onToggleLock={() => handleSelectPrimaryLock('flow')}
                  lockTooltipActive={t.lockTooltipActive}
                  lockTooltipInactive={t.lockTooltipInactive}
                  lockedBadgeLabel={t.lockedBadge}
                  onChangeNtp={handleEditFlowNtp}
                  onChangeStp={handleEditFlowStp}
                />

                <SliderNumberField
                  id="avg-velocity"
                  label={t.averageVelocity}
                  unit="cm/s"
                  value={outputs.averageVelocityCmS}
                  min={RANGES.velocityCmS.min}
                  max={Math.max(RANGES.velocityCmS.max, Math.ceil(outputs.averageVelocityCmS / 10) * 10)}
                  step={RANGES.velocityCmS.step}
                  decimals={2}
                  lockable
                  locked={inputs.primaryLock === 'velocity'}
                  onToggleLock={() => handleSelectPrimaryLock('velocity')}
                  lockTooltipActive={t.lockTooltipActive}
                  lockTooltipInactive={t.lockTooltipInactive}
                  lockedBadgeLabel={t.lockedBadge}
                  onChange={handleEditVelocity}
                />
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Holdup Time, Split, Liner Flow, Purge Time, Advanced, Formulas */}
          <div className="grid-col">
            <section className="card hero-card">
              <div className="hero-top">
                <span className="hero-label">
                  <Clock size={16} />
                  <span>{t.holdupTime}</span>
                </span>
                <span className="hero-meta mono">
                  {formatFixed(inputs.lengthM, 1)} m ÷ {formatFixed(outputs.averageVelocityCmS, 2)} cm/s
                </span>
              </div>
              <div className="hero-value-row">
                <span className="hero-value mono" data-testid="holdup-time-min">
                  {outputs.holdupTimeMin !== null ? formatFixed(outputs.holdupTimeMin, 3) : '—'}
                </span>
                <span className="hero-unit">{t.minutes}</span>
                {outputs.holdupTimeSec !== null && (
                  <span className="hero-sub mono">
                    ({formatFixed(outputs.holdupTimeSec, 1)} {t.seconds} ·{' '}
                    {formatDurationMinutesSeconds(outputs.holdupTimeSec)})
                  </span>
                )}
              </div>
            </section>

            <section className="card">
              <div className="card-header-row">
                <h2 className="section-title">
                  <GitBranch size={17} />
                  <span>{t.splitSection}</span>
                </h2>
              </div>

              <div className="fields-stack">
                <div className="total-flow-bar">
                  <span className="total-flow-label">{t.totalFlowReadout}</span>
                  <div className="total-flow-values mono">
                    <span className="total-chip" data-testid="total-flow-ntp">
                      <strong>{formatFixed(outputs.totalFlowNtpMlMin, 2)}</strong> {t.ntpUnit}{' '}
                      <span className="total-chip-tag">NTP</span>
                    </span>
                    <span className="total-chip total-chip-stp" data-testid="total-flow-stp">
                      <strong>{formatFixed(outputs.totalFlowStpMlMin, 2)}</strong> {t.stpUnit}{' '}
                      <span className="total-chip-tag">STP</span>
                    </span>
                  </div>
                </div>

                <SliderNumberField
                  id="split-ratio"
                  label={t.splitRatio}
                  subLabel={t.splitRatioSub}
                  unit=": 1"
                  value={outputs.splitRatio}
                  min={RANGES.splitRatio.min}
                  max={Math.max(RANGES.splitRatio.max, Math.ceil(outputs.splitRatio / 50) * 50)}
                  step={RANGES.splitRatio.step}
                  decimals={1}
                  lockable
                  locked={inputs.splitLock === 'ratio'}
                  onToggleLock={() => handleSelectSplitLock('ratio')}
                  lockTooltipActive={t.lockTooltipActive}
                  lockTooltipInactive={t.lockTooltipInactive}
                  lockedBadgeLabel={t.lockedBadge}
                  onChange={handleEditSplitRatio}
                />

                <DualFlowField
                  idPrefix="split-vent-flow"
                  label={t.splitVentFlow}
                  ntpLabel={t.ntpTag}
                  stpLabel={t.stpTag}
                  ntpUnit={t.ntpUnit}
                  stpUnit={t.stpUnit}
                  ntpValue={outputs.splitVentFlowNtpMlMin}
                  stpValue={outputs.splitVentFlowStpMlMin}
                  min={RANGES.splitVentFlowMlMin.min}
                  max={Math.max(
                    RANGES.splitVentFlowMlMin.max,
                    Math.ceil(outputs.splitVentFlowNtpMlMin / 100) * 100,
                  )}
                  step={RANGES.splitVentFlowMlMin.step}
                  decimals={2}
                  locked={inputs.splitLock === 'ventFlow'}
                  onToggleLock={() => handleSelectSplitLock('ventFlow')}
                  lockTooltipActive={t.lockTooltipActive}
                  lockTooltipInactive={t.lockTooltipInactive}
                  lockedBadgeLabel={t.lockedBadge}
                  onChangeNtp={handleEditSplitVentFlowNtp}
                  onChangeStp={handleEditSplitVentFlowStp}
                />
              </div>
            </section>

            <section className="card">
              <h2 className="section-title">
                <Flame size={17} />
                <span>{t.inletSection}</span>
              </h2>

              <div className="fields-stack">
                <SliderNumberField
                  id="inlet-temp"
                  label={t.inletTemp}
                  unit="°C"
                  value={inputs.inletTempC}
                  min={RANGES.inletTempC.min}
                  max={RANGES.inletTempC.max}
                  step={RANGES.inletTempC.step}
                  decimals={1}
                  onChange={(inletTempC) => setInputs((prev) => ({ ...prev, inletTempC }))}
                />

                <div className="metric-pair">
                  <div className="metric-tile">
                    <span className="metric-tile-label">{t.inletLinerFlow}</span>
                    <span className="metric-tile-value mono" data-testid="liner-flow">
                      {outputs.valid ? formatFixed(outputs.inletLinerFlowMlMin, 2) : '—'}
                      <span className="metric-tile-unit">mL/min</span>
                    </span>
                  </div>
                  <div className="metric-tile">
                    <span className="metric-tile-label">{t.columnFlowAtInlet}</span>
                    <span className="metric-tile-value mono">
                      {outputs.valid ? formatFixed(outputs.columnFlowAtInletMlMin, 3) : '—'}
                      <span className="metric-tile-unit">mL/min</span>
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="card">
              <h2 className="section-title">{t.purgeSection}</h2>

              <div className="fields-stack">
                <SliderNumberField
                  id="liner-volume"
                  label={t.linerVolume}
                  unit="µL"
                  value={inputs.linerVolumeUl}
                  min={RANGES.linerVolumeUl.min}
                  max={RANGES.linerVolumeUl.max}
                  step={RANGES.linerVolumeUl.step}
                  decimals={0}
                  onChange={(linerVolumeUl) => setInputs((prev) => ({ ...prev, linerVolumeUl }))}
                />

                <div className="metric-tile metric-tile-accent">
                  <div className="metric-tile-head">
                    <span className="metric-tile-label">{t.suggestedPurgeTime}</span>
                    <span className="metric-tile-note">{t.purgeRuleNote}</span>
                  </div>
                  <div className="metric-tile-value-row">
                    <span className="metric-tile-value metric-tile-lg mono" data-testid="purge-time">
                      {outputs.purgeTimeMin !== null ? formatFixed(outputs.purgeTimeMin, 2) : '—'}
                      <span className="metric-tile-unit">{t.minutes}</span>
                    </span>
                    {outputs.purgeTimeSec !== null && (
                      <span className="metric-tile-sub mono">
                        ({formatFixed(outputs.purgeTimeSec, 0)} {t.seconds})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <AdvancedSettingsDrawer
              t={t}
              ambientPressurePa={inputs.ambientPressurePa}
              pressureUnit={inputs.pressureUnit}
              onChangeAmbientPa={handleAmbientChange}
            />

            <FormulaReferenceCard t={t} />
          </div>
        </main>

        <footer className="app-footer">
          <span>{t.footerSource}</span>
          <span>·</span>
          <span>{t.footerLicense}</span>
          <span>·</span>
          <span className="mono">{t.dualRefPill} · 101.325 kPa</span>
        </footer>
      </div>
    </div>
  );
}
