import * as THREE from "./three.js";
import { OrbitControls } from "./three.js";
import { easeInOutCubic, easeOutCubic } from "./easing.js";

const SVG_NS = "http://www.w3.org/2000/svg";

const DEFAULTS = {
  camera: {
    fov: 34,
    near: 0.1,
    far: 400,
    position: [0, 20, 50],
    target: [0, 0, 0],
  },
  controls: {
    enableDamping: true,
    dampingFactor: 0.075,
    enablePan: false,
    minDistance: 1,
    maxDistance: 200,
    minPolarAngle: 0.1,
    maxPolarAngle: Math.PI / 2 - 0.025,
    autoRotate: false,
    autoRotateSpeed: 0.55,
    stopAutoRotateOnInteract: true,
  },
  renderer: {
    antialias: true,
    alpha: true,
    pixelRatio: null,
    shadows: true,
    toneMapping: "aces",
    exposure: 1.08,
  },
  lights: [],
  ground: null,
  grid: null,
  selection: {
    color: 0xa3cf7a,
    hoverOpacity: 0.7,
    selectOpacity: 1,
    padding: 0.35,
  },
  theme: {
    accent: "#A3CF7A",
    accentSoft: "rgba(163,207,122,0.16)",
    onAccent: "#0E1116",
    surface: "rgba(14,17,22,0.82)",
    text: "#F4F2EC",
    muted: "rgba(244,242,236,0.58)",
    line: "rgba(163,207,122,0.36)",
  },
  ariaLabel: "Interactive 3D scene",
  reducedMotion: null,
};

const TONE_MAPPINGS = {
  none: THREE.NoToneMapping,
  linear: THREE.LinearToneMapping,
  reinhard: THREE.ReinhardToneMapping,
  cineon: THREE.CineonToneMapping,
  aces: THREE.ACESFilmicToneMapping,
  agx: THREE.AgXToneMapping,
  neutral: THREE.NeutralToneMapping,
};

function mergeOptions(base, override) {
  const result = { ...base, ...override };
  ["camera", "controls", "renderer", "selection", "theme"].forEach((key) => {
    result[key] = { ...base[key], ...(override[key] || {}) };
  });
  return result;
}

function toVector(value) {
  return value && value.isVector3 ? value.clone() : new THREE.Vector3(...value);
}

function isVisibleInScene(object) {
  let current = object;
  while (current) {
    if (!current.visible) return false;
    current = current.parent;
  }
  return true;
}

/**
 * A reusable orbitable 3D stage.
 *
 * Ownership: the stage creates the canvas, the label/leader overlay and the
 * render loop. The host page owns the container's size and background, and
 * builds whatever scene graph it wants to show.
 */
export class Stage {
  constructor(container, options = {}) {
    this.container = container;
    this.options = mergeOptions(DEFAULTS, options);
    this.reducedMotion = this.options.reducedMotion ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.handlers = new Map();
    this.updates = new Set();
    this.roots = new Map();
    this.activeRoot = null;
    this.pickables = [];
    this.cameraTween = null;
    this.ready = false;
    this.visible = true;
    this.pageVisible = !document.hidden;
    this.pointerStart = { x: 0, y: 0, dragging: false };
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    container.classList.add("viewer");
    this.setTheme(this.options.theme);

    this.canvas = document.createElement("canvas");
    this.canvas.className = "viewer-canvas";
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute("role", "application");
    this.canvas.setAttribute("aria-label", this.options.ariaLabel);
    container.prepend(this.canvas);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      this.options.camera.fov,
      1,
      this.options.camera.near,
      this.options.camera.far,
    );
    this.camera.position.copy(toVector(this.options.camera.position));

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: this.options.renderer.antialias,
      alpha: this.options.renderer.alpha,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(
      this.options.renderer.pixelRatio ?? Math.min(window.devicePixelRatio || 1, 2),
    );
    this.renderer.setClearAlpha(0);
    this.renderer.shadowMap.enabled = this.options.renderer.shadows;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = TONE_MAPPINGS[this.options.renderer.toneMapping] ?? THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.options.renderer.exposure;

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.copy(toVector(this.options.camera.target));
    Object.assign(this.controls, this.options.controls);
    this.controls.cursorStyle = "grab";
    this.controls.update();

