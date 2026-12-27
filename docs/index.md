---
hide:
  - navigation
  - toc
  - title
---

<style>
/* Suppress the auto-injected page title on the home page */
.md-content__inner > h1:first-child { display: none !important; }
</style>

<section class="hero-band" aria-labelledby="hero-title">
  <div class="hero__backdrop" aria-hidden="true">
    <picture>
      <source srcset="assets/img/homelab_20260920_ai.webp" type="image/webp">
      <img class="hero__image off-glb" src="assets/img/homelab_20260920_ai.jpg" alt="" width="1024" height="572" fetchpriority="high" decoding="async">
    </picture>
  </div>
  <div class="hero__scrim" aria-hidden="true"></div>
  <div class="hero__sweep" aria-hidden="true"></div>

  <div class="hero__inner">
    <div class="hero__content">
      <div class="lockup">
        <svg class="lockup__mark" viewBox="0 0 280 80" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="logo-title">
          <title id="logo-title">DataHub.local</title>
          <defs>
            <clipPath id="word-clip-datahub">
              <rect class="word-clip word-clip--datahub" x="98" y="2" width="164" height="38" />
            </clipPath>
            <clipPath id="word-clip-local">
              <rect class="word-clip word-clip--local" x="98" y="36" width="104" height="30" />
            </clipPath>
          </defs>

          <g transform="scale(0.8)">
            <polygon class="mark__fill" points="50,12 88,38 88,88 12,88 12,38" fill="#5E8A3F" fill-opacity="0.10" />
            <line class="mark__edge mark__edge--1" pathLength="1" x1="50" y1="12" x2="88" y2="38" stroke="#7FAF5A" stroke-width="3" stroke-linecap="square" />
            <line class="mark__edge mark__edge--2" pathLength="1" x1="88" y1="38" x2="88" y2="88" stroke="#7FAF5A" stroke-width="3" stroke-linecap="square" />
            <line class="mark__edge mark__edge--3" pathLength="1" x1="88" y1="88" x2="12" y2="88" stroke="#7FAF5A" stroke-width="3" stroke-linecap="square" />
            <line class="mark__edge mark__edge--4" pathLength="1" x1="12" y1="88" x2="12" y2="38" stroke="#7FAF5A" stroke-width="3" stroke-linecap="square" />
            <line class="mark__edge mark__edge--5" pathLength="1" x1="12" y1="38" x2="50" y2="12" stroke="#7FAF5A" stroke-width="3" stroke-linecap="square" />

            <circle class="mark__node mark__node--1" cx="50" cy="12" r="1.9" fill="#A3CF7A" />
            <circle class="mark__node mark__node--2" cx="88" cy="38" r="1.9" fill="#A3CF7A" />
            <circle class="mark__node mark__node--3" cx="88" cy="88" r="1.9" fill="#A3CF7A" />
            <circle class="mark__node mark__node--4" cx="12" cy="88" r="1.9" fill="#A3CF7A" />
            <circle class="mark__node mark__node--5" cx="12" cy="38" r="1.9" fill="#A3CF7A" />

            <rect class="mark__bar mark__bar--1" x="26" y="48" width="48" height="9" rx="0.5" fill="#5E8A3F" />
            <rect class="mark__bar mark__bar--2" x="26" y="62" width="48" height="9" rx="0.5" fill="#5E8A3F" />
            <rect class="mark__bar mark__bar--3" x="26" y="76" width="48" height="9" rx="0.5" fill="#5E8A3F" />
            <circle class="mark__dot mark__dot--1" cx="33" cy="52.5" r="2.2" fill="#F4F2EC" />
            <circle class="mark__dot mark__dot--2" cx="33" cy="66.5" r="2.2" fill="#F4F2EC" />
            <circle class="mark__dot mark__dot--3" cx="33" cy="80.5" r="2.2" fill="#F4F2EC" />
          </g>

          <line class="lockup__divider" pathLength="1" x1="90" y1="16" x2="90" y2="64" stroke="rgba(127, 175, 90, 0.3)" stroke-width="1" />

          <g clip-path="url(#word-clip-datahub)">
            <g class="word-motion word-motion--datahub">
              <text x="102" y="34" font-family="'Space Grotesk', ui-sans-serif, system-ui, sans-serif" font-weight="700" font-size="26" fill="#F4F2EC" letter-spacing="-0.5">DataHub</text>
            </g>
          </g>
          <g clip-path="url(#word-clip-local)">
            <g class="word-motion word-motion--local">
              <text x="102" y="60" font-family="'Space Grotesk', ui-sans-serif, system-ui, sans-serif" font-weight="400" font-size="20" fill="#7FAF5A" letter-spacing="0.5">.local</text>
            </g>
          </g>
        </svg>

        <span class="lockup__rail" aria-hidden="true">
          <span class="lockup__rail-line"></span>
          <span class="lockup__rail-tick lockup__rail-tick--start"></span>
          <span class="lockup__rail-tick lockup__rail-tick--divider"></span>
          <span class="lockup__rail-tick lockup__rail-tick--end"></span>
        </span>
      </div>

      <h1 class="hero__claim" id="hero-title">
        <span class="claim-line"><span class="claim-line__inner">Enterprise Data &amp; AI</span></span>
        <span class="claim-line"><span class="claim-line__inner">at Home</span></span>
      </h1>
      <p class="hero__sub">A private cloud solution based on k8s running a production-grade lakehouse, autonomous agents, and full observability. It is assembled from open source and operated from Git in a home rack.</p>
      <div class="hero__actions">
        <a href="projects/" class="md-button md-button--primary hero__action">Explore the {{ platform.projects }} projects</a>
        <a href="#practices" class="md-button hero__action">See how it runs</a>
        <a href="https://github.com/datahub-local" class="link-pill hero__action" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
          GitHub
        </a>
      </div>
    </div>
  </div>
