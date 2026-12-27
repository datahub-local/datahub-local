# Architecture Overview

This page describes the logical and physical cluster architecture, storage design, observability, and the GitOps deployment pipeline that powers DataHub.local.

---

## Cluster map

Pick a node, the switch, or the UPS to inspect its role and specifications. Selecting a device lights up its links on the rack fabric.

<div class="cluster-map" id="cluster-map-widget">
  <section class="cluster-panel" aria-labelledby="cluster-stage-title">
    <div class="cluster-panel__head">
      <h3 class="cluster-panel__title" id="cluster-stage-title">Six nodes, one rack fabric</h3>
      <div class="cluster-legend" aria-label="Role legend">
        <span class="cluster-legend__item"><i class="cluster-dot cluster-dot--arm"></i>ARM64</span>
        <span class="cluster-legend__item"><i class="cluster-dot cluster-dot--amd"></i>AMD64</span>
        <span class="cluster-legend__item"><i class="cluster-dot cluster-dot--gpu"></i>GPU</span>
        <span class="cluster-legend__item"><i class="cluster-dot cluster-dot--nas"></i>NAS</span>
        <span class="cluster-legend__item"><i class="cluster-dot cluster-dot--network"></i>Network</span>
        <span class="cluster-legend__item"><i class="cluster-dot cluster-dot--power"></i>Power</span>
      </div>
    </div>

    <div class="cluster-stage">
      <svg class="cluster-svg" viewBox="0 0 900 450" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="cluster-svg-title cluster-svg-desc">
        <title id="cluster-svg-title">Cluster network map</title>
        <desc id="cluster-svg-desc">Nine devices around a managed switch: OrangePi 4 LTS, three OrangePi 5B workers, CHUWI AuBox, CWWK NAS, Lenovo Legion GPU worker, HORACO switch, and CyberPower UPS.</desc>
        <g class="cluster-frame" aria-hidden="true">
          <path d="M20 36 V20 H36" />
          <path d="M864 20 H880 V36" />
          <path d="M880 414 V430 H864" />
          <path d="M36 430 H20 V414" />
        </g>
        <g aria-hidden="true">
          <path class="cluster-link is-active" data-node="orpi4" d="M424 80 C330 118 190 105 126 144" />
          <path class="cluster-link is-active" data-node="orpi5b-1" d="M432 80 C405 116 368 124 342 144" />
          <path class="cluster-link is-active" data-node="orpi5b-2" d="M465 80 C498 112 532 126 558 144" />
          <path class="cluster-link is-active" data-node="orpi5b-3" d="M476 80 C560 118 700 118 774 144" />
          <path class="cluster-link is-active" data-node="chuwiaubox" d="M420 80 C320 160 200 220 126 274" />
          <path class="cluster-link is-active" data-node="cwwk" d="M450 80 C444 160 452 220 450 274" />
          <path class="cluster-link is-active" data-node="legion" d="M480 80 C590 160 710 220 774 274" />
          <path class="cluster-link cluster-link--power" data-node="cwwk" d="M450 320 V382" />
        </g>
        <text class="cluster-link-label" x="732" y="76">Switch fabric</text>
        <text class="cluster-link-label" x="468" y="356">USB NUT</text>
      </svg>

      <button class="cluster-node cluster-node--hsw is-active" type="button" data-node="hsw" aria-pressed="true" style="--i: 0">
        <span class="cluster-node__top"><span class="cluster-dot cluster-dot--network"></span><span class="cluster-node__kind">Network</span></span>
        <span class="cluster-node__name">HORACO switch</span>
        <span class="cluster-node__meta">8×2.5GbE · 10G SFP+</span>
      </button>
      <button class="cluster-node cluster-node--orpi4" type="button" data-node="orpi4" aria-pressed="false" style="--i: 1">
        <span class="cluster-node__top"><span class="cluster-dot cluster-dot--arm"></span><span class="cluster-node__kind">Control</span></span>
        <span class="cluster-node__name">OrangePi 4 LTS</span>
        <span class="cluster-node__meta">RK3399 · 4 GB</span>
      </button>
      <button class="cluster-node cluster-node--orpi5b-1" type="button" data-node="orpi5b-1" aria-pressed="false" style="--i: 2">
        <span class="cluster-node__top"><span class="cluster-dot cluster-dot--arm"></span><span class="cluster-node__kind">ARM64</span></span>
        <span class="cluster-node__name">OrangePi 5B #1</span>
        <span class="cluster-node__meta">8 cores · 16 GB</span>
      </button>
      <button class="cluster-node cluster-node--orpi5b-2" type="button" data-node="orpi5b-2" aria-pressed="false" style="--i: 3">
        <span class="cluster-node__top"><span class="cluster-dot cluster-dot--arm"></span><span class="cluster-node__kind">ARM64</span></span>
        <span class="cluster-node__name">OrangePi 5B #2</span>
        <span class="cluster-node__meta">8 cores · 16 GB</span>
      </button>
      <button class="cluster-node cluster-node--orpi5b-3" type="button" data-node="orpi5b-3" aria-pressed="false" style="--i: 4">
        <span class="cluster-node__top"><span class="cluster-dot cluster-dot--arm"></span><span class="cluster-node__kind">ARM64</span></span>
        <span class="cluster-node__name">OrangePi 5B #3</span>
        <span class="cluster-node__meta">8 cores · 16 GB</span>
      </button>
      <button class="cluster-node cluster-node--chuwiaubox" type="button" data-node="chuwiaubox" aria-pressed="false" style="--i: 5">
        <span class="cluster-node__top"><span class="cluster-dot cluster-dot--amd"></span><span class="cluster-node__kind">AMD64</span></span>
        <span class="cluster-node__name">CHUWI AuBox</span>
        <span class="cluster-node__meta">8c/16t · 48 GB</span>
      </button>
      <button class="cluster-node cluster-node--cwwk" type="button" data-node="cwwk" aria-pressed="false" style="--i: 6">
        <span class="cluster-node__top"><span class="cluster-dot cluster-dot--nas"></span><span class="cluster-node__kind">NAS</span></span>
        <span class="cluster-node__name">CWWK NAS</span>
        <span class="cluster-node__meta">N305 · 3×1 TB RAID</span>
      </button>
      <button class="cluster-node cluster-node--legion" type="button" data-node="legion" aria-pressed="false" style="--i: 7">
        <span class="cluster-node__top"><span class="cluster-dot cluster-dot--gpu"></span><span class="cluster-node__kind">GPU</span></span>
        <span class="cluster-node__name">Lenovo Legion</span>
        <span class="cluster-node__meta">RTX 3060M · 24 GB</span>
      </button>
      <button class="cluster-node cluster-node--ups" type="button" data-node="ups" aria-pressed="false" style="--i: 8">
        <span class="cluster-node__top"><span class="cluster-dot cluster-dot--power"></span><span class="cluster-node__kind">Power</span></span>
        <span class="cluster-node__name">CyberPower UPS</span>
        <span class="cluster-node__meta">1500 VA · NUT monitoring</span>
      </button>
    </div>
  </section>

  <aside class="cluster-hud" aria-labelledby="cluster-hud-title">
    <div class="cluster-hud__top">
      <p class="cluster-hud__counter" id="cluster-hud-counter">Map 01 / 09</p>
      <span class="cluster-hud__role" id="cluster-hud-role">Cluster network fabric</span>
    </div>
    <h3 class="cluster-hud__name" id="cluster-hud-title">HORACO switch</h3>
    <p class="cluster-hud__desc" id="cluster-hud-desc">The managed switch carries cluster traffic between every node and the router. Port isolation protects NAS throughput and VLANs keep cluster traffic away from the home LAN.</p>
    <dl class="cluster-hud__specs" id="cluster-hud-specs">
      <div><dt>Role</dt><dd>Cluster network fabric</dd></div>
      <div><dt>Ports</dt><dd>8 × 2.5GbE, 1 × 10G SFP+</dd></div>
      <div><dt>Switching</dt><dd>60 Gbps, port isolation, VLANs</dd></div>
      <div><dt>Uplink</dt><dd>Home router and Tailscale path</dd></div>
      <div><dt>Power</dt><dd>12 V DC from the GaN supply path</dd></div>
    </dl>
    <div class="cluster-hud__spacer"></div>
    <div class="cluster-hud__actions" role="group" aria-label="Node navigation">
      <button class="cluster-ctl" type="button" id="cluster-prev" aria-label="Previous device">Previous</button>
      <button class="cluster-ctl" type="button" id="cluster-next" aria-label="Next device">Next</button>
    </div>
    <div class="cluster-hud__foot">
      <a class="cluster-hud__link" href="../../cluster_setup/hardware/">Open the hardware page</a>
      <a class="cluster-hud__link" href="../../projects/cloud-at-home/">Read the cluster case study</a>
    </div>
    <p class="cluster-hud__status" id="cluster-status" role="status">Selected HORACO switch.</p>
  </aside>