    this.defaultView = {
      position: this.camera.position.clone(),
      target: this.controls.target.clone(),
    };

    this.options.lights.forEach((light) => this.addLight(light));
    this.buildGround(this.options.ground);
    this.buildGrid(this.options.grid);

    this.hoverBox = this.makeSelectionBox(this.options.selection.hoverOpacity);
    this.selectBox = this.makeSelectionBox(this.options.selection.selectOpacity);
    this.scene.add(this.hoverBox, this.selectBox);

    this.labels = new LabelLayer(this);

    this.bindEvents();
    this.observe();
    this.resize();
    this.lastTime = performance.now();
    this.animate = this.animate.bind(this);
    this.raf = requestAnimationFrame(this.animate);
  }

  on(event, handler) {
    if (!this.handlers.has(event)) this.handlers.set(event, new Set());
    this.handlers.get(event).add(handler);
    return () => this.off(event, handler);
  }

  off(event, handler) {
    this.handlers.get(event)?.delete(handler);
  }

  emit(event, payload) {
    this.handlers.get(event)?.forEach((handler) => handler(payload));
  }

  setTheme(theme) {
    this.theme = { ...this.theme, ...theme };
    const vars = {
      "--viewer-accent": this.theme.accent,
      "--viewer-accent-soft": this.theme.accentSoft,
      "--viewer-on-accent": this.theme.onAccent,
      "--viewer-surface": this.theme.surface,
      "--viewer-text": this.theme.text,
      "--viewer-muted": this.theme.muted,
      "--viewer-line": this.theme.line,
    };
    Object.entries(vars).forEach(([name, value]) => {
      this.container.style.setProperty(name, value);
    });
    if (this.selectBox) {
      this.hoverBox.material.color.set(this.options.selection.color);
      this.selectBox.material.color.set(this.options.selection.color);
    }
  }

  addLight(config) {
    let light;
    switch (config.type) {
      case "hemisphere":
        light = new THREE.HemisphereLight(config.sky ?? 0xffffff, config.ground ?? 0x000000, config.intensity ?? 1);
        break;
      case "ambient":
        light = new THREE.AmbientLight(config.color ?? 0xffffff, config.intensity ?? 1);
        break;
      case "point":
        light = new THREE.PointLight(config.color ?? 0xffffff, config.intensity ?? 1, config.distance, config.decay);
        light.position.set(...(config.position ?? [0, 10, 0]));
        break;
      case "directional":
      default:
        light = new THREE.DirectionalLight(config.color ?? 0xffffff, config.intensity ?? 1);
        light.position.set(...(config.position ?? [10, 20, 10]));
        if (config.target) light.target.position.set(...config.target);
        break;
    }
    if (config.castShadow && light.shadow) {
      light.castShadow = true;
      light.shadow.mapSize.set(config.shadow?.mapSize ?? 2048, config.shadow?.mapSize ?? 2048);
      const shadowCamera = light.shadow.camera;
      shadowCamera.left = config.shadow?.left ?? -50;
      shadowCamera.right = config.shadow?.right ?? 50;
      shadowCamera.top = config.shadow?.top ?? 50;
      shadowCamera.bottom = config.shadow?.bottom ?? -50;
      shadowCamera.near = config.shadow?.near ?? 1;
      shadowCamera.far = config.shadow?.far ?? 200;
      shadowCamera.updateProjectionMatrix();
      light.shadow.bias = config.shadow?.bias ?? -0.0007;
    }
    this.scene.add(light);
    if (config.target) this.scene.add(light.target);
    return light;
  }

  buildGround(config) {
    if (!config) return;
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(config.radius ?? 50, 64),
      new THREE.ShadowMaterial({
        color: config.color ?? 0x000000,
        opacity: config.opacity ?? 0.4,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = config.y ?? 0;
    ground.receiveShadow = true;
    this.scene.add(ground);
    this.ground = ground;
  }

  buildGrid(config) {
    if (!config) return;
    this.grid = new THREE.GridHelper(
      config.size ?? 50,
      config.divisions ?? 25,
      config.colors?.[0] ?? 0x31452a,
      config.colors?.[1] ?? 0x1b2716,
    );
    this.grid.position.y = config.y ?? 0;
    this.grid.material.transparent = true;
    this.grid.material.opacity = config.opacity ?? 0.45;
    this.grid.visible = config.visible ?? false;
    this.scene.add(this.grid);
  }

  setGridVisible(visible) {
    if (this.grid) this.grid.visible = visible;
  }

  addRoot(name, object, { visible = false } = {}) {
    this.roots.set(name, object);
    object.visible = visible;
    this.scene.add(object);
    if (visible) this.activeRoot = name;
    return object;
  }

  showRoot(name) {
    const target = this.roots.get(name);
    if (!target) return null;
    this.roots.forEach((root, key) => {
      root.visible = key === name;
    });
    this.activeRoot = name;
    return target;
  }

  getRoot(name) {
    return this.roots.get(name);
  }

  setPickables(objects) {
    this.pickables = [];
    const add = (object) => {
      if (object.isMesh) this.pickables.push(object);
      else object.traverse((child) => { if (child.isMesh) this.pickables.push(child); });
    };
    objects.forEach(add);
  }

  makeSelectionBox(opacity) {
    const geometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    const material = new THREE.LineBasicMaterial({
      color: this.options.selection.color,
      transparent: true,
      opacity,
      depthTest: false,
    });
    const box = new THREE.LineSegments(geometry, material);
    box.renderOrder = 5;
    box.visible = false;
    return box;
  }

  fitBox(box, object, padding = this.options.selection.padding) {
    if (!object) {
      box.visible = false;
      return;
    }
    const bounds = new THREE.Box3().setFromObject(object);
    if (bounds.isEmpty()) {
      box.visible = false;
      return;
    }
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    box.position.copy(center);
    box.scale.set(size.x + padding, size.y + padding, size.z + padding);
    box.visible = true;
  }

  setHoverTarget(object, padding) {
    this.fitBox(this.hoverBox, object, padding);
  }

  setSelectTarget(object, padding) {
    this.fitBox(this.selectBox, object, padding);
  }

  clearHover() {
    this.hoverBox.visible = false;
  }

  clearSelect() {
    this.selectBox.visible = false;
  }

  setView(position, target, { immediate = false, duration = 650 } = {}) {
    const nextPosition = toVector(position);
    const nextTarget = toVector(target);
    if (immediate || this.reducedMotion) {
      this.cancelCameraTween();
      const damping = this.controls.enableDamping;
      this.controls.enableDamping = false;
      this.controls.update();
      this.controls.enableDamping = damping;
      this.camera.position.copy(nextPosition);
      this.controls.target.copy(nextTarget);
      this.controls.update();
      return;
    }
    this.cameraTween = {
      fromPosition: this.camera.position.clone(),
      toPosition: nextPosition,
      fromTarget: this.controls.target.clone(),
      toTarget: nextTarget,
      startTime: performance.now(),
      duration,
    };
    this.controls.enabled = false;
  }

  cancelCameraTween() {
    if (!this.cameraTween) return;
    this.cameraTween = null;
    this.controls.enabled = true;
  }

  setDefaultView(position, target) {
    this.defaultView = {
      position: toVector(position),
      target: toVector(target),
    };
  }

  resetView(options) {
    this.setView(this.defaultView.position, this.defaultView.target, options);
  }

  focusObject(object, {
    padding = this.options.selection.padding,
    direction = [1, 0.72, 1.1],
    distanceScale = 1.9,
    duration = 650,
  } = {}) {
    if (!object) return;
    const bounds = new THREE.Box3().setFromObject(object);
    if (bounds.isEmpty()) return;
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const radius = Math.max(size.x, size.y, size.z) * 1.15 + padding;
    const offset = new THREE.Vector3(...direction).normalize().multiplyScalar(radius * distanceScale);
    this.setView(center.clone().add(offset), center, { duration });
  }

  setAutoRotate(value) {
    this.controls.autoRotate = Boolean(value);
    this.emit("autorotate", this.controls.autoRotate);
  }

  getAutoRotate() {
    return this.controls.autoRotate;
  }

  addUpdate(update) {
    this.updates.add(update);
    return () => this.updates.delete(update);
  }

  createExploder(parts, options = {}) {
    return new Exploder(this, parts, options);
  }

  getPointer(event) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    return this.pointer;
  }

  pick(event) {
    this.raycaster.setFromCamera(this.getPointer(event), this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, false);
    const hit = hits.find((entry) => isVisibleInScene(entry.object));
    return hit ? hit.object : null;
  }

  bindEvents() {
    this.boundPointerDown = (event) => this.handlePointerDown(event);
    this.boundPointerUp = (event) => this.handlePointerUp(event);
    this.boundPointerMove = (event) => this.handlePointerMove(event);
    this.boundPointerLeave = () => this.handlePointerLeave();
    this.boundKeyDown = (event) => this.handleKeyDown(event);
    this.boundVisibility = () => { this.pageVisible = !document.hidden; };

    this.canvas.addEventListener("pointerdown", this.boundPointerDown);
    this.canvas.addEventListener("pointerup", this.boundPointerUp);
    this.canvas.addEventListener("pointermove", this.boundPointerMove);
    this.canvas.addEventListener("pointerleave", this.boundPointerLeave);
    this.canvas.addEventListener("keydown", this.boundKeyDown);
    document.addEventListener("visibilitychange", this.boundVisibility);
  }

  handlePointerDown(event) {
    this.pointerStart.x = event.clientX;
    this.pointerStart.y = event.clientY;
    this.pointerStart.dragging = true;
    this.cancelCameraTween();
    if (this.controls.autoRotate && this.options.controls.stopAutoRotateOnInteract) {
      this.controls.autoRotate = false;
      this.emit("autorotate", false);
    }
  }

  handlePointerUp(event) {
    if (!this.pointerStart.dragging) return;
    this.pointerStart.dragging = false;
    const dx = event.clientX - this.pointerStart.x;
    const dy = event.clientY - this.pointerStart.y;
    if (Math.hypot(dx, dy) < 7) {
      this.emit("click", { object: this.pick(event), event });
    }
  }

  handlePointerMove(event) {
    if (this.pointerStart.dragging) {
      this.emit("hover", { object: null, event, dragging: true });
      return;
    }
    this.emit("hover", { object: this.pick(event), event });
  }

  handlePointerLeave() {
    this.pointerStart.dragging = false;
    this.emit("hover", { object: null, event: null });
  }

  handleKeyDown(event) {
    if (event.key === "Escape") {
      this.emit("escape");
      return;
    }
    const zoom = event.key === "+" ? 0.9 : ["-", "−"].includes(event.key) ? 1 / 0.9 : 1;
    if (zoom === 1 && !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    this.cancelCameraTween();
    const offset = this.camera.position.clone().sub(this.controls.target);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.radius = Math.max(this.controls.minDistance, Math.min(this.controls.maxDistance, spherical.radius * zoom));
    if (event.key === "ArrowLeft") spherical.theta -= 0.12;
    if (event.key === "ArrowRight") spherical.theta += 0.12;
    if (event.key === "ArrowUp") spherical.phi = Math.max(0.25, spherical.phi - 0.09);
    if (event.key === "ArrowDown") spherical.phi += 0.09;
    this.camera.position.copy(this.controls.target).add(new THREE.Vector3().setFromSpherical(spherical));
    this.controls.update();
  }

  observe() {
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);

    this.intersectionObserver = new IntersectionObserver((entries) => {
      this.visible = entries.some((entry) => entry.isIntersecting);
    }, { threshold: 0.01 });
    this.intersectionObserver.observe(this.container);
  }

  resize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.emit("resize");
  }

  animate(time) {
    this.raf = requestAnimationFrame(this.animate);
    const delta = Math.min(64, time - this.lastTime);
    this.lastTime = time;

    if (this.cameraTween) {
      const t = Math.min(1, (time - this.cameraTween.startTime) / this.cameraTween.duration);
      const eased = easeInOutCubic(t);
      this.camera.position.lerpVectors(this.cameraTween.fromPosition, this.cameraTween.toPosition, eased);
      this.controls.target.lerpVectors(this.cameraTween.fromTarget, this.cameraTween.toTarget, eased);
      if (t >= 1) {
        this.cameraTween = null;
        this.controls.enabled = true;
      }
    }

    this.updates.forEach((update) => update({ time, delta }));
    if (this.controls.enabled || this.cameraTween) this.controls.update();
    this.camera.updateMatrixWorld();

    this.labels.update();

    if (this.visible && this.pageVisible) {
      this.renderer.render(this.scene, this.camera);
      if (!this.ready) {
        this.ready = true;
        this.emit("ready");
      }
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.resizeObserver?.disconnect();
    this.intersectionObserver?.disconnect();
    this.canvas.removeEventListener("pointerdown", this.boundPointerDown);
    this.canvas.removeEventListener("pointerup", this.boundPointerUp);
    this.canvas.removeEventListener("pointermove", this.boundPointerMove);
    this.canvas.removeEventListener("pointerleave", this.boundPointerLeave);
    this.canvas.removeEventListener("keydown", this.boundKeyDown);
    document.removeEventListener("visibilitychange", this.boundVisibility);
    this.controls.dispose();
    this.labels.destroy();
    this.canvas.remove();
    this.renderer.dispose();
    this.emit("destroy");
  }
}

