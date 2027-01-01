import type { CalculationWarningCode, ValidationErrorCode } from '../physics/calculator';
import type { Language } from '../physics/urlState';

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  skipToMain: string;
  copyLink: string;
  copied: string;
  reset: string;
  langToggleLabel: string;

  presetsLabel: string;
  memsPresetsLabel: string;
  presetStandard: string;
  presetFast: string;
  presetHighRes: string;
  presetWideBore: string;
  presetMegabore: string;
  presetNarrowBore: string;
  memsPresetLab4p5: string;
  memsPresetPlanA1: string;
  memsPresetPlanA2: string;
  memsPresetMed3p1: string;
  memsPresetShort2p05: string;

  geoCircular: string;
  geoRectangular: string;
  channelWidth: string;
  channelDepth: string;
  effectiveSectionHint: string;
  memsCardTitle: string;
  memsEquivId: string;
  memsAspectRatio: string;
  memsEffectiveSection: string;
  memsPressureFlowRatio: string;

  carrierGasSection: string;
  carrierGas: string;
  optimumVelocityRange: string;
  viscosityAtTemp: string;
  velocityLow: string;
  velocityOptimal: string;
  velocityHigh: string;
  velocityNone: string;

  columnSection: string;
  columnLength: string;
  innerDiameter: string;
  effectiveDiameterHint: string;
  filmThickness: string;
  ovenTemp: string;

  pneumaticsSection: string;
  pressureUnits: string;
  outletPressure: string;
  outletAtm: string;
  outletVacuum: string;
  outletCustom: string;
  outletAbsLabel: string;
  inletPressureGauge: string;
  inletPressureAbsReadout: string;
  outletFlow: string;
  ntpTag: string;
  stpTag: string;
  ntpUnit: string;
  stpUnit: string;
  dualRefPill: string;
  averageVelocity: string;
  lockTooltipActive: string;
  lockTooltipInactive: string;
  lockedBadge: string;

  holdupTime: string;
  minutes: string;
  seconds: string;

  splitSection: string;
  splitVentFlow: string;
  splitRatio: string;
  splitRatioSub: string;
  totalFlowReadout: string;

  inletSection: string;
  inletTemp: string;
  inletLinerFlow: string;
  columnFlowAtInlet: string;

  purgeSection: string;
  linerVolume: string;
  suggestedPurgeTime: string;
  purgeRuleNote: string;

  advancedSettings: string;
  ambientPressure: string;
  seaLevelBtn: string;
  plateauBtn: string;

  formulaReference: string;
  formulaPoiseuilleTitle: string;
  formulaVelocityTitle: string;
  formulaMemsTitle: string;
  formulaMemsNote: string;
  formulaRefConversionTitle: string;
  formulaRefConversionNote: string;
  formulaHoldupTitle: string;
  formulaLinerTitle: string;
  formulaViscosityTitle: string;
  formulaDisclaimer: string;
  formulaRefNote: string;

  errorPrefix: string;
  warningPrefix: string;
  errors: Record<ValidationErrorCode, string>;
  warnings: Record<CalculationWarningCode, string>;

  footerSource: string;
  footerLicense: string;
}