</section>

<div class="band band--light">
  <div class="section-head section-head--center">
    <h2>Standing on open source</h2>
    <p>The platform is assembled from battle-tested open source rather than one vendor, from the kernel to the dashboards. These are the foundations the rest of the site describes.</p>
  </div>
  <div class="stack-badges">
    <span class="stack-badge"><img src="assets/img/logos/kubernetes.svg" alt="">Kubernetes</span>
    <span class="stack-badge"><img src="assets/img/logos/k3s.svg" alt="">K3s</span>
    <span class="stack-badge"><img src="assets/img/logos/argocd.svg" alt="">Argo CD</span>
    <span class="stack-badge"><img src="assets/img/logos/helm.svg" alt="">Helm</span>
    <span class="stack-badge"><img src="assets/img/logos/ansible.svg" alt="">Ansible</span>
    <span class="stack-badge"><img src="assets/img/logos/prometheus.svg" alt="">Prometheus</span>
    <span class="stack-badge"><img src="assets/img/logos/grafana.svg" alt="">Grafana</span>
    <span class="stack-badge"><img src="assets/img/logos/loki.svg" alt="">Loki</span>
    <span class="stack-badge"><img src="assets/img/logos/postgresql.svg" alt="">PostgreSQL</span>
    <span class="stack-badge"><img src="assets/img/logos/valkey.svg" alt="">Valkey</span>
    <span class="stack-badge"><img src="assets/img/logos/docker.svg" alt="">Docker</span>
    <span class="stack-badge"><img src="assets/img/logos/tailscale.svg" alt="">Tailscale</span>
    <span class="stack-badge"><img src="assets/img/logos/ollama.svg" alt="">Ollama</span>
    <span class="stack-badge"><img src="assets/img/logos/garage.svg" alt="">Garage</span>
    <span class="stack-badge"><img src="assets/img/logos/longhorn.svg" alt="">Longhorn</span>
    <span class="stack-badge"><img src="assets/img/logos/superset.svg" alt="">Superset</span>
    <span class="stack-badge"><img src="assets/img/logos/n8n.svg" alt="">n8n</span>
    <span class="stack-badge"><img src="assets/img/logos/polaris.svg" alt="">Polaris</span>
  </div>
</div>

