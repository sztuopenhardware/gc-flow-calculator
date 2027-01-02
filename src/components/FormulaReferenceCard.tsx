import { BookOpen, ChevronDown } from 'lucide-react';
import { GASES, GAS_ORDER } from '../physics/gases';
import type { Translations } from '../i18n/translations';

interface FormulaReferenceCardProps {
  t: Translations;
}

export function FormulaReferenceCard({ t }: FormulaReferenceCardProps) {
  return (
    <details className="card collapsible-card">
      <summary className="collapsible-trigger">
        <span className="section-title-inline">
          <BookOpen size={16} aria-hidden="true" />
          <span>{t.formulaReference}</span>
        </span>
        <ChevronDown size={18} className="disclosure-chevron" aria-hidden="true" />
      </summary>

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
            <h4>{t.formulaOptVelocityTitle}</h4>
            <pre className="formula-code">
              {`Pᵢ = Pₒ + Δp,   f₁ = (9/8) · [(Pᵢ + Pₒ)² · (Pᵢ² + Pₒ²)] / (Pᵢ² + PᵢPₒ + Pₒ²)²
w(Δp) = [K / (2·η·L·D_m,1atm·P_atm)] · Δp · (Pᵢ + Pₒ)
H(Δp) = f₁ · [2 / w + f_geo(k)·L_c²·w] + C_s·ū(Δp)
Circular:    L_c = d_eff,              f_circ(k) = (1 + 6k + 11k²) / [96·(1 + k)²]
Rectangular: L_c = min(w_eff, h_eff),  f_rect(α, k) = [c₀(α) + c₁(α)·k + c₂(α)·k²] / (1 + k)²  (Poppe 2D)
ū_opt = ū(argmin H(Δp)),   H(u_min) = 1.04·H_min,   H(u_max, OPGV) = 1.10·H_min`}
            </pre>
            <p className="formula-subnote">{t.formulaOptVelocityNote}</p>
          </div>

          <div className="formula-item">
            <h4>{t.formulaDiffusivityTitle}</h4>
            <pre className="formula-code">
              {`D_m,1atm(T_c) [cm²/s] = 10⁻³ · T_c^1.75 · √(1/M_A + 1/M_B) / (V_A^(1/3) + V_B^(1/3))²
Ar/CH₄ (95:5) Blanc:   1 / D_mix = 0.95 / D_Ar + 0.05 / D_CH4`}
            </pre>
            <p className="formula-subnote">{t.formulaDiffusivityNote}</p>
          </div>

          <div className="formula-item">
            <h4>{t.formulaPhaseModelsTitle}</h4>
            <pre className="formula-code">
              {`g(k) = 2k / [3·(1 + k)²]
C_s,PDMS = g(k)·df² / D_s(T)
C_s,PLOT = g(k)·df² / D_pore,eff(T) + [2k / (1 + k)²]·t_ads(T)·φ(df)`}
            </pre>
            <ul className="viscosity-list">
              <li>
                <strong>CP-Sil 5 CB:</strong> {t.formulaPhase5cbDetail}
              </li>
              <li>
                <strong>PoraPLOT U:</strong> {t.formulaPhasePpuDetail}
              </li>
            </ul>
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
    </details>
  );
}
