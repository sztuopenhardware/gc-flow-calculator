import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { GASES, GAS_ORDER } from '../physics/gases';
import type { Translations } from '../i18n/translations';

interface FormulaReferenceCardProps {
  t: Translations;
}

export function FormulaReferenceCard({ t }: FormulaReferenceCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className="card collapsible-card">
      <button
        type="button"
        className="collapsible-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="section-title-inline">
          <BookOpen size={16} />
          <span>{t.formulaReference}</span>
        </span>
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {open && (
        <div className="collapsible-body formula-body">
          <div className="formula-item">
            <h4>{t.formulaPoiseuilleTitle}</h4>
            <pre className="formula-code">
              F_ref = [K · A · (P_i² − P_o²)] / [2 · η(T_c) · L · P_ref] · (T_ref / T_c)
            </pre>
          </div>

          <div className="formula-item">
            <h4>{t.formulaVelocityTitle}</h4>
            <pre className="formula-code">
              ū = [3 · K · (P_i² − P_o²)²] / [4 · η(T_c) · L · (P_i³ − P_o³)]
            </pre>
          </div>

          <div className="formula-item">
            <h4>{t.formulaMemsTitle}</h4>
            <pre className="formula-code">
              {`a = min(w_eff, h_eff),  b = max(w_eff, h_eff),  A = w_eff · h_eff
K = (a² / 12) · [1 − (192 / π⁵) · (a / b) · Σ tanh((2k+1)πb / 2a) / (2k+1)⁵]
d_eq = (128 · K · A / π)^(1/4)`}
            </pre>
            <p className="formula-subnote">{t.formulaMemsNote}</p>
          </div>

          <div className="formula-item">
            <h4>{t.formulaRefConversionTitle}</h4>
            <pre className="formula-code">
              {`F_STP (0 °C, sccm) = F_NTP (25 °C, mL/min) × (273.15 / 298.15)
                   ≈ 0.91615 × F_NTP`}
            </pre>
            <p className="formula-subnote">{t.formulaRefConversionNote}</p>
          </div>

          <div className="formula-item">
            <h4>{t.formulaHoldupTitle}</h4>
            <pre className="formula-code">t_M = L / ū</pre>
          </div>

          <div className="formula-item">
            <h4>{t.formulaLinerTitle}</h4>
            <pre className="formula-code">
              {`F_liner = (F_col + F_vent) · (P_ref / P_i) · (T_inlet / T_ref)
t_purge = 2 · V_liner / F_col,inlet`}
            </pre>
          </div>

          <div className="formula-item">
            <h4>{t.formulaViscosityTitle}</h4>
            <ul className="viscosity-list">
              {GAS_ORDER.map((gasId) => {
                const gas = GASES[gasId];
                return (
                  <li key={gasId}>
                    <strong>{gas.symbol}:</strong> {gas.referenceNote}
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="formula-note">{t.formulaRefNote}</p>
          <p className="formula-disclaimer">{t.formulaDisclaimer}</p>
        </div>
      )}
    </section>
  );
}
