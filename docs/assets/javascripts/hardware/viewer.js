import * as THREE from "../viewer/three.js";
import { Stage } from "../viewer/stage.js";
import { SceneUI } from "../viewer/scene-ui.js";
import { easeInOutCubic } from "../viewer/easing.js";
import { DEVICES, DEVICE_BY_ID, DEVICE_GROUPS, RACK, TEARDOWN_COUNT } from "./data.js";
import {
  RACK_LAYOUT,
  INTERNALS_LAYOUT,
  INTERNALS_VIEW,
  RACK_VIEW,
  STACKED_RACK_VIEW,
  buildRackFrame,
  buildRackCables,
  buildPartMesh,
  materials,
  COLORS,
} from "./builders.js";
import { deviceImage } from "./images.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));
}

function figureHtml(image) {
  if (!image) return "";
  const credit = image.credit ? `<span>${escapeHtml(image.credit)}</span>` : "";
  const fit = image.fit === "contain" ? " hw3d-figure--contain" : "";
  return `<figure class="hw3d-figure${fit}">
    <img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}" loading="lazy" decoding="async">
    <figcaption><span>${escapeHtml(image.caption)}</span>${credit}</figcaption>
  </figure>`;
}

const fullscreenPaths = {
  enter: "M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6",
  exit: "M3 9h6V3m6 0v6h6M9 21v-6H3m12 6v-6h6",
};

const EXPLODE_MS = 510;
const FADE_HALF_MS = 70;

const CAMERA_PRESETS = {
  front: { offset: [0, 0.4, 76] },
  rear: { offset: [0, 1.6, -76] },
  top: { offset: [0, 54, 18] },
  iso: { offset: [38, 22, 64] },
};

const ROLE_FILTERS = {
  arm64: ["orpi4", "orpi5b-1", "orpi5b-2", "orpi5b-3"],
  amd64: ["chuwiaubox", "cwwk"],
  gpu: ["legion"],
  nas: ["cwwk"],
  network: ["hsw"],
  power: ["usb-psu", "psu", "pdu", "ups", "rear-splitter", "chuwi-psu", "nas-psu"],
};

function modelCorners(group) {
  const points = [];
  group.updateWorldMatrix(true, true);
  group.traverse((mesh) => {
    if (!mesh.isMesh) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    const { min, max } = mesh.geometry.boundingBox;
    for (const x of [min.x, max.x]) {
      for (const y of [min.y, max.y]) {
        for (const z of [min.z, max.z]) points.push(new THREE.Vector3(x, y, z).applyMatrix4(mesh.matrixWorld));
      }
    }
  });
  return points;
}

function panelBackButton(action, label) {
  return `<button class="hw3d-btn hw3d-btn--back" type="button" data-action="${action}">← ${label}</button>`;
}

function sceneButton(action, label, icon) {
  return `<button class="hw3d__chip" type="button" data-action="${action}" aria-label="${label}" title="${label}"><span aria-hidden="true">${icon}</span></button>`;
}