const zh: Translations = {
  appTitle: 'GC 压力流量计算器',
  appSubtitle: '基于公开标准物理方程的毛细管气相色谱计算工具',
  skipToMain: '跳至主内容',
  copyLink: '复制分享链接',
  copied: '已复制链接',
  reset: '重置默认',
  langToggleLabel: 'EN',

  presetsLabel: '常用柱规格',
  memsPresetsLabel: '常用 MEMS 芯片规格',
  presetStandard: '标准柱',
  presetFast: '快速分析',
  presetHighRes: '高分离度',
  presetWideBore: '宽内径',
  presetMegabore: '大口径',
  presetNarrowBore: '细内径/质谱',
  memsPresetLab4p5: '芯片 4.5m',
  memsPresetPlanA1: '方案 A-1',
  memsPresetPlanA2: '方案 A-2',
  memsPresetMed3p1: '中柱 3.1m',
  memsPresetShort2p05: '短柱 2.05m',

  geoCircular: '圆形毛细管',
  geoRectangular: '矩形 MEMS 柱',
  channelWidth: '通道宽度 (w)',
  channelDepth: '刻蚀深度 (h)',
  effectiveSectionHint: '有效截面',
  memsCardTitle: 'MEMS 水力特征与压流比',
  memsEquivId: '等效圆管内径 (dₑq)',
  memsAspectRatio: '深宽比 (h / w)',
  memsEffectiveSection: '基于扣减膜厚后的有效截面',
  memsPressureFlowRatio: '当前工况表压流量比 (P_g / Q)',

  carrierGasSection: '载气与最佳线速度',
  carrierGas: '载气',
  optimumVelocityRange: '最佳线速度范围',
  viscosityAtTemp: '当前柱温黏度',
  velocityLow: '低于最佳范围',
  velocityOptimal: '处于最佳范围',
  velocityHigh: '高于最佳范围',
  velocityNone: '无有效流动',

  columnSection: '色谱柱参数与柱温',
  columnLength: '柱长',
  innerDiameter: '内径 (ID)',
  effectiveDiameterHint: '有效内径 dₑff',
  filmThickness: '膜厚 (df)',
  ovenTemp: '柱温',

  pneumaticsSection: '压力 / 流量 / 线速度联动',
  pressureUnits: '压力单位',
  outletPressure: '出口压力 (绝对值)',
  outletAtm: '1 Atm',
  outletVacuum: '真空',
  outletCustom: '其他',
  outletAbsLabel: '自定义出口绝压',
  inletPressureGauge: '进样口压力 (表压)',
  inletPressureAbsReadout: '绝压',
  outletFlow: '出口流量',
  ntpTag: 'NTP · 25 °C (GC Calculators)',
  stpTag: 'STP · 0 °C (MFC)',
  ntpUnit: 'mL/min',
  stpUnit: 'sccm',
  dualRefPill: 'NTP 25 °C · STP 0 °C',
  averageVelocity: '平均线速度',
  lockTooltipActive: '当前已锁定此项（修改柱温/柱规格时保持不变）',
  lockTooltipInactive: '点击锁定此项（编辑时也会自动锁定）',
  lockedBadge: '已锁定',

  holdupTime: '保持时间 / 死时间 (tₘ)',
  minutes: '分钟',
  seconds: '秒',

  splitSection: '分流计算',
  splitVentFlow: '分流出口流量',
  splitRatio: '分流比',
  splitRatioSub: '出口流量 / 柱流量',
  totalFlowReadout: '总流量 (柱 + 分流)',

  inletSection: '进样口衬管流量',
  inletTemp: '进样口温度',
  inletLinerFlow: '衬管实际体积流量',
  columnFlowAtInlet: '进样口条件柱流量',

  purgeSection: '建议不分流吹扫时间',
  linerVolume: '衬管容积',
  suggestedPurgeTime: '建议吹扫时间',
  purgeRuleNote: '按 2× 衬管容积置换估算',

  advancedSettings: '高级设置（当地大气压）',
  ambientPressure: '当地环境大气压',
  seaLevelBtn: '海平面 101.325 kPa',
  plateauBtn: '高原 85.0 kPa',

  formulaReference: '物理公式与参考条件说明',
  formulaPoiseuilleTitle: '统一可压缩 Poiseuille 流动方程（标况体积流量）',
  formulaVelocityTitle: '平均线速度（对真空 Pₒ = 0 无奇异点，基于真实截面积）',
  formulaMemsTitle: '矩形 MEMS 通道精确渗透率与等效圆管内径',
  formulaMemsNote: '四壁均匀涂敷膜厚时 w_eff = w − 2·df、h_eff = h − 2·df；线速度与死时间直接采用真实截面积 A = w_eff · h_eff。圆形毛细管特例为 K = d_eff²/32、A = πd_eff²/4。',
  formulaRefConversionTitle: 'NTP 与 STP 双标况流量换算（均在 101.325 kPa 下）',
  formulaRefConversionNote: 'NTP (25 °C) 对应 GC Calculators 口径；STP (0 °C, sccm) 对应常见实验 MFC 标定口径。两者描述同一物理摩尔流量。',
  formulaHoldupTitle: '死时间（保持时间）',
  formulaLinerTitle: '衬管实际体积流量与建议不分流吹扫时间',
  formulaViscosityTitle: '载气黏度模型（NIST 幂律 / Sutherland / Wilke 混合规则）',
  formulaDisclaimer:
    '本项目为完全独立的开源净室实现，基于公开教科书与 NIST 气体物性关联式编写，不包含任何仪器厂商的专有代码或数据库，计算结果可能与特定商业桌面软件存在约 ~1% 的合理模型差异。',
  formulaRefNote: '有效内径 dₑff = d − 2·df；Pᵢ 与 Pₒ 均为绝对压力。',

  errorPrefix: '参数无效',
  warningPrefix: '提示',
  errors: {
    invalid_length: '柱长必须大于 0 m。',
    invalid_diameter: '色谱柱内径必须大于 0 µm。',
    invalid_width: '矩形通道宽度必须大于 0 µm。',
    invalid_depth: '矩形通道深度必须大于 0 µm。',
    invalid_film_thickness: '膜厚不能为负数。',
    film_exceeds_radius: '两倍膜厚必须小于内径（2 × df < ID），否则有效内径 ≤ 0。',
    film_exceeds_channel: '两倍膜厚必须小于通道宽度与深度（2 × df < min(w, h)）。',
    invalid_oven_temp: '柱温必须高于绝对零度 (-273.15 °C)。',
    invalid_inlet_temp: '进样口温度必须高于绝对零度 (-273.15 °C)。',
    invalid_ambient_pressure: '当地大气压必须大于 0。',
  },
  warnings: {
    insufficient_pressure_drop: '当前进样口绝对压力不高于出口绝对压力 (Pᵢ ≤ Pₒ)，流量与线速度为零。',
  },

  footerSource: '净室开源实现 · 纯前端本地计算',
  footerLicense: 'MIT 协议',
};

