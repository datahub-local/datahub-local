# Reusable 3D viewer

`stage.js` is a small, scene-agnostic Three.js stage. The hardware page is one
consumer of it. Another page can import the same stage, build a different scene
graph, and get orbit controls, picking, camera moves, HTML labels and
exploded-view animation without copying the setup code.

## Files

| File | Role |
| --- | --- |
| `three.js` | Re-exports the vendored Three.js build and `OrbitControls`. |
| `easing.js` | Shared easing functions. |
| `stage.js` | `Stage` plus the internal label layer and `Exploder`. |
| `scene-ui.js` | `SceneUI`, the CSS3D panel layer for menus and descriptions. |
| `../viewer-bootstrap.js` | Finds `[data-viewer]` containers and lazy-loads their scene modules. |
| `../../stylesheets/viewer.css` | Canvas, label and leader-line styles. |

## Quick start

```js
import * as THREE from "./viewer/three.js";
import { Stage } from "./viewer/stage.js";

const stage = new Stage(document.querySelector("#scene"), {
  camera: { fov: 35, position: [30, 24, 40], target: [0, 0, 0] },
  controls: { minDistance: 10, maxDistance: 120 },
  lights: [
    { type: "hemisphere", sky: 0xdfe7d2, ground: 0x080b07, intensity: 1.6 },
    {
      type: "directional",
      color: 0xfff6e8,
      intensity: 2.6,
      position: [30, 50, 40],
      castShadow: true,
      shadow: { left: -40, right: 40, top: 40, bottom: -20 },
    },
  ],
  ground: { radius: 50, opacity: 0.4 },
});

const group = new THREE.Group();
// ... build or load your scene ...
group.traverse((object) => {
  if (object.isMesh) object.userData.id = "my-part";
});
stage.addRoot("main", group, { visible: true });
stage.setPickables([group]);

stage.on("hover", ({ object }) => {
  stage.setHoverTarget(object?.parent ?? null);
});

stage.on("click", ({ object }) => {
  if (object) console.log(object.userData.id);
});
```

The container needs a size. The stage makes it `position: relative` through the
`.viewer` class and fills it with a canvas. A typical CSS rule is:

```css
#scene {
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
}
```

## Page integration

`viewer-bootstrap.js` is loaded once by `mkdocs.yml`. It does not know about the
hardware page. A page opts in with a container and a module that exports
`mount(root)`:

```html
<div id="scene"
     data-viewer="my-animation/scene.js"
     data-fallback="This scene could not load.">
  <noscript>This scene needs JavaScript.</noscript>
</div>
```

`data-viewer` is resolved relative to `assets/javascripts/`, so the example
loads `assets/javascripts/my-animation/scene.js`. The bootstrap replaces the
container contents when the module mounts, and shows `data-fallback` if the
module fails.

## CSS3D panels

`SceneUI` renders DOM panels as CSS3D objects inside the same stage as the WebGL
canvas. A panel can hold a menu, a description, a scrollable specification
list, or any other HTML. It keeps native scrolling and crisp text while living
in the scene rather than beside it.

```js
import { SceneUI } from "./viewer/scene-ui.js";

const ui = new SceneUI(stage.container, { margin: 14, hudHeight: 0 });
const panel = document.createElement("aside");
panel.textContent = "Details";
ui.addPanel("detail", panel, {
  align: "right",
  alignY: "top",
  width: 300,
  height: 340,
  ry: -0.04,
  narrow: {
    align: "center",
    alignY: "bottom",
    width: (width) => width - 28,
    height: (width, height) => height * 0.5,
    bottomOffset: 0,
    ry: 0,
  },
});
stage.addUpdate(() => ui.render());
```

- `width` and `height` accept a number or a function of the stage size.
- `align` is `left`, `right`, or a numeric `x` fraction.
- `alignY` is `top`, `bottom`, or a numeric `y` fraction.
- The `narrow` options apply below 900 px.
- `onResize(ui)` fires after the layer recomputes its size and `isNarrow`.
- The host page owns the panel CSS. `viewer.css` only owns the canvas, labels
  and leader lines.

The hardware page keeps one compact panel on the right with two tabs, Details
and Hardware. The menu and the description share the same card, so the 3D view
is not covered by a second sidebar. The page grows the card for teardown
content and keeps it short for the rack overview.

## Stage API

### Scenes and roots

- `addRoot(name, object, { visible })` registers a scene graph. Only roots added
  this way are toggled by `showRoot`.
- `showRoot(name)` shows one registered root and hides the others.
- `setPickables(objects)` sets the raycast targets. Groups are expanded to their
  meshes. Pass an array.
- `setGridVisible(value)` toggles the optional grid.

### Camera

- `setView(position, target, { immediate, duration })` moves the camera with an
  eased tween.
- `resetView()` returns to the default view.
- `setDefaultView(position, target)` changes what reset means.
- `focusObject(object, { padding, direction, distanceScale, duration })` frames a
  world-space object.
- `setAutoRotate(value)` and `getAutoRotate()` control the turntable.

### Interaction

- `on("hover", ({ object, event, dragging }) => {})` fires on pointer movement.
  `object` is the picked mesh or `null`.
- `on("click", ({ object, event }) => {})` fires only when the pointer did not
  drag. `object` is the picked mesh or `null`.
- `on("escape", () => {})` fires when Escape is pressed on the canvas.
- `on("ready", () => {})` fires after the first rendered frame.
- `on("autorotate", (value) => {})` fires when the stage stops the turntable on
  user interaction, or when `setAutoRotate` changes it.
- `setHoverTarget(object)` and `setSelectTarget(object)` draw the focus boxes.
- `clearHover()` and `clearSelect()` hide them.

### Animation

- `addUpdate(fn)` registers a per-frame callback with `{ time, delta }` and
  returns a remover.
- `createExploder(parts, { duration, easing })` returns an `Exploder`.
  `parts` is an array of `{ object, assembled, exploded }`, where both positions
  can be arrays or `THREE.Vector3`.
- `exploder.play({ from, to, duration, onComplete })`, `set(progress)`,
  `reset()` and `dispose()` drive the animation. Reduced motion jumps to the end.
- `destroy()` cancels the frame loop, disconnects observers and releases the
  renderer.

### Labels

- `stage.labels.add({ object, text, offset: [dx, dy] })` adds a screen-space
  label with a dot at the object and a leader line to the text. `offset` is in
  pixels.
- `stage.labels.setActive(label, true)` highlights one label.
- `stage.labels.clear()` removes every label.

## Theme

`Stage` writes these CSS variables on its container. Override them in your page
CSS to match a different palette:

```css
--viewer-accent
--viewer-accent-soft
--viewer-on-accent
--viewer-surface
--viewer-text
--viewer-muted
--viewer-line
```

## Reduced motion

Set `reducedMotion: true` or rely on the `prefers-reduced-motion` query. Camera
moves, labels and explosions become immediate, and the turntable can stay off.

## Hardware page

`../hardware/viewer.js` is the page-specific consumer. `../hardware/builders.js`
owns the rack and teardown meshes, `../hardware/data.js` owns the copy, and
`../hardware/images.js` maps device ids to the product references shown in the
panel. The viewer only adds the hardware panel and maps picks to device and part
ids.
