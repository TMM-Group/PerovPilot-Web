# PerovPilot Web

[Open the web app](https://tmm-group.github.io/PerovPilot-Web/) · [Source code](https://github.com/TMM-Group/PerovPilot) · [Releases](https://github.com/TMM-Group/PerovPilot/releases) · [中文入门](https://github.com/TMM-Group/PerovPilot/blob/main/docs/quickstart.zh-CN.md)

**PerovPilot is an open-source multi-agent platform for perovskite solar cell research.** Ask Pilot a question in English or Chinese, or use Scholar, Analyst, Atom and Device directly.

![How PerovPilot agents collaborate in local mode](docs/images/perovpilot-agents.svg)

For a full multi-agent study, [start the local Python service](https://github.com/TMM-Group/PerovPilot#run-locally). The planner selects specialists, browser tools run their tasks and the reviewer checks the evidence before reporting the results or requesting follow-up work.

## Using the web app

This repository hosts the public GitHub Pages build of PerovPilot v0.8.1. Use the [main project](https://github.com/TMM-Group/PerovPilot) for issues, contributions, scientific methods and the optional Python service.

There is no registration. Computations, device statistics and file parsing run in the browser. In Auto mode, difficult questions, recent context and selected evidence go to a separate DeepSeek gateway. You can disable model calls in Settings. [Usage limits and data flow](https://github.com/TMM-Group/PerovPilot/blob/main/docs/agents.md). See Credits & license for third-party notices.

Personal DeepSeek or Kimi keys for chat are optional. The browser sends them directly to the provider and keeps them in memory until removal or reload.

DeepSeek Flash can search the web for recent results. Pilot displays returned online sources and labels Europe PMC literature lookups separately.

Use the ⋯ menu to pin a conversation or move it into a project folder. Pins and projects are local to this browser.

Set bond lengths by element pair, adjust fractional drawing ranges and complete the first shell of neighbors across periodic boundaries. Try Mo → N up to 2.40 Å for LaMoN₃ (agm003104742). Bond edits update the model, bond counts and octahedra immediately. Choose from seven palettes. Read the [crystal guide](https://github.com/TMM-Group/PerovPilot/blob/main/docs/atom.md).

Drag the sidebar edge to adjust its width. The Atom viewer exports high-resolution images and SVG, prepares 15 VASP input types and plots local VASP, Quantum ESPRESSO and Phonopy outputs. SLME prediction has its own tab. Scholar includes a 3D device schematic and calibrated J–V, I–V and device lifetime tracing. See [methods and validation](https://github.com/TMM-Group/PerovPilot/blob/main/docs/curve-digitization.md). Change the theme in the header.

The structure library includes perovskites and JARVIS 2D structures. Materials Project queries need an individual key. The public build sends it directly to Materials Project on request and clears the field on submission. If the browser blocks the request, use a local query or import MP JSON. See [structure sources and licensing](https://github.com/TMM-Group/PerovPilot/blob/main/docs/structure-sources.md).

[gtang@bit.edu.cn](mailto:gtang@bit.edu.cn) · [TMM Group homepage](https://tmm-group.github.io/)
