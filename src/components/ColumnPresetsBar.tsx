import type { ColumnGeometry } from '../physics/calculator';
import {
  COLUMN_PRESETS,
  MEMS_PRESETS,
  type ColumnPreset,
  type MemsPreset,
} from '../physics/constants';
import type { Translations } from '../i18n/translations';

interface ColumnPresetsBarProps {
  t: Translations;
  geometry: ColumnGeometry;
  lengthM: number;
  idUm: number;
  widthUm: number;
  depthUm: number;
  filmUm: number;
  onSelectCircular: (preset: ColumnPreset) => void;
  onSelectMems: (preset: MemsPreset) => void;
}

export function ColumnPresetsBar({
  t,
  geometry,
  lengthM,
  idUm,
  widthUm,
  depthUm,
  filmUm,
  onSelectCircular,
  onSelectMems,
}: ColumnPresetsBarProps) {
  const tagMap: Record<string, string> = {
    presetStandard: t.presetStandard,
    presetFast: t.presetFast,
    presetHighRes: t.presetHighRes,
    presetWideBore: t.presetWideBore,
    presetMegabore: t.presetMegabore,
    presetNarrowBore: t.presetNarrowBore,
    memsPresetLab4p5: t.memsPresetLab4p5,
    memsPresetPlanA1: t.memsPresetPlanA1,
    memsPresetPlanA2: t.memsPresetPlanA2,
    memsPresetMed3p1: t.memsPresetMed3p1,
    memsPresetShort2p05: t.memsPresetShort2p05,
  };

  return (
    <div
      className="presets-bar"
      role="group"
      aria-label={geometry === 'rectangular' ? t.memsPresetsLabel : t.presetsLabel}
    >
      <span className="presets-label">
        {geometry === 'rectangular' ? t.memsPresetsLabel : t.presetsLabel}
      </span>
      <div className="presets-list">
        {geometry === 'circular'
          ? COLUMN_PRESETS.map((preset) => {
              const isActive =
                Math.abs(preset.lengthM - lengthM) < 1e-6 &&
                Math.abs(preset.idUm - idUm) < 1e-6 &&
                Math.abs(preset.filmUm - filmUm) < 1e-6;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-chip ${isActive ? 'active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => onSelectCircular(preset)}
                >
                  <span className="preset-chip-dim">{preset.label}</span>
                  <span className="preset-chip-tag">{tagMap[preset.tagKey] ?? preset.tagKey}</span>
                </button>
              );
            })
          : MEMS_PRESETS.map((preset) => {
              const isActive =
                Math.abs(preset.lengthM - lengthM) < 1e-6 &&
                Math.abs(preset.widthUm - widthUm) < 1e-6 &&
                Math.abs(preset.depthUm - depthUm) < 1e-6 &&
                Math.abs(preset.filmUm - filmUm) < 1e-6;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-chip ${isActive ? 'active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => onSelectMems(preset)}
                >
                  <span className="preset-chip-dim">{preset.label}</span>
                  <span className="preset-chip-tag">{tagMap[preset.tagKey] ?? preset.tagKey}</span>
                </button>
              );
            })}
      </div>
    </div>
  );
}
