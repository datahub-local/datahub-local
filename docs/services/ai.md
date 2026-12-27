# AI Services

DataHub.local uses a **hybrid AI strategy** with **LiteLLM as the single API entry point for agents**: local inference remains available for private or offline workloads, while cloud providers supply higher-capability models. LiteLLM exposes an OpenAI-compatible `/v1` endpoint for models and an MCP gateway at `/mcp` for the cluster's MCP tool servers.

| Use case                                | Provider                                                     |
| --------------------------------------- | ------------------------------------------------------------ |
| **Interactive chat & coding assistant** | Claude (Anthropic)                                           |
| **Private/local inference**             | Ollama + Open WebUI                                          |
| **Agent API gateway**                   | LiteLLM: `/v1` models and `/mcp` tools                       |
| **Agents & automated workflows**        | Sympozium, Hermes, OpenCode via LiteLLM; n8n via Gemini/OpenRouter |

---

## Stack Overview

```mermaid
flowchart LR
    subgraph "Clients"
        User["👤 User"]
        Agents["Agents\nSympozium · Hermes · OpenCode"]
    end

    subgraph "Gateway"
        LiteLLM["LiteLLM\n/v1 models · /mcp tools"]
    end

    subgraph "Models"
        Claude["Claude\n(Anthropic)"]
        Gemini["Google Gemini\n(free plan)"]
        OpenRouter["OpenRouter\n(multi-model gateway)"]
        OpenCodeGo["OpenCode Go\n(hosted models)"]
        Ollama["Ollama\n(local inference)"]
        WebUI["Open WebUI\n(private chat)"]
    end

    subgraph "Tools"
        MCP["MCP servers\n15 registered servers"]
    end

    subgraph "Automation"
        n8n["n8n\n(AI agents & workflows)"]
        Airflow["Airflow\n(AI pipelines)"]
    end

    User -->|"chat / coding"| Claude
    User -->|"private chat"| WebUI
    WebUI --> Ollama
    Agents -->|"/v1 + /mcp"| LiteLLM
    LiteLLM -->|"local model"| Ollama
    LiteLLM -->|"hosted models"| OpenCodeGo
    LiteLLM -->|"fallback + images"| OpenRouter
    LiteLLM -->|"MCP tools"| MCP
    Gemini -->|"OpenAI-compatible API"| n8n
    OpenRouter -->|"OpenAI-compatible API"| n8n
    OpenRouter -->|"OpenAI-compatible API"| Airflow
```

---

## Services

### :simple-anthropic: [Claude](https://claude.ai)

<div class="svc-tags"><span class="svc-tag">llm</span> <span class="svc-tag">chat</span> <span class="svc-tag">coding-assistant</span> <span class="svc-tag">cloud</span></div>

Primary cloud assistant for interactive use: chat, pair programming, document analysis, and ad-hoc reasoning. Claude is used through Claude.ai and Claude Code (CLI). Models: Claude Sonnet (default), Opus for complex tasks.

---

### :material-google: [Google Gemini](https://aistudio.google.com/)

<div class="svc-tags"><span class="svc-tag">llm</span> <span class="svc-tag">agents</span> <span class="svc-tag">cloud</span> <span class="svc-tag">free-tier</span></div>

Gemini's free plan handles the bulk of agent workloads in n8n — email summarisation, news digests, document processing, and similar high-volume, low-sensitivity tasks. The OpenAI-compatible endpoint (`https://generativelanguage.googleapis.com/v1beta/openai/`) means standard n8n AI nodes work without any custom integration. Models used: Gemini 2.0 Flash, Gemini 1.5 Flash.

---

### :material-swap-horizontal: [OpenRouter](https://openrouter.ai/)

<div class="svc-tags"><span class="svc-tag">llm</span> <span class="svc-tag">gateway</span> <span class="svc-tag">multi-model</span> <span class="svc-tag">cloud</span></div>