class LabelLayer {
  constructor(stage) {
    this.stage = stage;
    this.labels = [];
    this.narrowQuery = window.matchMedia("(max-width: 640px)");
    this.el = document.createElement("div");
    this.el.className = "viewer-labels";
    this.el.setAttribute("aria-hidden", "true");
    this.svg = document.createElementNS(SVG_NS, "svg");
    this.svg.classList.add("viewer-lines");
    this.svg.setAttribute("aria-hidden", "true");
    stage.container.append(this.el, this.svg);
  }

  add({ object, text, anchor, offset = [0, -26], narrowOffset, active = false }) {
    const element = document.createElement("span");
    element.className = "viewer-label";
    const dot = document.createElement("span");
    dot.className = "viewer-label__dot";
    const textElement = document.createElement("span");
    textElement.className = "viewer-label__text";
    textElement.textContent = text;
    element.append(dot, textElement);
    this.el.appendChild(element);

    const line = document.createElementNS(SVG_NS, "line");
    line.classList.add("viewer-line");
    this.svg.appendChild(line);

    const label = { object, element, textElement, line, anchor, offset, narrowOffset, active: Boolean(active) };
    this.labels.push(label);
    this.setActive(label, label.active);
    return label;
  }

  setActive(label, active) {
    label.active = Boolean(active);
    label.element.classList.toggle("is-active", label.active);
  }