export function mount(root) {
  if (root.dataset.hw3dMounted === "true") return;
  root.dataset.hw3dMounted = "true";
  materials();

  const stageEl = document.createElement("div");
  stageEl.className = "hw3d__stage";
  stageEl.innerHTML = `
    <div class="hw3d__viewport">
      <div class="hw3d__tooltip" aria-hidden="true"></div>
      <div class="hw3d__hud">
        <span class="hw3d__mode"><span>Rack · ${RACK.units}U</span><small hidden>Teardown</small></span>
        <div class="hw3d__tools" role="group" aria-label="Scene controls">
          ${sceneButton("home", "Home", "⌂")}
          ${sceneButton("spin", "Auto-rotate", "↻")}
          ${sceneButton("reset", "Reset view", "⟲")}
          ${sceneButton("fullscreen", "Enter fullscreen", `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${fullscreenPaths.enter}"/></svg>`)}
        </div>
      </div>
      <div class="hw3d__views" role="group" aria-label="Camera views">
        <button class="hw3d__view" type="button" data-view="front">Front</button>
        <button class="hw3d__view" type="button" data-view="rear">Rear</button>
        <button class="hw3d__view" type="button" data-view="top">Top</button>
        <button class="hw3d__view" type="button" data-view="iso">Iso</button>
      </div>
      <div class="hw3d__roles" role="group" aria-label="Highlight devices by role">
        <button class="hw3d__role is-active" type="button" data-role-filter="all" aria-pressed="true">All</button>
        <button class="hw3d__role" type="button" data-role-filter="arm64" aria-pressed="false">ARM64</button>
        <button class="hw3d__role" type="button" data-role-filter="amd64" aria-pressed="false">AMD64</button>
        <button class="hw3d__role" type="button" data-role-filter="gpu" aria-pressed="false">GPU</button>
        <button class="hw3d__role" type="button" data-role-filter="nas" aria-pressed="false">NAS</button>
        <button class="hw3d__role" type="button" data-role-filter="network" aria-pressed="false">Network</button>
        <button class="hw3d__role" type="button" data-role-filter="power" aria-pressed="false">Power</button>
      </div>
      <div class="hw3d__loading">Building the rack</div>
    </div>
  `;

  const status = document.createElement("p");
  status.className = "hw3d__sr";
  status.setAttribute("aria-live", "polite");

  stageEl.append(status);
  root.replaceChildren(stageEl);

  const viewportEl = stageEl.querySelector(".hw3d__viewport");
  const tooltip = viewportEl.querySelector(".hw3d__tooltip");
  const modeLabel = viewportEl.querySelector(".hw3d__mode");
  const fullscreenButton = viewportEl.querySelector('[data-action="fullscreen"]');
  const loading = viewportEl.querySelector(".hw3d__loading");
  const viewButtons = [...viewportEl.querySelectorAll("[data-view]")];
  const roleButtons = [...viewportEl.querySelectorAll("[data-role-filter]")];
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const narrowQuery = window.matchMedia("(max-width: 900px)");
  const rackView = () => narrowQuery.matches ? STACKED_RACK_VIEW : RACK_VIEW;
  const view = rackView();

  let viewer;
  try {
    viewer = new Stage(viewportEl, {
      ariaLabel:
        "Interactive 3D model of the homelab rack. Use the arrow keys to orbit and plus or minus to zoom. Open Hardware to browse devices.",
      camera: {
        fov: view.fov,
        near: 0.1,
        far: 400,
        position: view.pos,
        target: view.target,
      },
      controls: {
        minDistance: 24,
        maxDistance: 180,
        minPolarAngle: 0.22,
        maxPolarAngle: Math.PI / 2 - 0.025,
        dampingFactor: 0.075,
        autoRotateSpeed: 0.55,
        stopAutoRotateOnInteract: true,
      },
      renderer: {
        antialias: true,
        alpha: true,
        shadows: true,
        toneMapping: "aces",
        exposure: 1.08,
      },
      lights: [
        { type: "hemisphere", sky: 0xdfe7d2, ground: 0x080b07, intensity: 1.75 },
        {
          type: "directional",
          color: 0xfff6e8,
          intensity: 2.9,
          position: [34, 58, 42],
          castShadow: true,
          shadow: {
            mapSize: 2048,
            left: -55,
            right: 55,
            top: 55,
            bottom: -20,
            near: 1,
            far: 180,
            bias: -0.0007,
          },
        },
        { type: "directional", color: 0xa3cf7a, intensity: 1.25, position: [-38, 26, -36] },
        { type: "directional", color: 0xb9c9ff, intensity: 0.7, position: [-24, 12, 40] },
        { type: "directional", color: 0xf4f2ec, intensity: 0.85, position: [48, 20, 34] },
      ],
      ground: { radius: 58, opacity: 0.42, y: -0.05 },
      grid: {
        size: 70,
        divisions: 35,
        colors: [0x31452a, 0x1b2716],
        y: -18,
        opacity: 0.45,
        visible: false,
      },
      selection: {
        color: COLORS.light,
        hoverOpacity: 0.7,
        selectOpacity: 1,
        padding: 0.35,
      },
    });
  } catch (error) {
    console.error("Homelab 3D viewer failed to load", error);
    loading.textContent = "The 3D model needs WebGL. The hardware tables below list every machine.";
    loading.classList.add("is-error");
    return;
  }

  const rackRoot = new THREE.Group();
  const internalsRoot = new THREE.Group();
  viewer.addRoot("rack", rackRoot, { visible: true });
  viewer.addRoot("internals", internalsRoot, { visible: false });

  function markDevice(group, deviceId) {
    group.userData.deviceId = deviceId;
    group.traverse((object) => {
      if (object.isMesh) object.userData.deviceId = deviceId;
    });
  }

  const rackGroup = buildRackFrame();
  rackRoot.add(rackGroup);
  markDevice(rackGroup, "rack");

  const deviceGroups = {};
  DEVICES.forEach((device) => {
    if (device.id === "rack") return;
    const layout = RACK_LAYOUT[device.id];
    if (!layout) return;
    const group = layout.build();
    group.position.set(...layout.pos);
    if (layout.scale) group.scale.setScalar(layout.scale);
    if (layout.rotation) group.rotation.set(...layout.rotation);
    rackRoot.add(group);
    if (layout.ground) {
      const body = layout.ground === true ? group : group.getObjectByName(layout.ground);
      group.updateWorldMatrix(true, false);
      group.position.y += -0.05 - new THREE.Box3().setFromObject(body, true).min.y;
    }
    deviceGroups[device.id] = group;
    markDevice(group, device.id);
  });

  buildRackCables(rackRoot, deviceGroups);

  const pulseGroup = new THREE.Group();
  pulseGroup.name = "Cable signal pulses";
  rackRoot.add(pulseGroup);
  const pulseDots = [
    ["Legion Ethernet lead", 0xd9b13c, 0.1, 0.000044],
    ["UPS to rear splitter mains lead", 0xa3cf7a, 0.52, 0.000038],
    ["GaN C1 to OrangePi 5B #1", 0xa3cf7a, 0.84, 0.00005],
  ].map(([name, color, offset, speed]) => {
    const cable = rackRoot.getObjectByName(name);
    const curve = cable?.userData.curve;
    if (!curve) return null;
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }),
    );
    dot.userData = { curve, offset, speed };
    pulseGroup.add(dot);
    return dot;
  }).filter(Boolean);

  const allRackPickables = [];
  rackRoot.traverse((object) => {
    if (object.isMesh && object.userData.deviceId) allRackPickables.push(object);
  });
  viewer.setPickables(allRackPickables);

  const panelEl = document.createElement("aside");
  panelEl.className = "hw3d__panel";
  panelEl.setAttribute("aria-label", "Hardware menu and details");
  const panelId = root.id || "homelab-3d";
  panelEl.innerHTML = `
    <header class="hw3d-hud">
      <span class="hw3d-hud__brand"><i class="hw3d-led"></i>Hardware</span>
      <span class="hw3d-hud__meta"></span>
    </header>
    <div class="hw3d-tabs" role="tablist" aria-label="Hardware panel">
      <button class="hw3d-tab" id="${panelId}-details" type="button" role="tab" aria-controls="${panelId}-panel" data-action="tab-details">Details</button>
      <button class="hw3d-tab" id="${panelId}-menu" type="button" role="tab" aria-controls="${panelId}-panel" data-action="tab-menu">Hardware</button>
    </div>
    <div class="hw3d-panel__content" id="${panelId}-panel" role="tabpanel"><div></div></div>
    <footer class="hw3d-hud__foot"><span class="hw3d-hud__hint"></span><span class="hw3d-hud__scroll" hidden>Scroll for more</span></footer>
  `;
  const tabList = panelEl.querySelector(".hw3d-tabs");
  const tabs = [...tabList.children];
  const meta = panelEl.querySelector(".hw3d-hud__meta");
  const panelContent = panelEl.querySelector(".hw3d-panel__content");
  const panelBody = panelContent.firstElementChild;
  const footerHint = panelEl.querySelector(".hw3d-hud__hint");
  const scrollHint = panelEl.querySelector(".hw3d-hud__scroll");

  const internalsCache = new Map();
  let mode = "rack";
  let selectedDeviceId = null;
  let selectedPartId = null;
  let hoveredKey = null;
  let labels = [];
  let currentInternals = null;
  let detailsView = null;
  let fittedView = null;
  let transitioning = false;
  let panelView = "details";
  let deviceOrigin = null;
  let fullscreenPending = false;
  let roleFilter = "all";
  let activeView = null;
  const isNativeFullscreen = () => document.fullscreenElement === stageEl;
  const isExpanded = () => stageEl.classList.contains("is-expanded");
  const sceneUI = new SceneUI(stageEl, {
    margin: 14,
    hudHeight: 0,
    onResize: updateCameraFov,
  });
  sceneUI.addPanel("detail", panelEl, {
    align: "right",
    alignY: "top",
    width: 320,
    height: 354,
    ry: -0.04,
    narrow: {
      align: "center",
      alignY: "bottom",
      width: (width) => width - 28,
      height: (width, height) => height - viewportEl.offsetHeight - 28,
      bottomOffset: 0,
      ry: 0,
    },
  });
  viewer.addUpdate(() => sceneUI.render());
  viewer.addUpdate(({ time }) => {
    if (viewer.reducedMotion || pulseDots.length === 0 || mode !== "rack" || !viewer.visible) return;
    pulseDots.forEach((dot) => {
      const data = dot.userData;
      const t = (time * data.speed + data.offset) % 1;
      dot.position.copy(data.curve.getPointAt(t));
      const fade = Math.min(1, t / 0.08, (1 - t) / 0.08);
      dot.material.opacity = 0.18 + 0.72 * Math.max(0, fade);
      const pulseScale = 0.78 + 0.34 * Math.sin(t * Math.PI);
      dot.scale.setScalar(pulseScale);
    });
  });

  function markActiveView(name) {
    activeView = name;
    viewButtons.forEach((button) => {
      const active = button.dataset.view === name;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function applyCameraPreset(name) {
    if (transitioning || mode === "internals" || !CAMERA_PRESETS[name]) return;
    const view = rackView();
    const target = new THREE.Vector3(view.target[0], view.target[1], view.target[2]);
    const offset = CAMERA_PRESETS[name].offset;
    viewer.setAutoRotate(false);
    viewer.setView(
      [target.x + offset[0], target.y + offset[1], target.z + offset[2]],
      target,
      { duration: 720 },
    );
    markActiveView(name);
    setStatus(`${name.charAt(0).toUpperCase()}${name.slice(1)} view.`);
  }

  function applyRoleFilter(role, { announce = true } = {}) {
    if (mode === "internals") return;
    if (role !== "all" && !ROLE_FILTERS[role]) return;
    roleFilter = role;
    const ids = role === "all" ? null : ROLE_FILTERS[role];
    Object.entries(deviceGroups).forEach(([id, group]) => {
      group.visible = !ids || ids.includes(id);
    });
    viewer.setPickables(
      allRackPickables.filter((object) => !ids || ids.includes(object.userData.deviceId)),
    );
    roleButtons.forEach((button) => {
      const active = button.dataset.roleFilter === role;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (selectedDeviceId && ids && !ids.includes(selectedDeviceId)) {
      selectedDeviceId = null;
      deviceOrigin = null;
      panelView = "details";
      clearHover();
      viewer.clearSelect();
      viewer.setAutoRotate(false);
      viewer.resetView();
      markActiveView(null);
      renderUi();
    }
    if (announce) {
      const label = role === "all" ? "all devices" : `${role.toUpperCase()} devices`;
      setStatus(`Showing ${label}.`);
    }
  }

  function updateCameraFov() {
    if (mode === "internals") return;
    const { fov } = rackView();
    const minAspect = narrowQuery.matches ? 1 : 0.87;
    const aspect = viewportEl.clientWidth / viewportEl.clientHeight;
    viewer.camera.fov = isNativeFullscreen() || isExpanded()
      ? 2 * Math.atan(Math.tan(fov * Math.PI / 360) * Math.max(1, minAspect / aspect)) * 180 / Math.PI
      : fov;
    viewer.camera.updateProjectionMatrix();
  }

  narrowQuery.addEventListener("change", () => {
    const { defaultView, cameraTween, camera, controls } = viewer;
    const position = cameraTween?.toPosition ?? camera.position;
    const target = cameraTween?.toTarget ?? controls.target;
    const atDefault = position.distanceTo(defaultView.position) < 0.02 && target.distanceTo(defaultView.target) < 0.02;
    const { pos, target: nextTarget } = rackView();
    viewer.setDefaultView(pos, nextTarget);
    updateCameraFov();
    if (mode === "rack" && atDefault && !viewer.getAutoRotate()) viewer.resetView({ immediate: true });
    updateModeLabel();
  });


  function setStatus(message) {
    status.textContent = message;
  }

  const BRIEF = {
    chuwiaubox: [["CPU", "Ryzen 7 8745HS"], ["GPU", "Radeon 780M"], ["RAM", "48 GB DDR5"], ["Disk", "2× M.2 2280"], ["Net", "2× 2.5 GbE"], ["Power", "19 V, 120 W"]],
    orpi4: [["SoC", "Rockchip RK3399"], ["CPU", "2× A72 + 4× A53"], ["RAM", "4 GB LPDDR4"], ["Disk", "microSD and optional eMMC"], ["Net", "1× GbE"], ["Role", "K3s control"]],
    cwwk: [["CPU", "Core i3-N305"], ["RAM", "16 GB DDR5"], ["Storage", "128 GB NVMe boot SSD and 3 × 1 TB NVMe SSDs in RAID."], ["Net", "2× 2.5 GbE"], ["Services", "NFS, Garage"], ["Power", "12 V adapter via rear splitter"]],
    legion: [["CPU", "Ryzen 5 5600H"], ["GPU", "RTX 3060 6 GB"], ["RAM", "24 GB DDR4"], ["Disk", "2× M.2 NVMe"], ["Model", "82JU"], ["Role", "Ollama"]],
  };

  function specRows(specs, limit = specs.length) {
    return `<dl class="hw3d-specs">${specs.slice(0, limit).map(([term, value]) => (
      `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(value)}</dd></div>`
    )).join("")}</dl>`;
  }

  function sourceLinks(device) {
    if (!device.sources || device.sources.length === 0) return "";
    return `<div class="hw3d-sources">
      <span class="hw3d-sources__label">Sources</span>
      ${device.sources.map((source) => (
        `<a class="link-pill" href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.label)}</a>`
      )).join("")}
    </div>`;
  }

  function menuHtml() {
    if (mode === "internals") {
      const device = DEVICE_BY_ID[selectedDeviceId];
      const parts = device.internals.parts.map((part) => (
        `<button class="hw3d-nav__item ${part.id === selectedPartId ? "is-active" : ""}" type="button" data-part="${escapeHtml(part.id)}">
          <span>${escapeHtml(part.name)}</span>
        </button>`
      )).join("");
      return `${panelBackButton("device", "Device details")}
        <h2 tabindex="-1">Components</h2>
        <div class="hw3d-menu__head"><span>${escapeHtml(device.shortName)}</span><span>${device.internals.parts.length} parts</span></div>
        <div class="hw3d-nav__list">${parts}</div>`;
    }

    const groups = DEVICE_GROUPS.map((group) => {
      const buttons = group.ids.map((id) => {
        const device = DEVICE_BY_ID[id];
        return `<button class="hw3d-nav__item ${id === selectedDeviceId ? "is-active" : ""}" type="button" data-device="${escapeHtml(id)}">
          <span>${escapeHtml(device.shortName)}</span>
          ${device.internals ? `<span class="hw3d-nav__mark">teardown</span>` : ""}
        </button>`;
      }).join("");
      return `<p class="hw3d-nav__group">${escapeHtml(group.label)}</p><div class="hw3d-nav__list">${buttons}</div>`;
    }).join("");
    return `<h2 tabindex="-1">Hardware</h2>${groups}`;
  }

  function defaultPanelHtml() {
    return `<h2 tabindex="-1">Explore the rack</h2>
      <p class="hw3d-panel__lede">Choose a device in the scene or open Hardware. Seven device types have teardown views.</p>
      <div class="hw3d-kpis">
        <div><b>6U</b><span>rack</span></div>
        <div><b>${Object.keys(RACK_LAYOUT).length}</b><span>devices</span></div>
        <div><b>${TEARDOWN_COUNT}</b><span>teardowns</span></div>
      </div>
    `;
  }

  function devicePanelHtml(device) {
    const internalsButton = device.internals
      ? `<button class="hw3d-btn hw3d-btn--primary" type="button" data-action="internals" data-device="${escapeHtml(device.id)}">Open teardown</button>`
      : "";
    const brief = BRIEF[device.id] || device.specs;
    return `${panelBackButton("home", "Rack overview")}
      <p class="hw3d-panel__eyebrow">${escapeHtml(device.slot)} · ${escapeHtml(device.role)}</p>
      <h2 tabindex="-1">${escapeHtml(device.name)}</h2>
      ${internalsButton}
      ${figureHtml(deviceImage(device.id))}
      <p class="hw3d-panel__lede">${escapeHtml(device.summary)}</p>
      ${specRows(brief)}
      ${sourceLinks(device)}
    `;
  }

  function internalsPanelHtml(device, part) {
    if (part) {
      const steps = part.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
      return `${panelBackButton("parts", "Components")}
        <p class="hw3d-panel__eyebrow">${escapeHtml(device.shortName)} · Teardown</p>
        <h2 id="${panelId}-part" tabindex="-1">${escapeHtml(part.name)}</h2>
        <div class="hw3d-panel__block">
          <h3>Fastened with</h3>
          <p>${escapeHtml(part.fastener)}</p>
        </div>
        ${part.steps.length ? `<details class="hw3d-disclosure">
          <summary>Removal steps (${part.steps.length})</summary>
          ${part.caution ? `<div class="hw3d-caution"><strong>Watch out</strong><p>${escapeHtml(part.caution)}</p></div>` : ""}
          <ol class="hw3d-steps">${steps}</ol>
        </details>` : part.caution ? `<div class="hw3d-caution"><strong>Watch out</strong><p>${escapeHtml(part.caution)}</p></div>` : ""}
        <p class="hw3d-panel__lede">${escapeHtml(part.summary)}</p>
        ${specRows(part.specs.filter(([term]) => term !== "Fasteners"), 4)}
      `;
    }

    return `${panelBackButton("device", "Device details")}
      <p class="hw3d-panel__eyebrow">${escapeHtml(device.shortName)} · Teardown</p>
      <h2 tabindex="-1">Inside the machine</h2>
      ${figureHtml(deviceImage(device.id))}
      <p class="hw3d-panel__lede">${escapeHtml(device.internals.intro)}</p>
      ${device.internals.caution ? `<div class="hw3d-caution"><strong>Watch out</strong><p>${escapeHtml(device.internals.caution)}</p></div>` : ""}
      <div class="hw3d-kpis hw3d-kpis--two">
        <div><b>${device.internals.parts.length}</b><span>parts</span></div>
        <div><b>${device.sources?.length || 0}</b><span>sources</span></div>
      </div>
      ${sourceLinks(device)}
    `;
  }

  function updateScrollHint() {
    scrollHint.hidden = panelContent.scrollHeight - panelContent.scrollTop - panelContent.clientHeight <= 4;
  }

  function updateModeLabel() {
    const device = DEVICE_BY_ID[selectedDeviceId];
    const title = device?.shortName ?? `Rack · ${RACK.units}U`;
    modeLabel.firstElementChild.textContent = title;
    modeLabel.lastElementChild.hidden = mode !== "internals";
    modeLabel.title = mode === "internals" ? `${title} · Teardown` : title;
  }

  function focusPanelHeading() {
    panelBody.querySelector("h2")?.focus({ preventScroll: true });
  }

  function renderUi() {
    stageEl.classList.toggle("is-internals", mode === "internals");
    let body;
    if (panelView === "menu") {
      body = menuHtml();
    } else if (mode === "internals") {
      const device = DEVICE_BY_ID[selectedDeviceId];
      const part = selectedPartId
        ? device.internals.parts.find((item) => item.id === selectedPartId)
        : null;
      body = internalsPanelHtml(device, part);
    } else if (selectedDeviceId) {
      body = devicePanelHtml(DEVICE_BY_ID[selectedDeviceId]);
    } else {
      body = defaultPanelHtml();
    }
    meta.textContent = selectedDeviceId ? DEVICE_BY_ID[selectedDeviceId].name : "Rack overview";
    const activeTab = panelView === "menu" ? tabs[1] : tabs[0];
    const viewingPart = mode === "internals" && panelView === "details" && Boolean(selectedPartId);
    tabList.hidden = viewingPart;
    tabs[1].textContent = mode === "internals" ? "Components" : "Hardware";
    tabs.forEach((tab) => {
      tab.classList.toggle("is-active", tab === activeTab);
      tab.setAttribute("aria-selected", String(tab === activeTab));
      tab.tabIndex = tab === activeTab ? 0 : -1;
    });
    panelContent.setAttribute("role", viewingPart ? "region" : "tabpanel");
    panelContent.setAttribute("aria-labelledby", viewingPart ? `${panelId}-part` : activeTab.id);
    panelBody.innerHTML = body;
    panelContent.scrollTop = 0;
    footerHint.innerHTML = touch
      ? "<span>Drag to orbit · Pinch to zoom</span><span>Tap to inspect</span>"
      : selectedDeviceId
        ? "<span>Drag to orbit · Wheel zoom</span><span><b>Esc</b> back</span>"
        : "<span>Drag to orbit · Wheel zoom</span><span>Click to inspect</span>";
    const height = panelView === "menu" || mode === "internals" ? 520 : selectedDeviceId ? 500 : 354;
    sceneUI.setPanelOptions("detail", { height });
    updateModeLabel();
    updateScrollHint();
  }

  function selectDevice(deviceId, { origin = null, keyboard = false } = {}) {
    const device = DEVICE_BY_ID[deviceId];
    if (!device || transitioning) return;
    if (mode === "internals") {
      leaveInternals(false);
    }
    deviceOrigin = origin;
    mode = "rack";
    selectedDeviceId = deviceId;
    selectedPartId = null;
    panelView = "details";
    clearHover();
    viewer.clearSelect();
    const group = deviceId === "rack" ? rackGroup : deviceGroups[deviceId];
    markActiveView(null);
    if (group) {
      viewer.setSelectTarget(group, 0.5);
      if (device.kind === "sbc") {
        viewer.setView([18, 24, 46], [0, 18, 0], { duration: 650 });
      } else {
        const distanceScale = deviceId === "rack" ? 1.7 : 2.6;
        viewer.focusObject(group, { distanceScale, direction: [0.35, 0.6, 1.3] });
      }
    }
    renderUi();
    if (keyboard) focusPanelHeading();
    setStatus(`Selected ${device.name}`);
  }

  function changeView(view, options) {
    viewer.camera.fov = view.fov;
    viewer.camera.updateProjectionMatrix();
    viewer.setView(view.position, view.target, options);
  }

  function fitTeardown(points, direction, fov, fraction = 0.8) {
    const { left, right, top, bottom } = viewer.labels.safeArea();
    const { clientWidth: width, clientHeight: height } = viewportEl;
    const back = new THREE.Vector3(...direction).normalize();
    const across = new THREE.Vector3(0, 1, 0).cross(back).normalize();
    const up = back.clone().cross(across);
    const scale = 2 * Math.tan(fov * Math.PI / 360) / height;
    const fitAxis = (axis, start, end) => {
      // Each screen edge limits the camera's lateral offset as a function of distance.
      const center = (start + end) / 2;
      const half = (end - start) / 2 * fraction;
      const low = (center - half) * scale;
      const high = (center + half) * scale;
      let lower = -Infinity;
      let upper = Infinity;
      for (const point of points) {
        const coordinate = point.dot(axis);
        const depth = point.dot(back);
        lower = Math.max(lower, coordinate + high * depth);
        upper = Math.min(upper, coordinate + low * depth);
      }
      return { distance: (lower - upper) / (high - low), center: (distance) => (lower + upper - (low + high) * distance) / 2 };
    };
    const horizontal = fitAxis(across, left - width / 2, right - width / 2);
    const vertical = fitAxis(up, height / 2 - bottom, height / 2 - top);
    const distance = Math.max(6, horizontal.distance, vertical.distance);
    const target = across.multiplyScalar(horizontal.center(distance)).addScaledVector(up, vertical.center(distance));
    return { position: target.clone().addScaledVector(back, distance), target, fov };
  }

  function detailScreenFraction(deviceId) {
    const group = deviceGroups[deviceId];
    if (!group) return 0.8;
    const { left, right, top, bottom } = viewer.labels.safeArea();
    const { clientWidth: width, clientHeight: height } = viewportEl;
    viewer.camera.updateMatrixWorld();
    const projected = new THREE.Box3().setFromPoints(modelCorners(group).map((point) => point.project(viewer.camera)));
    const size = projected.getSize(new THREE.Vector3());
    return Math.max(0.12, Math.min(0.94, Math.max(size.x * width / (2 * (right - left)), size.y * height / (2 * (bottom - top)))));
  }

  function fadeScene(swap) {
    if (viewer.reducedMotion) return swap();
    const layers = [viewer.canvas, viewer.labels.el, viewer.labels.svg];
    const fade = (from, to) => layers.map((layer) => layer.animate([{ opacity: from }, { opacity: to }], {
      duration: FADE_HALF_MS, fill: "forwards", easing: "ease-in-out",
    }));
    const outgoing = fade(1, 0);
    outgoing[0].finished.then(() => {
      swap();
      const incoming = fade(0, 1);
      outgoing.forEach((animation) => animation.cancel());
      incoming[0].finished.then(() => incoming.forEach((animation) => animation.cancel()));
    });
  }

  function enterInternals(deviceId, { keyboard = false } = {}) {
    const device = DEVICE_BY_ID[deviceId];
    if (!device?.internals || mode === "internals" || transitioning) return;
    detailsView = {
      position: viewer.camera.position.clone(),
      target: viewer.controls.target.clone(),
      fov: viewer.camera.fov,
      fraction: detailScreenFraction(deviceId),
    };
    transitioning = true;
    viewer.cancelCameraTween();
    viewer.setAutoRotate(false);
    viewer.controls.enabled = false;
    const key = device.internals.key ?? deviceId;
    const entry = getInternalsEntry(key);
    const direction = INTERNALS_VIEW[key];
    fadeScene(() => {
      mode = "internals";
      selectedDeviceId = deviceId;
      selectedPartId = null;
      panelView = "details";
      currentInternals = entry;
      clearHover();
      viewer.clearSelect();
      viewer.showRoot("internals");
      viewer.setGridVisible(true);
      viewer.controls.minDistance = 6;
      viewer.controls.maxPolarAngle = Math.PI - 0.22;
      internalsCache.forEach((cached, id) => { cached.group.visible = id === key; });
      viewer.setPickables(entry.pickables);
      const { fov, fraction } = detailsView;
      fittedView = fitTeardown(entry.explodedCorners, direction, fov);
      changeView(fitTeardown(entry.assembledCorners, direction, fov, fraction), { immediate: true });
      changeView(fittedView, { duration: EXPLODE_MS });
      entry.exploder.play({ from: 0, to: 1, onComplete: () => {
        buildLabels(entry, device);
        if (selectedPartId) {
          viewer.setSelectTarget(entry.partsById.get(selectedPartId), 0.55);
          labels.forEach((label) => viewer.labels.setActive(label.handle, label.partId === selectedPartId));
        }
        transitioning = false;
        viewer.controls.enabled = true;
      } });
      renderUi();
      if (keyboard) focusPanelHeading();
      setStatus(`Opened the ${device.name} teardown. Select a component from Components.`);
    });
  }

  function leaveInternals(showDevice = true, restoreOrigin = true) {
    if (transitioning) return;
    if (mode === "internals" && showDevice) {
      transitioning = true;
      viewer.setAutoRotate(false);
      clearLabels();
      clearHover();
      viewer.clearSelect();
      const key = DEVICE_BY_ID[selectedDeviceId].internals.key ?? selectedDeviceId;
      changeView(fitTeardown(currentInternals.assembledCorners, INTERNALS_VIEW[key], detailsView.fov, detailsView.fraction), { duration: EXPLODE_MS });
      currentInternals.exploder.play({ from: currentInternals.exploder.progress, to: 0, onComplete: () => {
        fadeScene(() => showRack(true, restoreOrigin));
      } });
      return;
    }
    showRack(showDevice, restoreOrigin);
  }

  function showRack(showDevice, restoreOrigin) {
    const origin = restoreOrigin ? deviceOrigin : null;
    mode = "rack";
    selectedPartId = null;
    panelView = "details";
    viewer.showRoot("rack");
    viewer.setGridVisible(false);
    clearLabels();
    clearHover();
    viewer.clearSelect();
    currentInternals = null;
    fittedView = null;
    transitioning = false;
    viewer.controls.minDistance = viewer.options.controls.minDistance;
    viewer.controls.maxPolarAngle = viewer.options.controls.maxPolarAngle;
    viewer.controls.enabled = true;
    viewer.setPickables(allRackPickables);
    const device = selectedDeviceId ? DEVICE_BY_ID[selectedDeviceId] : null;
    if (device && showDevice) {
      const group = deviceGroups[device.id];
      if (group) viewer.setSelectTarget(group, 0.5);
      if (detailsView) changeView(detailsView, { immediate: true });
    } else {
      selectedDeviceId = null;
      deviceOrigin = null;
      viewer.setAutoRotate(false);
      updateCameraFov();
      viewer.resetView();
    }
    detailsView = null;
    renderUi();
    if (showDevice && device) {
      panelBody.querySelector('[data-action="internals"]')?.focus({ preventScroll: true });
    } else if (origin) {
      origin.focus({ preventScroll: true });
    } else {
      focusPanelHeading();
    }
    setStatus(showDevice && device ? `Back to ${device.name} details.` : "Back to the rack.");
  }

  function selectPart(partId, { keyboard = false } = {}) {
    if (mode !== "internals" || !currentInternals) return;
    const device = DEVICE_BY_ID[selectedDeviceId];
    const part = device.internals.parts.find((item) => item.id === partId);
    const partGroup = currentInternals.partsById.get(partId);
    if (!part || !partGroup) return;
    selectedPartId = partId;
    panelView = "details";
    clearHover();
    viewer.setSelectTarget(partGroup, 0.55);
    labels.forEach((label) => {
      viewer.labels.setActive(label.handle, label.partId === partId);
    });
    renderUi();
    if (keyboard) focusPanelHeading();
    setStatus(`${part.name}. ${part.fastener}`);
  }

  function showComponents({ restoreFocus = false } = {}) {
    const partId = selectedPartId;
    selectedPartId = null;
    clearHover();
    viewer.clearSelect();
    labels.forEach((label) => viewer.labels.setActive(label.handle, false));
    panelView = "menu";
    renderUi();
    if (!restoreFocus) return;
    if (partId) panelBody.querySelector(`[data-part="${partId}"]`)?.focus();
    else focusPanelHeading();
  }

  function getInternalsEntry(deviceId) {
    if (internalsCache.has(deviceId)) {
      const cached = internalsCache.get(deviceId);
      if (cached.built) return cached;
    }
    const layout = INTERNALS_LAYOUT[deviceId];
    if (!layout) return null;
    const group = new THREE.Group();
    const parts = [];
    const partsById = new Map();
    const pickablesForEntry = [];

    layout.forEach((config) => {
      const partGroup = buildPartMesh(config);
      partGroup.position.set(...config.pos);
      partGroup.userData.partId = config.id;
      partGroup.userData.assembled = new THREE.Vector3(...config.pos);
      partGroup.userData.exploded = new THREE.Vector3(...config.exploded);
      partGroup.userData.explodedRotation = config.explodedRotation;
      partGroup.traverse((object) => {
        if (object.isMesh) {
          object.userData.partId = config.id;
          pickablesForEntry.push(object);
        }
      });
      group.add(partGroup);
      parts.push(partGroup);
      partsById.set(config.id, partGroup);
    });

    const entry = {
      group,
      parts,
      partsById,
      pickables: pickablesForEntry,
      built: true,
    };
    entry.exploder = viewer.createExploder(
      parts.map((part) => ({
        object: part,
        assembled: part.userData.assembled,
        exploded: part.userData.exploded,
        explodedRotation: part.userData.explodedRotation,
      })),
      { duration: EXPLODE_MS, easing: easeInOutCubic },
    );
    internalsRoot.add(group);
    entry.assembledCorners = modelCorners(group);
    entry.exploder.set(1);
    entry.explodedCorners = modelCorners(group);
    entry.exploder.set(0);
    internalsCache.set(deviceId, entry);
    return entry;
  }

  function buildLabels(entry, device) {
    clearLabels();
    const key = device.internals.key ?? device.id;
    const layout = INTERNALS_LAYOUT[key];
    if (!layout) return;
    layout.forEach((config) => {
      const part = device.internals.parts.find((item) => item.id === config.id);
      if (!part) return;
      const handle = viewer.labels.add({
        object: entry.partsById.get(config.id),
        text: part.label,
        anchor: config.labelAnchor,
        offset: config.labelScreen ?? config.labelNarrow ?? false,
        narrowOffset: config.labelNarrow,
      });
      labels.push({ partId: config.id, handle });
    });
  }

  function clearLabels() {
    viewer.labels.clear();
    labels = [];
  }

  function positionTooltip(event, hit) {
    if (!hit || !event || event.pointerType === "touch") {
      tooltip.classList.remove("is-visible");
      return;
    }
    const rect = viewportEl.getBoundingClientRect();
    const { width, height } = tooltip.getBoundingClientRect();
    const left = Math.min(event.clientX - rect.left + 16, viewportEl.clientWidth - width - 8);
    const top = Math.min(event.clientY - rect.top + 16, viewportEl.clientHeight - height - 8);
    tooltip.style.left = `${Math.max(8, left)}px`;
    tooltip.style.top = `${Math.max(8, top)}px`;
    tooltip.classList.add("is-visible");
  }

  function clearHover() {
    hoveredKey = null;
    viewer.clearHover();
    tooltip.classList.remove("is-visible");
  }

  function updateSpinButton() {
    const button = viewportEl.querySelector('[data-action="spin"]');
    const on = viewer.getAutoRotate();
    button.classList.toggle("is-on", on);
    button.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function handleUiClick(event) {
    const button = event.target.closest("[data-device], [data-part], [data-action]");
    if (!button) return;
    const action = button.dataset.action;
    const keyboard = event.detail === 0;
    if (action === "tab-menu" || action === "tab-details") {
      panelView = action === "tab-menu" ? "menu" : "details";
      renderUi();
      return;
    }
    if (action === "home") {
      leaveInternals(false, false);
      return;
    }
    if (action === "parts") {
      showComponents({ restoreFocus: true });
      return;
    }
    if (action === "internals") {
      enterInternals(button.dataset.device || selectedDeviceId, { keyboard });
      return;
    }
    if (action === "device") {
      leaveInternals(true);
      return;
    }
    if (button.dataset.device) {
      selectDevice(button.dataset.device, { origin: tabs[1], keyboard });
      return;
    }
    if (button.dataset.part) {
      selectPart(button.dataset.part, { keyboard });
    }
  }

  panelEl.addEventListener("click", handleUiClick);
  tabList.addEventListener("keydown", (event) => {
    const index = tabs.indexOf(event.target);
    if (index < 0 || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs[1] : tabs[1 - index];
    tabs.forEach((tab) => { tab.tabIndex = tab === next ? 0 : -1; });
    next.focus({ preventScroll: true });
  });
  panelContent.addEventListener("scroll", updateScrollHint);
  const scrollObserver = new ResizeObserver(updateScrollHint);
  scrollObserver.observe(panelContent);
  scrollObserver.observe(panelBody);
  viewer.on("destroy", () => scrollObserver.disconnect());
  viewer.on("hover", ({ object, event, dragging }) => {
    if (transitioning) return;
    if (dragging) {
      clearHover();
      return;
    }
    const key = object ? (mode === "internals" ? object.userData.partId : object.userData.deviceId) : null;
    if (key === hoveredKey) {
      if (object) positionTooltip(event, object);
      return;
    }
    hoveredKey = key;
    if (!key) {
      clearHover();
      return;
    }
    if (mode === "internals") {
      const partGroup = currentInternals.partsById.get(key);
      viewer.setHoverTarget(partGroup, 0.5);
      const device = DEVICE_BY_ID[selectedDeviceId];
      const part = device.internals.parts.find((item) => item.id === key);
      tooltip.textContent = part ? part.name : "";
    } else {
      const group = key === "rack" ? rackGroup : deviceGroups[key];
      viewer.setHoverTarget(group, 0.5);
      const device = DEVICE_BY_ID[key];
      tooltip.textContent = device ? device.shortName : "";
    }
    positionTooltip(event, object);
  });

  viewer.on("click", ({ object }) => {
    if (transitioning) return;
    if (!object) {
      if (mode === "internals" && selectedPartId) {
        showComponents();
      }
      return;
    }
    if (mode === "internals") {
      selectPart(object.userData.partId);
    } else {
      selectDevice(object.userData.deviceId, { origin: viewer.canvas });
    }
  });

  function handleEscape() {
    if (mode === "internals") {
      if (panelView === "details" && selectedPartId) showComponents({ restoreFocus: true });
      else leaveInternals(true);
      return;
    }
    if (selectedDeviceId) {
      leaveInternals(false);
    }
  }

  viewer.on("escape", () => {
    if (!isNativeFullscreen()) handleEscape();
  });

  function handleDocumentEscape(event) {
    if (event.key !== "Escape" || isNativeFullscreen()) return;
    if (isExpanded()) {
      event.preventDefault();
      event.stopPropagation();
      setExpanded(false);
      fullscreenButton.focus({ preventScroll: true });
      return;
    }
    if (event.target === viewer.canvas) return;
    if (!root.contains(event.target) && event.target !== document.body) return;
    if (mode !== "internals" && !selectedDeviceId) return;
    event.preventDefault();
    handleEscape();
  }

  function syncFullscreen() {
    const active = isNativeFullscreen() || isExpanded();
    const label = active ? "Exit fullscreen" : "Enter fullscreen";
    fullscreenButton.setAttribute("aria-label", label);
    fullscreenButton.setAttribute("aria-pressed", String(active));
    fullscreenButton.title = label;
    fullscreenButton.querySelector("path").setAttribute("d", active ? fullscreenPaths.exit : fullscreenPaths.enter);
    sceneUI.resize();
    viewer.resize();
    sceneUI.render();
  }

  function setExpanded(expanded) {
    stageEl.classList.toggle("is-expanded", expanded);
    document.body.classList.toggle("hw3d-scroll-lock", expanded);
    syncFullscreen();
  }

  async function toggleFullscreen() {
    if (fullscreenPending) return;
    fullscreenPending = true;
    try {
      if (isNativeFullscreen()) await document.exitFullscreen();
      else if (isExpanded()) setExpanded(false);
      else if (document.fullscreenEnabled && stageEl.requestFullscreen) await stageEl.requestFullscreen();
      else setExpanded(true);
    } catch {
      if (!isNativeFullscreen() && stageEl.isConnected) setExpanded(true);
    } finally {
      fullscreenPending = false;
    }
  }

  document.addEventListener("keydown", handleDocumentEscape, true);
  stageEl.addEventListener("fullscreenchange", syncFullscreen);
  viewer.on("destroy", () => {
    document.removeEventListener("keydown", handleDocumentEscape, true);
    stageEl.removeEventListener("fullscreenchange", syncFullscreen);
    if (isExpanded()) {
      stageEl.classList.remove("is-expanded");
      document.body.classList.remove("hw3d-scroll-lock");
    }
    sceneUI.destroy();
  });

  viewer.on("autorotate", updateSpinButton);
  viewer.on("ready", () => {
    loading.classList.add("is-hidden");
    setTimeout(() => loading.remove(), 500);
  });

  function resetView() {
    if (transitioning) return;
    markActiveView(null);
    viewer.setAutoRotate(false);
    if (mode === "internals") {
      const key = DEVICE_BY_ID[selectedDeviceId].internals.key ?? selectedDeviceId;
      fittedView = fitTeardown(currentInternals.explodedCorners, INTERNALS_VIEW[key], viewer.camera.fov);
      changeView(fittedView, { immediate: true });
    } else {
      viewer.resetView({ immediate: true });
    }
  }

  viewer.on("resize", () => {
    if (!transitioning && fittedView && viewer.camera.position.distanceTo(fittedView.position) < 0.02
      && viewer.controls.target.distanceTo(fittedView.target) < 0.02) resetView();
  });

  viewportEl.querySelector(".hw3d__tools").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    if (button.dataset.action === "reset") resetView();
    if (button.dataset.action === "home") leaveInternals(false, false);
    if (button.dataset.action === "fullscreen") toggleFullscreen();
    if (button.dataset.action === "spin") {
      viewer.setAutoRotate(!viewer.getAutoRotate());
    }
  });

  viewportEl.querySelector(".hw3d__views").addEventListener("click", (event) => {
    const button = event.target.closest("[data-view]");
    if (button) applyCameraPreset(button.dataset.view);
  });

  viewportEl.querySelector(".hw3d__roles").addEventListener("click", (event) => {
    const button = event.target.closest("[data-role-filter]");
    if (button) applyRoleFilter(button.dataset.roleFilter);
  });

  viewer.canvas.addEventListener("pointerdown", () => markActiveView(null));

  updateSpinButton();
  syncFullscreen();
  renderUi();
  applyRoleFilter("all", { announce: false });

  root.hw3dViewer = {
    stage: viewer,
    ui: sceneUI,
    selectDevice,
    enterInternals,
    exitInternals: () => leaveInternals(true),
    selectPart,
    reset: resetView,
    get mode() {
      return mode;
    },
    getDeviceScreenPosition(deviceId) {
      const group = deviceId === "rack" ? rackGroup : deviceGroups[deviceId];
      if (!group) return null;
      const bounds = new THREE.Box3().setFromObject(group);
      const center = bounds.getCenter(new THREE.Vector3()).project(viewer.camera);
      const rect = viewer.canvas.getBoundingClientRect();
      return {
        x: (center.x * 0.5 + 0.5) * rect.width + rect.left,
        y: (-center.y * 0.5 + 0.5) * rect.height + rect.top,
      };
    },
    getPartScreenPosition(partId) {
      if (!currentInternals) return null;
      const part = currentInternals.partsById.get(partId);
      if (!part) return null;
      const bounds = new THREE.Box3().setFromObject(part);
      const center = bounds.getCenter(new THREE.Vector3()).project(viewer.camera);
      const rect = viewer.canvas.getBoundingClientRect();
      return {
        x: (center.x * 0.5 + 0.5) * rect.width + rect.left,
        y: (-center.y * 0.5 + 0.5) * rect.height + rect.top,
      };
    },
  };
}