Multi-model gateway used as overflow and fallback when Gemini free-tier limits are hit. The **Banana routing tier** keeps per-token spend predictable. A single API key, built-in budget caps, and a unified OpenAI-compatible endpoint make it easy to swap between Gemini direct and OpenRouter without changing any workflow logic.

**Why OpenRouter alongside direct Gemini?**

- Hard budget caps prevent surprise spend
- Seamless fallback — same model family, no prompt changes needed
- Single key covers multiple model families if requirements grow

---

### :material-router-network: [LiteLLM](https://www.litellm.ai/)

<div class="svc-tags"><span class="svc-tag">llm</span> <span class="svc-tag">gateway</span> <span class="svc-tag">mcp</span> <span class="svc-tag">agents</span></div>

LiteLLM is the single authenticated API entry point for agents, serving both model calls and MCP tools through one origin. It listens on port 4000 internally and is published at `data-litellm.<gateway_hostname>`; no MCP server gets its own public route.

- **Models (`/v1`)**: an OpenAI-compatible endpoint for local Ollama (`ollama/qwen3.5:4b`), OpenCode Go hosted models as the default route, and OpenRouter for same-model fallback and image generation. Clients use a LiteLLM virtual key; provider keys stay in LiteLLM.
- **MCP gateway (`/mcp`)**: every active MCP server is registered in LiteLLM's `mcp_servers` catalog: `k8s`, `github`, `trino`, `firecrawl`, `n8n`, `postgres`, `argocd`, `grafana`, `slack`, `opendesign`, `opencode`, `homelab_facts`, `semantic`, `semantic_finance`, and `utils`. `/mcp` exposes every server the caller may access; `/<alias>/mcp` exposes one server. Firecrawl is restricted to `firecrawl_scrape`, `firecrawl_search`, and `firecrawl_map`.
- **Authentication**: clients present a LiteLLM virtual key (for example `x-litellm-api-key`) or complete OAuth 2.1 discovery and dynamic client registration through Dex SSO. The client's admission credential is never forwarded upstream; LiteLLM handles upstream access server-side.
- **Consumers**: OpenCode and Hermes use LiteLLM as their only entry point for both model calls and MCP tools. Sympozium runs its model calls through LiteLLM and discovers in-cluster MCP servers from its own catalog.

See [Agent API gateway](../projects/agent-api-gateway.md) for the gateway case study.

---

### :material-robot-happy: [n8n AI Agents](https://n8n.io/)

<div class="svc-tags"><span class="svc-tag">ai-agents</span> <span class="svc-tag">automation</span> <span class="svc-tag">llm</span> <span class="svc-tag">workflows</span></div>

n8n hosts all AI agent workflows, combining AI nodes (AI Agent, OpenAI → Gemini/OpenRouter, LangChain, embeddings, vector stores) with real-world integrations. Workflows are stored in [datahub-local-ai/agents/n8n/](https://github.com/datahub-local/datahub-local-ai/tree/main/agents/n8n).

**Example workflows:**

- 📧 **Email summarisation** — classify and summarise incoming emails
- 📰 **News digest** — fetch RSS feeds (via CommaFeed), summarise, send daily briefing to Slack
- 📄 **Document processing** — extract structured data from PDFs using LLM + regex
- 🔔 **Alert enrichment** — take Prometheus alerts, query Loki for logs, generate root cause hypotheses
- 🏠 **Home automation** — integrate with Home Assistant events and produce natural-language status reports

---

### :material-server-security: Ollama + Open WebUI

Ollama runs on `datahublocal-amd-2`, the Lenovo Legion GPU worker, and serves `qwen3.5:4b` for local inference consumed by Sympozium agents. Open WebUI provides a private browser interface. GPU scheduling is provided by the NVIDIA device plugin; workloads must not assume every node has a GPU.

---

### :material-robot-excited: Sympozium

The `datahub-local-ai` repository deploys Sympozium ensembles into `automation`. The active ensembles are `homelab-ops`, `homelab-responder`, and `homelab-reviewer`. The repository also contains a Prometheus/Kubernetes MCP server under `agents/mcp` for bounded fact gathering.
