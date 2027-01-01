import { Check, Gauge, Languages, RotateCcw, Share2 } from 'lucide-react';
import type { ColumnGeometry } from '../physics/calculator';
import type { Translations } from '../i18n/translations';
import { TopNavRadio } from './TopNavRadio';

interface HeaderBarProps {
  t: Translations;
  geometry: ColumnGeometry;
  copied: boolean;
  onSelectGeometry: (geometry: ColumnGeometry) => void;
  onToggleLanguage: () => void;
  onCopyShareLink: () => void;
  onReset: () => void;
}

export function HeaderBar({
  t,
  geometry,
  copied,
  onSelectGeometry,
  onToggleLanguage,
  onCopyShareLink,
  onReset,
}: HeaderBarProps) {
  const navItems = [
    { id: 'circular' as const, label: t.geoCircular },
    { id: 'rectangular' as const, label: t.geoRectangular },
  ];

  return (
    <header className="sticky-header">
      <div className="header-inner">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <Gauge size={20} strokeWidth={2.2} />
          </div>
          <div className="brand-text">
            <h1 className="brand-title">{t.appTitle}</h1>
            <span className="brand-badge mono">{t.dualRefPill}</span>
          </div>
        </div>

        <div className="nav-center">
          <TopNavRadio
            items={navItems}
            value={geometry}
            onChange={onSelectGeometry}
            name="gc-geometry-nav"
            legend={t.columnSection}
          />
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`pill-action-btn ${copied ? 'is-success' : ''}`}
            onClick={onCopyShareLink}
            title={t.copyLink}
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Share2 size={14} aria-hidden="true" />}
            <span>{copied ? t.copied : t.copyLink}</span>
          </button>

          <span className="visually-hidden" role="status" aria-live="polite">
            {copied ? t.copied : ''}
          </span>

          <button
            type="button"
            className="pill-action-btn"
            onClick={onReset}
            title={t.reset}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>{t.reset}</span>
          </button>

          <button
            type="button"
            className="pill-action-btn pill-action-accent"
            onClick={onToggleLanguage}
          >
            <Languages size={14} aria-hidden="true" />
            <span>{t.langToggleLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