<div class="band band--dark">
  <div class="section-head section-head--center">
    <h2>Featured work</h2>
    <p>{{ platform.featured_projects }} of {{ platform.projects }} projects, each with a full case study behind it.</p>
  </div>
  <div class="work-grid">
    <article class="work-card">
      <a class="work-card__art" href="projects/cloud-at-home/"><img src="assets/img/homelab_20260920_ai.jpg" alt="The DataHub.local cluster, a six-node mini-PC rack in a dark studio setting"></a>
      <div class="work-card__body">
        <p class="work-card__tag">Platform</p>
        <h3 class="work-card__title"><a href="projects/cloud-at-home/">Cloud-at-home on mini-PCs</a></h3>
        <p class="work-card__pitch">Six mixed ARM64/AMD64 nodes assembled, provisioned, and operated entirely from Git.</p>
        <div class="work-card__stack" aria-label="Stack"><span class="stack-chip">Kubernetes</span><span class="stack-chip">Ansible</span><span class="stack-chip">ArgoCD</span></div>
        <a class="work-card__link" href="projects/cloud-at-home/">Read the case study →</a>
      </div>
    </article>
    <article class="work-card">
      <a class="work-card__art" href="projects/lakehouse-core/"><img src="assets/img/showcase/data-analytics/lakehouse-core-cover.webp" alt="A stratified core sample of translucent sediment layers under a still surface"></a>
      <div class="work-card__body">
        <p class="work-card__tag">Data &amp; Analytics</p>
        <h3 class="work-card__title"><a href="projects/lakehouse-core/">Lakehouse core stack</a></h3>
        <p class="work-card__pitch">Iceberg on Garage, a Polaris catalog, Trino federation, dbt models, and Superset dashboards.</p>
        <div class="work-card__stack" aria-label="Stack"><span class="stack-chip">Iceberg</span><span class="stack-chip">Trino</span><span class="stack-chip">dbt</span></div>
        <a class="work-card__link" href="projects/lakehouse-core/">Read the case study →</a>
      </div>
    </article>
    <article class="work-card">
      <a class="work-card__art" href="projects/semantic-layer/"><img src="assets/img/showcase/data-analytics/semantic-layer-cover.webp" alt="A precision lens aligning several thin light beams onto one plane"></a>
      <div class="work-card__body">
        <p class="work-card__tag">Data &amp; Analytics</p>
        <h3 class="work-card__title"><a href="projects/semantic-layer/">Semantic layer for agents</a></h3>
        <p class="work-card__pitch">One catalogued, versioned SQL surface that both dashboards and AI agents query.</p>
        <div class="work-card__stack" aria-label="Stack"><span class="stack-chip">dbt</span><span class="stack-chip">Polaris</span><span class="stack-chip">Trino</span></div>
        <a class="work-card__link" href="projects/semantic-layer/">Read the case study →</a>
      </div>
    </article>
    <article class="work-card">
      <a class="work-card__art" href="projects/agent-api-gateway/"><img src="assets/img/showcase/ai-agents/agent-api-gateway-cover.webp" alt="A docking hub of six identical read-only ports"></a>
      <div class="work-card__body">
        <p class="work-card__tag">AI &amp; Agents</p>
        <h3 class="work-card__title"><a href="projects/agent-api-gateway/">Agent API gateway</a></h3>
        <p class="work-card__pitch">LiteLLM gives agents one authenticated API entry to local and hosted models and the cluster's MCP tools.</p>
        <div class="work-card__stack" aria-label="Stack"><span class="stack-chip">LiteLLM</span><span class="stack-chip">MCP</span><span class="stack-chip">Ollama</span></div>
        <a class="work-card__link" href="projects/agent-api-gateway/">Read the case study →</a>
      </div>
    </article>
    <article class="work-card">
      <a class="work-card__art" href="projects/sre-agents/"><img src="assets/img/showcase/ai-agents/sre-agents-cover.webp" alt="Small matte survey drones hovering over a dark contoured surface"></a>
      <div class="work-card__body">
        <p class="work-card__tag">AI &amp; Agents</p>
        <h3 class="work-card__title"><a href="projects/sre-agents/">SRE agents (Sympozium)</a></h3>
        <p class="work-card__pitch">Narrow, scheduled agents that investigate alerts and report with evidence, not guesswork.</p>
        <div class="work-card__stack" aria-label="Stack"><span class="stack-chip">Sympozium</span><span class="stack-chip">Ollama</span><span class="stack-chip">Prometheus</span></div>
        <a class="work-card__link" href="projects/sre-agents/">Read the case study →</a>
      </div>
    </article>
    <article class="work-card">
      <a class="work-card__art" href="projects/bodega/"><img src="assets/img/showcase/data-analytics/bodega-cover.webp" alt="A blank paper receipt curling into a tidy grid of blank tiles"></a>
      <div class="work-card__body">
        <p class="work-card__tag">Application</p>
        <h3 class="work-card__title"><a href="projects/bodega/">Bodega shopping analytics</a></h3>
        <p class="work-card__pitch">Supermarket invoices become a structured dataset and a weekly spend digest, with no rows published.</p>
        <div class="work-card__stack" aria-label="Stack"><span class="stack-chip">Airflow</span><span class="stack-chip">Iceberg</span><span class="stack-chip">Superset</span></div>
        <a class="work-card__link" href="projects/bodega/">Read the case study →</a>
      </div>
    </article>
  </div>
</div>