</div>

## General

High-level view of the cluster: how nodes, networking, and storage components relate to each other.

```mermaid
graph TB
    classDef internet fill:#0E1116,color:#F4F2EC,stroke:#7FAF5A,stroke-width:2px
    classDef control fill:#5E8A3F,color:#F4F2EC,stroke:#A3CF7A,stroke-width:2px
    classDef armWorker fill:#3D5C28,color:#F4F2EC,stroke:#7FAF5A,stroke-width:2px
    classDef amdWorker fill:#243A17,color:#F4F2EC,stroke:#A3CF7A,stroke-width:2px
    classDef network fill:#121914,color:#F4F2EC,stroke:#7FAF5A,stroke-width:2px
    classDef storage fill:#2F4A1F,color:#F4F2EC,stroke:#C7D9B4,stroke-width:2px

    subgraph INTERNET["Internet"]
        DNS["🌍 External DNS"]:::internet
        GHCR["📦 GitHub Container Registry"]:::internet
    end

    subgraph HOME["Home Network"]
        Router["🏠 Home Router"]:::network

        subgraph K3S["K3s Cluster"]
            subgraph NETW["Networking"]
                Traefik["🔀 Traefik\nIngress"]:::network
                Tailscale["🔒 Tailscale\nVPN"]:::network
            end

            subgraph CPG["Control Plane"]
                CP["🎛️ orpi-0\nOrangePi 4 LTS"]:::control
            end

            subgraph STOR["Storage"]
                Longhorn["💾 Longhorn\nDistributed Block"]:::storage
                Garage["🪣 Garage\nS3 Object Store"]:::storage
                NFS["📁 NFS\nNAS Shares"]:::storage
            end

            subgraph AMD["AMD64 Workers"]
                W4["🔵 amd-1\nCHUWI AuBox 32G"]:::amdWorker
                W5["🔵 amd-2\nAMD64 worker"]:::amdWorker
            end

            subgraph ARM["ARM64 Workers"]
                W1["🟠 orpi-1\nOrangePi 5B 16G"]:::armWorker
                W2["🟠 orpi-2\nOrangePi 5B 16G"]:::armWorker
                W3["🟠 orpi-3\nOrangePi 5B 16G"]:::armWorker
            end
        end
    end

    DNS --> Router
    Router --> NETW
    NETW --> CPG
    CPG --> ARM
    CPG --> AMD
```

