<<<<<<< HEAD
# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
=======
::: {align="center"}
# NOVA AI

### Your Local AI Companion. Powered by You.

**A privacy-first, locally running AI assistant with a Jarvis-inspired
holographic interface.**

No cloud dependency for inference. Your assistant. Your machine. Your
control.

![NOVA AI hero](assets/nova-ai-hero.png)

```{=html}
<p>
```
`<img alt="Status" src="https://img.shields.io/badge/status-in%20development-00D9FF?style=for-the-badge">`{=html}
`<img alt="Local AI" src="https://img.shields.io/badge/AI-Local%20First-00C853?style=for-the-badge">`{=html}
`<img alt="Privacy" src="https://img.shields.io/badge/privacy-device%20first-4B8BFF?style=for-the-badge">`{=html}
`<img alt="License" src="https://img.shields.io/badge/license-TBD-lightgrey?style=for-the-badge">`{=html}
```{=html}
</p>
```
*Build • Customize • Experience the Future*
:::

------------------------------------------------------------------------

## ✨ About

NOVA AI is an experimental personal AI assistant project focused on
**local AI inference**, a futuristic holographic user experience, and a
modular foundation for expanding assistant capabilities over time.

The goal is to build an assistant that can run AI models on the user's
own computer, interact through a dedicated web interface, and gradually
grow into a configurable personal workspace---without making cloud AI
services a requirement for its core inference loop.

> **Project status:** Early development. The interface is being
> prototyped; local model integration, voice, memory, and automation are
> planned---not implemented yet.

## 🎯 Vision & Principles

-   **Local-first AI:** Run supported models on the user's own hardware
    through a local inference runtime.
-   **Privacy by design:** Keep the core AI interaction local; clearly
    identify any future feature that requires network access.
-   **Modular architecture:** Build features as separate components so
    the project can evolve without becoming a monolith.
-   **User control:** Make assistant actions and computer automation
    explicit and configurable.
-   **Visual identity:** A Jarvis-inspired HUD / holographic interface
    with an accessible, responsive web layout.
-   **Learn as we build:** Document the architecture and implementation
    in small, understandable steps.

## 🧩 Planned Features

  Feature                                    Status
  ------------------------------------------ ---------------------------------
  Holographic web dashboard                  🟡 Prototype
  Responsive layout                          🟡 Prototype
  Local LLM connection (Ollama)              ⬜ Planned
  Chat interface with conversation history   ⬜ Planned
  Voice input (speech-to-text)               ⬜ Planned
  Local voice output (text-to-speech)        ⬜ Planned
  Local memory / context                     ⬜ Planned
  File & document assistance                 ⬜ Planned
  Tool / plugin framework                    ⬜ Planned
  Desktop actions & automation               ⬜ Planned --- permission-gated
  Offline-capable core                       ⬜ Planned

Legend: 🟢 Complete · 🟡 In progress / prototype · ⬜ Planned

## 🏗️ System Architecture

The target architecture separates the web UI, local API, inference
runtime, and optional assistant capabilities. The web frontend will
communicate with the local backend; the backend will orchestrate model
requests and feature modules.

``` mermaid
flowchart TD
    U[User] --> UI[NOVA Web UI<br/>React + TypeScript]
    UI <-->|Local HTTP API| API[Backend<br/>FastAPI]
    API --> ORCH[Assistant Orchestrator]
    ORCH --> LLM[Local Model Runtime<br/>Ollama]
    ORCH --> MEM[Local Memory<br/>Planned]
    ORCH --> TOOLS[Tools & Plugins<br/>Planned]
    ORCH --> VOICE[Voice Pipeline<br/>Planned]
    ORCH --> FILES[File / Document Tools<br/>Planned]
    TOOLS --> GUARD[Permission & Safety Layer<br/>Planned]
    GUARD --> OS[Operating System Actions<br/>Planned]
```

### Architecture at a glance

  -----------------------------------------------------------------------
  Layer                   Responsibility          Initial technology
  ----------------------- ----------------------- -----------------------
  Presentation            Dashboard, holographic  React, TypeScript, CSS
                          core, chat UI, status   
                          indicators              

  Motion & UI             Transitions, animation, Framer Motion, Lucide
                          interface feedback      

  Local API               Routes, request         Python, FastAPI
                          validation,             
                          frontend/backend bridge 

  Orchestration           Prompt assembly, model  Python modules
                          calls, capability       
                          routing                 

  Inference               Local language model    Ollama
                          runtime                 

  Memory                  Local                   TBD (SQLite planned)
                          conversation/context    
                          storage                 

  Voice                   Speech recognition and  TBD; local options
                          speech synthesis        prioritized

  Tools                   Optional actions and    Modular,
                          integrations            permission-based
  -----------------------------------------------------------------------