<div class="band band--light">
  <div class="section-head section-head--center">
    <h2 id="proof">Power on the desk</h2>
    <p>{{ platform.nodes }} nodes you can touch: {{ platform.architectures }} architectures, {{ platform.storage_tiers }} storage tiers, and a GPU node in one home rack. Every figure here traces back to the live cluster.</p>
  </div>
  <div class="stat-cards">
    <div class="stat-card"><div class="stat-card__num">{{ platform.nodes }}</div><div class="stat-card__label">Cluster nodes</div><small><a href="architecture/overview/">Architecture</a></small></div>
    <div class="stat-card"><div class="stat-card__num">{{ platform.services }}</div><div class="stat-card__label">Services deployed</div><small><a href="services/core/">Services</a></small></div>
    <div class="stat-card"><div class="stat-card__num stat-card__num--sm">{{ platform.cores }} cores {{ platform.memory_gb }} GB</div><div class="stat-card__label">Compute</div><small><a href="cluster_setup/hardware/">Hardware</a></small></div>
    <div class="stat-card"><div class="stat-card__num">{{ platform.storage_tiers }}</div><div class="stat-card__label">Storage tiers</div><small><a href="architecture/overview/">Architecture</a></small></div>
    <div class="stat-card"><div class="stat-card__num">{{ platform.monitoring_targets }}</div><div class="stat-card__label">Monitoring targets</div><small><a href="services/monitoring/">Monitoring</a></small></div>
    <div class="stat-card"><div class="stat-card__num">{{ platform.repositories }}</div><div class="stat-card__label">Repositories</div><small><a href="repositories/">Repository map</a> · <a class="link-pill" href="https://github.com/datahub-local"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>GitHub</a></small></div>
  </div>
  <p class="proof-cta"><a href="projects/cloud-at-home/">Read the cloud-at-home case study →</a></p>
</div>

<div class="band band--dark">
  <div class="section-head section-head--center">
    <h2 id="practices">Enterprise practices, not a lab</h2>
    <p>Every discipline an enterprise expects, running on hardware you can touch.</p>
  </div>
  <div class="cap-grid">
    <section class="cap-card">
      <h3>Infrastructure as code</h3>
      <p>Ansible provisions the OS and K3s; Helmfile ApplicationSets describe the services. Nothing is set up by hand. <a href="cluster_setup/provisioning/">Provisioning</a></p>
    </section>
    <section class="cap-card">
      <h3>GitOps delivery</h3>
      <p>ArgoCD continuously reconciles one Application per namespace, with server-side apply and auto-sync on every commit. <a href="services/automation/">Automation</a></p>
    </section>
    <section class="cap-card">
      <h3>CI/CD &amp; governance</h3>
      <p>GitHub Actions gates every change and Renovate keeps dependencies current; all work lands through reviewed pull requests. Cost management favours local inference and free-tier models over per-token spend. <a href="services/cicd/">CI/CD</a></p>
    </section>
    <section class="cap-card">
      <h3>Identity, secrets &amp; access</h3>
      <p>Dex turns GitHub OAuth into OIDC for SSO, OAuth2-Proxy protects services, Tailscale gives zero-trust access, and secrets management uses Sealed Secrets mirrored by Reflector. <a href="services/security/">Security</a></p>
    </section>
    <section class="cap-card">
      <h3>Observability &amp; reliability</h3>
      <p>Prometheus, Loki, Grafana, AlertManager, and Robusta watch the estate; reliability and backups come from Longhorn replication, Velero, and Kopia. <a href="services/monitoring/">Monitoring</a></p>
    </section>
    <section class="cap-card">
      <h3>Data &amp; AI platform</h3>
      <p>The data platform runs Garage, Iceberg, Polaris, and Trino, with streaming on Redpanda and orchestration through Airflow, dbt, and dlt; the AI platform runs local Ollama inference and Sympozium agents. <a href="services/data/">Data Stack</a> · <a href="services/ai/">AI</a></p>
    </section>
  </div>

  <div class="query-story" id="query-story">
    <div class="section-head section-head--center">
      <h2 id="query-path">Follow one query through the lakehouse</h2>
      <p>Superset sends SQL to Trino. Trino asks Polaris for the Iceberg table, reads Parquet on Garage, and returns results.</p>
    </div>
    <div class="page">
      <div class="page__inner">