---

## Physical Layout

The cluster is a **heterogeneous mix of ARM64 and AMD64** machines — an OrangePi SBC for the control plane, OrangePi 5B boards as initial workers, and x86 mini-PCs that have progressively replaced them for better performance-per-euro.

```mermaid
graph TB
    classDef control fill:#5E8A3F,color:#F4F2EC,stroke:#A3CF7A,stroke-width:2px
    classDef armNode fill:#3D5C28,color:#F4F2EC,stroke:#7FAF5A,stroke-width:2px
    classDef amdNode fill:#243A17,color:#F4F2EC,stroke:#A3CF7A,stroke-width:2px
    classDef netNode fill:#121914,color:#F4F2EC,stroke:#7FAF5A,stroke-width:2px

    UPS["⚡ CyberPower UPS\nPower Protection"]:::netNode
    SW["🌐 HORACO 2.5GbE\nManaged Switch"]:::netNode

    CP["🎛️ datahublocal-orpi-0\nOrangePi 4 LTS · 4 GB\nARM64 RK3399 · Control Plane"]:::control

    W1["🟠 datahublocal-orpi-1\nOrangePi 5B · 16 GB\nARM64 RK3588\nWorker · Longhorn · Garage"]:::armNode
    W2["🟠 datahublocal-orpi-2\nOrangePi 5B · 16 GB\nARM64 RK3588\nWorker · Longhorn · Garage"]:::armNode
    W3["🟠 datahublocal-orpi-3\nOrangePi 5B · 16 GB\nARM64 RK3588\nWorker · Longhorn · Garage"]:::armNode

    W4["🔵 datahublocal-amd-1\nCHUWI AuBox · 48 GB\nAMD Ryzen 7 8745HS\nHeavy Compute Worker"]:::amdNode
    W5["💻 datahublocal-amd-2\nLenovo Legion · 24 GB\nAMD Ryzen 5 5600H + RTX 3060M\nOllama · GPU Worker"]:::amdNode
    NAS["💾 CWWK X86-P5 N305\n16 GB · 3×1 TB HDD RAID + 128 GB NVMe\nNAS · NFS shared storage"]

    UPS --> SW
    SW --> CP
    SW --> W1
    SW --> W2
    SW --> W3
    SW --> W4
    SW --> W5
    SW --> NAS
```