  clear() {
    this.labels.forEach((label) => {
      label.element.remove();
      label.line.remove();
    });
    this.labels = [];
  }

  update() {
    if (this.labels.length === 0) return;
    const width = this.stage.container.clientWidth;
    const height = this.stage.container.clientHeight;
    const safe = this.safeArea();
    const narrow = this.narrowQuery.matches;
    const projected = new THREE.Vector3();
    const placed = [];
    const gap = 8;
    const labels = this.labels.flatMap((label) => {
      const offset = narrow ? label.narrowOffset : label.offset;
      if (label.active || offset) return [{ label, offset, halfWidth: label.textElement.offsetWidth / 2, halfHeight: label.textElement.offsetHeight / 2 }];
      this.hide(label);
      return [];
    }).sort((a, b) => Number(b.label.active) - Number(a.label.active));
    labels.forEach(({ label, offset, halfWidth, halfHeight }) => {
      projected.set(...(label.anchor ?? [0, 0, 0]));
      label.object.localToWorld(projected);
      projected.project(this.stage.camera);
      if (projected.z > 1 || projected.z < -1) {
        this.hide(label);
        return;
      }
      const x = (projected.x * 0.5 + 0.5) * width;
      const y = (-projected.y * 0.5 + 0.5) * height;
      if (x < -80 || x > width + 80 || y < -60 || y > height + 60) {
        this.hide(label);
        return;
      }
      const [dx, dy] = offset || [0, -26];
      const textX = Math.max(safe.left + halfWidth, Math.min(safe.right - halfWidth, x + dx));
      const minY = safe.top + halfHeight;
      const maxY = safe.bottom - halfHeight;
      const idealY = Math.max(minY, Math.min(maxY, y + dy));
      const nearby = placed.filter((box) => Math.abs(box.x - textX) < box.halfWidth + halfWidth + gap);
      const candidates = [idealY, minY, maxY];
      for (const box of nearby) {
        const clearance = box.halfHeight + halfHeight + gap;
        candidates.push(box.y - clearance, box.y + clearance);
      }
      candidates.sort((a, b) => Math.abs(a - idealY) - Math.abs(b - idealY));
      const textY = candidates.find((candidate) => candidate >= minY && candidate <= maxY
        && nearby.every((box) => Math.abs(box.y - candidate) >= box.halfHeight + halfHeight + gap - 0.001));
      if (textY === undefined) return this.hide(label);
      placed.push({ x: textX, y: textY, halfWidth, halfHeight });
      label.element.style.left = `${x}px`;
      label.element.style.top = `${y}px`;
      label.textElement.style.left = `${textX - x}px`;
      label.textElement.style.top = `${textY - y}px`;
      label.line.setAttribute("x1", x.toFixed(1));
      label.line.setAttribute("y1", y.toFixed(1));
      label.line.setAttribute("x2", textX.toFixed(1));
      label.line.setAttribute("y2", textY.toFixed(1));
      label.element.classList.add("is-visible");
      label.line.classList.add("is-visible");
    });
  }

