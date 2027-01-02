import{r}from"./index-EJHLsZSZ.js";import"./structures-XBo5pMS3.js";const c=`# Device models in v0.4.0

**Multilayer heterojunction** is the default when entering Device without imported J–V data. Choose p-i-n or n-i-p from the illuminated face, insert films, and run a steady-state simulation. **Ion migration & hysteresis** scans the same geometry forward and backward. **2T tandem** and **4T tandem** connect two steady-state junctions under one filtered spectrum. All four run directly in the browser, including the GitHub Pages build. Device also supports experimental J–V fitting, local SimSS and ZimT, the original single absorber, thickness sweeps and a single diode.

## Device geometry and illumination

[stack.js](../src/stack.js) resolves a generic hole transport layer (HTL), a perovskite absorber (PVK), an electron transport layer (ETL) and up to six extra films. Calibrate material parameters independently. The colored strip gives **order and thickness in nm**. It is schematic. The profile plot and exported coordinates use the physical widths.

- **p-i-n** places the HTL toward the light. **n-i-p** places the ETL toward the light. Displayed x is measured from the illuminated face. The potential reference stays at the hole electrode, so n-i-p has the opposite potential slope. The voltage and power convention stays output positive.
- Insert **p layer**, **Spacer** or **n layer** as an editable starting point. Move a film to the other side of the absorber or reorder it within its side. Each film contributes its own displacement field, carrier transport, bulk SRH loss and fixed charge. All extra films are optically transparent and ion blocking. The absorber is the only photogenerating and ion-conducting film. Its two interface trap sheets remain at the PVK boundaries.
- In a single junction the specified generation is the **volume mean**. The UI uses α = 5 × 10⁴ cm⁻¹ initially. The solver assigns the exact fractional generation in an absorber bin from depth a to b, with lengths in cm, as $(e^{-αa}-e^{-αb})/(1-e^{-αL})$. Varying α redistributes the same total generation. For uniform generation, set α to zero. That is also the default for direct calls omitting \`alpha_cm\`, preserving v0.2 numerical controls. A uniform source and unchanged electrical inputs give identical J–V for mirrored geometries. An asymmetric stack under directional illumination can collect different currents.
- The active area A defaults to 0.1 cm². J is in mA/cm², I = AJ is in mA and P = VI in mW. Area scales current and power while leaving current density, FF and efficiency unchanged. Use **CSV** in the current or tandem panel to download all circuits, including both scan directions when present. The profile export contains the physical grid and local generation and doping. The two zero-width nodes are contact boundary values.
- To see the illumination effect clearly, set the absorber mobility to 0.5 cm²/Vs, α to 10⁵ cm⁻¹ and the p-side trap density to 10¹² cm⁻². The other defaults give simulated Jsc ≈ 22.42 mA/cm² for p-i-n and 23.87 mA/cm² for n-i-p. These are illustrative calculations.

Programmatic inputs use \`architecture: 'pin' | 'nip'\`, \`area_cm2\`, \`alpha_cm\`, and \`interlayers\`. The interlayer list is ordered from hole to electron contact within each \`side\`, independent of illumination. A signed \`doping_cm3\` is ionized donors minus acceptors. Positive \`ec_shift\` and \`ev_shift\` raise the corresponding band edge relative to the absorber, before electrostatic shifts. A nonpositive layer thickness, invalid side, out-of-range parameter or extra film gap below 0.7 eV fails validation.

\`\`\`js
import { layerPresets, solveStack, scanStack } from './src/stack.js'
const geometry = {
  architecture: 'nip',
  alpha_cm: 5e4,
  area_cm2: 0.1,
  interlayers: [
    { ...layerPresets.hole, thickness_nm: 12, doping_cm3: -5e16 },
    { ...layerPresets.spacer, side: 'n', ec_shift: 0.02 },
  ],
}
const steady = solveStack(geometry)
const scan = scanStack({ ...geometry, scan_rate: 0.01, ion_cm3: 5e16 })
\`\`\`

## Two-junction tandems

[tandem.js](../src/tandem.js) evaluates both junctions using the same multilayer drift–diffusion model. The top absorber must have a larger gap. The two areas are equal. The default cells are 400 nm / 1.75 eV and 800 nm / 1.20 eV with α = 5 × 10⁴ cm⁻¹, interlayer transmission 0.95 and 2T interconnect resistance 0.5 Ω cm².

**Optical coupling.** The [bundled ASTM G173 AM1.5G spectrum](../src/am15g.js) covers 280–4000 nm and is normalized once to 100 mW/cm². See [data provenance](../THIRD_PARTY.md). Piecewise-linear irradiance is integrated analytically with breakpoints at both absorption edges. Each absorber has a constant above-gap absorptance $A_i=1-e^{-α_i L_i}$ and zero subgap absorptance. For incident spectral irradiance S and interlayer transmission T, the top absorbs $S A_1$ and the bottom absorbs $S(1-A_1)T A_2$. One absorbed photon creates one pair. Photon flux divided by absorber thickness sets the mean G and supersedes manual generation values. The profile inside each absorber follows the bin integral above. Optical absorption, interlayer loss and transmitted power sum to the one incident budget. The bottom cell receives only residual light.

**2T.** The junctions have the same orientation and carry the same current density. Both static J–V solutions include a reverse-bias extension to the opposite cell's gap voltage, so the weaker junction may have a negative bias near stack short circuit. Each monotone curve is inverted by linear interpolation. The union of the current knots yields the piecewise-linear terminal curve $V(J)=V_1(J)+V_2(J)-J R/1000$ for J in mA/cm². Terminal Jsc is obtained at zero total voltage. Voc is the sum of subcell open-circuit voltages. Pmax uses the quadratic maximum within each linear segment. CSV includes subcell bias at each series point, and the extended individual branches. A nonmonotone branch or missing zero crossing stops the calculation.

**Match Jsc by varying top thickness** bisects 100–1200 nm. Every trial recomputes the filtered spectrum and both collected short-circuit currents. A full 2T solve verifies an absolute mismatch below 0.001 mA/cm² and updates the top thickness. Matching may fail if the endpoints do not bracket a root. This search targets Jsc agreement. Maximum tandem PCE may occur at a different thickness.

**4T.** Each cell has independent terminals, orientation and maximum-power point. The shared-area efficiency is $100(P_{max,1}+P_{max,2})/P_{in}$ using power densities. The result contains two separate curves. There is no aggregate Voc, Jsc or FF. When viewing subcell PCE, both contributions use the original common-aperture power denominator. Subcell profiles are at their individual short circuits in both connection modes.

\`\`\`js
import { solveTandem, matchTandem } from './src/tandem.js'
const series = solveTandem()
const independent = solveTandem({ connection: '4T', bottom: { architecture: 'nip' } })
const matched = matchTandem({ top: { bandgap_ev: 1.75 } })
\`\`\`

**Numerical checks.** Default 2T gives 2.178 V, 18.20 mA/cm² and 34.27% simulated PCE. Default 4T gives 34.80% combined PCE. Matching the default 2T inputs yields about 494.7 nm for the top thickness. Reproduce with \`node --test tests/stack.test.mjs tests/device-structures.test.mjs\`.

**Scope.** The optical approximation neglects reflection, interference, wavelength-dependent above-gap absorption, radiative coupling and photon recycling. The series connection uses a lumped ohmic interconnect and omits tunnelling physics and reverse breakdown. These simulations use SRH-only recombination and ideal selective contacts. They are illustrative, uncalibrated calculations. The 2T/4T distinction and filtered bottom illumination follow the modeling context of [D. Jayan K, Advanced Theory and Simulations (2022)](https://doi.org/10.1002/adts.202100611). The calculation uses generic layers and independently chosen parameters.

## Multilayer and ion physics

The absorber uses the same units, incident energy budget and bulk SRH model as the single-layer solver below. The browser stack solver permits an extended generation range of 10¹⁶–5 × 10²² cm⁻³s⁻¹ for spectrally filtered or thin films. The manual UI and the local adapter use 10¹⁹–10²² cm⁻³s⁻¹. All inputs remain subject to the energy bound.

| Parameter | Default | Meaning |
|---|---:|---|
| htl_nm, etl_nm | 25, 30 | Transport layer thicknesses (nm) |
| htl_mu, etl_mu | 0.5, 1 | Equal electron and hole mobilities within each transport material (cm²/Vs) |
| htl_offset, etl_offset | 0.05, 0.05 | HTL valence edge rise and ETL conduction edge drop from PVK (eV) |
| trap_left, trap_right | 10¹⁰ each | Neutral midgap traps at PVK on the p and n sides, respectively (cm⁻²) |
| htl_acceptors, etl_donors | 10¹⁷ each | HTL acceptors and ETL donors (cm⁻³) |
| doping_cm3 | 0 | Absorber net ionized donor density (cm⁻³) |
| ion_cm3 | 5 × 10¹⁵ | Mobile monovalent cation density with fixed negative background (cm⁻³) |
| ion_diffusion | 10⁻¹² | Cation diffusion coefficient (cm²/s) |
| scan_rate | 0.1 | Voltage ramp magnitude in both directions (V/s) |

The outer transport layers have relative permittivity 10, minority-carrier blocking offsets of 0.5 eV, bulk lifetime 1 µs and default ionized acceptor (HTL) or donor (ETL) concentration 10¹⁷ cm⁻³. Majority contact densities and DOS follow the homogeneous model. The built-in voltage is reduced by the sum of the two signed offsets. The neutral interface recombination flux is the midgap SRH expression evaluated in the adjacent absorber cell with inverse lifetime replaced by surface velocity $S = C N_{it}$, where $C=10^{-8}$ cm³/s. This approximation neglects trap charging and explicit carrier transfer kinetics.

At every voltage a damped Newton solve couples electron and hole continuity to Poisson's equation with dielectric discontinuities and local net charge. Harmonic conductances join cell centers. Scharfetter–Gummel fluxes use the actual conduction and valence edge differences, including the material offsets. In scan mode the same Newton step includes a backward Euler drift–diffusion equation for the cations with flux $-D(∂_x c+c ∂_x φ/V_T)$, confined to the absorber by blocking boundaries. The fixed background subtracts the initial concentration from the Poisson charge. Static mode excludes mobile ions.

The scan starts at short circuit with uniform ions, advances at the requested rate up to the first nonpositive delivered current, then retraces the same biases without resetting the ions. Reported current is quasistatic electronic current. Dynamic electronic accumulation, displacement current, electrochemical reactions and degradation are excluded. Inspect both curves and the ion profiles at start, turnaround and end. The signed hysteresis index is $100(1-η_\\mathrm{forward}/η_\\mathrm{reverse})$ in percent. Its sign can change with conditioning, scan rate and material parameters. Download both directions from the hysteresis panel and spatial data from the profile panel.

**Reproducible control.** Set α = 0 for the uniform-generation control. Set cation density to 5e16 cm⁻³ and scan rate to 0.01 V/s. With the other defaults, simulated forward and reverse PCE are approximately 21.96% and 23.04%, giving HI ≈ 4.71%. With the browser default α = 5 × 10⁴ cm⁻¹, HI ≈ 5.10% for the same slow scan. Set density to zero and repeat. The two traces coincide to numerical accuracy. The default mesh uses 80 PVK cells and 10 cells in each transport layer, with voltage increment Eg/96. Halving that increment gives HI ≈ 4.68% for the same ionic case. Doubling mesh resolution instead gives ≈ 4.65%. Script users can change \`cells\` and \`steps\` with \`scanStack\` or \`solveStack\`. Recheck convergence for your inputs. The solver rejects nonconvergence, current or generation discrepancy of 10⁻⁴ mA/cm² or above, and relative ion conservation error of 10⁻⁶ or above.

## Experimental J–V fitting

Use a loaded Analyst sweep, import a CSV/TSV file directly, or choose **Load synthetic example**. Include 15–2500 points in a single monotonic scan spanning both axes. Confirm temperature and illumination. [fit.js](../src/fit.js) estimates Jph, J₀, ideality n, Rₛ and Rₛₕ by bounded nonlinear least squares with three initial idealities, a damped normal-equation solve and implicit current derivatives. The following equation uses A/cm² and Ω cm² internally.

$$
J=J_{ph}-J_0[\\exp((V+JR_s)/(nV_T))-1]-(V+JR_s)/R_{sh}.
$$

Each fifth sample starting at index 2 is withheld during validation, preserving endpoints. Final parameters and R², MAE and RMSE use all points. The separate holdout RMSE tests interpolation within the same scan. It does not measure performance on an independent device. Current errors use mA/cm². Inspect residuals, bound warnings and the measured/fitted overlay. The five circuit parameters alone cannot determine unique ion, interface-trap or bulk-lifetime values.

## Local SIMsalabim 5.37

The native modes use only the fixed three-layer HTL / PVK / ETL geometry with uniform generation. They do not accept browser architecture, interlayers, area, dopant or spectral controls. The optional [adapter](../perovpilot/simsalabim.py) supports the upstream [5.37 input format](https://github.com/kostergroup/SIMsalabim/tree/cb60f4de75ac3945d47f48a10339b19840ada8c3). Install [the upstream binaries or compile the source](https://github.com/kostergroup/SIMsalabim#quickstart-guide) separately. Place the executables in \`SimSS/simss\` and \`ZimT/zimt\` under the same root, with .exe on Windows. Use trusted binaries matching that version. In the same shell, set the absolute installation path and start the local backend from the PerovPilot root after installing dependencies and building the app.

Linux or macOS:

\`\`\`sh
export PEROVPILOT_SIMSALABIM=/absolute/path/to/SIMsalabim
python -m unittest discover -s tests -p test_simsalabim.py -v
python -m perovpilot.server
\`\`\`

Windows PowerShell:

\`\`\`powershell
$env:PEROVPILOT_SIMSALABIM = 'C:\\Research\\SIMsalabim'
python -m unittest discover -s tests -p test_simsalabim.py -v
python -m perovpilot.server
\`\`\`

Open the loopback app and choose **SIMsalabim · SimSS** for steady state or **SIMsalabim · ZimT** for a transient triangular voltage scan. Set maximum bias above Voc. The availability flags in Settings only check for executable files. Test both programs with the commands above. The public site has no access to local executables.

The API accepts \`POST /api/simsalabim\` with a JSON body such as \`{"engine":"zimt","scan_rate":0.1,"vmax":1.3}\`. The server converts typed parameters to SI units and writes ordered 5.37 setup and layer files in a temporary directory. Each run uses a fixed executable, fixed filenames, a reduced environment and a 36 s process timeout. The response contains the sampled forward curve and, for ZimT, the reverse curve with timestamps. The client computes the same metrics used by Analyst. Incomplete grids, invalid results or execution errors fail explicitly.

The external stack is mirrored to place the cathode at x = 0 and use SimSS's increasing-bias convention. Jext is multiplied by −0.1 to convert A/m² to output-positive mA/cm². The absorber conduction edge is 4 eV below vacuum. Neutral midgap traps use equal capture coefficients of 10⁻¹⁴ m³/s. Interface transfer velocities are 10³ m/s. SimSS omits mobile ions and stops just beyond Voc. ZimT uses the upstream steady initial state at 0 V, then scans to the requested bias and back in 80 steps per leg with constant illumination. Its full terminal current and initialization differ from the quasistatic browser scan. Direct numerical equality between these models is not expected. Consult the [upstream manual](https://simsalabim-online.com/manual/) before fitting a real device.

## Original single-absorber model

Use Device to isolate the effect of transport and bulk recombination in an idealized photovoltaic absorber. The browser runs [solveDD](../src/drift.js) offline. The [Python reference](../perovpilot/drift.py) solves the same equations with NumPy and SciPy. Both use a self-consistent finite-volume model. No external simulator or API key is needed.

### Inputs and units

| Argument | Default | Allowed range | Meaning |
| --- | ---: | ---: | --- |
| \`thickness_nm\` | 500 | 100–1200 | Absorber thickness in nm |
| \`mobility\` | 10 | 0.1–100 | Equal electron and hole mobilities in cm² V⁻¹ s⁻¹ |
| \`lifetime_ns\` | 100 | 1–2000 | Equal SRH lifetimes in ns |
| \`generation\` | 3 × 10²¹ | 10¹⁹–10²² | Uniform free-pair generation in cm⁻³ s⁻¹ |
| \`epsilon_r\` | 25 | 5–80 | Relative permittivity |
| \`bandgap_ev\` | 1.55 | 1.0–2.3 | Bandgap in eV |
| \`temperature_k\` | 300 | 250–350 | Absolute temperature in K |
| \`cells\` | 100 | 40–400 | Number of uniform intervals, integer |

The incident reference power is fixed at 100 mW/cm². A check rejects generation requiring more than this power even at the minimum pair creation energy, using $q E_g G L$ with the numerical gap in eV and thickness in cm. This necessary energy bound alone does not ensure compatibility with the solar spectrum. A user-supplied generation rate needs an independent optical calculation or measurement. The [web thickness sweep](../src/pilot.js) assumes a single effective absorption coefficient $α=5 × 10^4$ cm⁻¹. It rescales the volume-average generation from the reference thickness $L_0$ as follows.

$$
G(L)=G(L_0) \\frac{L_0}{L} \\frac{1-\\exp(-αL)}{1-\\exp(-αL_0)}.
$$

An individual \`solveDD\` or \`simulate\` call uses the input generation directly. To hold the generated sheet current fixed in a custom sweep, keep $G L$ constant.

### Equations and boundary conditions

The intrinsic layer extends from the hole contact at $x=0$ to the electron contact at $x=L$. All lengths in the solver are in cm. With $V_T=k_BT/q$ and $E=-d\\phi/dx$, the equations are

$$
\\varepsilon\\phi''=q(n-p),\\quad
J_n=q\\mu(nE+V_T n'),\\quad
J_p=q\\mu(pE-V_T p').
$$

$$
J_n'=q(R-G),\\qquad J_p'=q(G-R),\\qquad
R=\\frac{np-n_i^2}{\\tau(n+p+2n_i)}.
$$

The last expression is midgap Shockley–Read–Hall recombination with equal lifetimes. The fixed densities of states are $N_C=N_V=10^{18}\\,\\mathrm{cm}^{-3}$. The Boltzmann approximation gives $n_i=N_C\\exp[-E_g/(2V_T)]$.

Ideal selective contacts impose $p(0)=n(L)=N_0=10^{17}\\,\\mathrm{cm}^{-3}$, $J_n(0)=J_p(L)=0$, $\\phi(0)=0$, and $\\phi(L)=2V_T\\ln(N_0/n_i)-V$. Delivered current is $-J_n-J_p$. The short-circuit band diagram references the hole contact Fermi level.

The single-absorber solver neglects explicit transport layers, mobile ions, hysteresis, doping, interface resistance and recombination, optical interference, radiative and Auger recombination, and degradation. The calculated efficiency is an illustrative model result. It has no experimental calibration and should not be used for record-efficiency or lifetime claims.

### Numerical method and diagnostics

Scharfetter–Gummel fluxes connect adjacent nodes. A damped, coupled Newton iteration solves Poisson and both continuity equations with analytic derivatives. Continuation reuses the nearest converged state. The browser solves the block tridiagonal Newton system by banded elimination with partial pivoting. Python uses \`scipy.linalg.solve_banded\`. Both require a small equation residual, spatially constant total current, and agreement with the integrated net generation, allowing for floating-point cancellation near the contacts. Nonconvergence raises an explicit error.

The sweep brackets open circuit and refines the voltage and maximum power on the generating branch. The browser uses bisection and golden-section search. Python uses Brent root finding and bounded scalar minimization. The curve includes the maximum-power point and a zero-current point at the refined open-circuit voltage.

- \`metrics\` gives Voc and Vmp in V, Jsc and Jmp in mA/cm², and FF and PCE in percent.
- \`curve\` contains \`v\` and \`j\`. The short-circuit \`profile\` contains position \`x\` in nm, potential \`phi\` in V, band edges \`ec\` and \`ev\` in eV and carrier densities \`n\` and \`p\` in cm⁻³.
- \`current_error\` is the largest current span across the film over all solved biases, in mA/cm². \`balance_error\` is the largest difference between spatially averaged delivered current and the integral of net generation in the same units. Compare both with \`j_generation\` and refine the mesh when needed.

### Reproduction

Run from the repository root after installing the corresponding dependencies.

\`\`\`sh
node --test tests/drift.test.mjs
python -m unittest discover -s tests -p test_drift.py
python -c "from perovpilot.drift import simulate; print(simulate()['metrics'])"
\`\`\`

| Cells | Voc (V) | Jsc (mA/cm²) | FF (%) | PCE (%) |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 1.197073 | 24.024714 | 85.2775 | 24.5252 |
| 200 | 1.197058 | 24.024724 | 85.2773 | 24.5249 |

These are numerical regression targets with the default inputs. Tests cover dark equilibrium, mirror symmetry, discrete Poisson residual, grid refinement, current balance, invalid inputs, and agreement between the browser and Python on two illuminated cases. Independent comparison with a calibrated device remains necessary for quantitative use.
`,d=`# Scholar · PDF evidence, J–V and lifetime curves

## 从论文到曲线

1. 在 **文献助手 → 导入 PDF / 文件** 中选择本地 PDF。网页版只在首次需要时加载随应用发布的 PDF.js 和解析进程。无需账号、模型密钥或 Python。离线单文件版内含解析器。
2. 导入后自动打开该文献。先看 **器件性能** 表，再看层序、制备工艺和测试条件。点击页码查看原文摘录和 PDF 原页。表格按单行或同一句中的数据分组，缺项以「—」显示。**器件 CSV** 导出每组参数，**导出原文证据** 可分组导出带页码的摘录。文献库 JSON 保留完整记录。
3. 如果识别出带单位的两列电压和电流密度或电流扫描表，可直接查看曲线。只有 Voc、Jsc、FF 和 PCE 汇总值时，无法唯一确定曲线。请使用原图取点。
4. 选择 **提取 J–V / I–V 曲线**。若检测到可识别的线性刻度，会自动打开对应图页、预填轴范围并显示三个标记点。请核对单位、标记点与原图刻度，必要时点击 **重新标定**。页码旁的「提及」提示仅用于定位。无法识别刻度时，手动输入横纵轴刻度及单位，再按左下、右下、左上顺序点击三个对应点。可放大并滚动到目标图。
5. 按扫描顺序点选同一条曲线，覆盖短路和开路两个交点，在拐点附近多取点。也可使用 **按颜色追踪** 点击清晰的彩色曲线。检查叠加的洋红色点，必要时在轨迹两端补取图中可见的点。灰黑、重叠或断续曲线宜手动取点。切换取点方式、页面或关闭原图会清除未导出的选点。
6. I–V 电流必须填写正的有效面积（cm²），再转换为电流密度。确认入射功率，默认值为 100 mW/cm²。**送至数据分析** 仅接受电压严格单调、包含或跨过 V = 0、且电流只有一个非零电压过零点的扫描。可继续在 Device 拟合。导出的曲线 JSON 含原始点、单位、来源和标定信息，CSV 保留原始电压与电流方向，转换至 V 和 mA/cm²。
7. 选择 **提取寿命曲线**，在原图中核对时间单位与纵轴。可用秒、分钟、小时或天，纵轴可选 PCE/PCE₀、保持率（%）、绝对 PCE（%）或用小数表示的绝对 PCE。**首点读数** 和 **末点读数** 保留原图含义并换算为百分数，**相对保持率** 则以实际采到的首点为基准。首点被遮挡、归一化或测试开始后才记录时，两种读数会有差异。
8. 在原图和重绘图之间核对轨迹。彩色像素、PDF 矢量、表格及手动取点会标明来源。**送至数据分析** 会打开对应的 J–V 或器件寿命分析。**寿命 CSV** 以小时及百分数导出。请同时保留 **来源与数据 JSON** 以追溯原始单位、缺口和标定。
9. 通过 **识别方法与参考文献** 查看坐标换算、追踪算法、T₈₀ / T₉₀ 及性能参数计算。详见[算法与复现说明](curve-digitization.md)。

打开文献后，解析汇总中会显示器件、工艺和测试数据的数量。层序图只表示材料顺序，厚度不按比例绘制。保持率条形图来自原文终点数据，不能用于推断中间时刻的变化。

在曲线页可选择自动检测到的子图和彩色曲线。请对照原图核实坐标、曲线与样品的对应关系，满足数据要求即可直接导出或传给数据分析。“已对照原图核实”为可选标记，JSON 会记录复核状态。配方、旋涂与加热示意图按原文识别到的操作展示，点击页码可查看原文。坐标无法识别、曲线重叠或灰度图应改用人工标定和取点。

## Data and privacy

Open **Scholar → Import** and select a trusted local PDF. The Pages build loads the PDF reader and worker from the same site on demand. The single-file build includes both. Reading and rendering run in the browser without sending PDF bytes to the server. Extracted bibliographic records, snippets, table values and study history can persist in browser storage. Reimport the original file after reloading to view figures again. Use Settings to clear local records. Crossref searches send the typed query. For optional Pilot model requests, see [agent data boundaries](agents.md).

Limits are 10 MiB, 100 pages and 500,000 extracted characters per PDF. Password-protected documents must be unlocked first. There is no general-purpose text OCR. Pages without selectable text can still be viewed and digitized if the renderer supports their images and fonts. Very large embedded images, unusual font encodings and some codecs may not render correctly. The reader caps individual images at 16 million pixels and fits the page within 2400 × 3400 pixels. Check the original document for missing content.

## Evidence and provenance

- Imports open at the top of the library. Select any other title to switch papers. Click a page number to see the excerpt and, while the PDF is open, its rendered page. Page numbers count from the first PDF page. **Devices CSV** exports the grouped rows. **Export supporting evidence** includes field-level values, uncertainty, qualifiers and excerpts by category. Library JSON includes the underlying records, including repeated observations.
- **Device performance** groups explicitly labelled metrics in a single sentence or a single table row. A dash means the field was not identified for that group. No value is borrowed from another sentence. Summary tables may have the four columns Voc, Jsc, FF and PCE in different orders and use a separate units row. Unitless FF from 0 to 1 in a recognized table is read as a fraction. The reader compares print order and spatially aligned text for column-oriented PDFs. It can miss complex, merged or image-only tables. Scalar values never generate a curve.
- **Device stack** preserves the printed order of three or more separated layers and uses explicit chemical abbreviations. **Fabrication** and **Testing & stability** are grouped by nearby actions. A retention percentage describes change over time. It is separate from conversion efficiency. If the main paper omits experimental details, import the supporting PDF separately.
- These local rules can misidentify samples, background citations, simulated devices, processing steps, areas and test conditions. Check the source before comparing results. PDF metadata, reading order, missing glyphs, superscripts and fragmented words can also introduce errors.
- Up to 500 evidence items and 12 raw scan tables with 5000 points total are retained per document. Detection looks for two labeled columns with explicit voltage and current or current-density units, followed by at least three numeric rows. Lifetime tables require a time column with units and an identifiable normalized PCE or unit-qualified efficiency or retention column followed by at least two numeric rows. The per-page caps are eight tables and 2500 points. Unsupported layouts require manual review. Forward and reverse scans must be separated.

## Digitize a figure

Choose **Digitize J–V / I–V**. On unrotated pages with readable voltage (V) and current density (mA/cm²) labels and at least four equally spaced numeric ticks on each linear axis, the reader may detect the plot, zoom to it and prefill the tick limits. The outer labelled ticks can fall inside the frame. Verify the three markers against the printed ticks, then click a colored series to trace it. Change panels with **Plot**. Use **Recalibrate** if any marker is misplaced.

For embedded raster panels, the local reader searches for plot frames and checks the spacing of numeric tick labels. Color tracking proposes candidate traces. Inspect the overlay, units and sample identity. The optional review checkbox records your verification in the JSON provenance. A valid trace can be exported or sent directly. Curves with overlapping colors or low contrast may need manual correction.

For unrecognized axes, select the page manually. A page marked as a mention is only a keyword hit. Use level, linear axes only. Enter axis units and printed limits. Mark the lower left, lower right and upper left corners in that order. Zoom and scroll to inspect a small panel. For a plotted pixel at (x, y), the horizontal value is X₀ + (x − x₀)(X₁ − X₀)/(x₁ − x₀). The vertical value follows the same rule, accounting for downward image coordinates.

Pick points in one scan direction, including both intercepts and several points around the knee. **Trace color** follows a continuous path through the selected pixel, using chroma, stroke positions and changes in slope. The search window depends on image width and candidate density. Missing columns do not add samples. Longer gaps and abrupt steps are flagged on dense traces. When a PDF contains usable stroke paths, **PDF vector** candidates preserve the drawn geometry, including samples along curved segments. Markers, nearby series, line widths and antialiasing can shift or interrupt a trace. Check the magenta overlay. Add visible missing endpoints manually or use manual selection for gray or overlapping curves. Switching mode, page or closing the figure clears unsaved selections.

The displayed value per pixel is a scale estimate. Line thickness, calibration and image quality can introduce larger errors. Optional snapping sets only the closest sample on each axis to zero within two rendered pixels. Verify those crossings visually. Do not extrapolate a missing crossing.

Set the active area in cm² for raw current, and verify the incident power (default 100 mW/cm²). **Open in Analyst** uses the same polarity normalization, monotone-sweep checks and piecewise linear interpolation as a CSV import. A scan must cover zero voltage with nonzero current and exactly one nonzero-voltage current crossing. Analyst reports Voc, Jsc, FF, PCE and the maximum-power point. Sparse curves can distort the maximum. Compare results with the paper for the same sample and scan.

**J–V CSV** uses V and mA/cm² with original signs. **Source + data JSON** preserves the file name, DOI where available, page, method, axis units, original point values and figure calibration when applicable. Valid scans also include normalized points, metrics, power and any area conversion. Interpret all reconstructed curves as estimates.

## Digitize lifetime

Open **Digitize lifetime** to extract PCE versus time. Select the relevant figure and curve, then check the axes and the first point. Time can be in seconds, minutes, hours or days. Choose normalized PCE, retention in percent, absolute PCE in percent or absolute fractional PCE. For a raster plot, time defaults to hours and the y-axis choice is only a suggestion based on the scale. Confirm both before analysis.

**Open in Analyst** shows the observed duration, relative retention and the first downward crossing of 90% or 80% relative to the first sample. Time is elapsed from that sample. A flagged gap bracketing a crossing makes that time uncertain. A threshold that was never observed has no extrapolated value. Initial transients or a later first sample can make these times differ from the publication. **Lifetime CSV** converts to hours and percent, preserving the source ordinate's meaning. CSV has no separate gap flags. Keep the JSON and inspect the overlay before reusing incomplete data.

See [algorithm details and validation](curve-digitization.md) for the measurement protocol, synthetic fixtures, PDF regression and known limitations.

## Verification

Run \`node --test tests/scholar*.test.mjs\` for synthetic checks of metadata, units, sample labels, table recognition, calibration, tracing, file retention, CSV escaping and Analyst calculations. To exercise the browser without a published article, import the following synthetic text as a TXT file or print it to a text-layer PDF. The table should give Voc = 1.1 V and Jsc = 20 mA/cm².

\`\`\`text
Synthetic cell
Glass/ITO/NiOx/Perovskite/C60/Ag
Spin coated at 3000 rpm and annealed at 110 °C for 20 min.
Voltage (mV) Current (mA)
0 2.0
500 1.9
900 1.7
1100 0
\`\`\`

Use 0.1 cm² for this synthetic example only.

The following separate TXT example should report relative retention of 70%, T₉₀ of 40 h and T₈₀ of 50 h. The first sample in this example is at 20 h.

\`\`\`text
Synthetic lifetime
Time (h),Normalized PCE
20,1
60,0.9
80,0.7
\`\`\`
`,h=`# 文献曲线取点 · 算法与验证

从 **文献助手** 打开论文，选择 **提取 J–V / I–V 曲线** 或 **提取寿命曲线**。先确认图号、样品、方向、刻度和单位，再比较原图的洋红色叠加点与重绘图。自动识别只给出候选。原始采样数据可用时，请优先采用原始数据。

## 哪些信息可用于取点

| 输入             | 处理方法                                                                                                    | 应检查的边界                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 两列数据表       | 直接读取带单位的数值。J–V 至少三行，寿命至少两行                                                            | 表头、样品一致性、正反扫。只有汇总参数或一句终点保持率时不生成曲线                 |
| 有文本图层的 PDF | 使用文字位置关联横纵轴、单位与数值刻度，检查两轴的线性间距                                                  | 旋转、分散的字符和多轴图可能需要手动标定                                           |
| PDF 中的描边路径 | PDF.js 读取矢量命令并变换至渲染坐标。检查横坐标单调性、路径跨度及线条颜色是否在页面上可见。曲线段细分后取样 | 路径可对应平滑线或拟合线。矢量顶点及细分点不一定对应实测点                         |
| 位图             | 识别矩形图框、数字模板及线性刻度。分别搜索候选颜色和连续路径                                                | 默认时间单位为小时。纵轴选项仅根据刻度范围建议。颜色和范围无法确定物理量或区分样品 |
| 人工标定或取点   | 按左下、右下、左上三个刻度点标定。按颜色选取种子点，或逐一点取可见数据                                      | 仅适用于水平、垂直且线性的两条轴。旋转、断轴及对数图应另行处理                     |

页面关键词与图注用于排序，无法确认子图内容。提取不需要推理服务或将文件发送给第三方。每个样本坐标均来自表格、渲染图或 PDF 的绘图信息。**来源与数据 JSON** 在可用时保存文件名、DOI、页码、单位、方法、原始值和标定信息。候选记录中的 \`confirmed\` 只表示用户是否勾选复核。

## 位图路径如何计算

1. **定位和标定。** 在页面寻找成对的上下边线和左右边线，兼容宽而矮的时间图。数字模板依次检查不同宽度的纵轴刻度区域。每根轴至少四个数字标签符合一个线性比例，且至少覆盖已识别标签的 80%。不满足条件时保留可找到的图框并让用户输入坐标。横轴按 \`x = x₀ + (u − u₀)(x₁ − x₀)/(u₁ − u₀)\` 转换，纵轴同理。图像纵坐标向下增加，标定系数可以为负。可选零点吸附只移动每轴距零最近且不超过两个像素的一个样本。
2. **为颜色投票。** 色相以 5° 分箱，每列每箱只取最大色度作为票重，避免大面积色块靠像素数量支配排序。相邻箱共同计分，候选中心至少相隔 20°。自动识别最多八个色相。手动选色使用种子像素附近的颜色，并要求路径经过该点。
3. **寻找列中心。** 每列把相邻同色像素聚成笔画。以色度 \`max(R,G,B) − min(R,G,B)\` 加权计算纵向中心，减小抗锯齿边缘带来的整数取整偏差。可能属于一个空心标记的两条细笔画可取外缘中点。保留至多十二个候选，排除过宽的填充。亚像素坐标是中心位置的估计，无法消除图线宽度或原始分辨率造成的误差。
4. **连接和分离路径。** 每个候选保存一个最佳前驱和入射斜率。动态规划比较 \`当前颜色得分 + max(0, 前驱累计得分 − 连接代价)\`，代价包括横向缺列、纵向位移、骤跳、转角和宽度变化。前驱搜索根据宽度与候选密度调整，上限为 86 列。回溯得分最高的路径，移除已用节点，再找同色路径。按跨度、覆盖、颜色强度和跳变次数过滤短图例、文字片段及填充。保留单个入射斜率是一种近似，同色交叉处仍可能换线。
5. **保留缺口。** 跳过的空列不会生成样本。若密集像素轨迹相邻点的横向距离大于标定跨度的 1%（四舍五入并限制在 4 至 12 像素），或纵向差大于标定跨度的 18% 与 10 像素二者中的较大值，则断开显示。特别长的缺口可能使路径拆分或被过滤。表格、矢量和人工采样间距可任意变化，不能按相同的像素间距推断缺口。必要时检查原图，切勿假定两段属于同一器件。

## 从图线到指标

**J–V / I–V** 将电压转为 V，电流密度转为 mA/cm²。输入电流时须除以正的有效面积（cm²）。按数据分析模块的规则统一极性，对短路和开路交点做分段线性插值。逐段求二次函数 \`V × J(V)\` 的最大值并与端点比较。填充因子为 \`100 Pmax/(Voc Jsc)\`，效率为 \`100 Pmax/Pin\`，其中功率密度单位均为 mW/cm²。默认光强为 100 mW/cm²。坐标轴交点或估计最大功率点落在已标记的缺口内部时，暂停发送并提示校正。其余缺口也可能藏有功率峰值。

**器件寿命** 接受 s、min、h、d，以及归一化 PCE、保持率百分数、绝对 PCE 百分数或绝对 PCE 小数。统一换算为小时和百分数。若首个采样值为正，计算 \`Rᵢ = 100 yᵢ/y₀\`。对 p = 90 或 80，取第一个满足 \`Rᵢ > p ≥ Rᵢ₊₁\` 的区间，计算自首个采样点起的时间。

\`\`\`text
Tₚ = tᵢ − t₀ + (tᵢ₊₁ − tᵢ) (p − Rᵢ) / (Rᵢ₊₁ − Rᵢ)
\`\`\`

未观察到下降至阈值时不外推。首次越过阈值的两个点之间有已识别的缺口或突变时，Tₚ 留空并标为不确定。缺失段内可能发生未被观测到的暂时下降。首点被其他线遮挡、测试开始较晚、初期上升、短时噪声和先期快速衰减都会影响寿命估计。请单独核对文中计算基准，尤其是稳定化之后计算的 Tₛ₈₀。

**送至数据分析** 保留标记和来源。**寿命 CSV** 导出横轴小时及原纵轴意义的百分数。CSV 不带断线或缺口元数据，重新导入可能跨缺口插值。请同步保存 JSON。

## 可重复的像素测试

在仓库根目录、安装依赖后执行。第二组命令从本地 Git 记录取出 v0.6.0 的算法进行对照，无需另存 PDF 或下载模型。若仅有源码压缩包，可先执行第一组命令。

\`\`\`sh
node --test tests/scholar*.test.mjs tests/pdfVectors.test.mjs
node tests/scholar-benchmark.mjs
\`\`\`

\`\`\`sh
baseline=$(mktemp --suffix=.mjs)
git show v0.6.0:src/scholarRaster.js > "$baseline"
node tests/scholar-benchmark.mjs "$baseline"
rm "$baseline"
\`\`\`

[测试生成器](../tests/scholar-benchmark.mjs) 用确定性 RGBA 数据绘制双像素宽的抗锯齿曲线。新旧实现读取同一个图框。按色相相差不超过 12°、起点距离最小的顺序一对一匹配。每条曲线按已绘制的横坐标列计数，两个系列经过同一列时分别计数。被另一条线完全遮挡的列也计入分母。纵向平均绝对误差（MAE）只对匹配到的列计算，不剔除大误差。必须同时看覆盖数，避免漏掉难点的算法看起来更好。

下表在 Node.js 24.24.0 下生成。单位为渲染像素。

| 测试           | v0.6.0 命中列 / 真值列 | 当前命中列 / 真值列 | v0.6.0 MAE | 当前 MAE |
| -------------- | ---------------------: | ------------------: | ---------: | -------: |
| J–V 拐点       |              501 / 501 |           501 / 501 |     0.1056 |   0.0077 |
| 长时间缓慢衰减 |            1201 / 1201 |         1201 / 1201 |     0.1338 |   0.0044 |
| 中间缺失 60 列 |              470 / 941 |           941 / 941 |     0.1214 |   0.0071 |
| 异色交叉       |            1000 / 1002 |         1000 / 1002 |     0.1290 |   0.0087 |
| 相近色相       |             501 / 1002 |         1002 / 1002 |     0.1226 |   0.0070 |
| 同色图例及噪声 |              151 / 501 |           499 / 501 |    31.9977 |   0.2930 |
| 同色交叉       |             748 / 1002 |          975 / 1002 |    21.0849 |   0.0544 |

另有一个只含填充和短线的负例。v0.6.0 返回一条伪曲线，当前返回零条。60 列缺口测试中新旧实现都未在空白列造点，旧版将轨迹拆成两条。单元测试还检查了选色、时间换算、表头、倒序输入、非零纵轴、缺口和阈值处理。

这些小型定向测试使用已知图框与受控笔画。它们检验路径算法，未覆盖任意 PDF 的读图、轴识别或实验误差，也没有对其他项目做同条件速度或精度排名。

## 已发表论文的浏览器回归

使用本地保存的 [Li 等，Science 379 (2023)，DOI 10.1126/science.add7331](https://doi.org/10.1126/science.add7331)，七页 PDF，SHA-256 为 \`8e81112f50d2ed0f1eb491cb0877f0d59637d4f8d7279681019479b60d45f7f4\`。仓库不分发该论文。本次使用 Chromium 149.0.7827.0 和 PDF.js 5.4.624，页面渲染为 2401 × 3055 像素。其他出版版本、字体或渲染器可能改变结果。

1. 运行 \`npm run dev\`，在文献助手导入该 PDF，打开两种曲线工具，均自动定位 PDF 第 3 页。展开「识别方法与参考文献」检查说明。以下使用自动像素候选和默认零点吸附，没有改动坐标或人工补点。
2. 图 3A 的坐标为 0 至 1.2 V 与 0 至 25 mA/cm²。默认入射功率密度为 100 mW/cm²。红线 506 个点，Voc 约 1.179 V、Jsc 约 24.72 mA/cm²、FF 约 83.92%、PCE 约 24.46%。蓝线 462 个点，PCE 约 22.21%。图中标注分别为 24.6% 与 22.3%，取点结果不能替代论文标注值。
3. 图 3E 的标定刻度为 0 至 1000 h 和 0.4 至 1.0。两条 1023 点曲线的末列均位于约 999.02 h。原文在 1000 h 报告的归一化终点约为 96% 与 84%。可比较的是**末点读数**，不是用可见首点再次归一化后的数值。

| 图 3E        | 首点读数 | 末点读数 | 相对可见首点的保持率 |        T₉₀ |    T₈₀ |
| ------------ | -------: | -------: | -------------------: | ---------: | -----: |
| 红色 Target  |   99.39% |   96.32% |               96.91% |     未达到 | 未达到 |
| 蓝色 Control |   96.96% |   84.37% |               87.02% | 约 754.6 h | 未达到 |

4. 分别下载 CSV 及 JSON。红色 J–V 和蓝色寿命 CSV 各含 506、1023 行数据，另有表头。寿命候选送入数据分析后，确认点数、相对保持率和两个阈值的状态一致。分别在 320、390、1030、1360、1440 和 1750 像素视口检查取点区域没有水平溢出。
5. 对同一张渲染图，用旧版本位图算法复查，图 3E 仅定位图框，未自动读出两轴刻度。图 3A 旧版红线 PCE 约 24.50%，在该指标上更接近论文标注。更稳定的路径提取不保证每个器件指标都更接近原文。这里没有原始逐点测量数据，无法据此给出真实曲线的逐点误差。

## 算法选择与参考资料

本功能在普通浏览器和单文件离线版中运行，采用直接读表、矢量几何、像素路径和用户复核相结合的方式。以下工作提供技术背景。项目使用本地实现，没有加载论文中的模型权重。

- [WebPlotDigitizer](https://www.automeris.io/docs/digitize/) 和 [LinePilot Digitizer](https://rayana07.github.io/LinePilot/) 展示了标定、颜色选择、逐列追踪与导出。颜色是有效线索，同色交叉与图例还需结合轨迹连续性。
- [Mozilla PDF.js](https://mozilla.github.io/pdf.js/) 与 [pdf2plot](https://github.com/adamkucharski/pdf2plot) 提供 PDF 绘图信息和浏览器矢量提取的技术参考。矢量路径可绕过位图取整，但嵌入的位图没有对应路径。
- [Sedgewick 与 Wayne，Algorithms 第 4 版](https://algs4.cs.princeton.edu/code/javadoc/edu/princeton/cs/algs4/AcyclicLP.html) 介绍有向无环图按拓扑顺序求最长路径。这里将列按横坐标排序，以候选点为节点，只允许路径向后续列延伸。转角代价还依赖入射方向，因此只保留一个前驱时不能保证全局最优。
- [Kato 等，WACV 2022](https://openaccess.thecvf.com/content/WACV2022/papers/Kato_Parsing_Line_Chart_Images_Using_Linear_Programming_WACV_2022_paper.pdf) 研究图优化和多条曲线的联合求解。这里使用单前驱近似与逐条回溯，计算量较小，交叉遮挡时可能出现歧义。
- [LineEX](https://ieeexplore.ieee.org/document/10030557/)、[ChartLine](https://www.mdpi.com/1424-8220/24/21/7015) 和 [AI-ChartParser](https://onlinelibrary.wiley.com/doi/10.1111/cgf.70146) 涉及学习式图表解析、关键点或线条识别。此类方案要另行评估模型分发、浏览器运行成本及在光伏论文上的泛化表现。
- [Penn State 光伏性能测量说明](https://courses.ems.psu.edu/eme812/node/607) 介绍电流密度、电压、最大功率及效率关系。[Khenkin 等，Nature Energy 5 (2020)](https://doi.org/10.1038/s41560-019-0529-5) 讨论钙钛矿光伏稳定性与不同寿命基准。

实现见 [标定](../src/scholarRaster.js)、[颜色与路径](../src/scholarTracing.js)、[矢量路径](../src/pdfVectors.js)、[寿命换算](../src/scholarLifetime.js)、[J–V 换算](../src/scholarCurve.js) 和[回归测试](../tests/scholar-tracing.test.mjs)。
`,p=`# Atlas, ShanHai and local models · 数据与建模

## 中文操作

1. 打开 **数据分析 → 文献数据 → 器件数据 → 同步器件**。首次下载公开器件表并校验行数、列名和 SHA-256。以后进入此页自动检查版本。上游按完整 Parquet 文件发布，内容变化时需下载新版文件，浏览器按器件 ID 增量写入新增、修改和撤回的记录。无网络时仍可查询已有缓存。浏览器禁用 IndexedDB 时仅当次会话可用。
2. 按数据集（PDP v1.0.1、NOMAD、PERLA Extract v2）、组分、传输层、结构或 DOI 筛选。点击器件 ID，查看层序、Jsc、FF、T80 和测试条件。缺失值显示为破折号。勾选 **文献库中已有 DOI** 查看已导入文献对应的器件。点击论文年份可在文献助手查 DOI。同篇论文可能包含多个器件，请对照样品编号和测试条件。
3. 点击 **用于 PCE 训练 → 训练 3 个模型**。默认按 DOI 分组交叉验证，比较岭回归、随机森林和梯度提升树。点击模型名称切换预测图、残差图和 SHAP。CSV 包含全部折外预测及 Atlas 编号。SHAP 的 JSON 包含特征顺序、背景样本行号、所解释的样本及其预测与贡献值。更换页面前请导出，历史记录只存摘要。
4. 打开 **文献数据 → J–V 分析 → 获取曲线**，选择实验曲线后可进入器件仿真进行拟合。数据来自 D. Kim 等人，限非商业用途，请保留来源和许可说明。
5. 在 **文献数据** 选择原始 J–V、EQE、稳定性或寿命与老化并点击 **加载序列**。可查看剑桥 EQE 或原始电流符号的 J–V、PERLA 稳定性及 Hartono 老化曲线。选择样品和指标后下载 CSV。老化数据按输入的样品编号分块读取，每 10 分钟采样一次，保持率以首次 PCE 为基准。请保留导出文件内的 DOI、来源和使用条款。
6. 在 **文献助手** 导入山海 RIS，或选择文献根目录的 \`.shanhai/catalog.json\` 本地预览并按页合并。重复导入时优先使用 DOI，再按山海编号或规范化标题和年份去重。不同 DOI 分开保留。仅导入题录及可用摘要，正文与私有笔记留在山海。不要导入含本地令牌的 HTML。

### 导入个人数据

**数据分析 → 用户导入** 可读取两列 J–V、EQE 或器件寿命数据。请先下载对应示例核对单位。EQE 积分仅覆盖实测波段与 AM1.5G 参考光谱的重叠部分。寿命以首个测量值为基准，按首次穿越 90% 和 80% 的相邻数据点作线性插值，未达到阈值时不外推。请在离开前下载完整数据，大曲线的历史记录仅保留约 2500 个采样点。

**文献数据 → 本地文献** 列出文献助手提取的同组器件参数，可回到原文核对。**机器学习** 的预测、残差与 SHAP 通过结果区选项卡切换。

### 直接连接山海全文索引

先在 [山海 2.1](https://github.com/TMM-Group/ShanHai-Library/blob/main/docs/Search-MCP.md) 更新全文索引。下列为 Windows PowerShell 示例。在 PerovPilot 根目录运行，路径请指向本机可信的山海程序和文献根目录。

\`\`\`powershell
$env:PEROVPILOT_SHANHAI = 'D:\\Apps\\ShanHai-Library\\shanhai.py'
$env:PEROVPILOT_LIBRARY = 'D:\\Papers'
.\\start-local.cmd
\`\`\`

打开本地版 PerovPilot，在 **文献与知识** 输入 \`body:CsPbI3 AND si:Hysteresis\`。停顿 550 毫秒后自动查询本机索引，按页返回题名、DOI、年份、期刊和正文或 SI 的命中页码。每次查询启动新的只读连接，山海更新后再次检索即可。需在设置中另外授权 Pilot 使用索引。使用外部模型时，匹配的题名和 DOI 等摘要信息可能发送至所选服务商。网页静态版可导入题录，直接检索本地索引需要本地服务。

## Atlas access and reproducibility

**Analyst → Perovskite Atlas → Sync devices** requests the [manifest](https://tmm-group.github.io/Perovskite-Atlas/data/manifest.json) and the corresponding Parquet snapshot over HTTPS. Search and training run in the browser. A cached snapshot is checked each time the Atlas tab opens. An unchanged digest skips the Parquet download. A changed digest triggers a full download, validation and an incremental transaction for the selected columns in IndexedDB. The previous snapshot remains available after an integrity or network failure. Settings can clear the cache. No background service runs with the tab closed.

Select PDP v1.0.1, NOMAD or PERLA Extract v2 by dataset name. This filter applies to the training subset as well as the device table. Click an ID to inspect the reported stack, Jsc, FF, T80 and experimental conditions. Missing values appear as a dash. Device search accepts combinations of labels, article metadata and identifiers. **DOIs in Scholar** matches imported references to device publications. Check the original sample, stack and measurement protocol before combining records. A shared DOI does not identify a unique device or curve.

Training takes rows with a DOI, absorber and both transport layer labels, a known p–i–n or n–i–p architecture, single-cell status, PCE in [0,100] percent and AM 1.5 illumination at 100 mW/cm². The 11 binary inputs encode p–i–n architecture and the presence of Cs, FA, Br, Sn, TiO2, SnO2, PCBM, Spiro, PTAA or NiO in the relevant layer labels. A missing token does not rule out the material. These simple descriptors omit process details, stoichiometry and many chemical differences. Treat this as a screening baseline. Predicted PCE can be imprecise.

### Experimental curves and ageing

Choose a collection and click **Load series**. The browser fetches the selected resource separately from the Parquet table. These collections have their own IDs. CSV exports contain the selected points, units, attribution, DOI, terms and any retention calculation. Check the source terms before reuse.

- Cambridge [Apollo](https://doi.org/10.17863/CAM.120938) provides EQE versus wavelength and J–V with the original current sign. The separate **Cambridge experimental J–V** controls normalize the current sign before analysis and fitting. Both uses are subject to [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
- PERLA Extract contains [control and modified devices](https://doi.org/10.1021/acsaem.9b01928). Select daily PCE, Voc, Jsc or FF. Consult the [Atlas source notices](https://github.com/TMM-Group/Perovskite-Atlas/blob/main/public/notices.txt).
- [Hartono et al. (2023), Zenodo](https://doi.org/10.5281/zenodo.8185883), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The browser requests the index and a block containing the chosen sample. Enter its numeric ID and click **Show**. Sample time is i/6 hours from the first observation. Retention is 100 times the current PCE divided by the first PCE. CSV retains all sample points.

## Model comparison and interpretation

- Select **Machine learning** to use a numeric CSV or the synthetic demo. Choose 1–24 predictors and 2–10 folds. Check feature units and exclude values that reveal the target, such as measured Voc, Jsc and FF when predicting PCE. Keep related samples together in a study or batch group. The maximum is 50,000 rows or 8 MB.
- Models share deterministic, balanced folds. By default all Atlas devices with the same lowercased DOI are held out together. The requested fold count is capped at the number of distinct groups. Reported R², MAE and RMSE use pooled out-of-fold predictions. Ranking by MAE uses the same data as evaluation. Validate on independent studies before use.
- Ridge regression standardizes within each training fold. The random forest uses 24 bootstrap trees of depth ≤5 with a random subset of features per split. Gradient boosting uses 40 residual trees of depth ≤3 and learning rate 0.12. Both use training-only histograms with 24 bins. Seeds for the fold shuffle, tree sampling and explanations are 37, 173 and 317.
- Interventional SHAP explains the model refitted on all rows. For up to 128 seeded sample rows, contributions are exact relative to the selected empirical background of up to 32 rows. Global bars show the mean absolute contribution over the explained sample. Ridge uses the coefficient times the difference from the background mean. For each tree leaf and observation/background pair, a path specifies required and excluded features. The implementation accumulates the exact Shapley weights of these conditions, respecting repeated splits. Contributions plus the background mean prediction are checked against each refit prediction. Correlated features can yield implausible combinations. SHAP describes this model and background, without establishing causality.
- Export predictions and SHAP before switching views. History retains the comparison and a limited plot sample and examples. Records and background indices are one-based, excluding the CSV header. Link to Atlas via the exported prediction CSV.

## Local ShanHai search

Import RIS or preview a ShanHai \`catalog.json\` locally. To search the full text on macOS or Linux, first update the index in ShanHai, then launch PerovPilot with its normal Python environment.

\`\`\`sh
export PEROVPILOT_SHANHAI="$HOME/Apps/ShanHai-Library/shanhai.py"
export PEROVPILOT_LIBRARY="$HOME/Papers"
python -m perovpilot.server
\`\`\`

Use absolute paths to a trusted application and the indexed library root. The service uses its own Python interpreter to run the configured script. Open Scholar and enter a query such as \`body:CsPbI3 AND si:Hysteresis\`. Each request creates a short-lived read-only MCP session. The browser can pass only a 1–360 character query and a nonnegative offset to \`POST /api/shanhai\`. The bridge calls \`shanhai_search\` with SI enabled, returns at most 25 records per page with up to five hit locations each, and omits paths, excerpts and notes. Repeating a search picks up changes to the upstream index. Merge retains local papers even if a record has disappeared upstream. Pilot access to the live index requires separate session consent in Settings. When using a model, matched bibliographic metadata may be sent to the selected service.

## Acknowledgements

Please cite [Perovskite Atlas and its source notices](https://github.com/TMM-Group/Perovskite-Atlas#data-sources-and-acknowledgements), [ShanHai Library](https://github.com/TMM-Group/ShanHai-Library) and relevant original studies. Source files are retrieved only on demand.

- [Jacobsson et al.](https://doi.org/10.1038/s41560-021-00941-3), [PDP archive](https://doi.org/10.5281/zenodo.5837035) and NOMAD data via Atlas, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Shabih et al., PERLA Extract](https://doi.org/10.48550/arXiv.2601.17807), [source notices](https://github.com/TMM-Group/Perovskite-Atlas/blob/main/public/notices.txt).
- [D. Kim et al.](https://doi.org/10.1021/acsenergylett.5c02004), University of Cambridge [Apollo dataset](https://doi.org/10.17863/CAM.120938) via Atlas, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), **noncommercial use only**. PerovPilot normalizes current polarity for analysis and estimates the maximum by piecewise interpolation.
`,m=`# Atom · structures, DFT, ML potentials, molecular dynamics and SLME

## 中文操作路径

1. **晶体结构**支持本地拖放，也可在结构库切换 Alexandria、Materials Project、WMD 杂化卤化物、三类钙钛矿候选和 JARVIS 二维材料。可选默认、VESTA、Jmol、Alloy、CPK / RasMol、MOLCAS GV 和 Okabe–Ito 配色。检索 MAPbI₃ 可填 CH3NH3PbI3，检索 FAPbI₃ 可填 CH5N2PbI3。检查化学式、晶格与空间群。选择球棍、球体、线框或配位八面体视图，可沿晶轴观察、调整颜色、测距和测角。重复晶胞仅改变显示。导出图片可选 SVG、PNG、JPEG 或 WebP，位图最长边可达 4800 像素。
2. **VASP 与机器学习势**提供 VASP 文件生成与原子模拟。VASP 提供 15 种起始设置。选择计算类型后生成文件，按文件名切换预览，可复制、单独下载或下载 ZIP。普通网格可选择 KPOINTS 或 KSPACING。能带使用独立的线模式路径，需先从相同体系的静态自洽计算取得 CHGCAR，并核对晶胞的高对称点。请按界面显示的顺序自行提供授权 POTCAR，检查收敛性后在本地运行。机器学习势可用 [NEP89](ml-potentials.md#中文使用与引用) 直接做单点计算、固定晶胞优化或短时 NVE 分子动力学。也可配置[本机任务](compute.md#中文操作)并确认提交 VASP 作业或 NEP、MACE 单点计算。
3. **结果可视化**从左侧导入，右侧显示对应图谱。初始示意图没有测量意义。可导入 NEP 和 MACE 能量与力的 JSON 结果，以及 VASP、Quantum ESPRESSO 和 Phonopy 的常用输出，或按界面提示提供数据列。可逐次追加同一体系的文件，切换文件和图谱，导出 SVG、PNG 和 CSV。含完整最终结构的 vasprun.xml 可直接打开晶体视图。对电子能带和声子谱，请核对波矢路径与单位。
4. **SLME 预测**左侧可先填 Eg、Eda、厚度和温度，底部可查公式和假设。可沿用已导入的吸收谱，或直接提供含 LOPTICS 介电函数的 vasprun.xml、OUTCAR 或两列吸收谱。检查基本带隙、最低允许直接跃迁能、温度和厚度，并确认光谱与带隙来自同一材料。估算后可下载 J–V 曲线、25–2000 nm 的厚度扫描表和参数。SLME 是理论筛选上限，单一带隙不足以推断实测效率。

请在离开晶体计算前保存所需结果。单个结构文件上限为 10 MB。普通 XYZ 未提供周期晶格时仅用于显示与测量。CIF 需为有序结构，含分数坐标。存在非标准晶轴、原点选择或特殊位点时，请提供显式对称操作，核对展开后的位点数。界面不再提供建模与 POSCAR 文本编辑。

## 键长与边界

“化学键”按元素对设置距离上下限，单位为 Å，包含端点。选“仅此”可以单独显示该元素对。键长范围只决定画出的连线，不能证明形成了化学键。清空某个数值会恢复该项的自动判据。

编辑键长时视图实时更新，当前元素对的连线会高亮，修改球体模型的键长会切换为球棍模型。点击元素对下方的最近距离可设置最近邻上限。面板底部会根据画面中的原子间距提示可改变键数的上限。高亮仅供编辑时定位，导出图片保留原配色。

以 LaMoN₃（agm003104749，Pnma）单胞为例，保持补全边界原子开启、仅在范围内连键，Mo–N 最长键长为 2.02 Å 时有 16 条连线，2.04 Å 时有 24 条，继续增加至 3.20 Å 仍有 24 条。下一个距离约为 4.22938 Å。将上限设为 4.230 Å 会增加 8 条连线，仅用于说明距离筛选。

“补全边界原子”包含指定分数坐标范围的终点。例如单胞范围从 0 到 1 时，顶角 (0,0,0) 的位点还会显示在其他七个顶角。相同位点沿用同一编号。原始结构中的位点数、空间群分析和导出的 POSCAR 不变。

“边界设置”可以沿 x、y、z 设定分数坐标范围，允许负值和大于 1 的值。默认仅在范围内连键。“跨晶胞补全配位”以范围内的 A1 为中心，向相邻晶胞搜索满足键长条件的 A2。只补一层，补出的原子不继续向外搜索。该元素对的键长与“化学键”面板同步。示例 LaMoN₃（agm003104742，R3c）选择 Mo → N、0 至 2.40 Å，可显示两个完整的 MoN₆ 八面体。2.10 Å 的上限只保留每个 Mo 的三个近邻。

## Structure sources and geometry

The [structure guide](structure-sources.md) lists the available phases, upstream projects, data licenses, and display palettes. Use the library menu to search halide, oxide or nitride candidates or the JARVIS 2D snapshot locally. An entry is a candidate, not evidence that the phase is stable under experimental conditions. The Jmol and VESTA options are viewer presets. They do not run those programs.

Materials Project accepts a temporary API key and a formula or MP ID. The browser submits the key only for the explicit lookup and clears the field. If the browser blocks the request, use the local query script and import its JSON, or open PerovPilot on localhost port 8765 and opt into the local MP relay. Consult [Materials Project](https://docs.materialsproject.org/downloading-data/using-the-api/querying-data) for access and [terms](https://materialsproject.org/about/terms).


[moyo](https://github.com/spglib/moyo) evaluates symmetry locally on the current cell, up to 512 sites at a position tolerance of 0.0001 Å. The viewer distinguishes a database assignment from symmetry identified for the displayed coordinates.

Alexandria search uses the [Alexandria PBE OPTIMADE API](https://alexandria.icams.rub.de/pbe/v1/structures). Only the reduced chemical formula and fixed query options are sent on search. The request omits credentials. Use element symbols and positive integer counts. Repeated symbols are summed and the formula is reduced in lexicographic order. The app screens the first 12 records for ordered 3D cells, checks the stoichiometry and converts Cartesian sites to a grouped Direct POSCAR. Disordered structures and incomplete records are skipped. A matching composition alone does not establish a perovskite phase or stability.

Eight [reference structures](../src/atomReferences.js) are available offline under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Their Alexandria IDs are retained in the POSCAR title. See [third-party notices](../THIRD_PARTY.md) and [Schmidt et al.](https://doi.org/10.1016/j.mtphys.2024.101560). The initial [CsPbI₃ example](../examples/POSCAR) is an ideal, unrelaxed cubic five-site cell at a chosen 6.30 Å. Select **Load structure** to replace it with a specific database entry.

The [geometry reader](../src/atom.js) accepts VASP 5+ element symbols, positive integer species counts and right-handed cells. It handles single scales, negative target volumes, three Cartesian scales, Direct and Cartesian positions and selective dynamics. Import of a file named CONTCAR strips a complete separate three-component velocity block. Remove other MD restart data before use. Limit inputs to 10 MB and 50,000 sites. The preview draws up to the first 1,200 sites. The POSCAR download retains all sites of a periodic structure.

| Local input | Supported geometry |
| --- | --- |
| CIF | Single data block, fractional sites, full occupancy, cell lengths and angles. Explicit symmetry operations take priority. If only a space group is supplied, the reader uses the indicated or standard setting in moyo. Check the origin, multiplicities and expanded geometry. |
| XYZ and extXYZ | Single frame in Å. A periodic extXYZ needs a Lattice and species or atomic numbers plus positions. A molecule without a 3D periodic lattice is view-only, with no inferred space group or VASP inputs. |
| XSF | Single 3D PRIMVEC and Cartesian PRIMCOORD block with atomic numbers or symbols. |
| Quantum ESPRESSO | pw.x input with ibrav = 0, nat, CELL_PARAMETERS and unconstrained ATOMIC_POSITIONS. Units may be angstrom, bohr or alat with A or celldm(1). Positions also accept crystal. |
| pymatgen JSON | Ordered Structure with lattice.matrix, sites, species and abc coordinates. Use POSCAR to preserve constraints. |

Drag to rotate, scroll or pinch to zoom, and double-click to reset. Click a legend color to change it. Set a view along a, b or c and measure distances or angles between the visible images of atoms. These distances do not apply a minimum-image convention. Display repetitions and boundary copies leave the exported cell unchanged. Choose the current framing or fit to a square when exporting a true vector SVG or a raster image. PNG and WebP can preserve transparency.

## Bond criteria and periodic images

The default nearest-neighbor rule uses 1.16 times the shorter of the endpoints’ nearest distances, capped at 4 Å. A manual maximum replaces this cap. Uniform limits and per-pair limits include both endpoints. The covalent option follows [Phonon Studio](https://github.com/TMM-Group/Phonon-Studio/blob/95a9667b0d9c0c275f404f45784c75c63c87db1e/src/bonds.js) with a default factor of 1.15 times the sum of [Cordero radii](https://doi.org/10.1039/B801115J), using 1.35 Å where a radius is unavailable. The chosen coordination pair also uses the 1.15 factor when the general rule is nearest and no maximum is specified.

The display controls draw on [VESTA §10.1](https://jp-minerals.org/vesta/en/doc/VESTAch10.html) and [§8.1](https://www.jp-minerals.org/vesta/en/doc/VESTAch8.html). The implementation supports rectangular ranges in fractional coordinates and the first two search modes. Cutoff planes and recursive searches for complete molecules are outside its scope. With upper faces enabled, the box includes both endpoints. Without them it includes the lower endpoint only. Positions are identified by original site and integer translation.

For a center A1 in the box and a maximum distance R, each allowed fractional displacement along axis i is bounded by R divided by the spacing of lattice planes normal to the corresponding reciprocal vector. The search enumerates integer translations within those bounds and tests the full Cartesian distance to each A2. This also handles very oblique cells. The vacuum direction of recognized layers stays fixed. Additional A2 sites connect only to in-range A1 centers. They never seed more searches. The search stops with a warning if it exceeds the preview budget.

Octahedra require a suitable six-neighbor shell. They follow the same filtered contacts as the sticks. Coordination mode restricts them to the selected pair. Clicking a nearest distance sets the upper bound rounded up to 0.001 Å and clears an incompatible minimum. Temporary highlights stay off exported figures. Contacts and sphere sizes are illustrative. Use a dedicated analysis to assign chemical bonds. The viewer interactions draw inspiration from [MatterViz](https://matterviz.org/).

## ML potentials and molecular dynamics

In **VASP & ML potentials → ML potentials**, choose [NEP89](ml-potentials.md#browser-nep89) for energy and analytical forces, a fixed-cell L-BFGS relaxation or a short NVE trajectory. This optional browser calculation uses weights from [Liang et al. (2026)](https://doi.org/10.1038/s43588-026-01009-6). Check the step count, final force or energy drift as appropriate. For local NEP and MACE single points with your own model, [configure the Python service](compute.md). Refer to the [citation guide](ml-potentials.md) for model provenance and methods.

## Preparing the local run

The right panel first previews the normalized POSCAR. After **Generate VASP inputs**, select INCAR, POSCAR or the optional Γ-centered KPOINTS to preview, copy or download that file. Previews show the first 400 lines. Copy, download and ZIP preserve the complete text. Formula subscripts are for display and search. VASP files use plain digits. Use a fresh directory for each ZIP. For the mesh, divide the length of each reciprocal lattice vector including 2π by the requested spacing in Å⁻¹ and round up. For the illustrative CsPbI₃ cell, 0.20 produces 5×5×5 and 0.18 produces 6×6×6. Select KSPACING to write KSPACING and KGAMMA in INCAR and omit KPOINTS. An existing KPOINTS in the run directory takes priority.

Supply licensed POTCAR data in the displayed species order. Confirm ENCUT against ENMAX and test convergence, spin, dispersion, symmetry and sampling. Only the SOC preset enables spin–orbit coupling. Assess SOC separately for Pb and other heavy elements. No VASP process runs in the browser.

| Presets | Intended use |
| --- | --- |
| Static SCF, fixed-cell and full relaxation | Retain CHGCAR for subsequent non-self-consistent bands. Use ISIF = 2 for internal coordinates or ISIF = 3 to relax cell shape and volume as well. |
| Bands | ICHARG = 11 with a matching SCF CHGCAR and line-mode KPOINTS. Enter one reciprocal vertex per line, optionally with a label. Use a blank line between disconnected paths. The simple cubic example applies only to that lattice. |
| Total and projected DOS | NEDOS = 2001. The projected preset adds LORBIT = 11. Converge k sampling and smearing. The built-in DOS plot reads the total block. |
| SOC and HSE06 | Separate static drafts. Use vasp_ncl with PAW data and check initial moments for SOC. HSE06 uses a 0.2 Å⁻¹ range-separation parameter and a 25% exact-exchange fraction. |
| Optics | Independent-particle LOPTICS. Check empty bands, broadening, mesh and spectral range. |
| Dielectric tensor and Born charges, Berry-phase polarization | Use an insulator for LEPSILON or LCALCPOL. Track the polarization branch along a continuous insulating path. |
| Γ phonons and displaced-cell forces | IBRION = 8 gives Γ modes. To obtain a dispersion, generate displaced supercells in Phonopy, calculate the forces for each and process them locally. |
| Elastic and piezoelectric response | Use relaxed cells and check convergence with respect to stress and displacement. The piezoelectric preset adds LEPSILON to IBRION = 6 and ISIF = 3. |

[VASP structure optimization and response](https://vasp.at/wiki/IBRION) · [Dielectric response](https://vasp.at/wiki/LEPSILON) · [Bands](https://vasp.at/wiki/ICHARG) · [Hybrid functionals](https://vasp.at/wiki/LHFCALC) · [SOC](https://vasp.at/wiki/LSORBIT)

[VASP geometry](https://vasp.at/wiki/POSCAR) · [KSPACING](https://vasp.at/wiki/KSPACING) · [LOPTICS](https://vasp.at/wiki/LOPTICS) · [DOSCAR](https://vasp.at/wiki/DOSCAR) · [EIGENVAL](https://vasp.at/wiki/EIGENVAL)

## Reading outputs

The [local text readers](../src/atomResults.js) handle uncompressed files. Drop related files together into **Visualization**, or click the drop area to choose them. Limits are 10 files and 160 MB in total, 80 MB per file and 40 MB per EIGENVAL. The reader checks the contents first, then recognizes standard filenames and spectrum extensions. Select a filename and a plot. Imports accumulate until removed or until you leave Atom. Keep related files together and verify that the selected optical and gap data refer to the same material. Files and arrays stay in memory while Atom is open. History stores file names and numerical summaries.

| Input | Analysis and limits |
| --- | --- |
| \`nep.json\` or \`mace.json\` | PerovPilot single-point data or final-frame forces and energy. The CSV keeps Cartesian forces in POSCAR order. Verify the checkpoint digest and cite the [model and calculator](ml-potentials.md). |
| EIGENVAL | Electronic bands in file order, including collinear spin channels. The x axis counts k points. Automatic gap analysis is restricted to consistent, spin-degenerate insulating occupations. A uniform mesh is unsuitable for interpreting a dispersion. |
| Quantum ESPRESSO | bands.x .gnu blocks with a common path, dos.x .dos with energy, DOS and integrated DOS. Check energy references before comparison. |
| Phonopy | Uncompressed band.yaml with distances and frequencies in THz. Negative values denote imaginary frequencies. |
| CSV, TSV, TXT, DAT | Select k distance and bands in eV, q distance and frequencies in THz, energy in eV and total DOS, or energy in eV and absorption coefficient in cm⁻¹. Use ascending grids for DOS and absorption. |
| DOSCAR | Total DOS per cell relative to the header Fermi energy. Three-column unpolarized and five-column spin-resolved total blocks are supported. Projected DOS is skipped. |
| OUTCAR | Ionic TOTEN from free-energy blocks, last Fermi energy, NBANDS and first density or unlabelled optical tensor pair. Missing final timing triggers a warning. |
| OSZICAR | Ionic F values from relaxation or static steps. Curves show the change relative to the last value. CSV gives absolute values. |
| vasprun.xml | Standard complete VASP text XML. A finalpos block with atom names opens the final geometry in the structure viewer. Reads ionic free energies and the last calculation's total DOS, eigenvalues and first unlabelled or density-density dielectric array. Checks spin settings and limits XML eigenvalue conversion to one million band entries. Unsupported band or DOS channels produce warnings. |

The sampled fundamental gap is CBM minus VBM. The smallest vertical gap uses a common k point. They are classed as direct when they agree within 10⁻⁶ eV. A sparse mesh can miss extrema. A direct transition can be symmetry forbidden. Validate any transfer of a Kohn–Sham gap to Device experimentally.

## SLME screening

Open **SLME prediction** and select or import a file containing an absorption spectrum. Check the gap assumptions, select **Estimate SLME**, then switch between the ideal J–V plot and thickness dependence. Edit parameters to rerun the estimate. Results and active tabs are retained while switching files in this batch.

The thickness comparison keeps the supplied spectrum, temperature and gap assumptions fixed while sampling 15 thicknesses from 25 to 2,000 nm. Its CSV includes SLME, Jsc, Voc and fill factor. The main estimate always uses the specified thickness.

The implementation follows [Yu and Zunger, Physical Review Letters 108, 068701 (2012)](https://doi.org/10.1103/PhysRevLett.108.068701). Supply a physically consistent absorption spectrum, fundamental gap Eg, lowest direct allowed transition Eda ≥ Eg, thickness in nm and temperature in K. The explicit shortcut assumes that the smallest sampled direct gap is allowed. Verify selection rules, quasiparticle corrections and the alignment of the absorption onset. Changing the gaps does not shift the spectral data.

For VASP optical data the scalar dielectric response is the trace divided by three. The extinction coefficient is the imaginary part of the complex square root of this scalar. The conversion to α uses 4πκ/λ with λ in cm. This isotropic approximation omits anisotropy, excitons and local-field effects in the independent-particle calculation.

The model assumes a perfect rear reflector, no front reflection and complete carrier collection. With L in cm, the absorptance is 1 − exp(−2αL). It is zero below Eda to suppress artificial subgap tails, and zero outside the uploaded range. The spectrum must span Eda. An upper cutoff below 4.43 eV triggers a warning. The code interpolates α linearly in photon energy.

The incident power is the integral of the full 2,002-point [ASTM G173-03 AM1.5G spectrum](../src/am15g.js), approximately 1000.371 W/m². Jsc integrates absorbed photon flux on the original wavelength grid with clipped endpoints. J₀,rad integrates hemispherical blackbody photon emission times absorptance and elementary charge. The radiative fraction is exp[−(Eda − Eg)/(kBT)]. J₀ = J₀,rad / fr. The code maximizes V[Jsc − J₀(exp(qV/kBT) − 1)] by solving its derivative with bisection. Divide maximum power by total incident power to obtain efficiency.

This limit omits contact and transport losses, parasitic absorption, imperfect collection and explicit defect physics. It supports screening under the stated assumptions. For a unit step absorber at 1.34 eV and 300 K, the [regression test](../tests/atomWorkflow.test.mjs) obtains about 33.68%. No material-specific efficiency is embedded in the application.
`,u=`# Machine-learned interatomic potentials · 机器学习势

[中文使用与引用](#中文使用与引用) · [Atom](atom.md) · [Local compute](compute.md) · [Third-party notices](../THIRD_PARTY.md)

## Which results are you reporting?

Record the input cell, coordinates, atom order, code and calculator versions, and the exact checkpoint release and SHA-256. Cite the model and its training data separately from the software. If you fine-tuned a model, identify the base model, additional data and training protocol.

| Calculation | What to cite or record |
| --- | --- |
| Browser NEP89 single point | Liang et al., the exact NEP89 weights, NEP, NEP4, NEP–ZBL and the browser implementation below. Report energy in eV and Cartesian forces in eV/Å. |
| Browser fixed-cell relaxation | The same NEP89 sources plus L-BFGS. Include the force tolerance, final maximum force, steps taken and stopping reason. |
| Browser molecular dynamics | The same NEP89 sources plus velocity Verlet and the mass data. Record the initial temperature, initial velocities or seed, timestep, total duration and energy drift. |
| Local NEP single point | ASE, Calorine, the GPUMD method paper requested by Calorine, the NEP version used, and the selected model and training data. |
| Local MACE single point | ASE, MACE, its equivariant design, PyTorch and the actual checkpoint and training data. |

## Browser NEP89

Go to **Atom → VASP & ML potentials → ML potentials → NEP89**. Use a small periodic cell with up to 96 atoms. Load the weights on demand from GPUMD or select the same file locally. The browser checks the file digest and evaluates the structure locally. The ML potential predicts the cell energy and evaluates forces as negative coordinate derivatives. Verify elemental coverage, bonding environments, magnetic state and error against a reference calculation before interpreting a prediction.

- **Model.** T. Liang et al., [Nat. Comput. Sci. 6, 789–801 (2026)](https://doi.org/10.1038/s43588-026-01009-6). The authors' [Zenodo record](https://doi.org/10.5281/zenodo.19536370) for data and examples lists [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Exact file.** [GPUMD v4.9, nep89_20250409.txt](https://github.com/brucefan1983/GPUMD/blob/v4.9/potentials/nep/nep89_20250409/nep89_20250409.txt), SHA-256 \`75168ece02e840e4a32644f982b78d43cba697f5b64b4c8134ab66c7a8c28be1\`. PerovPilot reads the unmodified checkpoint separately. The authors' Zenodo examples include GPUMD 5.0. Use the file digest above for reproducibility.
- **Implementation.** PerovPilot adapts the [Phonon Studio NEP4 evaluator](https://github.com/TMM-Group/Phonon-Studio/blob/10f02f4a82be25a4eb0529d225d38f6160c5cf52/src/nep89.js) and adds analytical forces. Credit TMM Group and Phonon Studio contributors under [BSD-3-Clause](../THIRD_PARTY.md#phonon-studio). No GPUMD executable or Python calculator runs in this browser workflow.

### Relaxation and dynamics

**L-BFGS** uses a short history of displacement and gradient changes with a backtracking line search. The lattice is fixed and at most 200 steps are allowed. A step limit or line-search stop does not establish convergence. Check the residual force and confirm important candidates with converged DFT. See D. C. Liu and J. Nocedal, [Math. Program. 45, 503–528 (1989)](https://doi.org/10.1007/BF01589116).

**Velocity Verlet** advances a fixed-cell NVE trajectory by a half velocity update, a position update, a force evaluation and the second half velocity update. Use 2–96 atoms, 1–500 steps and a timestep between 0.1 and 2 fs. The initial velocities (seed 20250409) have their center-of-mass motion removed and are rescaled once. Temperature can fluctuate. Test the time step by checking total energy drift and repeating with a shorter step. Short trajectories cannot establish long-term stability, lifetimes or transport coefficients.

- W. C. Swope et al., [J. Chem. Phys. 76, 637–649 (1982)](https://doi.org/10.1063/1.442716).
- Atomic masses follow the [ASE data convention](https://docs.ase-lib.org/ase/data.html) based on J. Meija et al., [Pure Appl. Chem. 88, 265–291 (2016)](https://doi.org/10.1515/pac-2015-0305). Document any isotope assumptions.

## NEP and local calculators

[Local profiles](compute.md) perform single points on the input structure. The [ASE worker](../perovpilot/mlip_singlepoint.py) requests the raw Cartesian forces without applying constraints. A saved \`nep.json\` or \`mace.json\` may include the checkpoint digest. Keep the original input, calculator environment and model source with that file. Verify metadata for results imported from elsewhere.

- **ASE.** A. Hjorth Larsen et al., [J. Phys. Condens. Matter 29, 273002 (2017)](https://doi.org/10.1088/1361-648X/aa680e). [Software license](https://pypi.org/project/ase/) LGPL-2.1-or-later.
- **NEP.** Z. Fan et al., [Phys. Rev. B 104, 104309 (2021)](https://doi.org/10.1103/PhysRevB.104.104309). For NEP4, also cite K. Song et al., [Nat. Commun. 15, 10208 (2024)](https://doi.org/10.1038/s41467-024-54554-x). The NEP89 file also uses ZBL short-range repulsion, see [J. Liu et al., Phys. Rev. B 108, 054312 (2023)](https://doi.org/10.1103/PhysRevB.108.054312). These references describe methods. Cite the weights you actually used.
- **Calorine CPUNEP.** E. Lindgren et al., [JOSS 9, 6264 (2024)](https://doi.org/10.21105/joss.06264) and Z. Fan et al., [J. Chem. Phys. 157, 114801 (2022)](https://doi.org/10.1063/5.0106617), as requested in [Calorine credits](https://calorine.materialsmodeling.org/dev/credits.html). [Software license](https://pypi.org/project/calorine/) MPL-2.0.
- **GPUMD.** For work using GPUMD, cite K. Xu et al., [MGE Advances 3, e70028 (2025)](https://doi.org/10.1002/mgea.70028) and the [relevant methods](https://github.com/brucefan1983/GPUMD#citations). Check the license of your specific release.
- **Silicon test only.** [Si_2022_NEP4_4body.txt](https://github.com/brucefan1983/GPUMD/blob/11ba6fbdb4d71b2cdb351b39972fa057521585b3/potentials/nep/Si_2022_NEP4_4body.txt) is an elemental silicon example from GPUMD v5.9.1, SHA-256 \`8f70ac445fe63cef30d1b235d6b0ba3918f05fc8a057aeb6c81fc37ebb19443e\`. Use it for the [installation check](compute.md#silicon-nep-check) only. The [upstream table](https://github.com/brucefan1983/GPUMD/blob/11ba6fbdb4d71b2cdb351b39972fa057521585b3/potentials/nep/readme.md) lists separate NEP3 Si files. It does not establish the training data of this NEP4 file.
- **MACE.** I. Batatia et al., [NeurIPS 35 (2022)](https://proceedings.neurips.cc/paper_files/paper/2022/hash/4a36c3c51af11ed9f34615b81edb5bbc-Abstract-Conference.html) and [Nat. Mach. Intell. 7, 56–67 (2025)](https://doi.org/10.1038/s42256-024-00956-x). [MACE code](https://github.com/ACEsuit/mace#license) uses MIT. The [model catalog](https://github.com/ACEsuit/mace-foundations) lists checkpoint-specific terms.
- **PyTorch.** A. Paszke et al., [NeurIPS 32 (2019)](https://proceedings.neurips.cc/paper_files/paper/2019/hash/bdbca288fee7f92f2bfa9f7012727740-Abstract.html). Keep the package's [license notices](https://github.com/pytorch/pytorch/blob/main/LICENSE) when applicable.

## 中文使用与引用

在“晶体计算 → VASP 与机器学习势 → 机器学习势”中选择 NEP89。首次使用时按需下载权重，或选取同一份本地文件。程序核对 SHA-256，结构与力的计算在浏览器中完成。NEP89 的元素覆盖范围不能保证它对特定钙钛矿相、缺陷和磁态都准确。请先用代表性构型做 DFT 验证。

- **浏览器单点计算**。引用 [Liang 等的 NEP89 论文](https://doi.org/10.1038/s43588-026-01009-6)、[作者数据和算例](https://doi.org/10.5281/zenodo.19536370)、NEP、NEP4 和 NEP–ZBL 方法及 Phonon Studio 实现，注明实际使用的 GPUMD v4.9 权重版本 20250409。上文列出了精确文件与摘要值。
- **固定晶胞优化**。另引 [L-BFGS](https://doi.org/10.1007/BF01589116)，记录最大原子力、收敛阈值、步数和停止原因。晶胞形状和体积固定，达到步数上限不能视为结构已收敛。
- **短时分子动力学**。另引 [velocity Verlet](https://doi.org/10.1063/1.442716)、ASE 和 [IUPAC 原子质量数据](https://doi.org/10.1515/pac-2015-0305)。支持 2–96 个原子，1–500 步，时间步长 0.1–2 fs。初始随机种子为 20250409。去除质心运动后按初温缩放一次速度，随后采用 NVE 积分。记录初始速度或种子、时间步长和能量漂移。短轨迹不足以判断长期稳定性或提取输运系数。
- **本机任务**。NEP 单点能与力使用 ASE 和 Calorine CPUNEP。MACE 使用 ASE、MACE 和 PyTorch。请按上文引用相应软件和方法，同时标明实际权重、训练集、版本和许可。硅验收算例的专用势仅适用于硅。自选模型需单独核对来源与许可。

## Reproduce the checks · 复现检查

In **Atom → VASP & ML potentials → ML potentials**, choose **NEP89 · In browser**, then **Try distorted CsPbI₃**. The [test cell](../examples/POSCAR-CsPbI3-NEP89) uses a 6.30 Å cubic lattice. At a 0.01 eV/Å force threshold and 100-step limit, the reference run reached 0.00998 eV/Å in 19 steps. The energy changed from −14.775523 eV to −14.894287 eV per cell. This is a numerical check on one model and a fixed cell. A high-symmetry structure can have zero force at an unstable stationary point.

For NVE, the initial velocities use a seeded Gaussian draw (seed 20250409), center-of-mass removal and rescaling to the requested temperature with 3N − 3 degrees of freedom. Temperature then fluctuates. Inspect the maximum absolute total energy drift relative to step zero and repeat with a smaller timestep. The trajectory exports positions in Å and potential energy in eV. The CSV includes kinetic energy, total energy and temperature. CONTCAR contains the final geometry without restart velocities.

To compare the energy and analytic force implementation to an independent calculator, use Node.js 22.12+ and a dedicated Python environment with ASE 3.30.0 and Calorine 4.1. Run from the repository root with the original checkpoint saved locally.

\`\`\`sh
python scripts/check_nep89.py /path/to/nep89_20250409.txt
\`\`\`

在「晶体计算 → VASP 与机器学习势 → 机器学习势」选择「NEP89 · 浏览器计算」。载入 CsPbI₃ 位移示例，保留 0.01 eV/Å 阈值和 100 步上限。参考结果为 19 步，最大受力 0.00998 eV/Å，每胞能量从 −14.775523 eV 变为 −14.894287 eV。理想对称结构可能在不稳定的驻点处受力为零。分子动力学按固定种子 20250409 生成初速度，去除质心运动后按 3N − 3 个自由度缩放到初温。请检查总能漂移，必要时减小步长。轨迹包含位置与势能，CSV 另含动能、总能和温度，CONTCAR 不含重启速度。

上方脚本使用独立的 CPUNEP 实现复核 Si₂、CsPbI₃、非正交 BaTiO₃、C₂ 和 H₂ 的能量与力。通过这些测试仅说明数值实现一致。具体材料的预测准确性仍需用独立参考数据验证。
`,g=`# Pilot research modes and agent coordination

[中文使用说明](#中文使用说明)

## Choose a research mode

Choose **Research Q&A** or **Agent team** above the green logo in a new chat. During a conversation the switch sits above the prompt. The menu beside Send changes with the mode. On the hosted site, the initial answer setting is **Auto**. Choose **Local library** or **Model settings** to switch to local retrieval or add a personal model. The offline file, localhost and temporary chats start locally. Q&A and Agent team keep separate selections. The public Auto service is only for Q&A.

| Mode | Who selects the tasks? | What you need |
| --- | --- | --- |
| **Research Q&A** | The chat router answers questions and can run supported calculations. With a Python provider selected, it can delegate computational requests to the model team. | A browser. The public site offers limited hosted Q&A. |
| **Agent team → Local rules** | Local rules turn supported requests into ordered tool calls and check the results. | A browser. No account, key, Python service or model calls. |
| **Agent team → Personal model** | The selected model plans and reviews the work. The browser validates the requested arguments, runs the tools and provides numbered results. | A browser-accessible Chat Completions endpoint with native function calling. |
| **Agent team → Python model** | A configured model plans the study, selects tools for each role and reviews the evidence. | The local Python service and a configured model with native tool calling. The model endpoint may be local or remote. |

## Agent team with local rules

1. Start a new chat. Click **Try the four-agent study**, or select **Agent team** and **Local rules** and enter \`Inspect the example POSCAR, find “perovskite” papers and compare 400 and 600 nm devices.\`
2. Inspect the plan and numbered results. **Atom** reads a built-in, unrelaxed CsPbI₃ example. **Scholar** searches bibliographic records already in the browser. **Device** solves the current single-absorber model at the requested thicknesses. **Analyst** ranks the PCE values returned by Device. The crystal exercise and paper search do not set electrical parameters. You can repeat the example offline using the downloaded HTML.
3. Under **Agent activity**, open **Tool evidence** for the Analyst step. Its \`depends_on\` IDs point back to the actual calculations. Compare the ranking to the simulated curves. Export the report for a permanent record.

For a measurement comparison, first load one illuminated J–V scan in Analyst and set the incident power. Ask \`Fit my J–V curve and compare its PCE with the current device simulation.\` Analyst extracts metrics and fits the imported scan. Device simulates the current settings independently. Analyst compares simulated PCE with the **measured** PCE, in percentage points, only at equal incident power. Check the spectrum and temperature yourself. The fit does not calibrate the simulation.

Use explicit thicknesses in nm, up to seven between 100 and 1200 nm. A thickness sweep without numbers uses 300, 500 and 700 nm. Set other device parameters in Device first. Enclose one paper or Atlas keyword in quotes. For \`Inspect my POSCAR and find related papers\`, Scholar uses the formula extracted by Atom. For \`Train PCE models on Atlas “FAPbI3”\`, Scholar filters the synchronized cache before Analyst trains on eligible records grouped by DOI. For \`Train my CSV\`, inspect the automatically selected target, features and group in the evidence. Use Analyst directly to customize them.

The browser planner recognizes a limited set of phrases and runs up to seven tools. It performs one rule check. If a prerequisite fails, the dependent task is skipped and independent tasks can still finish. Inspect failures and any partial results before rerunning. **Rule checks passed** means the planned operations succeeded. Check that the plan actually covers your question. No automatic escalation to a paid model or job submission occurs.

## History on shared computers

Anyone who can open the same browser profile can access its saved conversations. A project folder organizes history without restricting access. Use separate OS or browser profiles for different researchers. **Temporary chat** reloads the page, hides saved data and keeps new work in memory. It disables Pilot model calls and the Python connection. Refreshing or exiting discards the temporary results. Explicit downloads, searches and synchronization may still use the network. Temporary chat does not erase earlier history, exported files, jobs or information already sent to a service.

## Hosted Pilot

The public GitHub Pages build defaults to **Automatic** (local knowledge, then DeepSeek). There is no account requirement. The downloaded HTML and localhost start with no model selected. When storage is available, each chat retains its last 100 exchanges locally. The twelve most recent ordinary studies share a local history. Pins and project folders protect their study plots from this rolling limit, subject to browser capacity and the limit on conversation length. Existing chat turns are imported into one conversation. **New chat** starts a separate history. **Recent chats** shows the original agent next to a locally derived title. Use the ⋯ menu to pin, unpin or move a chat into a project. The folder button makes a local project. A pinned shortcut can point to a chat inside a folder. Deleting a folder keeps its chats and pins. Search, rename or delete chats here. Deleting a chat leaves imported papers in the library. Clearing all data in Settings also removes studies, the library and Atlas cache.

- The browser identifies structured Atlas questions and carries filters into follow-ups. PCE comparisons normally require AM 1.5, 100 mW/cm² and explicit single-cell status. Ask for indoor light or all illumination to change this. NOMAD and PERLA source requests can include unknown conditions, displayed in the answer. Check filters, missing values and DOI links before drawing conclusions. Counts refer to devices. Multiple devices can share a DOI. The app shows the snapshot date. Use Analyst to refresh it.
- Supported filters include publication year, p-i-n or n-i-p, common material labels, dataset, certified-only status and a numeric threshold. Supported metrics are PCE, Voc, Jsc, FF, reported T80 and optical gap. Unrecognized constraints can be omitted. The displayed filter text defines the actual sample. For arbitrary queries use the source dataset.
- Method notes are indexed at build time from the module guides. At query time, Pilot ranks text with English tokens, Chinese character pairs, inverse document frequency and a title boost. It retrieves relevant paper entries, method passages and study summaries. No weights are trained on the library. Answers use this evidence or local calculations first. The router selects the model automatically for harder questions. Each answer identifies its source.
- The question, up to five approved short exchanges and six short evidence items are sent only when needed. User-provided local evidence and turns marked private are excluded by default. With explicit sharing, excerpts can include paper titles, abstracts, extracted values, filenames and study results. Text pasted in a question can always be sent. Use Local library for confidential work. The app renders text, basic emphasis and tables. Check references independently.
- [Gateway code](../gateway/index.js) runs separately from the static site. It accepts bounded chat requests, selects only DeepSeek Flash and limits generated output to 900 tokens. It keeps daily counters in a D1 table using a day-specific digest of a random browser identifier. No messages or files are written to that table. The upstream provider processes the selected content under its own policy. For fresh or insufficiently covered questions, the app can set the optional boolean \`search\`. The gateway then enables [DeepSeek’s native web search tool](https://api-docs.deepseek.com/guides/web_tools/) on the same request. The service accepts no user-supplied tools or endpoints. Search context can increase provider token usage.
- The public policy is 100 requests per day globally and 10 per browser with at least 1.5 seconds between calls. A reservation is charged before contacting the model, including failed attempts. The day changes at midnight in Beijing. Clearing browser storage or switching devices changes the visitor identifier. Origin checks and browser IDs cannot authenticate people. The database enforces the global ceiling. Local operations remain available.
- For a separate deployment, bind a database as \`DB\`, apply [the migration](../gateway/0000_limits.sql) and configure \`DEEPSEEK_API_KEY\`, \`DAILY_CAP\` and \`VISITOR_CAP\` in the server environment. Adjust the fixed allowed origin, frontend URL and hosted route in your fork. Do not put secrets in Vite variables or static files. A separate deployment has its own budget.

## Live research and source labels

- A request for the latest reports, for example **2026年目前为止最新的报道**, takes priority over the prior Atlas date filter. It retains the relevant device architectures and metric. The scientific scope of a follow-up may be added to the model prompt. Empty, missing and unavailable Atlas results are distinguished from a valid measured zero. Explicit Atlas queries remain database-specific. Empty global queries may trigger an online search. A small literature sample cannot establish population medians or a world record.
- **Web search** requires source URLs in provider metadata. Turning on a tool does not prove it ran. The model chooses whether to use it. PerovPilot displays associated links and available dates, stores them with the chat and includes them in the Markdown export. Verify specific claims in the primary paper. The displayed retrieval date is separate from the source date.
- DeepSeek Flash supports the native search route on the public gateway, with personal credentials or with Python. If native web citations are missing on a publication request, Pilot can retrieve a small sample of recent papers directly from Europe PMC. Kimi and models without native DeepSeek search can use these papers as input. **Europe PMC** identifies this narrower search. Only predefined public terms, architectures and a bounded year are sent to the index. Search excludes private turns and uploaded excerpts even if local summary sharing is enabled. Keep private text out of typed prompts.
- Choose **Local library** to disable model calls and this automatic research search. Remote Atlas sync and manually initiated online tools remain separate. When no online source can be verified for a current claim, the app reports the limitation.

## Personal keys for browser chat and agent teams

In **Settings → Personal API keys**, enter a key and a supported chat model identifier. **Use key** selects it for the current mode. The regular Settings page selects a Q&A model. Local evidence and calculations still run first. The tab sends the authorization header directly to the selected provider. Your provider account pays for these requests. The public gateway does not receive these credentials. Personal keys are held in memory only. Remove a key with its trash button or reload to clear all connections. Reload also resets local excerpt sharing. Use only trusted pages and browser extensions.

The **Custom API** form uses the OpenAI-compatible Chat Completions format for chat and agent teams. Enter the exact model ID and a trusted HTTPS base or full endpoint. A bare host uses \`/v1/chat/completions\`. An explicit base path is extended with \`/chat/completions\`. HTTP works on loopback when allowed by the browser. A bearer key is optional for servers that do not require authentication. The form displays the final URL, blocks redirects, and holds the settings in memory. The server must allow browser requests from the application origin. Provider-specific web tools are disabled for this connection.

Local excerpts are disabled by default. Enable them in Settings for this session only if the selected provider may process the summaries. Switching providers during the session retains that choice. Check provider access and billing if a request fails. Some browser policies can block direct cross-origin requests. In that case, use the Python service.

### Run a study directly from the browser

1. In a new chat, select **Agent team**. Open the menu beside Send, then **Model settings**. Enter the model and credentials. Applying a configuration in this dialog selects it for the team. Connections configured earlier are already listed below **Local rules**.
2. Try **Rank PCE at 300, 500 and 700 nm**. When a model is selected, example buttons fill the prompt. Press Send to start. Inspect the planner, tool evidence and reviewer. A Device sweep supplies numerical inputs to Analyst.
3. One study makes at most 11 requests to the selected endpoint (one plan, seven specialist calls and three reviews). Pricing depends on your provider. The runner rejects plain text, unrecognized functions, invalid parameters and missing evidence. If a study fails, inspect its trace. No request is retried on a different provider.
4. Browser calls require cross-origin access and a model that returns one native function call per request. A chat-only endpoint can still be used for Q&A. Local rules work without any model or network access. The [data boundaries](#inputs-and-data-boundaries) apply to both model routes.

## Local tool orchestration

The optional Python service supports multi-step model orchestration with a personally configured provider. Free-form dialogue uses the same bounded history as hosted chat. Computational requests can instead use the planner and tool loop below.

## Connect a provider

1. Extract the release ZIP. For a source checkout, build with \`npm ci\` and \`npm run build\`. Install the Python dependencies as described in the [server guide](server.md).
2. Run \`start-local.cmd\` on Windows or \`python -m perovpilot.start\` inside the prepared Python environment. Choose DeepSeek, Kimi or both. Enter your own API key at the hidden terminal prompt. You can also use environment variables and \`python -m perovpilot.server\`.
3. Open [PerovPilot locally](http://127.0.0.1:8765/) and select a provider in **Settings**. The provider list reports configuration only. It does not check API credits or connectivity. Restart after environment changes.
4. In **Pilot**, choose **Agent team → Python model** and try \`Compare 300, 500 and 700 nm. Check if a 24% target is reached. Search the local papers for simulation.\` Expand the evidence for each call. Export the Markdown report.

| Choice | Server environment | Default model | Override | Chat Completions base |
| --- | --- | --- | --- | --- |
| DeepSeek | \`DEEPSEEK_API_KEY\` | \`deepseek-flash\` | \`DEEPSEEK_MODEL\` | \`https://api.deepseek.com\` |
| Kimi | \`MOONSHOT_API_KEY\` or \`KIMI_API_KEY\` | \`kimi-k3.2-flash\` | \`KIMI_MODEL\` | \`https://api.moonshot.cn/v1\` |
| Custom | \`PEROVPILOT_BASE_URL\`, \`PEROVPILOT_MODEL\`, optional \`PEROVPILOT_API_KEY\` | none | required | Trusted HTTPS server or a loopback HTTP server |

Use a Kimi key for the Chinese endpoint. Overrides must support native function calling, required tool selection and the chosen vendor's request parameters. The custom provider uses the OpenAI-compatible Chat Completions format. The legacy \`/api/plan\` endpoint remains available for custom single-plan clients. The new interface calls \`/api/agent\`.

See the official [DeepSeek model list](https://api-docs.deepseek.com/quick_start/pricing/), [DeepSeek tool selection](https://api-docs.deepseek.com/api/create-chat-completion/) and [Kimi K3.2 Flash guide](https://platform.kimi.com/docs/guide/kimi-k3-2-flash-quickstart). The DeepSeek request disables thinking for required function calls. The Kimi preset uses low reasoning effort. Each role starts a fresh request. The proxy reads only a single validated function call from the reply.

## What the team does

A model-guided study uses **one selected model across distinct roles**. Each role has a separate instruction, visible evidence and a restricted list of tools. The planner chooses the order and can specify dependencies using earlier specialist IDs. If a prerequisite fails, the runner skips that dependent model call and records the gap for review. A new specialist call selects tool arguments after seeing completed operations. The browser executes fixed functions. A reviewer sees the resulting evidence and can request concrete follow-up tasks.

| Role | Allowed operation | Data and scope |
| --- | --- | --- |
| Planner | \`plan_study\` | Up to four ordered tasks |
| Scholar | \`search_papers\`, \`search_atlas\` | Indexed papers and optionally the first ShanHai results page, or a synchronized Atlas dataset |
| Device | \`simulate\`, \`sweep\`, \`stack\` | 1D absorber, thickness series or a multilayer device including optional directional scans |
| Analyst | \`analyze_jv\`, \`compare_pce\`, \`train_csv\`, \`train_atlas\` | Analyze a scan, compare PCE by prior evidence IDs, or compare regression models with SHAP |
| Atom | \`inspect_structure\` | Imported or explicitly requested example POSCAR formula, lengths, angles and volume |
| Reviewer | \`review_study\` | Accept, request up to three further tasks or identify insufficient evidence |

Each study allows one planner call, at most seven specialist calls and at most three reviewer calls. This is **up to 11 billable requests**. Upstream requests time out after 60 seconds. Cancellation stops further assignments. Work already received by a provider can still incur a charge. Identical calls are blocked within the study. Model transport failures trigger no automatic retry or change of provider.

For a numerical result, check the **evidence number** beside the displayed method. Earlier comparisons remain in the activity log and exported report. An accepted review must cite successful observations. The runner checks photovoltaic power identities, numerical balance and unresolved tool errors independently. Training checks finite validation scores and SHAP additivity. **Agent reviewed** records those checks and the model's judgement. It cannot certify a paper's conclusions, establish a causal effect, identify a global optimum or replace experimental validation. The role instructions and model outputs may change between runs.

### Inputs and data boundaries

- The selected provider sees the research question, current single-absorber values, data availability, up to 32 training column names, the delegated task and prior tool summaries. Only use a provider approved for these inputs. The browser retains study history locally when possible. Review exports before sharing.
- Tool summaries can include simulated or measured metrics, fit parameters, structure descriptors, validation scores, feature rankings, device examples and publication metadata. The runner excludes raw uploads, PDF pages, paper abstracts, J–V point arrays, individual training rows, SHAP samples and API keys from model requests. Inputs pasted directly into the prompt are sent as written.
- Scholar searches records already imported into PerovPilot. Access to imported records requires enabling local excerpts for the current session in Settings. Access to the connected ShanHai index additionally requires the session checkbox in Settings. At most five matched titles, years and DOIs per query enter model context. The model gets no arbitrary MCP access. Atlas search and training use the synchronized cache. Run the Atlas sync in Analyst first.
- The model cannot choose endpoints, run commands, write files, submit DFT jobs or invoke external binaries. Use Device for explicit SimSS or ZimT runs. Imported J–V scans default to 100 mW/cm² unless adjusted in Analyst. Fits use the current Device temperature. Stack simulations use stack defaults for extra layer settings unless the tool specifies overrides. Check the recorded parameters.
- A missing file, empty search, unsuccessful solve or rejected review can leave a partial study. Resolve the reported issue and start a new run. Keep API credentials in the runtime environment. Never bundle them with the static site, source or a report.

## 中文使用说明

### 科研问答与智能体协同

新对话在绿色图标上方切换模式。对话开始后，切换按钮移到输入框上方。发送键旁的菜单中，「科研问答」可选「自动」「本地知识库」或自配模型。「智能体协同」可选「本地规则」、个人模型或本机 Python 服务提供的模型。两个选择互相独立。右上角可开启临时会话或前往 GitHub。

新建对话，点击「体验四智能体协同」，或选择「智能体协同 → 本地规则」，输入「检查示例 POSCAR，查找“perovskite”文献并比较 400、600 nm 器件效率」。内置规则拆分任务，所有计算均在浏览器执行。下载的独立 HTML 可以离线运行此示例，无需账号、密钥或 Python。

1. 晶体计算读取内置的理想立方 CsPbI₃ 示例并核算晶格参数。文献助手在本地记录中检索关键词。
2. 器件仿真使用当前单吸收层参数，分别求解 400 和 600 nm 两个厚度。示例结构和文献不直接决定器件参数。
3. 数据分析按器件仿真返回的效率排序。展开「智能体执行记录」中的「工具证据」，可以按编号追溯上一步的数值。某一步失败后，依赖该结果的任务会跳过，其他任务仍可继续。
4. 规则复核检查执行状态和数值一致性。请核对计划是否覆盖了全部问题、结果是否符合实验条件，并导出报告保存。

本地规则支持常见中英文短语，每次最多运行七项工具并复核一次。请列出具体厚度（100 至 1200 nm，最多七个），只要求扫描厚度时默认比较 300、500 和 700 nm。其他参数请先在「器件仿真」中设置。检索时可用双引号指定一个关键词。输入「检查我的 POSCAR 并检索相关文献」时，文献助手会采用晶体计算读出的化学式。训练 CSV 时请检查自动选择的目标列、特征列和分组。

先在「数据分析」载入实测 J–V 曲线，确认入射功率，再输入「拟合我的 J–V 曲线，并与当前器件仿真的效率对比」。数据分析会执行单二极管拟合。程序在入射功率相同时，以模拟效率减去原始实测效率，差值单位为百分点。请另行核对光谱和温度。拟合结果不会自动写回器件模型。

### 共用电脑上的记录

其他访客不会通过平台自动取得你的聊天记录。共用同一台电脑、同一浏览器配置的人可以打开已保存的历史。项目文件夹只用于分类。请使用独立的系统账号或浏览器配置，或在输入资料前选择「临时会话」。进入后页面重新加载，隐藏已保存的数据，关闭 Pilot 模型调用和本地 Python 连接。临时记录只保留在内存，刷新或退出即清空。手动搜索、下载与同步仍可能联网。此前保存的历史、导出文件、计算任务和已经发往服务商的信息不受影响。

### 用模型规划协同任务

**网页直连。** 在「智能体协同 → 本地规则 → 模型设置」中配置 DeepSeek、Kimi 或通用接口。已配置的模型会出现在问答的「本地知识库」和协同的「本地规则」下方。协同需要接口允许浏览器跨域访问，并支持原生工具调用。对话接口如果只能返回文字，可继续用于问答。

每项研究最多请求 11 次，包括 1 次规划、最多 7 次专业角色调用和 3 轮复核。费用按所选接口计算。模型会收到任务、器件参数、可用输入信息和工具摘要。上传资料默认不参与模型研究。启用摘要共享后，摘要可含训练表列名、文献元数据、结构参数和计算结果，原始文件不发送。模型输出的工具名、参数范围、依赖关系及证据编号都会经过检查。接口失败不会自动转给其他服务。临时会话不提供模型调用。

**使用本机 Python 服务。** 若接口不支持网页直连，或需要在本机管理密钥，可按下列步骤配置。

1. 下载并解压发布包。Windows 用户运行 \`start-local.cmd\`，选择 1 开启 DeepSeek、2 开启 Kimi、3 配置两者。按照终端提示输入对应 API 密钥。已配置 Python 环境时也可以运行 \`python -m perovpilot.start\`。
2. 打开 [本地版 PerovPilot](http://127.0.0.1:8765/)，在“设置”中选择本次使用的模型。Kimi 默认连接国内平台。本地页面刷新后恢复本地规则。网页版提供限额 DeepSeek 问答，也可在设置中填写个人 DeepSeek 或 Kimi 密钥。个人密钥只保存在当前页面内存中，刷新后清除。要使用本机服务管理的模型，请选择「智能体协同」，再从发送按钮旁的菜单选择标有 Python 的模型。
3. 规划智能体可以用编号指定前置任务。依赖缺失时，程序会跳过本次分派，并将缺口交给复核智能体。试用任务可以输入“查找本地文献中包含 simulation 的论文，并比较 300、500、700 nm 吸收层的效率，判断是否达到 24%”。也可以上传单条 J–V 曲线并要求拟合，或先在 Analyst 同步 Atlas，再让 Pilot 比较回归模型并分析 SHAP。
4. 查看每项操作的输入、数值和证据编号。如果复核智能体发现证据不充分，可要求调整参数后重试。一次研究最多发起 11 次模型请求，可能产生 API 费用。导出的报告包含工具记录与复核状态。

同一次任务中的规划、专业工具选择和独立复核均由所选模型分角色完成。模型会收到问题、器件参数、训练表列名及工具结果摘要。分析本地文件时需在设置中允许本次会话发送摘要，启用山海索引需在设置中单独勾选，每次查询最多发送五条题名、年份及 DOI。请先确认这些信息可以发送给服务商。原始文件、全文、逐点曲线和逐行训练数据保留在本地。复核结论仍需研究者检查，尤其要核对模型假设、实验条件与数据来源。
`,o=[["Device","drift",c],["Scholar","scholar",d],["Scholar","curve-digitization",h],["Analyst","data",p],["Atom","atom",m],["Atom","ml-potentials",u],["Pilot","agents",g]].flatMap(([e,t,n])=>{let a=e;return n.replace(/```[^]*?```/g,"").split(/\n{2,}/).flatMap(s=>s.startsWith("#")?(a=s.split(`
`)[0].replace(/^#+ /,""),[]):s.replace(/\[([^\]]+)\]\([^)]+\)/g,"$1").replace(/[`*]/g,"").trim().split(/\n(?=[-\d])|(?<=[。\.])\s+(?=.{230})/).filter(i=>i.length>=28).flatMap(i=>(i.match(/[\s\S]{1,500}/g)||[]).map(l=>({title:e+" · "+a,text:l,page:e,url:"https://github.com/TMM-Group/PerovPilot/blob/v0.11.0/docs/"+t+".md"}))))});function v(e,t){const n=r(e,o,4);return!n.length&&t?r(t.text,o.filter(a=>a.page===t.page),2):n.slice(0,2)}export{v as searchMethods};