const en: Translations = {
  appTitle: 'GC Flow Calculator',
  appSubtitle: 'Open-source capillary GC pressure & flow tool built on published physical equations',
  skipToMain: 'Skip to main content',
  copyLink: 'Copy Share Link',
  copied: 'Link Copied',
  reset: 'Reset Defaults',
  langToggleLabel: '中文',

  presetsLabel: 'Column Presets',
  memsPresetsLabel: 'MEMS Chip Presets',
  presetStandard: 'Standard',
  presetFast: 'Fast GC',
  presetHighRes: 'High Res',
  presetWideBore: 'Wide-Bore',
  presetMegabore: 'Megabore',
  presetNarrowBore: 'Narrow / MS',
  memsPresetLab4p5: 'Chip 4.5m',
  memsPresetPlanA1: 'Plan A-1',
  memsPresetPlanA2: 'Plan A-2',
  memsPresetMed3p1: 'Medium 3.1m',
  memsPresetShort2p05: 'Short 2.05m',

  geoCircular: 'Circular Capillary',
  geoRectangular: 'Rectangular MEMS',
  channelWidth: 'Channel Width (w)',
  channelDepth: 'Etch Depth (h)',
  effectiveSectionHint: 'Effective',
  memsCardTitle: 'MEMS Geometry & Pressure/Flow Ratio',
  memsEquivId: 'Equiv. Circular ID (dₑq)',
  memsAspectRatio: 'Aspect Ratio (h / w)',
  memsEffectiveSection: 'Based on film-adjusted cross section',
  memsPressureFlowRatio: 'Gauge Pressure / Flow Ratio (P_g / Q)',

  carrierGasSection: 'Carrier Gas & Optimum Velocity',
  carrierGas: 'Carrier Gas',
  optimumVelocityRange: 'Optimum Velocity Range',
  viscosityAtTemp: 'Viscosity at Oven Temp',
  velocityLow: 'Below Optimum',
  velocityOptimal: 'In Optimum Range',
  velocityHigh: 'Above Optimum',
  velocityNone: 'No Flow',

  columnSection: 'Column Dimensions & Oven',
  columnLength: 'Length',
  innerDiameter: 'Inner Diameter (ID)',
  effectiveDiameterHint: 'Effective ID dₑff',
  filmThickness: 'Film Thickness (df)',
  ovenTemp: 'Oven Temperature',

  pneumaticsSection: 'Pressure / Flow / Velocity Coupling',
  pressureUnits: 'Pressure Units',
  outletPressure: 'Outlet Pressure (absolute)',
  outletAtm: '1 Atm',
  outletVacuum: 'Vacuum',
  outletCustom: 'Other',
  outletAbsLabel: 'Custom Outlet Abs. Pressure',
  inletPressureGauge: 'Inlet Pressure (gauge)',
  inletPressureAbsReadout: 'Abs',
  outletFlow: 'Outlet Flow',
  ntpTag: 'NTP · 25 °C (GC Calculators)',
  stpTag: 'STP · 0 °C (MFC)',
  ntpUnit: 'mL/min',
  stpUnit: 'sccm',
  dualRefPill: 'NTP 25 °C · STP 0 °C',
  averageVelocity: 'Average Velocity',
  lockTooltipActive: 'Locked (held constant when oven temp or column changes)',
  lockTooltipInactive: 'Click to lock this parameter (editing also locks it automatically)',
  lockedBadge: 'Locked',

  holdupTime: 'Holdup Time (tₘ)',
  minutes: 'min',
  seconds: 's',

  splitSection: 'Split Calculation',
  splitVentFlow: 'Split Vent Flow',
  splitRatio: 'Split Ratio',
  splitRatioSub: 'vent flow / col flow',
  totalFlowReadout: 'Total Flow (Col + Split)',

  inletSection: 'Inlet Liner Flow',
  inletTemp: 'Inlet Temperature',
  inletLinerFlow: 'Actual Liner Flow',
  columnFlowAtInlet: 'Col Flow at Inlet T/P',

  purgeSection: 'Suggested Splitless Purge Time',
  linerVolume: 'Liner Volume',
  suggestedPurgeTime: 'Suggested Purge Time',
  purgeRuleNote: 'Based on 2× liner volume sweep',

  advancedSettings: 'Advanced Settings (Ambient Pressure)',
  ambientPressure: 'Local Ambient Pressure',
  seaLevelBtn: 'Sea Level 101.325 kPa',
  plateauBtn: 'Plateau 85.0 kPa',

  formulaReference: 'Physical Equations & Reference Conditions',
  formulaPoiseuilleTitle: 'Unified Compressible Poiseuille Flow (Reference Flow)',
  formulaVelocityTitle: 'Average Linear Velocity (Singularity-Free at Pₒ = 0, True Area)',
  formulaMemsTitle: 'Rectangular MEMS Permeability & Equivalent Circular ID',
  formulaMemsNote: 'With 4-wall uniform film thickness: w_eff = w − 2·df, h_eff = h − 2·df. Velocity and holdup time use the true cross-sectional area A = w_eff · h_eff. Circular capillary reduces to K = d_eff²/32, A = πd_eff²/4.',
  formulaRefConversionTitle: 'Dual NTP / STP Volumetric Flow Conversion (at 101.325 kPa)',
  formulaRefConversionNote: 'NTP (25 °C) matches GC Calculators; STP (0 °C, sccm) matches typical lab MFC calibration. Both represent the same physical molar flow rate.',
  formulaHoldupTitle: 'Holdup (Dead) Time',
  formulaLinerTitle: 'Actual Inlet Liner Flow & Suggested Splitless Purge Time',
  formulaViscosityTitle: 'Carrier Gas Viscosity Models (NIST Power-Law / Sutherland / Wilke)',
  formulaDisclaimer:
    'This is an independent, clean-room open-source implementation derived from published textbook and NIST gas-property correlations. It contains no proprietary vendor code or databases, and values may differ by ~1% from specific commercial desktop tools.',
  formulaRefNote: 'Effective inner diameter dₑff = d − 2·df; Pᵢ and Pₒ are absolute pressures.',

  errorPrefix: 'Invalid Input',
  warningPrefix: 'Notice',
  errors: {
    invalid_length: 'Column length must be greater than 0 m.',
    invalid_diameter: 'Inner diameter must be greater than 0 µm.',
    invalid_width: 'Channel width must be greater than 0 µm.',
    invalid_depth: 'Etch depth must be greater than 0 µm.',
    invalid_film_thickness: 'Film thickness cannot be negative.',
    film_exceeds_radius: 'Twice the film thickness must be less than ID (2 × df < ID).',
    film_exceeds_channel: 'Twice the film thickness must be less than both width and depth (2 × df < min(w, h)).',
    invalid_oven_temp: 'Oven temperature must be above absolute zero (-273.15 °C).',
    invalid_inlet_temp: 'Inlet temperature must be above absolute zero (-273.15 °C).',
    invalid_ambient_pressure: 'Ambient pressure must be greater than 0.',
  },
  warnings: {
    insufficient_pressure_drop: 'Inlet absolute pressure must exceed outlet absolute pressure (Pᵢ > Pₒ) for gas flow.',
  },

  footerSource: 'Clean-room open source · 100% client-side',
  footerLicense: 'MIT License',
};

export const TRANSLATIONS: Record<Language, Translations> = { zh, en };

export function detectDefaultLanguage(): Language {
  if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')) {
    return 'zh';
  }
  return 'en';
}
