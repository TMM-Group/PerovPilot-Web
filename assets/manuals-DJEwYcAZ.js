import{r}from"./index-BWV4_Vsj.js";const l=`# Device models in v0.3.0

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
`,d=`# Scholar · PDF evidence and J–V curves

## 从论文到曲线

1. 在 **Scholar → 导入** 中选择本地 PDF。网页版只在首次需要时加载随应用发布的 PDF.js 和解析进程。无需账号、模型密钥或 Python。离线单文件版内含解析器。
2. 在 **候选数据** 中筛选器件参数、工艺与测试或器件结构。根据页码和摘录核对样品、器件面积、扫描方向、测试条件及单位。点击 **当前类别 CSV** 导出筛选结果，文献库的 JSON 导出包含完整候选记录和已识别的扫描表。
3. 如果识别出带单位的两列电压和电流密度或电流扫描表，可直接查看曲线。只有 Voc、Jsc、FF 和 PCE 汇总值时，无法唯一确定曲线。请使用原图取点。
4. 选择 **提取 J–V / I–V 曲线**。页码旁的问号仅表示本页提及相关关键词。找到线性坐标图，输入横轴和纵轴的两个端点值与单位，按左下、右下、左上的顺序点击三个角。可放大并滚动到目标图。
5. 按扫描顺序点选同一条曲线，覆盖短路和开路两个交点，在拐点附近多取点。也可使用 **按颜色追踪** 点击清晰的彩色曲线。检查叠加的洋红色点，必要时在轨迹两端补取图中可见的点。灰黑、重叠或断续曲线宜手动取点。切换取点方式、页面或关闭原图会清除未导出的选点。
6. I–V 电流必须填写正的有效面积（cm²），再转换为电流密度。确认入射功率，默认值为 100 mW/cm²。**送至 Analyst** 仅接受电压严格单调、包含或跨过 V = 0、且电流只有一个非零电压过零点的扫描。可继续在 Device 拟合。导出的曲线 JSON 含原始点、单位、来源和标定信息，CSV 保留原始电压与电流方向，转换至 V 和 mA/cm²。

## Data and privacy

Open **Scholar → Import** and select a trusted local PDF. The Pages build loads the PDF reader and worker from the same site on demand. The single-file build includes both. Reading and rendering run in the browser without sending PDF bytes to the server. Extracted bibliographic records, snippets, table values and study history can persist in browser storage. Reimport the original file after reloading to view figures again. Use Settings to clear local records. Crossref searches send the typed query. For optional Pilot model requests, see [agent data boundaries](agents.md).

Limits are 10 MiB, 100 pages and 500,000 extracted characters per PDF. Password-protected documents must be unlocked first. There is no OCR. Pages without selectable text can still be viewed and digitized if the renderer supports their images and fonts. Very large embedded images, unusual font encodings and some codecs may not render correctly. The reader caps individual images at 16 million pixels and fits the page within 2400 × 3400 pixels. Check the original document for missing content.

## Evidence and provenance

- Use **Device**, **Process** or **Layers** to filter candidates by field. **Filtered evidence CSV** exports all matching rows for the selected article. Library JSON includes the records and candidate scan tables. Evidence contains file, PDF page, snippet and a candidate flag. Page numbers start at the first PDF page, independently of journal pagination.
- Rules recognize explicit units and bilingual labels for common performance values, band gap, thickness, area, rotation rate, heating conditions, concentrations, scan rate and illumination. Solvent mentions, atmosphere and AM 1.5 labels are additional leads. Verify the function of each chemical in context. A nearby processing verb helps identify temperature and duration. A stack requires at least three separated layers beginning with a recognized substrate or layer. The reported order is preserved. Metadata, multi-column reading order, broken words, missing glyphs and superscripts can all produce errors.
- A supported performance table has a sample label, Voc and Jsc in either order, then FF and PCE. A unitless FF between zero and one in this layout is interpreted as a fraction. Check each label and original row before use. Text candidates can belong to different devices, simulations or cited studies. Scalar metrics alone never generate a curve.
- Up to 500 evidence items and 12 raw scan tables with 5000 points total are retained per document. Detection looks for two labeled columns with explicit voltage and current or current-density units, followed by at least three numeric rows. The per-page caps are eight tables and 2500 points. Unsupported layouts require manual review. Forward and reverse scans must be separated.

## Digitize a figure

Choose **Digitize J–V / I–V** and select a page. A question mark indicates a keyword hit. Use level, linear axes only. Enter axis units and printed limits. Mark the lower left, lower right and upper left corners in that order. Zoom and scroll to inspect a small panel. For a plotted pixel at (x, y), the horizontal value is X₀ + (x − x₀)(X₁ − X₀)/(x₁ − x₀). The vertical value follows the same rule, accounting for downward image coordinates.

Pick points in one scan direction, including both intercepts and several points around the knee. **Trace color** searches in both horizontal directions from a selected colored pixel, following nearby matching pixels column by column. It skips gaps without filling them and stops after seven consecutive missing columns. Markers, nearby series, line widths and antialiasing can shift or interrupt a trace. Check the magenta overlay. Add visible missing endpoints manually or use manual selection for gray or overlapping curves. Switching mode, page or closing the figure clears unsaved selections.

The displayed value per pixel is a scale estimate. Line thickness, calibration and image quality can introduce larger errors. Optional snapping sets only the closest sample on each axis to zero within two rendered pixels. Verify those crossings visually. Do not extrapolate a missing crossing.

Set the active area in cm² for raw current, and verify the incident power (default 100 mW/cm²). **Open in Analyst** uses the same polarity normalization, monotone-sweep checks and piecewise linear interpolation as a CSV import. A scan must cover zero voltage with nonzero current and exactly one nonzero-voltage current crossing. Analyst reports Voc, Jsc, FF, PCE and the maximum-power point. Sparse curves can distort the maximum. Compare results with the paper for the same sample and scan.

**J–V CSV** uses V and mA/cm² with original signs. **Source + data JSON** preserves the file, DOI where available, page, method, axis units, original point values and figure calibration when applicable. Valid scans also include normalized points, metrics, power and any area conversion. Interpret all reconstructed curves as estimates.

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
`,h=`# Atlas, ShanHai and local models · 数据与建模

## 中文操作

1. 打开 **数据与机器学习 → Perovskite Atlas → 同步器件**。首次下载公开器件表并校验行数、列名和 SHA-256。以后进入此页自动检查版本。上游按完整 Parquet 文件发布，内容变化时需下载新版文件，浏览器按器件 ID 增量写入新增、修改和撤回的记录。无网络时仍可查询已有缓存。浏览器禁用 IndexedDB 时仅当次会话可用。
2. 按数据集（PDP v1.0.1、NOMAD、PERLA Extract v2）、组分、传输层、结构或 DOI 筛选。点击器件 ID，查看层序、Jsc、FF、T80 和测试条件。缺失值显示为破折号。勾选 **文献库中已有 DOI** 查看已导入文献对应的器件。点击论文年份可在 Scholar 查 DOI。同篇论文可能包含多个器件，请对照样品编号和测试条件。
3. 点击 **用于 PCE 训练 → 训练 3 个模型**。默认按 DOI 分组交叉验证，比较岭回归、随机森林和梯度提升树。点击模型名称切换预测图、残差图和 SHAP。CSV 包含全部折外预测及 Atlas 编号。SHAP 的 JSON 包含特征顺序、背景样本行号、所解释的样本及其预测与贡献值。更换页面前请导出，历史记录只存摘要。
4. 打开 Atlas 页下方 **剑桥实验 J–V 曲线 → 获取曲线**，选择实验曲线后可进入器件仿真进行拟合。数据来自 D. Kim 等人，限非商业用途，请保留来源和许可说明。
5. 在 **实验曲线与老化** 选择数据集并点击 **加载序列**。可查看剑桥 EQE 或原始电流符号的 J–V、PERLA 稳定性及 Hartono 老化曲线。选择样品和指标后下载 CSV。老化数据按输入的样品编号分块读取，每 10 分钟采样一次，保持率以首次 PCE 为基准。请保留导出文件内的 DOI、来源和使用条款。
6. 在 **文献与知识** 导入山海 RIS，或选择文献根目录的 \`.shanhai/catalog.json\` 本地预览并按页合并。重复导入时优先使用 DOI，再按山海编号或规范化标题和年份去重。不同 DOI 分开保留。仅导入题录及可用摘要，正文与私有笔记留在山海。不要导入含本地令牌的 HTML。

### 直接连接山海全文索引

先在 [山海 2.1](https://github.com/TMM-Group/ShanHai-Library/blob/main/docs/Search-MCP.md) 更新全文索引。下列为 Windows PowerShell 示例。在 PerovPilot 根目录运行，路径请指向本机可信的山海程序和文献根目录。

\`\`\`powershell
$env:PEROVPILOT_SHANHAI = 'D:\\Apps\\ShanHai-Library\\shanhai.py'
$env:PEROVPILOT_LIBRARY = 'D:\\Papers'
.\\start-local.cmd
\`\`\`

进入本机工作台，在 **文献与知识** 输入 \`body:CsPbI3 AND si:Hysteresis\`。停顿 550 毫秒后自动查询本机索引，按页返回题名、DOI、年份、期刊和正文或 SI 的命中页码。每次查询启动新的只读连接，山海更新后再次检索即可。需在设置中另外授权 Pilot 使用索引。使用外部模型时，匹配的题名和 DOI 等摘要信息可能发送至所选服务商。网页静态版可导入题录，直接检索本地索引需要本地服务。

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
`,p=`# Atom · VASP inputs and local analysis

## 中文操作路径

1. 在「晶体结构」中在线查询化学式，选定条目后点「载入结构」。也可选离线条目、导入 POSCAR 或 CONTCAR，或在「建模」里新建立方 ABX₃。检索 MAPbI₃ 用 CH3NH3PbI3，检索 FAPbI₃ 用 CH5N2PbI3。
2. 先检查晶格、位点和物相。设置 a、b、c 的重复次数可扩胞。要在整个超胞中仅替换一个原子，请先扩胞，重复次数自动恢复为 1 后按新 POSCAR 的 1 起始序号编辑。空位和应变模型需要另行检查化学合理性、电荷及结构弛豫。
3. 在「VASP 输入」选择静态、固定晶胞弛豫、态密度或光学响应。生成并核对文件，下载 ZIP，在本地按屏幕显示的顺序准备授权 POTCAR。选择 KSPACING 时请确认目录中没有旧 KPOINTS。完成弛豫后可重新导入 CONTCAR。
4. 在本地运行 VASP 并核对收敛。在「结果与 SLME」同时选择同一体系的文件。按文件名切换图表，导出 SVG 或完整 CSV。每次新选择会替换本批结果。
5. 估算 SLME 需要吸收系数谱和两项带隙数据。可用 LOPTICS 输出的 vasprun.xml 或 OUTCAR，或导入两列吸收谱。请确认直接跃迁是否允许，再使用候选值。SLME 是理论筛选上限，无法由单一带隙推断实测效率。估算后可下载 J–V、25–2000 nm 的厚度扫描表及参数。请在离开本页前导出。

## Structure sources and geometry

Search uses the [Alexandria PBE OPTIMADE API](https://alexandria.icams.rub.de/pbe/v1/structures). Only the reduced chemical formula and fixed query options are sent on search. The request omits credentials. Use element symbols and positive integer counts. Repeated symbols are summed and the formula is reduced in lexicographic order. The app screens the first 12 records for ordered 3D cells, checks the stoichiometry and converts Cartesian sites to a grouped Direct POSCAR. Disordered structures and incomplete records are skipped. A matching composition alone does not establish a perovskite phase or stability.

Eight [reference structures](../src/atomReferences.js) are available offline under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Their Alexandria IDs are retained in the POSCAR title. See [third-party notices](../THIRD_PARTY.md) and [Schmidt et al.](https://doi.org/10.1016/j.mtphys.2024.101560). The initial [CsPbI₃ example](../examples/POSCAR) is an ideal, unrelaxed cubic five-site cell at a chosen 6.30 Å. Select **Load structure** to replace it with a specific database entry.

The [geometry reader](../src/atom.js) accepts VASP 5+ element symbols, positive integer species counts and right-handed cells. It handles single scales, negative target volumes, three Cartesian scales, Direct and Cartesian positions and selective dynamics. Import of a file named CONTCAR strips a complete separate three-component velocity block. Remove other MD restart data before use. Limit inputs to 10 MB and 50,000 sites. The preview draws the first 500 sites with periodic boundary copies.

Row lattice vectors are in Å. Angles α, β and γ are in degrees and volume in Å³. The duplicate check rounds periodic fractional coordinates to eight decimal places. Inspect interatomic distances independently. Isotropic strain scales all three lattice vectors. The [model editor](../src/atomStructures.js) applies an optional one-based substitution or vacancy before diagonal replication, groups sites by element and retains selective-dynamics flags. Distinct potential groups carrying the same symbol will merge during modeling. Check the new POTCAR order after each edit.

## Preparing the local run

Use a fresh directory for each ZIP. The normalized POSCAR, INCAR and optional Γ-centered KPOINTS can also be downloaded separately. For the mesh, divide the length of each reciprocal lattice vector including 2π by the requested spacing in Å⁻¹ and round up. For the illustrative CsPbI₃ cell, 0.20 produces 5×5×5 and 0.18 produces 6×6×6. Select KSPACING to write KSPACING and KGAMMA in INCAR and omit KPOINTS. An existing KPOINTS in the run directory takes priority.

Supply licensed POTCAR data in the displayed species order. Confirm ENCUT against ENMAX and test convergence, spin, dispersion, symmetry and sampling. These bulk drafts use nonmagnetic PBE without spin–orbit coupling. Assess SOC separately for Pb and other heavy elements. No VASP process runs in the browser.

| Preset | Intended use |
| --- | --- |
| Static | Evaluate a fixed structure. Check the default NBANDS in OUTCAR. |
| Relaxation | Optimize internal coordinates with fixed lattice, ISIF = 2. Inspect forces and reimport CONTCAR. |
| DOS | Static run with NEDOS = 2001. Increase k sampling and test smearing. |
| Optics | Static independent-particle LOPTICS with NEDOS = 2001 and CSHIFT = 0.1 eV. Start near two or three times the static default NBANDS, then converge empty states, mesh, broadening and spectral range. |

[VASP geometry](https://vasp.at/wiki/POSCAR) · [KSPACING](https://vasp.at/wiki/KSPACING) · [LOPTICS](https://vasp.at/wiki/LOPTICS) · [DOSCAR](https://vasp.at/wiki/DOSCAR) · [EIGENVAL](https://vasp.at/wiki/EIGENVAL)

## Reading outputs

The [local text readers](../src/atomResults.js) handle uncompressed files. Select up to 10 files at once, 160 MB combined, 80 MB per file and 40 MB per EIGENVAL. Each file is analyzed separately. A failed file leaves the other successful imports available. The browser study history retains file names and numerical summaries. Files and detailed arrays stay in memory while the page is active. Check run identity and convergence independently.

| Input | Analysis and limits |
| --- | --- |
| EIGENVAL | Static spin-degenerate insulators only. The same valence count must be filled throughout with consistent 1/0 or 2/0 occupations within 0.001 and even NELECT. Avoid SOC, MD, spin-resolved or partially filled output. The plot shows up to two bands on either side of the gap in file order. The horizontal scale counts k points. |
| DOSCAR | Total DOS per cell relative to the header Fermi energy. Three-column unpolarized and five-column spin-resolved total blocks are supported. Projected DOS is skipped. |
| OUTCAR | Ionic TOTEN from free-energy blocks, last Fermi energy, NBANDS and first density or unlabelled optical tensor pair. Missing final timing triggers a warning. |
| OSZICAR | Ionic F values from relaxation or static steps. Curves show the change relative to the last value. CSV gives absolute values. |
| vasprun.xml | Standard complete VASP text XML. Reads ionic free energies and the last calculation's total DOS, eigenvalues and first unlabelled or density-density dielectric array. Checks spin settings and limits XML eigenvalue conversion to one million band entries. Unsupported band or DOS channels produce warnings. |
| Absorption CSV, TSV, DAT, TXT | Two columns, ascending photon energy in eV and α in cm⁻¹. Optional header \`energy_eV,alpha_cm^-1\`. An absorption coefficient differs from absorbance. Use a fine energy grid around the onset. |

The sampled fundamental gap is CBM minus VBM. The smallest vertical gap uses a common k point. They are classed as direct when they agree within 10⁻⁶ eV. A sparse mesh can miss extrema. A direct transition can be symmetry forbidden. Validate any transfer of a Kohn–Sham gap to Device experimentally.

## SLME screening

The thickness comparison keeps the supplied spectrum, temperature and gap assumptions fixed while sampling 15 thicknesses from 25 to 2,000 nm. Its CSV includes SLME, Jsc, Voc and fill factor. The main estimate always uses the specified thickness.

The implementation follows [Yu and Zunger, Physical Review Letters 108, 068701 (2012)](https://doi.org/10.1103/PhysRevLett.108.068701). Supply a physically consistent absorption spectrum, fundamental gap Eg, lowest direct allowed transition Eda ≥ Eg, thickness in nm and temperature in K. The explicit shortcut assumes that the smallest sampled direct gap is allowed. Verify selection rules, quasiparticle corrections and the alignment of the absorption onset. Changing the gaps does not shift the spectral data.

For VASP optical data the scalar dielectric response is the trace divided by three. The extinction coefficient is the imaginary part of the complex square root of this scalar. The conversion to α uses 4πκ/λ with λ in cm. This isotropic approximation omits anisotropy, excitons and local-field effects in the independent-particle calculation.

The model assumes a perfect rear reflector, no front reflection and complete carrier collection. With L in cm, the absorptance is 1 − exp(−2αL). It is zero below Eda to suppress artificial subgap tails, and zero outside the uploaded range. The spectrum must span Eda. An upper cutoff below 4.43 eV triggers a warning. The code interpolates α linearly in photon energy.

The incident power is the integral of the full 2,002-point [ASTM G173-03 AM1.5G spectrum](../src/am15g.js), approximately 1000.371 W/m². Jsc integrates absorbed photon flux on the original wavelength grid with clipped endpoints. J₀,rad integrates hemispherical blackbody photon emission times absorptance and elementary charge. The radiative fraction is exp[−(Eda − Eg)/(kBT)]. J₀ = J₀,rad / fr. The code maximizes V[Jsc − J₀(exp(qV/kBT) − 1)] by solving its derivative with bisection. Divide maximum power by total incident power to obtain efficiency.

This limit omits contact and transport losses, parasitic absorption, imperfect collection and explicit defect physics. It supports screening under the stated assumptions. For a unit step absorber at 1.34 eV and 300 K, the [regression test](../tests/atomWorkflow.test.mjs) obtains about 33.68%. No material-specific efficiency is embedded in the application.
`,m="# Pilot with DeepSeek or Kimi\n\n[中文使用说明](#中文使用说明)\n\n## Hosted Pilot\n\nThe public GitHub Pages build defaults to **Auto · DeepSeek**. There is no account requirement. The downloaded HTML and localhost start with no model selected. The browser keeps the last 20 exchanges when storage is available. **Clear chat** removes those exchanges. Clearing all data in Settings also removes studies, the library and Atlas cache.\n\n- The browser identifies structured Atlas questions and carries filters into follow-ups. PCE comparisons normally require AM 1.5, 100 mW/cm² and explicit single-cell status. Ask for indoor light or all illumination to change this. NOMAD and PERLA source requests can include unknown conditions, displayed in the answer. Check filters, missing values and DOI links before drawing conclusions. Counts refer to devices. Multiple devices can share a DOI. The app shows the snapshot date. Use Analyst to refresh it.\n- Supported filters include publication year, p-i-n or n-i-p, common material labels, dataset, certified-only status and a numeric threshold. Supported metrics are PCE, Voc, Jsc, FF, reported T80 and optical gap. Unrecognized constraints can be omitted. The displayed filter text defines the actual sample. For arbitrary queries use the source dataset.\n- Method notes are indexed at build time from the module guides. At query time, Pilot ranks text with English tokens, Chinese character pairs, inverse document frequency and a title boost. It retrieves relevant paper entries, method passages and study summaries. No weights are trained on the library. Answers use this evidence or local calculations first. Select **Ask the model this turn** to request deeper reasoning.\n- The question, up to five approved short exchanges and six short evidence items are sent only when needed. User-provided local evidence and turns marked private are excluded by default. With explicit sharing, excerpts can include paper titles, abstracts, extracted values, filenames and study results. Text pasted in a question can always be sent. Use browser-only mode for confidential work. The app renders plain text. Check references independently.\n- [Gateway code](../gateway/index.js) runs separately from the static site. It accepts bounded chat requests, selects only DeepSeek Flash and limits generated output to 900 tokens. It keeps daily counters in a D1 table using a day-specific digest of a random browser identifier. No messages or files are written to that table. The upstream provider processes the selected content under its own policy. This service does not run tools or provide general web access.\n- The public policy is 100 requests per day globally and 10 per browser with at least 1.5 seconds between calls. A reservation is charged before contacting the model, including failed attempts. The day changes at midnight in Beijing. Clearing browser storage or switching devices changes the visitor identifier. Origin checks and browser IDs cannot authenticate people. The database enforces the global ceiling. Local operations remain available.\n- For a separate deployment, bind a database as `DB`, apply [the migration](../gateway/0000_limits.sql) and configure `DEEPSEEK_API_KEY`, `DAILY_CAP` and `VISITOR_CAP` in the server environment. Adjust the fixed allowed origin, frontend URL and hosted route in your fork. Do not put secrets in Vite variables or static files. A separate deployment has its own budget.\n\n## Local tool orchestration\n\nThe optional Python service supports multi-step model orchestration with a personally configured provider. Free-form dialogue uses the same bounded history as hosted chat. Computational requests can instead use the planner and tool loop below.\n\n## Connect a provider\n\n1. Extract the release ZIP. For a source checkout, build with `npm ci` and `npm run build`. Install the Python dependencies as described in the [server guide](server.md).\n2. Run `start-local.cmd` on Windows or `python -m perovpilot.start` inside the prepared Python environment. Choose DeepSeek, Kimi or both. Enter your own API key at the hidden terminal prompt. You can also use environment variables and `python -m perovpilot.server`.\n3. Open [the local workspace](http://127.0.0.1:8765/) and select a provider in **Settings**. The provider list reports configuration only. It does not check API credits or connectivity. Restart after environment changes.\n4. In **Pilot**, try `Compare 300, 500 and 700 nm. Check if a 24% target is reached. Search the local papers for simulation.` Expand the evidence for each call. Export the Markdown report.\n\n| Choice | Server environment | Default model | Override | Chat Completions base |\n| --- | --- | --- | --- | --- |\n| DeepSeek | `DEEPSEEK_API_KEY` | `deepseek-flash` | `DEEPSEEK_MODEL` | `https://api.deepseek.com` |\n| Kimi | `MOONSHOT_API_KEY` or `KIMI_API_KEY` | `kimi-k3.2-flash` | `KIMI_MODEL` | `https://api.moonshot.cn/v1` |\n| Custom | `PEROVPILOT_BASE_URL`, `PEROVPILOT_MODEL`, optional `PEROVPILOT_API_KEY` | none | required | Trusted HTTPS server or a loopback HTTP server |\n\nUse a Kimi key for the Chinese endpoint. Overrides must support native function calling, required tool selection and the chosen vendor's request parameters. The custom provider uses the OpenAI-compatible Chat Completions format. The legacy `/api/plan` endpoint remains available for custom single-plan clients. The new interface calls `/api/agent`.\n\nSee the official [DeepSeek model list](https://api-docs.deepseek.com/quick_start/pricing/), [DeepSeek tool selection](https://api-docs.deepseek.com/api/create-chat-completion/) and [Kimi K3.2 Flash guide](https://platform.kimi.com/docs/guide/kimi-k3-2-flash-quickstart). The DeepSeek request disables thinking for required function calls. The Kimi preset uses low reasoning effort. Each role starts a fresh request. The proxy reads only a single validated function call from the reply.\n\n## What the team does\n\nA study uses **one selected model across distinct roles**. Each role has a separate instruction, visible evidence and a restricted list of tools. The planner chooses tasks and order. A new specialist call selects tool arguments after seeing completed operations. The browser executes fixed functions. A reviewer sees the resulting evidence and can request concrete follow-up tasks.\n\n| Role | Allowed operation | Data and scope |\n| --- | --- | --- |\n| Planner | `plan_study` | Up to four ordered tasks |\n| Scholar | `search_papers`, `search_atlas` | Indexed papers and optionally the first ShanHai results page, or a synchronized Atlas dataset |\n| Device | `simulate`, `sweep`, `stack` | 1D absorber, thickness series or a multilayer device including optional directional scans |\n| Analyst | `analyze_jv`, `train_csv`, `train_atlas` | Imported single scan and optional diode fit, or regression comparison and SHAP |\n| Atom | `inspect_structure` | Imported POSCAR formula, lengths, angles and volume |\n| Reviewer | `review_study` | Accept, request up to three further tasks or identify insufficient evidence |\n\nEach study allows one planner call, at most seven specialist calls and at most three reviewer calls. This is **up to 11 billable requests**. Upstream requests time out after 60 seconds. Cancellation stops further assignments. Work already received by a provider can still incur a charge. Identical calls are blocked within the study. Model transport failures trigger no automatic retry or change of provider.\n\nFor a numerical result, check the **evidence number** beside the displayed method. Earlier comparisons remain in the activity log and exported report. An accepted review must cite successful observations. The runner checks photovoltaic power identities, numerical balance and unresolved tool errors independently. Training checks finite validation scores and SHAP additivity. **Agent reviewed** records those checks and the model's judgement. It cannot certify a paper's conclusions, establish a causal effect, identify a global optimum or replace experimental validation. The role instructions and model outputs may change between runs.\n\n### Inputs and data boundaries\n\n- The selected provider sees the research question, current single-absorber values, data availability, up to 32 training column names, the delegated task and prior tool summaries. Only use a provider approved for these inputs. The browser retains study history locally when possible. Review exports before sharing.\n- Tool summaries can include simulated or measured metrics, fit parameters, structure descriptors, validation scores, feature rankings, device examples and publication metadata. The runner excludes raw uploads, PDF pages, paper abstracts, J–V point arrays, individual training rows, SHAP samples and API keys from model requests. Inputs pasted directly into the prompt are sent as written.\n- Scholar searches records already imported into PerovPilot. Access to imported records requires the local excerpts checkbox for that turn. Access to the connected ShanHai index additionally requires the session checkbox in Settings. At most five matched titles, years and DOIs per query enter model context. The model gets no arbitrary MCP access. Atlas search and training use the synchronized cache. Run the Atlas sync in Analyst first.\n- The model cannot choose endpoints, run commands, write files, submit DFT jobs or invoke external binaries. Use Device for explicit SimSS or ZimT runs. Imported J–V scans default to 100 mW/cm² unless adjusted in Analyst. Fits use the current Device temperature. Stack simulations use stack defaults for extra layer settings unless the tool specifies overrides. Check the recorded parameters.\n- A missing file, empty search, unsuccessful solve or rejected review can leave a partial study. Resolve the reported issue and start a new run. Keep API credentials in the runtime environment. Never bundle them with the static site, source or a report.\n\n## 中文使用说明\n\n1. 下载并解压发布包。Windows 用户运行 `start-local.cmd`，选择 1 开启 DeepSeek、2 开启 Kimi、3 配置两者。按照终端提示输入对应 API 密钥。已配置 Python 环境时也可以运行 `python -m perovpilot.start`。\n2. 打开 [本地工作台](http://127.0.0.1:8765/)，在“设置”中选择本次使用的模型。Kimi 默认连接国内平台。本地页面刷新后恢复本地规则。公开网页版可直接使用限额 DeepSeek 问答。多步工具编排、Kimi 和自定义模型通过本地服务启用。\n3. 试用任务可以输入“查找本地文献中包含 simulation 的论文，并比较 300、500、700 nm 吸收层的效率，判断是否达到 24%”。也可以上传单条 J–V 曲线并要求拟合，或先在 Analyst 同步 Atlas，再让 Pilot 比较回归模型并分析 SHAP。\n4. 查看每项操作的输入、数值和证据编号。如果复核智能体发现证据不充分，可要求调整参数后重试。一次研究最多发起 11 次模型请求，可能产生 API 费用。导出的报告包含工具记录与复核状态。\n\n同一次任务中的规划、专业工具选择和独立复核均由所选模型分角色完成。模型会收到问题、器件参数、训练表列名及工具结果摘要。分析本地文件时需在发送前勾选本轮允许发送摘要，启用山海索引需在设置中单独勾选，每次查询最多发送五条题名、年份及 DOI。请先确认这些信息可以发送给服务商。原始文件、全文、逐点曲线和逐行训练数据保留在本地。复核结论仍需研究者检查，尤其要核对模型假设、实验条件与数据来源。\n",o=[["Device","drift",l],["Scholar","scholar",d],["Analyst","data",h],["Atom","atom",p],["Pilot","agents",m]].flatMap(([e,t,n])=>{let a=e;return n.replace(/```[^]*?```/g,"").split(/\n{2,}/).flatMap(i=>i.startsWith("#")?(a=i.split(`
`)[0].replace(/^#+ /,""),[]):i.replace(/\[([^\]]+)\]\([^)]+\)/g,"$1").replace(/[`*]/g,"").trim().split(/\n(?=[-\d])|(?<=[。\.])\s+(?=.{230})/).filter(s=>s.length>=28).flatMap(s=>(s.match(/[\s\S]{1,500}/g)||[]).map(c=>({title:e+" · "+a,text:c,page:e,url:"https://github.com/TMM-Group/PerovPilot/blob/v0.3.0/docs/"+t+".md"}))))});function f(e,t){const n=r(e,o,4);return!n.length&&t?r(t.text,o.filter(a=>a.page===t.page),2):n.slice(0,2)}export{f as searchMethods};