<section class="workbench" aria-label="Interactive lakehouse query path">
          <section class="panel stage-panel" aria-labelledby="stage-title">
            <div class="stage-panel__head">
              <h2 class="stage-panel__title" id="stage-title">Query path</h2>
              <div class="legend" aria-label="Rail legend">
                <span class="legend__item"><span class="legend__line" aria-hidden="true"></span>Read</span>
                <span class="legend__item"><span class="legend__line legend__line--lookup" aria-hidden="true"></span>Lookup</span>
                <span class="legend__item"><span class="legend__line legend__line--return" aria-hidden="true"></span>Return</span>
              </div>
            </div>

            <div class="stage-wrap">
              <div class="diagram-stage" id="diagram-stage">
                <svg
                  class="diagram-svg"
                  viewBox="0 0 900 600"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-labelledby="diagram-title diagram-desc"
                >
                  <title id="diagram-title">DataHub.local lakehouse query path</title>
                  <desc id="diagram-desc">
                    Superset sends SQL to Trino. Trino asks Polaris for Iceberg table metadata, reads Iceberg
                    data on Garage, and returns results to Superset.
                  </desc>
                  <defs>
                    <radialGradient id="haloGrad" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stop-color="#A3CF7A" stop-opacity="0.24" />
                      <stop offset="55%" stop-color="#7FAF5A" stop-opacity="0.08" />
                      <stop offset="100%" stop-color="#7FAF5A" stop-opacity="0" />
                    </radialGradient>
                    <radialGradient id="pulseHalo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stop-color="#A3CF7A" stop-opacity="0.42" />
                      <stop offset="52%" stop-color="#7FAF5A" stop-opacity="0.16" />
                      <stop offset="100%" stop-color="#7FAF5A" stop-opacity="0" />
                    </radialGradient>
                    <marker
                      id="arrowMoss"
                      viewBox="0 0 10 10"
                      refX="8.5"
                      refY="5"
                      markerWidth="9"
                      markerHeight="9"
                      markerUnits="userSpaceOnUse"
                      orient="auto-start-reverse"
                    >
                      <path d="M1 1.2 9 5 1 8.8Z" fill="#A3CF7A" />
                    </marker>
                  </defs>

                  <g class="frame-marks" aria-hidden="true">
                    <path d="M20 36 V20 H36" />
                    <path d="M864 20 H880 V36" />
                    <path d="M880 564 V580 H864" />
                    <path d="M36 580 H20 V564" />
                  </g>

                  <g class="halos" aria-hidden="true">
                    <ellipse class="node-halo is-active" data-step="1" cx="98" cy="300" rx="88" ry="62" />
                    <ellipse class="node-halo" data-step="2" cx="292" cy="300" rx="88" ry="62" />
                    <ellipse class="node-halo" data-step="3" cx="436" cy="118" rx="82" ry="58" />
                    <ellipse class="node-halo" data-step="4" cx="652" cy="222" rx="88" ry="62" />
                    <ellipse class="node-halo" data-step="5" cx="652" cy="440" rx="88" ry="62" />
                  </g>

                  <g class="rails">
                    <g class="rail-group is-active" data-rail="sql">
                      <path class="rail rail--forward" d="M164 300 H228" marker-end="url(#arrowMoss)" />
                      <text class="rail-label" x="196" y="284" text-anchor="middle">SQL</text>
                    </g>

                    <g class="rail-group" data-rail="lookup">
                      <path
                        class="rail rail--lookup"
                        d="M292 256 V198 Q292 186 304 186 H424 Q436 186 436 174 V164"
                        marker-start="url(#arrowMoss)"
                        marker-end="url(#arrowMoss)"
                      />
                      <text class="rail-label" x="364" y="174" text-anchor="middle">TABLE METADATA</text>
                    </g>

                    <g class="rail-group" data-rail="read">
                      <path
                        class="rail rail--forward"
                        d="M358 300 H480 Q496 300 496 284 V236 Q496 222 510 222 H584"
                        marker-end="url(#arrowMoss)"
                      />
                      <text class="rail-label" x="548" y="206" text-anchor="middle">DATA READ</text>
                    </g>

                    <g class="rail-group" data-rail="store">
                      <path class="rail rail--forward" d="M652 266 V394" marker-end="url(#arrowMoss)" />
                      <text class="rail-label" x="672" y="334" text-anchor="start">PARQUET ON S3</text>
                    </g>

                    <g class="rail-group" data-rail="return">
                      <path
                        class="rail rail--return"
                        d="M652 486 V534 Q652 548 638 548 H112 Q98 548 98 534 V346"
                        marker-end="url(#arrowMoss)"
                      />
                      <text class="rail-label" x="375" y="532" text-anchor="middle">RESULTS TO SUPERSET</text>
                    </g>
                  </g>

                  <g class="pulse" id="pulse" aria-hidden="true" transform="translate(-100 -100)" opacity="0">
                    <circle class="pulse__halo" r="30" />
                    <circle class="pulse__ring" r="11" />
                    <circle class="pulse__core" r="5.5" />
                  </g>

                  <g class="pulse-routes" aria-hidden="true">
                    <path id="route-step-1" d="M164 300 H228" />
                    <path
                      id="route-step-2"
                      d="M292 256 V198 Q292 186 304 186 H424 Q436 186 436 174 V164"
                    />
                    <path
                      id="route-step-3"
                      d="M436 164 V174 Q436 186 424 186 H304 Q292 186 292 198 V256 L292 300 H358 H480 Q496 300 496 284 V236 Q496 222 510 222 H584"
                    />
                    <path id="route-step-4" d="M652 266 V394" />
                    <path
                      id="route-step-5"
                      d="M652 486 V534 Q652 548 638 548 H112 Q98 548 98 534 V346"
                    />
                    <path
                      id="route-intro"
                      d="M98 300 H292 V256 V198 Q292 186 304 186 H424 Q436 186 436 174 V164 V174 Q436 186 424 186 H304 Q292 186 292 198 V256 V300 H358 H480 Q496 300 496 284 V236 Q496 222 510 222 H584 H652 V266 V394 V440 V486 V534 Q652 548 638 548 H112 Q98 548 98 534 V346 V300"
                    />
                  </g>
                </svg>

                <button
                  class="node node--superset is-active"
                  type="button"
                  data-step="1"
                  aria-current="step"
                  aria-label="Step 1, Superset. A dashboard or SQL Lab sends a query."
                >
                  <span class="node__top"><span class="node__num">01</span><span class="node__kind">BI / SQL</span></span>
                  <span class="node__name">Superset</span>
                </button>

                <button
                  class="node node--trino"
                  type="button"
                  data-step="2"
                  aria-label="Step 2, Trino. Trino parses the SQL and plans the federated read."
                >
                  <span class="node__top"><span class="node__num">02</span><span class="node__kind">Engine</span></span>
                  <span class="node__name">Trino</span>
                </button>

                <button
                  class="node node--polaris"
                  type="button"
                  data-step="3"
                  aria-label="Step 3, Polaris. The catalog resolves the Iceberg table and its current metadata snapshot."
                >
                  <span class="node__top"><span class="node__num">03</span><span class="node__kind">Catalog</span></span>
                  <span class="node__name">Polaris</span>
                </button>

                <button
                  class="node node--iceberg"
                  type="button"
                  data-step="4"
                  aria-label="Step 4, Iceberg. Trino reads the selected snapshot and data files."
                >
                  <span class="node__top"><span class="node__num">04</span><span class="node__kind">Table</span></span>
                  <span class="node__name">Iceberg</span>
                </button>

                <button
                  class="node node--garage"
                  type="button"
                  data-step="5"
                  aria-label="Step 5, Garage. Object storage serves the Parquet data files over S3."
                >
                  <span class="node__top"><span class="node__num">05</span><span class="node__kind">Storage</span></span>
                  <span class="node__name">Garage</span>
                </button>
              </div>

              <div class="diagram-mobile" id="diagram-mobile">
                <ol class="mobile-flow" aria-label="Lakehouse query path steps">
                  <li class="m-item">
                    <button
                      class="m-step is-active"
                      type="button"
                      data-step="1"
                      aria-current="step"
                      aria-label="Step 1, Superset. A dashboard or SQL Lab sends a query."
                    >
                      <span class="m-step__top"><span class="m-step__num">01</span><span class="m-step__kind">BI / SQL</span></span>
                      <span class="m-step__name">Superset</span>
                      <span class="m-step__desc">A dashboard or SQL Lab sends a query.</span>
                    </button>
                    <div class="m-connector" data-after-step="1">
                      <span class="m-connector__line" aria-hidden="true"></span>
                      <span class="m-connector__dot" aria-hidden="true"></span>
                      <span class="m-connector__label">SQL</span>
                    </div>
                  </li>

                  <li class="m-item">
                    <button
                      class="m-step"
                      type="button"
                      data-step="2"
                      aria-label="Step 2, Trino. Trino parses the SQL and plans the federated read."
                    >
                      <span class="m-step__top"><span class="m-step__num">02</span><span class="m-step__kind">Query engine</span></span>
                      <span class="m-step__name">Trino</span>
                      <span class="m-step__desc">Trino parses the SQL and plans the federated read.</span>
                    </button>
                    <div class="m-connector m-connector--lookup" data-after-step="2">
                      <span class="m-connector__line" aria-hidden="true"></span>
                      <span class="m-connector__dot" aria-hidden="true"></span>
                      <span class="m-connector__label">TABLE METADATA REQUEST</span>
                    </div>
                  </li>

                  <li class="m-item">
                    <button
                      class="m-step"
                      type="button"
                      data-step="3"
                      aria-label="Step 3, Polaris. The catalog resolves the Iceberg table and its current metadata snapshot."
                    >
                      <span class="m-step__top"><span class="m-step__num">03</span><span class="m-step__kind">Iceberg catalog</span></span>
                      <span class="m-step__name">Polaris</span>
                      <span class="m-step__desc">The catalog resolves the Iceberg table and its current metadata snapshot.</span>
                    </button>
                    <div class="m-connector" data-after-step="3">
                      <span class="m-connector__line" aria-hidden="true"></span>
                      <span class="m-connector__dot" aria-hidden="true"></span>
                      <span class="m-connector__label">SNAPSHOT RESOLVED</span>
                    </div>
                  </li>

                  <li class="m-item">
                    <button
                      class="m-step"
                      type="button"
                      data-step="4"
                      aria-label="Step 4, Iceberg. Trino reads the selected snapshot and data files."
                    >
                      <span class="m-step__top"><span class="m-step__num">04</span><span class="m-step__kind">Table layer</span></span>
                      <span class="m-step__name">Iceberg</span>
                      <span class="m-step__desc">Trino reads the selected snapshot and data files.</span>
                    </button>
                    <div class="m-connector" data-after-step="4">
                      <span class="m-connector__line" aria-hidden="true"></span>
                      <span class="m-connector__dot" aria-hidden="true"></span>
                      <span class="m-connector__label">PARQUET ON S3</span>
                    </div>
                  </li>

                  <li class="m-item">
                    <button
                      class="m-step"
                      type="button"
                      data-step="5"
                      aria-label="Step 5, Garage. Object storage serves the Parquet data files over S3."
                    >
                      <span class="m-step__top"><span class="m-step__num">05</span><span class="m-step__kind">Object storage</span></span>
                      <span class="m-step__name">Garage</span>
                      <span class="m-step__desc">Object storage serves the Parquet data files over S3.</span>
                    </button>
                    <div class="m-return" data-return>
                      <span class="m-return__label">Results return to Superset</span>
                      <span class="m-return__desc">Garage serves Parquet bytes to Trino; the query result goes back to the dashboard.</span>
                    </div>
                  </li>
                </ol>
              </div>
            </div>

            <p class="stage-panel__hint">The pulse marks the active leg. Select any stop to inspect it.</p>
          </section>

          <aside class="panel hud" aria-labelledby="hud-title">
            <div class="hud__top">
              <p class="hud__counter" id="hud-counter">Stop 01 / 05</p>
              <span class="hud__role" id="hud-role">Query origin</span>
            </div>
            <h2 class="hud__name" id="hud-title">Superset</h2>
            <p class="hud__desc" id="hud-desc">A dashboard or SQL Lab sends a query.</p>
            <dl class="hud__signals">
              <div class="hud__signal">
                <dt>In</dt>
                <dd id="hud-in">Query from a dashboard or SQL Lab</dd>
              </div>
              <div class="hud__signal">
                <dt>Out</dt>
                <dd id="hud-out">SQL to Trino</dd>
              </div>
            </dl>
            <div class="hud__spacer" aria-hidden="true"></div>
            <div class="transport" role="group" aria-label="Step controls">
              <button class="ctl ctl--secondary" id="prev" type="button" aria-label="Previous stop" disabled>Back</button>
              <button class="ctl ctl--primary" id="auto-tour" type="button" aria-label="Start auto tour" disabled>Auto tour</button>
              <button class="ctl ctl--secondary" id="next" type="button" aria-label="Next stop" disabled>Next</button>
            </div>
            <div class="hud__utility">
              <button class="ctl ctl--secondary" id="replay" type="button" aria-label="Replay intro" disabled>Replay intro</button>
              <button
                class="ctl ctl--secondary"
                id="spec-toggle"
                type="button"
                aria-expanded="false"
                aria-controls="spec-panel"
                disabled
              >
                Motion spec
              </button>
            </div>
            <p class="hud__status" id="motion-status" role="status" aria-live="polite" aria-atomic="true">
              Motion study ready. Select a stop or run the auto tour.
            </p>
          </aside>
        </section>

        <section class="panel spec-panel" id="spec-panel" aria-label="Motion spec and beat map" hidden>
          <ol class="spec-grid">
            <li class="spec-card">
              <span class="spec-card__time">0-300 ms</span>
              <span class="spec-card__name">Setup</span>
              <span class="spec-card__desc">Frame marks, legend, stage, and HUD settle into place.</span>
            </li>
            <li class="spec-card">
              <span class="spec-card__time">180-1160 ms</span>
              <span class="spec-card__name">Establish</span>
              <span class="spec-card__desc">Superset, Trino, Polaris, Iceberg, and Garage lock in along the rails.</span>
            </li>
            <li class="spec-card">
              <span class="spec-card__time">1080-1840 ms</span>
              <span class="spec-card__name">Pulse</span>
              <span class="spec-card__desc">One pulse traces Superset to Trino to Polaris to Trino to Iceberg to Garage to Superset.</span>
            </li>
            <li class="spec-card">
              <span class="spec-card__time">1900 ms +</span>
              <span class="spec-card__name">Settle</span>
              <span class="spec-card__desc">Stop 1 opens in the HUD. Auto tour advances once every 1.05 seconds and pauses on manual input.</span>
            </li>
          </ol>
          <p class="spec-note">
            Auto tour runs once through the remaining stops. The active stop carries a slow 6 second halo.
            Reduced motion removes the intro, pulse, and halo loop while step controls stay active.
          </p>
        </section>
      </div>
    </div>
  </div>