### Cluster Nodes

| Node                  | Hardware                                            | Role          | CPU                | Cores / Threads | GPU       | RAM  | OS        |
| --------------------- | --------------------------------------------------- | ------------- | ------------------ | --------------- | --------- | ---- | --------- |
| `datahublocal-orpi-0` | OrangePi 4 LTS                                      | Control Plane | ARM64 (RK3399)     | 4 / 4           | -         | 4GB  | Debian 13 |
| `datahublocal-orpi-1` | OrangePi 5B (16 GB)                                 | Worker        | ARM64 (RK3588)     | 8 / 8           | -         | 16GB | Debian 13 |
| `datahublocal-orpi-2` | OrangePi 5B (16 GB)                                 | Worker        | ARM64 (RK3588)     | 8 / 8           | -         | 16GB | Debian 13 |
| `datahublocal-orpi-3` | OrangePi 5B (16 GB)                                 | Worker        | ARM64 (RK3588)     | 8 / 8           | -         | 16GB | Debian 13 |
| `datahublocal-amd-1`  | CHUWI AuBox (, 48 GB)                               | Heavy worker  | AMD64 (AMD 8745HS) | 8 / 16          | Rad 680   | 48GB | Debian 13 |
| `datahublocal-amd-2`  | Lenovo Legion (AMD Ryzen 5 5600H, 24 GB, RTX 3060M) | GPU worker    | AMD64 (AMD 5600H)  | 6 / 12          | RTX 3060M | 24GB | Debian 13 |

**Kubernetes distribution:** K3s v1.36 (lightweight, production-ready)  
**Container runtime:** containerd 2.2

> **Architecture evolution:** The cluster started ARM-only with OrangePi 5B boards, but over time x86 mini-PCs proved significantly more cost-effective for compute-heavy workloads (Spark, Trino). The ARM nodes remain useful for lightweight services and multi-arch testing — see [Hard Lessons](../lessons-learned.md) for more context.

