# Hardware

Our homelab runs data platform services, AI workloads, home automation, and experiments. The CyberPower UPS and Lenovo Legion sit beside the rack.

## Server Rack

The rest of the cluster fits in a **DeskPi RackMate T1-Plus**, a compact, open-frame desktop rack designed for mini-PCs and SBCs.

<figure markdown="span">
  ![Homelab cluster, September 2026](../assets/img/homelab_20260920_ai.jpg){ width="700" }
  <figcaption>The homelab cluster in September 2026, before the current power layout</figcaption>
</figure>

### DeskPi RackMate T1-Plus

|                   |                                                                                |
| ----------------- | ------------------------------------------------------------------------------ |
| **Form factor**   | Desktop open-frame rack                                                        |
| **Rack units**    | 6U                                                                             |
| **Compatibility** | Mini-ITX, SBC clusters, 1U accessories                                         |
| **Source**        | [DeskPi RackMate T1-Plus](https://deskpi.com/products/deskpi-rackmate-t1-plus) |

The T1-Plus sits on a shelf and holds the full cluster in a compact footprint. Its open-frame design provides good passive airflow across the SBCs and mini-PCs. Layout from top to bottom:

| Slot   | Device                                                                           |
| ------ | -------------------------------------------------------------------------------- |
| Roof   | Lenovo Legion charger                                                            |
| Top    | CHUWI AuBox (AMD64 worker)                                                       |
| 2nd    | HORACO HC-SWTGW218AS managed switch                                               |
| 3rd    | Three OrangePi 5B boards on the left tower; one OrangePi 4 LTS beside them.        |
| 4th    | CWWK X86-P5 (NAS + AMD64 worker) and 160 W GaN USB supply                         |
| Bottom | Front power strip                                                                |
| Rear   | UPS-fed splitter and CHUWI AuBox adapter; the NAS adapter position is schematic  |

A battery-backed outlet on the CyberPower UPS feeds the rear splitter. Four sockets supply the CHUWI adapter, the roof-mounted Lenovo charger, the NAS 12 V adapter, and the front power strip. The other rear outlets are unused.

The front strip feeds the 160 W GaN USB supply, which powers all four OrangePi boards and the HORACO switch. The NAS receives DC from its 12 V adapter. A separate USB lead connects the UPS to the NAS for NUT monitoring.

## Explore the rack in 3D

<p class="hw3d-lede">Select a device for its specifications, or open Hardware to browse the rack. Use <strong>Open teardown</strong> to explore seven device types: CHUWI AuBox, CWWK NAS, Lenovo Legion, CyberPower UPS, HORACO switch, OrangePi 5B, and OrangePi 4 LTS.</p>

<div id="homelab-3d" class="hw3d" data-viewer="hardware/viewer.js" data-fallback="The 3D model could not load. The hardware tables below list every machine.">
  <noscript>The interactive model needs JavaScript. The <a href="#hardware-components">hardware tables below</a> list every machine.</noscript>
</div>

<p class="hw3d-caption">The model uses published specs, service manuals and reference photos. The rear splitter socket layout, rear power mounting positions, cable routes, and USB supply port assignments are schematic.</p>

## Architecture

```mermaid
graph TD
    Internet(["🌐 Internet"])
    Router["Home Router"]
    Tailscale["Tailscale VPN"]

    Internet --- Router
    Internet -. "zero-trust" .- Tailscale

    Router -->|"1 GbE"| Switch["HORACO Managed Switch\n2.5GbE 8-port + 10G SFP+"]

    Switch -->|"1 GbE"| CP["OrangePi 4 LTS\nControl Plane · 4 GB"]
    Switch -->|"1 GbE"| W1["OrangePi 5B #1\nARM64 Worker · 16 GB"]
    Switch -->|"1 GbE"| W2["OrangePi 5B #2\nARM64 Worker · 16 GB"]
    Switch -->|"1 GbE"| W3["OrangePi 5B #3\nARM64 Worker · 16 GB"]
    Switch -->|"2.5 GbE"| AMD["CHUWI AuBox\nAMD64 Worker · Ryzen 7 8745HS · 48 GB"]
    Switch -->|"2.5 GbE"| NAS["CWWK X86-P5\nNAS + AMD64 Worker · 16 GB"]
    Switch -->|"1 GbE"| AMD2["Lenovo Legion\nAMD64 GPU Worker · Ryzen 5 5600H · 24 GB · RTX 3060M"]

    UPS["CyberPower UPS"] -->|"USB · NUT monitoring and shutdown"| NAS
    Tailscale -. "remote access" .- Switch
```

The cluster has evolved over time as hardware was added and replaced. The current generation combines a lightweight ARM control plane with x86 mini-PCs as the primary compute workhorses.

1. **Control Plane — OrangePi 4 LTS (4 GB RAM)**
    - Hosts the K3s control plane; low resource requirements make it a good fit.
    - Connected to the home network switch as the cluster entry point.
2. **ARM64 Workers — OrangePi 5B × 3 (16 GB RAM each)**
    - RK3588S SoC with eight ARM Cortex-A76/A55 cores and onboard eMMC.
    - Original worker nodes; suitable for lightweight and multi-arch workloads.
3. **AMD64 Worker — CHUWI AuBox (AMD Ryzen 7 8745HS, 48 GB RAM)**
    - High-performance mini-PC; used for compute-heavy jobs (Spark and Trino).
4. **GPU Worker — Lenovo Legion (AMD Ryzen 5 5600H, 24 GB RAM, RTX 3060M)**
    - Runs Ollama with `qwen3.5:4b` for local inference consumed by Sympozium agents.
4. **NAS + Worker: CWWK X86-P5 (Intel N305, 16 GB RAM)**
    - Acts as the NFS file server and a Kubernetes worker simultaneously.
    - 128 GB NVMe boot SSD and 3 × 1 TB NVMe SSDs in RAID.
5. **CyberPower UPS**
    - Protects the cluster against power outages and ensures a clean, graceful shutdown.
    - Integrated with TrueNAS via the NUT protocol — when power is lost TrueNAS triggers a coordinated cluster-wide shutdown.
    - Power metrics are exported via a Prometheus exporter and visualised in Grafana.
6. **HORACO 2.5GbE Managed Switch (8-port 2.5GBASE-T + 10G SFP+)**
    - The NAS and CHUWI AuBox connect at 2.5 GbE. The Lenovo Legion’s built-in Ethernet runs at 1 GbE.
    - OrangePi nodes connect at 1 GbE; port isolation ensures the NAS sustains 2.5 GbE throughput to multiple 1G clients simultaneously without bottlenecking.
    - VLAN support segments cluster traffic away from the home router network.
7. **Lenovo Legion GPU worker**
    - Provides the NVIDIA GPU-backed Ollama inference capacity used by Sympozium agents.

### Networking

1. **Local Network**
    - All cluster nodes connect via the HORACO managed switch with static IP addresses configured at the OS level.
    - The NAS and CHUWI AuBox run at 2.5 GbE. The OrangePi nodes and Lenovo Legion run at 1 GbE.
    - VLANs isolate cluster-internal traffic from the home router network, preventing unnecessary broadcast traffic from reaching the rest of the LAN.
2. **Communication Flow**
    - Intra-cluster traffic stays on the local switch.
    - External access is handled by Tailscale VPN — no port forwarding required.
    - Traefik routes HTTP/HTTPS traffic to the correct services via IngressRoutes.

### Storage

1. **SD Card / eMMC**
    - OS is stored on microSDXC Class 10 (OrangePi) or eMMC (mini-PCs).
2. **NVMe and RAID**
    - The CWWK NAS uses a 128 GB NVMe boot SSD and 3 × 1 TB NVMe SSDs in RAID. The RAID array serves media and large files over NFS.
4. **Kubernetes Storage Services**
    - Longhorn provides distributed block storage across worker nodes.
    - Garage provides S3-compatible object storage for the data lake and backups.

## Hardware Components

The current hardware used in the cluster. The list has evolved since the initial setup — see [Hard Lessons](../lessons-learned.md) for context on hardware choices.

**Servers**

| Device          | Specs                                                | Role                |
| --------------- | ---------------------------------------------------- | ------------------- |
| OrangePi 4 LTS  | 4 GB LPDDR4, RK3399, microSD and optional eMMC       | Control Plane       |
| OrangePi 5B × 3 | 16 GB LPDDR4/4X, RK3588S, onboard eMMC                | ARM64 Workers       |
| CHUWI AuBox     | AMD Ryzen 7 8745HS, 48 GB RAM                        | Heavy AMD64 Worker  |
| Lenovo Legion   | AMD Ryzen 5 5600H, 24 GB RAM, RTX 3060M              | GPU Worker / Ollama |
| CWWK X86-P5     | Intel N305, 16 GB RAM, 128 GB NVMe boot SSD and 3 × 1 TB NVMe SSDs in RAID. | NAS + AMD64 Worker  |

**Networking & Power**

| Device                                         | Notes                                                                                                                  |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| HORACO HC-SWTGW218AS | 8 × 2.5GBASE-T, 1 × 10G SFP+, 60 Gbps, fanless, 12 V DC |
| CyberPower CP1500EPFCLCD | 1500 VA / 900 W line-interactive UPS, six Schuko outlets, RBP0016 battery cartridge, 100 × 265 × 370 mm |
| Lenovo Legion Slim 230 W adapter | GX20Z46307, Slim Tip, 20 V DC / 11.5 A |
| CHUWI AuBox 120 W adapter | IEC C5 AC lead, barrel output, 19 V DC / 6.32 A |
| 160 W GaN USB supply | Fed by the front strip; powers the OrangePi boards and HORACO switch |
| NAS 12 V adapter | Takes AC from the rear splitter and supplies 12 V DC to the NAS |
| Front power strip | Fed by the rear splitter; supplies AC to the GaN USB supply |
| Rear power splitter | UPS-backed supply for the CHUWI, Lenovo and NAS adapters and the front strip |