### Request flow (planned)

1.  User sends a message from the NOVA interface.
2.  Frontend sends the request to the local backend.
3.  Backend orchestrator builds the model input and applies
    configuration.
4.  Local runtime generates a response.
5.  Backend returns the result to the interface.
6.  Future modules may provide memory, voice, files, or tools---with
    explicit permission boundaries.

## 🛠️ Tech Stack

### Current UI prototype

-   [React](https://react.dev/)
-   [TypeScript](https://www.typescriptlang.org/)
-   [Vite](https://vite.dev/)
-   [Framer Motion](https://www.framer.com/motion/)
-   [Lucide](https://lucide.dev/)

### Planned local AI stack

-   [Python](https://www.python.org/)
-   [FastAPI](https://fastapi.tiangolo.com/)
-   [Ollama](https://ollama.com/) --- local model runtime
-   SQLite --- local data storage (planned)
-   Local speech-to-text / text-to-speech components --- to be evaluated

## 🚧 Development Roadmap

-   [x] Initial project concept & visual direction
-   [x] React + TypeScript frontend scaffold
-   [x] First holographic dashboard prototype
-   [ ] Refine UI states and responsive behavior
-   [ ] Backend scaffold (FastAPI)
-   [ ] Ollama health check and model discovery
-   [ ] Connect chat UI to a local model
-   [ ] Streaming responses
-   [ ] Local conversation storage
-   [ ] Voice input/output
-   [ ] Document and file workflows
-   [ ] Permission-based tool execution
-   [ ] Packaging & desktop integration research

## 🚀 Getting Started

> The frontend prototype is the first runnable milestone. Backend and
> local model features are still under construction.

### Prerequisites

-   Node.js (LTS recommended)
-   npm
-   Git (recommended)

### 1. Clone the repository

``` bash
git clone https://github.com/<your-username>/nova-ai.git
cd nova-ai
```

### 2. Install dependencies

``` bash
npm install
npm install framer-motion lucide-react
```

### 3. Start the development server

``` bash
npm run dev
```

Vite will print a local address---typically `http://localhost:5173`---in
your terminal. Open that address in your browser.

### Local AI (planned)

Once the backend milestone is ready, NOVA will use a local runtime such
as Ollama. Setup commands and supported model recommendations will be
added after hardware testing and backend integration.

## 📁 Planned Repository Structure

``` text
nova-ai/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── features/
│   │   ├── styles/
│   │   └── app/
│   └── package.json
├── backend/
│   ├── nova/
│   │   ├── api/
│   │   ├── core/
│   │   ├── llm/
│   │   ├── memory/
│   │   ├── tools/
│   │   └── voice/
│   └── requirements.txt
├── docs/
├── assets/
│   └── nova-ai-hero.png
└── README.md
```

*The structure above describes the intended modular layout. The
repository may evolve as implementation decisions are made.*

## 🔐 Privacy & Safety

NOVA is designed with local-first privacy as a core principle.

-   Local inference is the target for the core assistant.
-   Network-dependent features, if introduced, should be documented and
    opt-in.
-   Tool execution and operating-system actions should require clear
    permission boundaries.
-   Secrets, tokens, credentials, and personal data must never be
    committed to the repository.
-   Privacy claims will be updated to match implemented and tested
    behavior.

## 🤝 Contributing

NOVA AI is at an early stage and its architecture is actively evolving.
Ideas, issues, feedback, and contributions are welcome.

Before opening a pull request:

1.  Keep changes focused and modular.
2.  Explain the motivation and behavior.
3.  Avoid adding cloud dependencies to the core inference path.
4.  Document any network access, permissions, or data handling.

## ⭐ Follow the Journey

NOVA AI is being built step by step---from its holographic interface to
a truly local assistant.

If you're interested in local AI, privacy-first software, and futuristic
interfaces, **watch the repository to follow development** and leave a
⭐ if you want to support the journey.

::: {align="center"}
### The future is local. The future is NOVA AI.

*Still building. Just getting started.*
:::
>>>>>>> d4891e831cecdfe05dbffb5bfe504b6b1b4c9f18
