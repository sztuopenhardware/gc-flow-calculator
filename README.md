<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="GC Flow Calculator：毛细管与 MEMS 芯片柱的气相色谱压力、流量、线速度与动态最佳线速度计算器；右侧为 He、30 m × 0.25 mm 柱在 100 °C 下的 H–ū 曲线及 27–44 cm/s 推荐范围">
</p>

<p align="center">
  <a href="https://sztuopenhardware.github.io/gc-flow-calculator/"><b>在线使用 · Live Demo</b></a>
  &nbsp;·&nbsp; 简体中文 / English &nbsp;·&nbsp; 100% 浏览器本地计算 &nbsp;·&nbsp; <a href="./LICENSE">MIT</a>
</p>

输入色谱柱（圆形毛细管或矩形 MEMS 通道）、载气、柱温和出口条件，即可同时得到进样口压力、出口流量（NTP / STP）、平均线速度、死时间，以及随柱参数实时变化的最佳线速度范围。

Enter a column (round capillary or rectangular MEMS channel), carrier gas, oven temperature and outlet condition to get inlet pressure, NTP/STP flow, average linear velocity, holdup time and a live optimum-velocity range — computed entirely in your browser.

<p align="center"><img src="./assets/readme/section-proof.svg" width="100%" alt="01 实际界面 · See it in action"></p>

<p align="center"><img src="./assets/readme/showcase.webp" width="100%" alt="界面截图：左为圆形毛细管模式的载气、最佳线速度仪表与参数汇总；右上为 MEMS 芯片 PoraPLOT U 模式；右下为导出的 PPT 参数汇总 PNG"></p>

- **三向联动**：进样口表压 ↔ 出口流量 ↔ 平均线速度，编辑哪项就锁定哪项，改柱温时数值不乱跳。
- **动态最佳线速度**：6 种载气的推荐范围随柱长、截面、固定相、膜厚、柱温和出口压力实时更新。
- **PPT 参数汇总**：载气、柱温、表压、流量、柱长、截面、膜厚等 9 项可拖拽排序，一键复制或保存 3× 白底 PNG。

<p align="center"><img src="./assets/readme/section-how.svg" width="100%" alt="02 计算原理 · How it works"></p>

<p align="center"><img src="./assets/readme/workflow.svg" width="100%" alt="流程：载气、柱温、出口、圆管或 MEMS 几何与固定相 → 可压缩 Poiseuille 流动与 Golay–Giddings 板高模型 → 三向联动、最佳线速度仪表、PPT 汇总 PNG 与分享链接"></p>

1. **气路**：统一可压缩 Poiseuille 方程；圆管 $K = d^2/32$，矩形通道用 20 项级数精确渗透率并给出等效圆管内径；真空出口（GC-MS）无奇异点。
2. **最佳线速度**：可压缩 Golay–Giddings 板高方程；圆管用 Golay 气相传质项，矩形通道用 2D 色散模型；固定相可选 CP-Sil 5 CB（PDMS 液膜）或 PoraPLOT U（多孔层扩散 + 吸附动力学）。推荐范围取低速侧 $H \le 1.04\,H_{\min}$、高速侧 $H \le 1.10\,H_{\min}$。
3. **双标况**：NTP（25 °C，GC Calculators 口径）与 STP（0 °C，MFC sccm）同屏双向换算。

| 示例条件 | ū_opt | 推荐范围 |
| --- | ---: | ---: |
| He · 30 m × 0.25 mm × 0.25 µm CP-Sil 5 CB · 100 °C · 常压 | 32.8 cm/s | 27–44 cm/s |
| 同上 · 真空出口（GC-MS） | 42.6 cm/s | 37–53 cm/s |
| He · 4 m × 73 × 500 µm MEMS · 1.8 µm CP-Sil 5 CB · 60 °C | 30.6 cm/s | 24–45 cm/s |
| He · 25 m × 0.25 mm × 8 µm PoraPLOT U · 60 °C | 28.8 cm/s | 23–42 cm/s |

