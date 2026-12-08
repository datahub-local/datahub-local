import * as THREE from "./three.js";
import { CSS3DObject, CSS3DRenderer } from "./three.js";

/**
 * A CSS3D UI layer for a WebGL stage. Panels are real DOM nodes transformed
 * into the scene, so they keep crisp text and native scrolling while sitting
 * inside the canvas rather than beside it.
 */
export class SceneUI {
  constructor(container, { fov = 40, margin = 16, hudHeight = 64, onResize = null } = {}) {
    this.container = container;
    this.fov = fov;
    this.margin = margin;
    this.hudHeight = hudHeight;
    this.width = 0;
    this.height = 0;
    this.isNarrow = false;
    this.panels = new Map();
    this.onResize = onResize;
    this.narrowQuery = window.matchMedia("(max-width: 900px)");
    this.boundResize = () => this.resize();

    this.renderer = new CSS3DRenderer();
    this.renderer.domElement.className = "scene-ui";
    container.append(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(fov, 1, 1, 10000);

    this.resizeObserver = new ResizeObserver(this.boundResize);
    this.resizeObserver.observe(container);
    this.narrowQuery.addEventListener("change", this.boundResize);
    this.resize();
  }

  addPanel(id, element, options = {}) {
    element.classList.add("css3d-panel");
    const object = new CSS3DObject(element);
    this.scene.add(object);
    this.panels.set(id, { element, object, options });
    this.layout();
    return { element, object };
  }

  setPanelOptions(id, options) {
    const panel = this.panels.get(id);
    if (!panel) return;
    panel.options = { ...panel.options, ...options };
    this.layout();
  }

  resize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (!width || !height) return;
    this.width = width;
    this.height = height;
    this.isNarrow = this.narrowQuery.matches;

    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    const distance = (height / 2) / Math.tan(((this.fov * Math.PI) / 180) / 2);
    this.camera.position.z = distance;
    this.camera.updateProjectionMatrix();
    this.layout();
    this.onResize?.(this);
  }

  layout() {
    const { width, height } = this;
    if (!width || !height) return;
    const halfWidth = width / 2;
    const halfHeight = height / 2;

    this.panels.forEach((panel) => {
      const options = this.isNarrow ? (panel.options.narrow || panel.options) : panel.options;
      const resolve = (value, fallback) => (typeof value === "function" ? value(width, height) : value ?? fallback);
      const panelWidth = Math.min(resolve(options.width, 260), width - 2 * this.margin);
      const panelHeight = Math.min(
        resolve(options.height, height - 2 * this.margin - this.hudHeight),
        height - 2 * this.margin,
      );

      panel.element.style.width = `${panelWidth}px`;
      panel.element.style.height = `${panelHeight}px`;

      let x = 0;
      if (options.align === "left") x = -halfWidth + this.margin + panelWidth / 2;
      if (options.align === "right") x = halfWidth - this.margin - panelWidth / 2;
      if (typeof options.x === "number") x = options.x * width;

      let y = this.hudHeight / 2;
      if (options.alignY === "top") y = halfHeight - this.margin - panelHeight / 2;
      if (options.alignY === "bottom") {
        y = -halfHeight + this.margin + (options.bottomOffset ?? 0) + panelHeight / 2;
      }
      if (typeof options.y === "number") y = options.y * height;

      panel.object.position.set(x, y, options.z ?? 0);
      panel.object.rotation.set(options.rx ?? 0, options.ry ?? 0, options.rz ?? 0);
      panel.element.style.visibility = options.hidden ? "hidden" : "visible";
      panel.element.style.pointerEvents = options.hidden ? "none" : "auto";
    });
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this.resizeObserver.disconnect();
    this.narrowQuery.removeEventListener("change", this.boundResize);
    this.renderer.domElement.remove();
    this.panels.clear();
  }
}
