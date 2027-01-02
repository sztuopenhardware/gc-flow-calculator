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
  summaryTitleMems: string;
  summaryTitleCircular: string;
  summaryCopyImage: string;
  summaryCopiedImage: string;
  summaryCopyFallback: string;
  summarySavePng: string;
  summaryStpBadge: string;
  summaryStpShortBadge: string;
  summaryCarrierGas: string;
  summaryOvenTemp: string;
  summaryInletPressure: string;
  summaryOutletFlowStp: string;
  summaryLength: string;
  summaryChannelWidth: string;
  summaryEtchDepth: string;
  summaryInnerDiameter: string;
  summaryEffWidth: string;
  summaryEffDepth: string;
  summaryEffId: string;
  summaryFilmThickness: string;
  summaryEquivId: string;
  summaryEffectivePrefix: string;
  summaryUnitFlowStp: string;
  summaryInvalidNotice: string;
  summaryResetOrder: string;
  summaryDragHint: string;
  summaryTileRoleDesc: string;
  summaryAnnounceMoved: string;
  summaryAnnounceGrabbed: string;
  summaryAnnounceDropped: string;
  summaryAnnounceCancelled: string;
  summaryAnnounceReset: string;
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
  optimumPointShort: string;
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
  stationaryPhase: string;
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
  formulaOptVelocityTitle: string;
  formulaOptVelocityNote: string;
  formulaDiffusivityTitle: string;
  formulaDiffusivityNote: string;
  formulaPhaseModelsTitle: string;
  formulaPhase5cbDetail: string;
  formulaPhasePpuDetail: string;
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
  summaryTitleMems: 'MEMS 参数汇总',
  summaryTitleCircular: '毛细管参数汇总',
  summaryCopyImage: '复制图片',
  summaryCopiedImage: '已复制',
  summaryCopyFallback: '请保存 PNG',
  summarySavePng: '保存 PNG',
  summaryStpBadge: 'STP 0 °C · 101.325 kPa',
  summaryStpShortBadge: 'STP 0 °C',
  summaryCarrierGas: '载气',
  summaryOvenTemp: '柱温',
  summaryInletPressure: '表压',
  summaryOutletFlowStp: '流量',
  summaryLength: '柱长',
  summaryChannelWidth: '宽度',
  summaryEtchDepth: '深度',
  summaryInnerDiameter: '内径',
  summaryEffWidth: '有效宽',
  summaryEffDepth: '有效深',
  summaryEffId: '有效ID',
  summaryFilmThickness: '膜厚',
  summaryEquivId: '等效ID',
  summaryEffectivePrefix: '有效',
  summaryUnitFlowStp: 'mL/min',
  summaryInvalidNotice: '参数无效，无法导出',
  summaryResetOrder: '恢复默认顺序',
  summaryDragHint: '可拖动排序',
  summaryTileRoleDesc: '可拖动参数',
  summaryAnnounceMoved: '{label} 已移至第 {pos} 位',
  summaryAnnounceGrabbed: '已抓起 {label}，用方向键移动，空格或回车放下，Esc 取消',
  summaryAnnounceDropped: '{label} 已放置在第 {pos} 位',
  summaryAnnounceCancelled: '已取消排序',
  summaryAnnounceReset: '已恢复默认参数顺序',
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
  optimumPointShort: '理论最优 ū_opt',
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
  stationaryPhase: '固定相材质',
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
  formulaOptVelocityTitle: '可压缩 Golay–Giddings 最佳线速度与实用范围 [u_min, u_max]',
  formulaOptVelocityNote:
    '实时联动载气、柱长、截面尺寸（圆管 / 2D 矩形）、固定相材质、膜厚、柱温与出口压力（常压 / 真空 GC-MS / 自定义）。以最小塔板高度 H_min 对应理论最优点 ū_opt；推荐范围取非对称高效带：低速侧 H ≤ 1.04·H_min（抑制纵向扩散抬高峰谷），高速侧 OPGV H ≤ 1.10·H_min（兼顾分离速度），仪表盘按四舍五入整数范围判定状态。',
  formulaDiffusivityTitle: '气相二元扩散系数（Fuller–Schettler–Giddings 与 Blanc 混合律）',
  formulaDiffusivityNote:
    '载气扩散体积 V_B（Fuller）：He 2.67、H₂ 6.12、N₂ 18.5、Ar 16.2、Air 19.7、CH₄ 25.14。利用压力不变量 D_m(P)·P = D_m,1atm·P_atm 代入 w(Δp)，在真空出口 Pₒ = 0 时严格无奇异点。',
  formulaPhaseModelsTitle: '固定相材质传质模型与参考条件（CP-Sil 5 CB / PoraPLOT U）',
  formulaPhase5cbDetail:
    '100% PDMS WCOT 均相液膜；基准探针正癸烷（M_A = 142.28 g/mol, V_A = 208.56, k = 5.0）；D_s(T) = 1.25×10⁻⁹·exp[−(14 kJ/mol / R)(1/T − 1/373.15)] m²/s；滑块量程 0–10 µm（首次默认圆管 0.25 µm / 芯片 0 µm）。',
  formulaPhasePpuDetail:
    '极性 DVB/EGDMA 多孔聚合物 PLOT 层；轻极性基准探针（M_A = 46 g/mol, V_A = 52, k = 4.0）；D_pore,eff(T) = 1.0×10⁻⁸·√(T/333.15)·exp[−(8 kJ/mol / R)(1/T − 1/333.15)] m²/s，t_ads(T) = 0.8 ms·exp[(16 kJ/mol / R)(1/T − 1/333.15)]；0–1 µm 采用 C¹ 平滑因子 φ(df) = s²(3 − 2s)（df ≥ 1 µm 时 φ = 1）；滑块量程 0–25 µm（首次默认圆管 8.0 µm / 芯片 13.0 µm）。',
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
  summaryTitleMems: 'MEMS Summary',
  summaryTitleCircular: 'Capillary Summary',
  summaryCopyImage: 'Copy',
  summaryCopiedImage: 'Copied',
  summaryCopyFallback: 'Save PNG',
  summarySavePng: 'Save PNG',
  summaryStpBadge: 'STP 0 °C · 101.325 kPa',
  summaryStpShortBadge: 'STP 0 °C',
  summaryCarrierGas: 'Gas',
  summaryOvenTemp: 'Temp',
  summaryInletPressure: 'Pin',
  summaryOutletFlowStp: 'Flow',
  summaryLength: 'L',
  summaryChannelWidth: 'W',
  summaryEtchDepth: 'H',
  summaryInnerDiameter: 'ID',
  summaryEffWidth: 'Eff.W',
  summaryEffDepth: 'Eff.H',
  summaryEffId: 'Eff.ID',
  summaryFilmThickness: 'df',
  summaryEquivId: 'd_eq',
  summaryEffectivePrefix: 'Eff.',
  summaryUnitFlowStp: 'mL/min',
  summaryInvalidNotice: 'Invalid inputs',
  summaryResetOrder: 'Reset Order',
  summaryDragHint: 'Drag to reorder',
  summaryTileRoleDesc: 'Sortable parameter',
  summaryAnnounceMoved: '{label} moved to position {pos}',
  summaryAnnounceGrabbed: 'Grabbed {label}. Use arrow keys to move, Space or Enter to drop, Escape to cancel',
  summaryAnnounceDropped: '{label} dropped at position {pos}',
  summaryAnnounceCancelled: 'Reordering cancelled',
  summaryAnnounceReset: 'Parameter order reset to default',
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
  optimumPointShort: 'Optimum ū_opt',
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
  stationaryPhase: 'Stationary Phase',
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
  formulaOptVelocityTitle: 'Compressible Golay–Giddings Optimum Velocity & Practical Range [u_min, u_max]',
  formulaOptVelocityNote:
    'Dynamically couples carrier gas, column length, cross-section (circular / 2D rectangular), stationary phase, film thickness, oven temperature, and outlet pressure (1 Atm / Vacuum GC-MS / Custom). ū_opt minimizes compressible plate height H_min; the practical band is asymmetric: low side H ≤ 1.04·H_min (limits longitudinal diffusion) and high/OPGV side H ≤ 1.10·H_min (faster analysis), rounded to integer cm/s for gauge status evaluation.',
  formulaDiffusivityTitle: 'Gas-Phase Binary Diffusivity (Fuller–Schettler–Giddings & Blanc Rule)',
  formulaDiffusivityNote:
    'Carrier Fuller diffusion volumes V_B: He 2.67, H₂ 6.12, N₂ 18.5, Ar 16.2, Air 19.7, CH₄ 25.14. Using the pressure-invariant product D_m(P)·P = D_m,1atm·P_atm inside w(Δp) removes any singularity at vacuum outlet (Pₒ = 0).',
  formulaPhaseModelsTitle: 'Stationary Phase Mass-Transfer Models & Reference Conditions (CP-Sil 5 CB / PoraPLOT U)',
  formulaPhase5cbDetail:
    '100% PDMS WCOT liquid film; n-decane reference probe (M_A = 142.28 g/mol, V_A = 208.56, k = 5.0); D_s(T) = 1.25×10⁻⁹·exp[−(14 kJ/mol / R)(1/T − 1/373.15)] m²/s; slider range 0–10 µm (initial defaults: circular 0.25 µm / MEMS 0 µm).',
  formulaPhasePpuDetail:
    'Polar DVB/EGDMA porous polymer PLOT layer; light polar reference probe (M_A = 46 g/mol, V_A = 52, k = 4.0); D_pore,eff(T) = 1.0×10⁻⁸·√(T/333.15)·exp[−(8 kJ/mol / R)(1/T − 1/333.15)] m²/s, t_ads(T) = 0.8 ms·exp[(16 kJ/mol / R)(1/T − 1/333.15)]; C¹ smoothstep factor φ(df) = s²(3 − 2s) on 0–1 µm (φ = 1 for df ≥ 1 µm); slider range 0–25 µm (initial defaults: circular 8.0 µm / MEMS 13.0 µm).',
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