</div>

<div class="band band--light">
  <div class="section-head section-head--center">
    <h2 id="experience">Experience is still the job</h2>
    <p>AI now writes much of the how. The work that remains is judgment: what to build, what to cut, and what to trust. This platform is where that judgment was practised.</p>
  </div>
  <div class="lesson-grid">
    <figure class="lesson-card">
      <p class="lesson-card__tag">Open-source vendor risk</p>
      <blockquote>“MinIO changed its license and removed the open-source images with very short notice. By the time the removal date was close, it became a forced, rushed migration.”</blockquote>
      <figcaption>Choose storage a neutral community governs, before you are forced to move. <a href="lessons-learned/">Hard Lessons</a></figcaption>
    </figure>
    <figure class="lesson-card">
      <p class="lesson-card__tag">Local AI agents</p>
      <blockquote>“AI must enrich detection, not replace it.”</blockquote>
      <figcaption>Prometheus and AlertManager still own deterministic detection; the model explains and prioritises. <a href="projects/sre-agents/">SRE agents</a></figcaption>
    </figure>
    <figure class="lesson-card">
      <p class="lesson-card__tag">Scope and purpose</p>
      <blockquote>“Without a deliberate plan for what the homelab was for, it grew into an unmanageable web of services.”</blockquote>
      <figcaption>Every added service is another point of failure. Define the purpose first, then cut what does not serve it. <a href="lessons-learned/">Hard Lessons</a></figcaption>
    </figure>
  </div>