---

## Namespace Layout

Services are organized into **namespaces by concern**, each managed as a separate ArgoCD Application:

| Namespace     | Contents                                                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `kube-system` | K3s system components, Traefik, Longhorn CSI, cert-manager, ExternalDNS, reloader, reflector, snapshot-controller, NVIDIA plugin |
| `automation`  | ArgoCD, n8n, Velero, Kopia backup agents                                                                                         |
| `data`        | Airflow, Trino, Superset, Redpanda, Polaris, Spark, PostgreSQL, Garage, Ollama, Open WebUI, Valkey                               |
| `monitoring`  | Prometheus, AlertManager, Grafana, Loki, Promtail, Robusta, Speedtest exporter                                                   |
| `security`    | cert-manager, Dex (OIDC), OAuth2-proxy, Tailscale                                                                                |
| `media`       | CommaFeed (RSS), MusicGrabber                                                                                                    |
| `other`       | Homepage dashboard, ConvertX, IT Tools, Mazanoke, Omni Tools, Stirling PDF                                                       |
| `agent-sandbox-system` | Agent Sandbox controller and webhook for the gVisor sandbox runtime                                                      |
| `sympozium-system`     | Sympozium runtime namespace and NATS bridge                                                                              |

---

## Networking & Access

| Method                    | Use Case                                                                      |
| ------------------------- | ----------------------------------------------------------------------------- |
| **Traefik IngressRoutes** | Internal HTTP/HTTPS routing for all web UIs (Grafana, Superset, ArgoCD, etc.) |
| **Tailscale VPN**         | Secure remote access from anywhere — no port forwarding needed                |
| **ExternalDNS**           | Automatically manages DNS records for exposed services                        |
| **cert-manager**          | Automatic TLS certificates via Let's Encrypt                                  |
| **OAuth2-proxy + Dex**    | SSO authentication for all web services using OIDC                            |

---

## Storage

Storage is split by access pattern and cost profile — fast NVMe for latency-sensitive workloads, spinning HDD RAID for bulk data that doesn't need IOPS.

| Tier                          | Technology          | Backing hardware               | Use case                                                                                                                                                           |
| ----------------------------- | ------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **High-performance block**    | Longhorn            | NVMe SSDs on OrangePi 5B nodes | Stateful apps that need low latency: PostgreSQL, Redpanda, Valkey — replicated across nodes for HA                                                                 |
| **High-capacity object (S3)** | Garage              | NVMe SSD on CWWK NAS           | Data lake (Iceberg tables, Spark outputs, Loki logs, backups) — fast random reads for analytics workloads without the cost of full NVMe replicas across every node |
| **Bulk shared filesystem**    | NFS (CWWK NAS RAID) | 3×1 TB HDD RAID                | Large sequential files: media library, raw data exports, archives — big and cheap, latency-tolerant                                                                |

> **Design principle:** Put the _right_ data on the _right_ storage. Longhorn replicas on NVMe make PostgreSQL snappy; Garage on a single NVMe NAS node is fast enough for object storage at a fraction of the cost; HDD RAID covers everything that just needs capacity.

<p class="flow-diagram__eyebrow">Storage routing</p>
<div class="storage-lanes" aria-label="Storage tiers by access pattern">
  <div class="storage-lane">
    <span class="storage-lane__source">Stateful services</span>
    <span class="storage-lane__arrow" aria-hidden="true"></span>
    <span class="storage-lane__tier"><b>Longhorn</b><small>NVMe · replicated block</small></span>
    <span class="storage-lane__arrow" aria-hidden="true"></span>
    <span class="storage-lane__target">PostgreSQL · Redpanda · Valkey</span>
  </div>
  <div class="storage-lane">
    <span class="storage-lane__source">Analytics and logs</span>
    <span class="storage-lane__arrow" aria-hidden="true"></span>
    <span class="storage-lane__tier"><b>Garage S3</b><small>NVMe on CWWK NAS</small></span>
    <span class="storage-lane__arrow" aria-hidden="true"></span>
    <span class="storage-lane__target">Iceberg tables · Spark outputs · Loki logs</span>
  </div>
  <div class="storage-lane">
    <span class="storage-lane__source">Bulk files</span>
    <span class="storage-lane__arrow" aria-hidden="true"></span>
    <span class="storage-lane__tier"><b>NFS</b><small>3×1 TB HDD RAID</small></span>
    <span class="storage-lane__arrow" aria-hidden="true"></span>
    <span class="storage-lane__target">Media library · exports · archives</span>
  </div>
