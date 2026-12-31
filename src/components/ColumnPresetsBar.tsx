import { COLUMN_PRESETS, type ColumnPreset } from '../physics/constants';
import type { Translations } from '../i18n/translations';

interface ColumnPresetsBarProps {
  t: Translations;
  lengthM: number;
  idUm: number;
  filmUm: number;
  onSelect: (preset: ColumnPreset) => void;
}

export function ColumnPresetsBar({
  t,
  lengthM,
  idUm,
  filmUm,
  onSelect,
}: ColumnPresetsBarProps) {
  const tagMap: Record<string, string> = {
    presetStandard: t.presetStandard,
    presetFast: t.presetFast,
    presetHighRes: t.presetHighRes,
    presetWideBore: t.presetWideBore,
    presetMegabore: t.presetMegabore,
    presetNarrowBore: t.presetNarrowBore,
  };

  return (
    <div className="presets-bar" role="group" aria-label={t.presetsLabel}>
      <span className="presets-label">{t.presetsLabel}</span>
      <div className="presets-list">
        {COLUMN_PRESETS.map((preset) => {
          const isActive =
            Math.abs(preset.lengthM - lengthM) < 1e-6 &&
            Math.abs(preset.idUm - idUm) < 1e-6 &&
            Math.abs(preset.filmUm - filmUm) < 1e-6;
          return (
            <button
              key={preset.id}
              type="button"
              className={`preset-chip ${isActive ? 'active' : ''}`}
              onClick={() => onSelect(preset)}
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