</div>

<div class="band band--dark">
  <div class="section-head section-head--center">
    <h2>What's next</h2>
    <p>Where the platform goes from here.</p>
  </div>
  <ul class="next-list">
    <li><strong>Broader MCP tool coverage.</strong> Wider fact-gathering with every mutating operation behind explicit policy and approval.</li>
    <li><strong>More use cases.</strong> New data sources, streaming pipelines, and agents, each added as a card and a case study.</li>
    <li><strong>Impact metrics.</strong> Longer-running outcome measures with a defined source.</li>
  </ul>
</div>

<div class="section-head section-head--center">
  <h2>Authors</h2>
  <p>Who built this, and where to find the work.</p>
</div>

<div class="authors-grid">
  <div class="author-card">
    <img class="author-photo" src="https://avatars.githubusercontent.com/alvsanand" alt="Alvaro Santos Andres">
    <div class="author-info">
      <h3 class="author-name">Alvaro Santos Andres</h3>
      <p class="author-bio">
        Data &amp; AI engineer building production-grade platforms on open-source tech.
        DataHub.local is a real, running homelab. It spans Kubernetes on ARM64, LLM pipelines, and GitOps, all built and improved in the open.
      </p>
      <div class="author-links">
        <a href="{{ personal_site_url }}" class="link-pill" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm7.93 9h-3.02a15.7 15.7 0 0 0-1.2-5.4A8.03 8.03 0 0 1 19.93 11zM12 4.04c.83 1.2 1.55 3.1 1.83 6.96h-3.66C10.45 7.14 11.17 5.24 12 4.04zM4.07 11a8.03 8.03 0 0 1 4.22-5.4A15.7 15.7 0 0 0 7.09 11H4.07zm0 2h3.02c.22 2.2.63 4.06 1.2 5.4A8.03 8.03 0 0 1 4.07 13zM12 19.96c-.83-1.2-1.55-3.1-1.83-6.96h3.66c-.28 3.86-1 5.76-1.83 6.96zM16.71 13h3.22a8.03 8.03 0 0 1-4.22 5.4c.57-1.34.98-3.2 1.2-5.4z"/></svg>
          Personal site
        </a>
        <a href="https://www.linkedin.com/in/alvsanand/" class="link-pill" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
          LinkedIn
        </a>
        <a href="https://github.com/alvsanand" class="link-pill" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>
          GitHub
        </a>
      </div>
    </div>
  </div>
</div>