</div>

---

## Observability

Prometheus runs as a single replica in `monitoring` and discovers scrape targets through 20 `ServiceMonitor` resources across the cluster. Logs are shipped via Promtail to Loki. Alerts flow from Prometheus AlertManager to Robusta and notification channels.

<div class="flow-diagram" data-flow-diagram aria-label="Observability pipeline from node exporters to alert notifications">
  <div class="flow-diagram__head">
    <div>
      <p class="flow-diagram__eyebrow">Signal path</p>
      <h3 class="flow-diagram__heading">From node metrics and logs to enriched alerts</h3>
    </div>
    <div class="flow-diagram__controls" role="group" aria-label="Diagram controls">
      <button class="flow-diagram__ctl" type="button" data-flow-prev aria-label="Previous step" disabled>Back</button>
      <button class="flow-diagram__ctl flow-diagram__ctl--primary" type="button" data-flow-auto aria-pressed="false">Auto tour</button>
      <button class="flow-diagram__ctl" type="button" data-flow-next aria-label="Next step">Next</button>
    </div>
  </div>
  <div class="flow-diagram__stage">
    <div class="flow-diagram__rail" aria-hidden="true">
      <span class="flow-diagram__rail-fill"></span>
      <span class="flow-diagram__pulse"></span>
    </div>
    <ol class="flow-diagram__steps" style="--flow-count: 5">
      <li><button class="flow-step is-active" type="button" data-flow-step aria-current="step" data-desc="Node Exporter collects hardware and node metrics while Promtail tails pod logs from every node.">
        <span class="flow-step__index">01</span>
        <span class="flow-step__name">Node Exporter + Promtail</span>
        <span class="flow-step__meta">Every node</span>
      </button></li>
      <li><button class="flow-step" type="button" data-flow-step data-desc="Prometheus stores the metrics and evaluates rules. Loki stores the logs for LogQL queries.">
        <span class="flow-step__index">02</span>
        <span class="flow-step__name">Prometheus + Loki</span>
        <span class="flow-step__meta">Metrics and logs</span>
      </button></li>
      <li><button class="flow-step" type="button" data-flow-step data-desc="Grafana sits over both datasources with cluster, data, and service dashboards.">
        <span class="flow-step__index">03</span>
        <span class="flow-step__name">Grafana</span>
        <span class="flow-step__meta">Dashboards</span>
      </button></li>
      <li><button class="flow-step" type="button" data-flow-step data-desc="AlertManager groups and routes firing alerts from Prometheus rules.">
        <span class="flow-step__index">04</span>
        <span class="flow-step__name">AlertManager</span>
        <span class="flow-step__meta">Rules and routing</span>
      </button></li>
      <li><button class="flow-step" type="button" data-flow-step data-desc="Robusta adds Kubernetes context and delivers notifications to Slack or email.">
        <span class="flow-step__index">05</span>
        <span class="flow-step__name">Robusta + Slack</span>
        <span class="flow-step__meta">Enriched alerts</span>
      </button></li>
    </ol>
  </div>
  <div class="flow-diagram__detail" aria-live="polite">
    <p class="flow-diagram__counter">Step 01 / 05</p>
    <h4 class="flow-diagram__title">Node Exporter + Promtail</h4>
    <p class="flow-diagram__desc">Node Exporter collects hardware and node metrics while Promtail tails pod logs from every node.</p>
  </div>
