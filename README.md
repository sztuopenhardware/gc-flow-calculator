# GC Flow Calculator

Live Demo / 在线使用：[https://sztuopenhardware.github.io/gc-flow-calculator/](https://sztuopenhardware.github.io/gc-flow-calculator/)
Repository / 代码仓库：[https://github.com/sztuopenhardware/gc-flow-calculator](https://github.com/sztuopenhardware/gc-flow-calculator)

An open-source, clean-room web calculator for capillary gas chromatography (GC) pressure, flow, linear velocity, holdup time, split ratio, inlet liner flow, and suggested splitless purge time. Built with React, TypeScript, and Vite, ready for GitHub Pages deployment.

开源、净室实现的毛细管气相色谱（GC）压力流量计算器，支持压力 / 流量 / 平均线速度三向联动、死时间、分流计算、衬管流量与建议不分流吹扫时间计算，内置中/英双语界面与 GitHub Pages 自动部署配置。

## Features / 功能特性

- **Circular Capillary & Rectangular MEMS Channels / 圆形毛细管与矩形 MEMS 柱双模式**：支持一键切换圆形毛细管柱与矩形截面 MEMS 气相色谱芯片（输入通道宽度 $w$、刻蚀深度 $h$ 与四壁均匀涂敷膜厚 $d_f$），采用二维泊松方程精确级数渗透率 $K$ 与真实截面积 $A = w_{\text{eff}} h_{\text{eff}}$ 原生求解，并自动展示等效圆管内径 $d_{\text{eq}}$、深宽比 $h/w$ 与表压流量比 $P_g / Q$（NTP/STP 双口径）。
- **6 Carrier Gases / 6 种载气**：He、H₂、N₂、Ar/CH₄ (95:5)、Ar、Air，带最佳线速度区间可视化指示与当前柱温动态黏度显示。
- **Explicit Lock + Smart Coupling / 显式锁定与三向联动**：进样口表压 ↔ 出口流量 ↔ 平均线速度实时双向计算；编辑任意一项自动锁定该项，也可手动点击锁图标切换，避免修改柱温时数值“乱跳”。
- **Outlet Modes & Units / 出口压力与单位**：支持 `psi` / `kPa` / `bar` 无漂移切换，支持 `1 Atm`、`Vacuum`（GC-MS 真空无奇异点解）、`Other` 自定义绝对出口压力。
- **Complete Auxiliary Modules / 完整辅助模块**：
  - Holdup (dead) time / 保持时间（死时间）
  - Split vent flow ↔ Split ratio bidirectional lock / 分流出口流量 ↔ 分流比双向联动
  - Inlet liner actual volumetric flow / 进样口衬管实际体积流量
  - Suggested splitless purge time (`2×` liner volume sweep) / 建议不分流吹扫时间
- **Dual NTP / STP Side-by-Side Comparison / 双标况同屏对照编辑**：所有标况体积流量（柱出口流量、分流出口流量、总流量）同时展示 **NTP (`25 °C, 101.325 kPa`, `mL/min`)** 与 **STP (`0 °C, 101.325 kPa`, `sccm`)**，分别对应 **GC Calculators** 与常见实验 **MFC** 标定口径。柱出口与分流出口均提供双可编辑输入框，输入任意一个即实时换算另一个并保持物理摩尔流量一致，无需来回切换。
- **Altitude Ambient Pressure / 当地大气压微调**：高级设置支持调整当地环境大气压（海平面 `101.325 kPa` / 高原 `85.0 kPa`）。
- **Presets & Shareable URL / 柱规格预设与链接分享**：内置 6 种常用毛细管柱规格快捷预设，完整状态同步至 URL 查询参数，一键复制分享链接。
- **Bilingual & Responsive / 双语响应式**：简体中文 / English 一键切换，兼容桌面双栏与移动端单栏操作。

## Physical Models / 物理模型与参考条件

- **Unified Compressible Poiseuille Flow**:
  $$F_{\text{ref}} = \frac{K A \, (P_i^2 - P_o^2)}{2 \, \eta(T_c) \, L \, P_{\text{ref}}} \cdot \frac{T_{\text{ref}}}{T_c}$$
- **Average Linear Velocity** (singularity-free at $P_o = 0$, true cross-sectional area $A$):
  $$\bar{u} = \frac{3 \, K \, (P_i^2 - P_o^2)^2}{4 \, \eta(T_c) \, L \, (P_i^3 - P_o^3)}$$
- **Circular Capillary**: $d_{\text{eff}} = d - 2 d_f$, $A = \pi d_{\text{eff}}^2 / 4$, $K = d_{\text{eff}}^2 / 32$
- **Rectangular MEMS Channel** ($w_{\text{eff}} = w - 2 d_f$, $h_{\text{eff}} = h - 2 d_f$, $a = \min(w_{\text{eff}}, h_{\text{eff}})$, $b = \max(w_{\text{eff}}, h_{\text{eff}})$):
  $$K = \frac{a^2}{12}\left[1 - \frac{192}{\pi^5}\frac{a}{b}\sum_{k=0}^{19}\frac{\tanh\!\left(\frac{(2k+1)\pi b}{2a}\right)}{(2k+1)^5}\right], \qquad d_{\text{eq}} = \left(\frac{128 K A}{\pi}\right)^{1/4}$$
- **Holdup Time**: $t_M = L / \bar{u}$
- **Gas Viscosity Models**:
  - He, H₂: NIST power-law fits anchored at $T_0 = 273.15\text{ K}$
  - N₂, Ar, Air: Sutherland correlations anchored at $T_0 = 273.15\text{ K}$
  - Ar/CH₄ (95:5): Wilke binary mixture rule combining Ar and CH₄ Sutherland models
- **Dual Reference Flow Conversion**:
  $$F_{\text{STP}}\,(0\,^\circ\text{C},\,\text{sccm}) = F_{\text{NTP}}\,(25\,^\circ\text{C},\,\text{mL/min}) \times \frac{273.15}{298.15} \approx 0.91615 \times F_{\text{NTP}}$$
- **Inlet Liner Flow & Purge Time**:
  - Ideal gas conversion from $(T_{\text{ref}}, P_{\text{ref}})$ to $(T_{\text{inlet}}, P_i)$
  - Suggested splitless purge time: $t_{\text{purge}} = 2 \times V_{\text{liner}} / F_{\text{col,inlet}}$

> **Disclaimer / 免责声明**: This project is an independent clean-room implementation based purely on published literature and NIST gas-property correlations. It contains no proprietary code, libraries, databases, or trademarks from any instrument vendor. Results may differ by ~1% from commercial desktop calculators due to minor differences in viscosity correlation fits.

## Local Development / 本地开发

```bash
npm install
npm test        # Run Vitest unit tests
npm run dev     # Start local Vite dev server
npm run build   # Type-check and build production bundle to dist/
```

## Deploy to GitHub Pages / 部署至 GitHub Pages

1. Repository: [`sztuopenhardware/gc-flow-calculator`](https://github.com/sztuopenhardware/gc-flow-calculator) (default branch `main`).
2. In repository settings: **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. The included workflow `.github/workflows/deploy.yml` automatically runs `npm ci`, `npm test`, `npm run build`, and deploys `dist/` to [`https://sztuopenhardware.github.io/gc-flow-calculator/`](https://sztuopenhardware.github.io/gc-flow-calculator/) on every push to `main`.

## License

[MIT](./LICENSE)