  safeArea() {
    const { clientWidth: width, clientHeight: height } = this.stage.container;
    const narrow = this.narrowQuery.matches;
    const side = narrow ? 16 : 32;
    return { left: side, right: width - side, top: 56, bottom: height - (narrow ? 20 : 32) };
  }

  hide(label) {
    label.element.classList.remove("is-visible");
    label.line.classList.remove("is-visible");
  }

  destroy() {
    this.el.remove();
    this.svg.remove();
    this.labels = [];
  }
}

/**
 * Generic exploded-view animation. Each entry is an Object3D with a start
 * (assembled) and end (exploded) position. Playback is driven by the stage's
 * frame loop, so it pauses with the page and respects reduced motion.
 */
export class Exploder {
  constructor(stage, parts, { duration = 900, easing = easeOutCubic } = {}) {
    this.stage = stage;
    this.duration = duration;
    this.easing = easing;
    this.parts = parts.map((part) => ({
      object: part.object,
      assembled: toVector(part.assembled ?? part.object.position),
      exploded: toVector(part.exploded ?? part.object.position),
      assembledRotation: part.explodedRotation ? new THREE.Vector3(part.object.rotation.x, part.object.rotation.y, part.object.rotation.z) : null,
      explodedRotation: part.explodedRotation ? toVector(part.explodedRotation) : null,
    }));
    this.progress = 0;
    this.removeUpdate = null;
    this.set(0);
  }

  set(progress) {
    this.progress = Math.max(0, Math.min(1, progress));
    const eased = this.easing(this.progress);
    this.parts.forEach((part) => {
      part.object.position.lerpVectors(part.assembled, part.exploded, eased);
      if (part.explodedRotation) {
        const rotation = part.assembledRotation.clone().lerp(part.explodedRotation, eased);
        part.object.rotation.set(rotation.x, rotation.y, rotation.z);
      }
    });
  }

  play({ from = 0, to = 1, duration = this.duration, onComplete } = {}) {
    this.stop();
    if (this.stage.reducedMotion) {
      this.set(to);
      onComplete?.();
      return;
    }
    const startTime = performance.now();
    this.set(from);
    this.removeUpdate = this.stage.addUpdate(({ time }) => {
      const t = Math.min(1, (time - startTime) / duration);
      this.set(from + (to - from) * t);
      if (t >= 1) {
        this.stop();
        onComplete?.();
      }
    });
  }

  stop() {
    if (!this.removeUpdate) return;
    this.removeUpdate();
    this.removeUpdate = null;
  }

  reset() {
    this.stop();
    this.set(0);
  }

  dispose() {
    this.stop();
    this.parts = [];
  }
}
