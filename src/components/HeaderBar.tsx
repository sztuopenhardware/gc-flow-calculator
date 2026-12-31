import { Check, Gauge, Languages, RotateCcw, Share2 } from 'lucide-react';
import type { Translations } from '../i18n/translations';

interface HeaderBarProps {
  t: Translations;
  copied: boolean;
  onToggleLanguage: () => void;
  onCopyShareLink: () => void;
  onReset: () => void;
}

export function HeaderBar({
  t,
  copied,
  onToggleLanguage,
  onCopyShareLink,
  onReset,
}: HeaderBarProps) {
  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-icon" aria-hidden="true">
          <Gauge size={22} strokeWidth={2.2} />
        </div>
        <div>
          <h1 className="brand-title">{t.appTitle}</h1>
          <p className="brand-subtitle">{t.appSubtitle}</p>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className={`btn btn-secondary ${copied ? 'btn-success' : ''}`}
          onClick={onCopyShareLink}
        >
          {copied ? <Check size={15} /> : <Share2 size={15} />}
          <span>{copied ? t.copied : t.copyLink}</span>
        </button>

        <button type="button" className="btn btn-secondary" onClick={onReset}>
          <RotateCcw size={15} />
          <span>{t.reset}</span>
        </button>

        <button type="button" className="btn btn-outline" onClick={onToggleLanguage}>
          <Languages size={15} />
          <span>{t.langToggleLabel}</span>
        </button>
      </div>
    </header>
  );
}
