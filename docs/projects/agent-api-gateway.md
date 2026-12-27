# Agent API gateway

One authenticated API entry for agents: LiteLLM serves OpenAI-compatible model
calls at `/v1` and every active MCP tool server at `/mcp`, so agents reach local
and hosted LLMs and cluster tools through one URL and one credential.

<p class="project-meta" markdown="span">
  <span class="meta-pill meta-pill--area">AI &amp; Agents</span>
  <span class="meta-pill meta-pill--status">Running</span>
  <a class="meta-pill meta-pill--github" href="https://github.com/datahub-local/datahub-local-core">:fontawesome-brands-github: datahub-local-core</a>
  <a class="meta-pill meta-pill--github" href="https://github.com/datahub-local/datahub-local-ai-mcp">:fontawesome-brands-github: datahub-local-ai-mcp</a>
  <a class="meta-pill meta-pill--github" href="https://github.com/datahub-local/datahub-local-ai">:fontawesome-brands-github: datahub-local-ai</a>
</p>

<figure markdown="span">
  ![A dark docking rack of six frosted apertures with light entering only](../assets/img/showcase/ai-agents/agent-api-gateway-hero.webp){ width="1024" }
</figure>

<div class="system-flow" role="img" aria-label="System flow: Agents, then LiteLLM gateway, then models and MCP tools, then Ollama, hosted models, and cluster sources, then grounded results.">
  <p class="system-flow__label">System flow</p>
  <ol class="system-flow__list">
    <li class="system-flow__node"><span class="system-flow__index">01</span><span class="system-flow__name">Agents</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">02</span><span class="system-flow__name">LiteLLM gateway</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">03</span><span class="system-flow__name">Models + MCP tools</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">04</span><span class="system-flow__name">Ollama · hosted LLMs · cluster sources</span></li>
    <li class="system-flow__arrow" aria-hidden="true">→</li>
    <li class="system-flow__node"><span class="system-flow__index">05</span><span class="system-flow__name">Grounded results</span></li>
  </ol>
  <p class="system-flow__note">One authenticated origin routes <code>/v1</code> model calls and <code>/mcp</code> tool calls while provider keys and upstream credentials stay inside LiteLLM.</p>
</div>

## Problem

Agents need two things to do useful work: a capable model and trustworthy facts
about the running platform. Wiring each agent directly to every model provider
and every data source creates a sprawl of credentials, inconsistent
OpenAI-compatible endpoints, and a tool surface larger than a small local model
can use reliably.

The cluster already had models and data services: local Ollama, hosted model
routes, Prometheus, Loki, Kubernetes, Trino, GitHub, and more. What it lacked was
one authenticated entry point that routes both model traffic and tool traffic
while keeping provider and upstream credentials server-side.

## Approach

LiteLLM is the gateway in front of both the model estate and the MCP tool
catalog. Agents get one address, one credential type, and one policy surface.

- **One API entry for models and tools.** `/v1` is the OpenAI-compatible model
  endpoint; `/mcp` exposes every MCP server a caller may use, and `/<alias>/mcp`
  targets one server. Both share the same LiteLLM origin on port 4000.
- **Model routing.** Local Ollama (`ollama/qwen3.5:4b`) handles private and
  offline inference; OpenCode Go is the default hosted route; OpenRouter provides
  same-model fallback and image generation. Provider keys stay in LiteLLM, and
  clients use a LiteLLM virtual key.
- **MCP catalog.** Fifteen active MCP servers are registered under
  `mcp_servers`: `k8s`, `github`, `trino`, `firecrawl`, `n8n`, `postgres`,
  `argocd`, `grafana`, `slack`, `opendesign`, `opencode`, `homelab_facts`,
  `semantic`, `semantic_finance`, and `utils`. Firecrawl is restricted to
  `firecrawl_scrape`, `firecrawl_search`, and `firecrawl_map`.
- **Authentication and boundaries.** Clients authenticate with a LiteLLM virtual
  key or OAuth 2.1 discovery and dynamic client registration through Dex SSO.
  LiteLLM injects upstream access server-side and never forwards the client's
  admission credential. No MCP server gets its own public route.
- **Clients.** OpenCode and Hermes use LiteLLM as their only entry point for
  both model calls and MCP tools. Sympozium routes model calls through LiteLLM
  and uses its in-cluster MCP catalog. Remote OAuth-capable clients can sign in
  through Dex and connect to the same `/mcp` URL.
- **Tool discipline.** Each MCP server exposes a narrow, purpose-named tool
  set. Read-only fact gathering is the default; OpenCode dispatch and other
  capabilities are explicitly allowlisted, and mutating operations remain behind
  explicit policy and approval. Tool names and arguments are verified against
  the live server.

## Technologies

- **LiteLLM** OpenAI-compatible model gateway and MCP gateway
- **Ollama** for local inference; **OpenCode Go** and **OpenRouter** for hosted
  model routes and image generation
- **Dex OAuth 2.1** discovery and dynamic client registration plus LiteLLM
  virtual keys
- **Model Context Protocol** servers in `datahub-local-ai-mcp` and the
  `datahub-local-core` automation release
- **Prometheus**, **Loki**, **Kubernetes**, **Trino**, **Polaris**, **Garage**,
  **GitHub**, **ArgoCD**, and **Grafana** as MCP-backed data sources
- **Sympozium**, **Hermes**, and **OpenCode** as gateway clients

## Outcome

Agents now have one authenticated API entry for both models and tools. OpenCode
and Hermes hold a single LiteLLM key instead of provider keys or a credential
per MCP server; provider and upstream credentials stay in LiteLLM; no MCP server
is exposed directly. The model route can move work between local Ollama and
hosted providers without changing agent code, while the MCP catalog keeps
cluster access narrow and auditable. LiteLLM exposes Prometheus metrics through
its ServiceMonitor, so the gateway is observable with the rest of the platform.

## Further reading

- [AI & LLMs](../services/ai.md): the model routes and LiteLLM gateway configuration
- [Automation services](../services/automation.md): how agents and MCP tools fit together
- [Monitoring](../services/monitoring.md): the proactive monitoring loop
- [Agentic code automation](agentic-code-automation.md): a workload that calls models and MCP tools through LiteLLM
