# PerovPilot Web

[Open the web app](https://tmm-group.github.io/PerovPilot-Web/) · [Source code](https://github.com/TMM-Group/PerovPilot) · [Releases](https://github.com/TMM-Group/PerovPilot/releases) · [中文入门](https://github.com/TMM-Group/PerovPilot/blob/main/docs/quickstart.zh-CN.md)

**PerovPilot is an open-source multi-agent platform for perovskite solar cell research.** Ask Pilot a question in English or Chinese, or use Scholar, Analyst, Atom and Device directly.

![How PerovPilot agents collaborate in local mode](docs/images/perovpilot-agents.svg)

Select **Try the four-agent study** in a new chat. Atom checks the example structure, Scholar retrieves local references, Device simulates two thicknesses and Analyst ranks the efficiencies. The browser follows built-in rules and records tool evidence. Download the [offline HTML or local deployment package (ZIP)](https://github.com/TMM-Group/PerovPilot/releases/tag/v0.11.0) to use the platform on your own computer.

[English setup](https://github.com/TMM-Group/PerovPilot/blob/main/docs/deploy.md) · [中文部署与验收](https://github.com/TMM-Group/PerovPilot/blob/main/docs/deploy.zh-CN.md)

For model planning and review you can connect a personal API directly in the browser or use the optional Python service. The planner selects specialists, browser tools run their tasks and the reviewer checks the evidence before reporting or requesting follow-up work. In Atom, export calculation inputs here and import results for plotting. To launch VASP or use local NEP or MACE profiles, [configure a local machine](https://github.com/TMM-Group/PerovPilot/blob/main/docs/compute.md) and confirm the job there.

## Try a browser calculation

Open **Atom → VASP & ML potentials → ML potentials**. Choose **Try distorted CsPbI₃** and **Run NEP89**. The browser downloads and verifies the 15.6 MB checkpoint on demand. You can also load it from disk. Your structure stays on this device. Run fixed-cell relaxation, a single point or short NVE molecular dynamics on up to 96 atoms. See [Liang et al.](https://doi.org/10.1038/s43588-026-01009-6) and [methods, validation and citations](https://github.com/TMM-Group/PerovPilot/blob/main/docs/ml-potentials.md) before interpreting predictions.

## Using the web app

Switch between **Research Q&A** and **Agent team** above the green logo in a new chat. During a conversation, the switch sits above the prompt. Select **Auto**, **Local library** or a configured model in Q&A. Agent team defaults to **Local rules**. Personal models appear below the local option in both menus. Each mode keeps its own selection. Find **Temporary chat** and the GitHub link at the top right.

This repository hosts the public GitHub Pages build of PerovPilot v0.11.0. Use the [main project](https://github.com/TMM-Group/PerovPilot) for issues, contributions, scientific methods and the optional Python service.

There is no registration. Computations, device statistics and file parsing run in the browser. In Auto mode, difficult questions, recent context and selected evidence go to a separate DeepSeek gateway. You can disable model calls in Settings. [Usage limits and data flow](https://github.com/TMM-Group/PerovPilot/blob/main/docs/agents.md). See Credits & license for third-party notices.

Personal DeepSeek, Kimi or OpenAI-compatible keys are optional. Agent teams require native function calling and browser access to the endpoint. One study can make up to 11 billable requests. The browser sends them directly to the provider and keeps them in memory until removal or reload.

DeepSeek Flash can search the web for recent results. Pilot displays returned online sources and labels Europe PMC literature lookups separately.

在「模型设置」中配置个人 API 后，模型会出现在科研问答的「本地知识库」和智能体协同的「本地规则」下方。两种模式分别选择模型。浏览器直连协同需要接口允许跨域请求、支持原生工具调用。每项研究最多 11 次请求，可能产生 API 费用。[智能体协同说明](https://github.com/TMM-Group/PerovPilot/blob/main/docs/agents.md#中文使用说明)

Use the ⋯ menu to pin a conversation or move it into a project folder. History, pins and projects stay in the current browser profile and can be seen by others using that profile. On a shared computer, use a separate guest profile and [temporary chat](https://tmm-group.github.io/PerovPilot-Web/?temporary=1). Temporary chat hides saved studies, disables chat model and Python calls and discards new studies on reload or exit. Explicit online database queries and NEP89 weight downloads can still use the network.

Set bond lengths by element pair, adjust fractional drawing ranges and complete the first shell of neighbors across periodic boundaries. Try Mo → N up to 2.40 Å for LaMoN₃ (agm003104742). Bond edits update the model, bond counts and octahedra immediately. Choose from seven palettes. Read the [crystal guide](https://github.com/TMM-Group/PerovPilot/blob/main/docs/atom.md).

Drag the sidebar edge to adjust its width. The Atom viewer exports high-resolution images and SVG, prepares 15 VASP input types and plots local VASP, Quantum ESPRESSO and Phonopy outputs. SLME prediction has its own tab. Scholar includes a 3D device schematic and calibrated J–V, I–V and device lifetime tracing. See [methods and validation](https://github.com/TMM-Group/PerovPilot/blob/main/docs/curve-digitization.md). Change the theme in the header.

The structure library includes perovskites and JARVIS 2D structures. Materials Project queries need an individual key. The public build sends it directly to Materials Project on request and clears the field on submission. If the browser blocks the request, use a local query or import MP JSON. See [structure sources and licensing](https://github.com/TMM-Group/PerovPilot/blob/main/docs/structure-sources.md).

[gtang@bit.edu.cn](mailto:gtang@bit.edu.cn) · [TMM Group homepage](https://tmm-group.github.io/)