</div>

---

## GitOps

Everything in the cluster is managed as code. No manual `kubectl apply` for services — all changes flow through Git.

<div class="flow-diagram" data-flow-diagram aria-label="GitOps delivery flow from commit to running workloads">
  <div class="flow-diagram__head">
    <div>
      <p class="flow-diagram__eyebrow">Delivery flow</p>
      <h3 class="flow-diagram__heading">From commit to reconciled cluster</h3>
    </div>
    <div class="flow-diagram__controls" role="group" aria-label="Diagram controls">
      <button class="flow-diagram__ctl" type="button" data-flow-prev aria-label="Previous step" disabled>Back</button>
      <button class="flow-diagram__ctl flow-diagram__ctl--primary" type="button" data-flow-auto aria-pressed="false">Auto tour</button>
      <button class="flow-diagram__ctl" type="button" data-flow-next aria-label="Next step">Next</button>
    </div>
  </div>
  <div class="flow-diagram__stage">
    <div class="flow-diagram__rail" aria-hidden="true">
      <span class="flow-diagram__rail-fill"></span>
      <span class="flow-diagram__pulse"></span>
    </div>
    <ol class="flow-diagram__steps" style="--flow-count: 5">
      <li><button class="flow-step is-active" type="button" data-flow-step aria-current="step" data-desc="Every change starts as a commit in a reviewed repository.">
        <span class="flow-step__index">01</span>
        <span class="flow-step__name">Git commit</span>
        <span class="flow-step__meta">Source of truth</span>
      </button></li>
      <li><button class="flow-step" type="button" data-flow-step data-desc="Lint, tests, and dry-runs must pass before a change can merge.">
        <span class="flow-step__index">02</span>
        <span class="flow-step__name">GitHub Actions</span>
        <span class="flow-step__meta">Quality gate</span>
      </button></li>
      <li><button class="flow-step" type="button" data-flow-step data-desc="ArgoCD watches the repositories and reconciles the declared state.">
        <span class="flow-step__index">03</span>
        <span class="flow-step__name">ArgoCD</span>
        <span class="flow-step__meta">GitOps sync</span>
      </button></li>
      <li><button class="flow-step" type="button" data-flow-step data-desc="Helmfile ApplicationSets expand into one ArgoCD Application for each namespace.">
        <span class="flow-step__index">04</span>
        <span class="flow-step__name">ApplicationSets</span>
        <span class="flow-step__meta">One app per namespace</span>
      </button></li>
      <li><button class="flow-step" type="button" data-flow-step data-desc="Server-side apply updates the workloads, with auto-sync on every commit to HEAD.">
        <span class="flow-step__index">05</span>
        <span class="flow-step__name">K3s cluster</span>
        <span class="flow-step__meta">Running workloads</span>
      </button></li>
    </ol>
  </div>
  <div class="flow-diagram__detail" aria-live="polite">
    <p class="flow-diagram__counter">Step 01 / 05</p>
    <h4 class="flow-diagram__title">Git commit</h4>
    <p class="flow-diagram__desc">Every change starts as a commit in a reviewed repository.</p>
  </div>
</div>

### Deployment Flow

1. **Bootstrap** — Ansible provisions OS on bare metal, installs K3s, and deploys ArgoCD as the first application.
2. **Secrets** — ArgoCD syncs `datahub-local-secrets` (private repo) to deploy encrypted secrets into the `security` namespace.
3. **Core** — ArgoCD syncs `datahub-local-core`, which contains Helmfile-based ApplicationSets that expand into one Application per namespace × service.
4. **AI** — n8n AI definitions, Airflow DAG Python files, dbt/dlt projects, MCP tools, and Sympozium ensembles are synced from `datahub-local-ai`.
5. **Reconciliation** — ArgoCD continuously watches all repos and auto-syncs on any commit to `HEAD`.