> 最佳线速度使用代表性探针标定（CP-Sil 5 CB：正癸烷，$k = 5$；PoraPLOT U：轻极性组分，$k = 4$），用于比较趋势与选择工作点，不代表某一具体组分的精确值。

<p align="center"><img src="./assets/readme/section-start.svg" width="100%" alt="03 开始使用 · Get started"></p>

**直接使用**：打开 <https://sztuopenhardware.github.io/gc-flow-calculator/>，所有参数会同步到地址栏，复制链接即可分享同一工况。

**本地开发**：

```bash
npm install     # Install dependencies / 安装依赖
npm test        # Run Vitest unit tests / 运行单元测试
npm run dev     # Start local Vite dev server / 启动本地开发服务器
npm run build   # Type-check and build dist/ / 类型检查并构建
```

## 功能一览 · Features

- 圆形毛细管 / 矩形 MEMS 双模式：输入 $w$、$h$、$d_f$，显示有效截面、等效圆管内径 $d_{\text{eq}}$、深宽比与表压流量比
- 6 种载气：He、H₂、N₂、Ar/CH₄ (95:5)、Ar、Air，显示柱温下动态黏度
- 固定相 CP-Sil 5 CB / PoraPLOT U，按材质分别记忆膜厚（0–10 µm / 0–25 µm）
- 出口 1 Atm / 真空 / 自定义绝压；`psi` / `kPa` / `bar` 无漂移切换；当地大气压微调
- 死时间、分流比 ↔ 分流流量、衬管实际流量、建议不分流吹扫时间（2× 衬管容积）
- 预设：6 种毛细管柱 + 5 种 MEMS 芯片；完整状态写入 URL（含固定相 `sp=ppu`）
- 中英双语；键盘、读屏、高对比度与减少动效适配

## 物理模型 · Physical models

<details>
<summary>展开公式 / Show equations</summary>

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
- **Compressible Golay–Giddings**:
  $$H(\Delta p) = f_1\left[\frac{2}{w} + f_{\text{geo}}(k)\,L_c^2\,w\right] + C_s\,\bar{u}$$
  with $w = \frac{K}{2\eta L D_{m,1\text{atm}} P_{\text{atm}}}\,\Delta p\,(P_i + P_o)$, circular $f_{\text{circ}} = \frac{1 + 6k + 11k^2}{96(1+k)^2}$ ($L_c = d_{\text{eff}}$), rectangular $f_{\text{rect}}(\alpha, k)$ (Poppe 2D, $L_c = \min(w_{\text{eff}}, h_{\text{eff}})$).
- **Stationary-Phase Mass Transfer**:
  $$C_{s,\text{PDMS}} = g(k)\frac{d_f^2}{D_s(T)}, \qquad C_{s,\text{PLOT}} = g(k)\frac{d_f^2}{D_{\text{pore}}(T)} + \frac{2k}{(1+k)^2}\,t_{\text{ads}}(T), \qquad g(k) = \frac{2k}{3(1+k)^2}$$
- **Gas Diffusivity**: Fuller–Schettler–Giddings correlation; Ar/CH₄ (95:5) combined via Blanc's law.

</details>

## 部署 · Deploy

1. 仓库：[`sztuopenhardware/gc-flow-calculator`](https://github.com/sztuopenhardware/gc-flow-calculator)（默认分支 `main`）。
2. 在 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。
3. 推送到 `main` 后，`.github/workflows/deploy.yml` 会自动运行 `npm ci`、`npm test`、`npm run build`，并将 `dist/` 部署到 GitHub Pages。

## 免责声明与许可 · Disclaimer & License

This project is an independent clean-room implementation based purely on published literature and NIST gas-property correlations. It contains no proprietary code, libraries, databases, or trademarks from any instrument vendor. Results may differ by ~1% from commercial desktop calculators due to minor differences in viscosity correlation fits.

[MIT](./LICENSE)
