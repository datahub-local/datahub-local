import * as THREE from "../viewer/three.js";
import { RACK } from "./data.js";

export const COLORS = {
  shell: 0x0e1116,
  cream: 0xf4f2ec,
  deep: 0x5e8a3f,
  mid: 0x7faf5a,
  light: 0xa3cf7a,
  metal: 0xbfc0b4,
  metalDark: 0x343a32,
  chassis: 0x191d18,
  chassisEdge: 0x232920,
  pcb: 0x1d3a26,
  pcbLight: 0x2b4d34,
  pcbBlue: 0x244a7a,
  chip: 0x0f120e,
  chipTop: 0x242a20,
  copper: 0xb87333,
  gold: 0xb08d3f,
  screw: 0xb9b6aa,
  fan: 0x161a14,
  fanBlade: 0x3b4433,
  label: 0xd9d5c6,
};

const MAT = {};
export function materials() {
  if (MAT.ready) return;
  MAT.metal = new THREE.MeshStandardMaterial({ color: COLORS.metal, metalness: 0.65, roughness: 0.34 });
  MAT.metalDark = new THREE.MeshStandardMaterial({ color: COLORS.metalDark, metalness: 0.55, roughness: 0.42 });
  MAT.chassis = new THREE.MeshStandardMaterial({ color: COLORS.chassis, metalness: 0.35, roughness: 0.58 });
  MAT.chassisEdge = new THREE.MeshStandardMaterial({ color: COLORS.chassisEdge, metalness: 0.4, roughness: 0.5 });
  MAT.pcb = new THREE.MeshStandardMaterial({ color: COLORS.pcb, metalness: 0.12, roughness: 0.82 });
  MAT.pcbLight = new THREE.MeshStandardMaterial({ color: COLORS.pcbLight, metalness: 0.1, roughness: 0.8 });
  MAT.pcbBlue = new THREE.MeshStandardMaterial({ color: COLORS.pcbBlue, metalness: 0.12, roughness: 0.82 });
  MAT.pcbBlueLight = new THREE.MeshStandardMaterial({ color: 0x2f5e92, metalness: 0.12, roughness: 0.8 });
  MAT.chip = new THREE.MeshStandardMaterial({ color: COLORS.chip, metalness: 0.35, roughness: 0.5 });
  MAT.chipTop = new THREE.MeshStandardMaterial({ color: COLORS.chipTop, metalness: 0.5, roughness: 0.38 });
  MAT.copper = new THREE.MeshStandardMaterial({ color: COLORS.copper, metalness: 0.9, roughness: 0.28 });
  MAT.gold = new THREE.MeshStandardMaterial({ color: COLORS.gold, metalness: 0.95, roughness: 0.25 });
  MAT.screw = new THREE.MeshStandardMaterial({ color: COLORS.screw, metalness: 0.9, roughness: 0.24 });
  MAT.fan = new THREE.MeshStandardMaterial({ color: COLORS.fan, metalness: 0.2, roughness: 0.7 });
  MAT.fanBlade = new THREE.MeshStandardMaterial({ color: COLORS.fanBlade, metalness: 0.15, roughness: 0.72 });
  MAT.legionLid = new THREE.MeshStandardMaterial({ color: 0x252d40, metalness: 0.27, roughness: 0.62 });
  MAT.legionBase = new THREE.MeshStandardMaterial({ color: 0x191a20, metalness: 0.16, roughness: 0.64 });
  MAT.tealPlug = new THREE.MeshStandardMaterial({ color: 0x328f82, roughness: 0.67 });
  MAT.label = new THREE.MeshStandardMaterial({ color: COLORS.label, metalness: 0.05, roughness: 0.75 });
  MAT.orange = new THREE.MeshStandardMaterial({ color: 0xd95f3f, metalness: 0.08, roughness: 0.52 });
  MAT.plastic = new THREE.MeshStandardMaterial({ color: 0xe6e1d3, metalness: 0.04, roughness: 0.55 });
  MAT.portBlue = new THREE.MeshStandardMaterial({ color: 0x2f6fc4, metalness: 0.3, roughness: 0.4 });
  MAT.portBlack = new THREE.MeshStandardMaterial({ color: 0x090b09, metalness: 0.25, roughness: 0.45 });
  MAT.portGreen = new THREE.MeshStandardMaterial({
    color: 0x6fbf5a,
    emissive: 0x2f7a2a,
    emissiveIntensity: 0.9,
    roughness: 0.4,
  });
  MAT.rocker = new THREE.MeshStandardMaterial({ color: 0xe34131, emissive: 0xb62213, emissiveIntensity: 0.65 });
  MAT.yellowPlug = new THREE.MeshStandardMaterial({ color: 0xe6bb30, roughness: 0.65 });
  MAT.led = new THREE.MeshStandardMaterial({
    color: COLORS.light,
    emissive: COLORS.light,
    emissiveIntensity: 2.4,
    roughness: 0.3,
  });
  MAT.ledDim = new THREE.MeshStandardMaterial({
    color: COLORS.deep,
    emissive: COLORS.deep,
    emissiveIntensity: 1.2,
    roughness: 0.4,
  });
  MAT.acrylic = new THREE.MeshStandardMaterial({
    color: 0xcfd8c4,
    metalness: 0,
    roughness: 0.12,
    transparent: true,
    opacity: 0.32,
  });
  MAT.glass = new THREE.MeshStandardMaterial({
    color: 0x070a06,
    metalness: 0.2,
    roughness: 0.18,
  });
  MAT.ready = true;
}

function addBox(parent, size, pos, material, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.castShadow = opts.castShadow === true;
  mesh.receiveShadow = opts.receiveShadow !== false;
  if (opts.rotation) mesh.rotation.set(opts.rotation[0], opts.rotation[1], opts.rotation[2]);
  parent.add(mesh);
  return mesh;
}

function addCylinder(parent, radius, height, pos, material, opts = {}) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, opts.segments || 20),
    material,
  );
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.castShadow = opts.castShadow === true;
  mesh.receiveShadow = opts.receiveShadow !== false;
  if (opts.rotation) mesh.rotation.set(opts.rotation[0], opts.rotation[1], opts.rotation[2]);
  parent.add(mesh);
  return mesh;
}

// Rounded vertical edges for a chassis, copied from the product silhouettes.
function addRoundedBox(parent, size, pos, radius, material, opts = {}) {
  const [w, h, d] = size;
  const bevel = Math.min(opts.bevel ?? 0.06, h / 3);
  const r = Math.max(0.01, Math.min(radius, (w - bevel * 2) / 2, (d - bevel * 2) / 2));
  const sw = w - bevel * 2;
  const sd = d - bevel * 2;
  const shape = new THREE.Shape();
  shape.moveTo(-sw / 2 + r, -sd / 2);
  shape.lineTo(sw / 2 - r, -sd / 2);
  shape.quadraticCurveTo(sw / 2, -sd / 2, sw / 2, -sd / 2 + r);
  shape.lineTo(sw / 2, sd / 2 - r);
  shape.quadraticCurveTo(sw / 2, sd / 2, sw / 2 - r, sd / 2);
  shape.lineTo(-sw / 2 + r, sd / 2);
  shape.quadraticCurveTo(-sw / 2, sd / 2, -sw / 2, sd / 2 - r);
  shape.lineTo(-sw / 2, -sd / 2 + r);
  shape.quadraticCurveTo(-sw / 2, -sd / 2, -sw / 2 + r, -sd / 2);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: h - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSegments: 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 12,
  });
  geometry.translate(0, 0, -h / 2 + bevel);
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.castShadow = opts.castShadow !== false;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function stencilTexture(text, options = {}) {
  const width = options.width || 512;
  const height = options.height || 128;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (options.background) {
    ctx.fillStyle = options.background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.save();
  if (options.rotate) {
    ctx.translate(width / 2, height / 2);
    ctx.rotate(options.rotate);
    ctx.translate(-width / 2, -height / 2);
  }
  ctx.fillStyle = options.color || "#F4F2EC";
  ctx.font = options.font || `700 ${Math.round(height * 0.6)}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, width / 2, height / 2);
  ctx.restore();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function addStencil(parent, size, pos, text, options = {}) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size[0], size[1]),
    new THREE.MeshBasicMaterial({
      map: stencilTexture(text, options),
      transparent: true,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  mesh.position.set(pos[0], pos[1], pos[2]);
  if (options.rotation) mesh.rotation.set(...options.rotation);
  parent.add(mesh);
  return mesh;
}

function addRj45(parent, x, y, z, scale = 1) {
  addBox(parent, [1.5 * scale, 1.2 * scale, 0.26], [x, y, z], MAT.metalDark);
  addBox(parent, [1.18 * scale, 0.88 * scale, 0.1], [x, y - 0.05 * scale, z + 0.1], MAT.portBlack);
  addBox(parent, [0.2 * scale, 0.16 * scale, 0.06], [x - 0.4 * scale, y + 0.52 * scale, z + 0.16], MAT.portGreen);
  addBox(parent, [0.2 * scale, 0.16 * scale, 0.06], [x + 0.4 * scale, y + 0.52 * scale, z + 0.16], MAT.gold);
}

function addUsbA(parent, x, y, z, blue = true, scale = 1) {
  addBox(parent, [1.12 * scale, 0.48 * scale, 0.22], [x, y, z], MAT.metalDark);
  addBox(parent, [0.86 * scale, 0.24 * scale, 0.09], [x, y, z + 0.09], blue ? MAT.portBlue : MAT.portBlack);
}

function addHdmi(parent, x, y, z, scale = 1) {
  addBox(parent, [1.35 * scale, 0.5 * scale, 0.22], [x, y, z], MAT.metalDark);
  addBox(parent, [1.04 * scale, 0.28 * scale, 0.09], [x, y, z + 0.09], MAT.portBlack);
}

function addUsbC(parent, x, y, z, scale = 1) {
  addBox(parent, [0.82 * scale, 0.28 * scale, 0.2], [x, y, z], MAT.metalDark);
  addBox(parent, [0.6 * scale, 0.12 * scale, 0.08], [x, y, z + 0.09], MAT.portBlack);
}

const FORWARD_CYLINDER = { rotation: [Math.PI / 2, 0, 0] };

function addBarrelJack(parent, x, y, z, radius) {
  addCylinder(parent, radius, 0.12, [x, y, z], MAT.metalDark, FORWARD_CYLINDER);
  addCylinder(parent, radius * 0.58, 0.05, [x, y, z + 0.06], MAT.portBlack, FORWARD_CYLINDER);
}


function addScrew(parent, x, y, z, radius = 0.18, height = 0.16) {
  const head = addCylinder(parent, radius, height, [x, y, z], MAT.screw, { segments: 12 });
  addBox(head, [radius * 1.4, 0.02, radius * 0.18], [0, height / 2 + 0.01, 0], MAT.chip);
  return head;
}

function hashString(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed) {
  let state = seed;
  return function random() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildBoard(size, seed, options = {}) {
  const group = new THREE.Group();
  const [w, h, d] = size;
  addBox(group, [w, h, d], [0, 0, 0], MAT.pcb, { castShadow: true });
  addBox(group, [w * 0.94, 0.04, d * 0.94], [0, h / 2 + 0.02, 0], MAT.pcbLight);

  const random = mulberry32(hashString(seed));
  const count = options.components || 14;
  for (let i = 0; i < count; i += 1) {
    const cw = 0.35 + random() * 0.9;
    const cd = 0.3 + random() * 0.7;
    const x = (random() - 0.5) * (w - 2.2);
    const z = (random() - 0.5) * (d - 2.2);
    addBox(group, [cw, 0.14, cd], [x, h / 2 + 0.1, z], random() > 0.7 ? MAT.chipTop : MAT.chip);
  }

  if (options.detail !== false) {
    addBox(group, [w * 0.22, 0.2, d * 0.18], [w * 0.28, h / 2 + 0.12, d * 0.3], MAT.chip);
    addBox(group, [w * 0.1, 0.48, d * 0.08], [-w / 2 + 0.9, h / 2 + 0.24, -d * 0.18], MAT.chip);
    addBox(group, [w * 0.1, 0.48, d * 0.08], [-w / 2 + 0.9, h / 2 + 0.24, d * 0.18], MAT.chip);
    for (let i = 0; i < 4; i += 1) {
      addCylinder(group, 0.2, 0.38, [-w * 0.34, h / 2 + 0.19, -d * 0.3 + i * 0.6], MAT.metalDark, { segments: 10 });
    }
    for (let i = 0; i < 5; i += 1) {
      addBox(group, [w * 0.6, 0.02, 0.05], [0, h / 2 + 0.05, -d * 0.36 + i * 0.45], MAT.gold);
    }
  }

  const holeX = w / 2 - 0.65;
  const holeZ = d / 2 - 0.65;
  [[-holeX, -holeZ], [holeX, -holeZ], [-holeX, holeZ], [holeX, holeZ]].forEach(([x, z]) => {
    addCylinder(group, 0.24, 0.02, [x, h / 2 + 0.03, z], MAT.gold, { segments: 12 });
  });

  if (options.label) {
    addBox(group, [Math.min(4.4, w * 0.3), 0.03, 0.5], [w / 2 - 3.4, h / 2 + 0.05, -d / 2 + 1.0], MAT.label);
  }
  return group;
}

function buildChip(size, seed) {
  const group = new THREE.Group();
  const [w, h, d] = size;
  addBox(group, [w, h, d], [0, 0, 0], MAT.chip, { castShadow: true });
  addBox(group, [w * 0.72, h * 0.22, d * 0.72], [0, h / 2 + 0.01, 0], MAT.chipTop);
  addBox(group, [w * 0.34, 0.02, d * 0.34], [0, h / 2 + 0.14, 0], MAT.copper);
  const random = mulberry32(hashString(seed));
  for (let i = 0; i < 8; i += 1) {
    const side = i % 4;
    const offset = (random() - 0.5) * 0.6;
    if (side === 0) addBox(group, [w * 0.08, 0.04, 0.1], [-w / 2 + 0.12, 0, offset * d], MAT.gold);
    if (side === 1) addBox(group, [w * 0.08, 0.04, 0.1], [w / 2 - 0.12, 0, offset * d], MAT.gold);
    if (side === 2) addBox(group, [0.1, 0.04, d * 0.08], [offset * w, 0, -d / 2 + 0.12], MAT.gold);
    if (side === 3) addBox(group, [0.1, 0.04, d * 0.08], [offset * w, 0, d / 2 - 0.12], MAT.gold);
  }
  addBox(group, [w * 0.42, 0.03, 0.22], [0, h / 2 + 0.18, 0], MAT.label);
  return group;
}

function buildRam(size, seed) {
  const group = new THREE.Group();
  const [w, h, d] = size;
  addBox(group, [w, h, d], [0, 0, 0], MAT.pcb, { castShadow: true });
  const chipW = (w - 1.4) / 4;
  for (let i = 0; i < 4; i += 1) {
    addBox(group, [chipW * 0.72, 0.14, d * 0.34], [-w / 2 + 0.7 + chipW * (i + 0.5), h / 2 + 0.09, -d * 0.2], MAT.chip);
    addBox(group, [chipW * 0.72, 0.14, d * 0.34], [-w / 2 + 0.7 + chipW * (i + 0.5), h / 2 + 0.09, d * 0.2], MAT.chip);
  }
  addBox(group, [w - 0.8, 0.05, 0.36], [0, h / 2 + 0.06, 0], MAT.label);
  addBox(group, [w * 0.86, 0.06, 0.16], [0, 0.02, -d / 2 + 0.02], MAT.gold);
  addBox(group, [0.4, 0.08, 0.22], [0, 0.03, -d / 2 + 0.02], MAT.pcb);
  const random = mulberry32(hashString(seed));
  for (let i = 0; i < 6; i += 1) {
    addBox(group, [0.08, 0.04, 0.08], [(random() - 0.5) * (w - 1.2), h / 2 + 0.03, (random() - 0.5) * (d - 0.8)], MAT.gold);
  }
  return group;
}

function buildNvme(size, seed) {
  const group = new THREE.Group();
  const [w, h, d] = size;
  addBox(group, [w, h, d], [0, 0, 0], MAT.pcb, { castShadow: true });
  addBox(group, [w * 0.42, 0.12, d * 0.7], [0, h / 2 + 0.08, 0], MAT.chip);
  addBox(group, [w * 0.26, 0.1, d * 0.55], [-w * 0.25, h / 2 + 0.07, 0], MAT.chipTop);
  addBox(group, [w - 0.6, 0.05, 0.2], [0.1, h / 2 + 0.04, 0], MAT.label);
  addBox(group, [0.18, 0.06, d * 0.78], [-w / 2 + 0.09, 0.01, 0], MAT.gold);
  addCylinder(group, 0.13, 0.05, [w / 2 - 0.5, 0.03, 0], MAT.screw, { segments: 12 });
  const random = mulberry32(hashString(seed));
  for (let i = 0; i < 4; i += 1) {
    addBox(group, [0.18, 0.03, 0.18], [(random() - 0.5) * (w - 2), h / 2 + 0.02, (random() - 0.5) * (d - 0.6)], MAT.gold);
  }
  return group;
}

function buildWifi(size) {
  const group = new THREE.Group();
  const [w, h, d] = size;
  addBox(group, [w, h, d], [0, 0, 0], MAT.pcb, { castShadow: true });
  addBox(group, [w * 0.42, 0.12, d * 0.5], [0, h / 2 + 0.08, 0], MAT.chip);
  addBox(group, [w * 0.7, 0.05, 0.18], [0, h / 2 + 0.04, d * 0.3], MAT.label);
  addCylinder(group, 0.14, 0.08, [-w * 0.32, h / 2 + 0.06, -d * 0.32], MAT.gold, { segments: 12 });
  addCylinder(group, 0.14, 0.08, [w * 0.32, h / 2 + 0.06, -d * 0.32], MAT.gold, { segments: 12 });
  addCylinder(group, 0.12, 0.05, [w / 2 - 0.35, 0.03, 0], MAT.screw, { segments: 12 });
  return group;
}

function buildFan(radius, thickness) {
  const group = new THREE.Group();
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, thickness, 36, 1, true),
    MAT.fan,
  );
  rim.material.side = THREE.DoubleSide;
  group.add(rim);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.05, 0.07, 8, 40), MAT.fanBlade);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);
  const hub = addCylinder(group, radius * 0.28, thickness * 0.75, [0, 0.02, 0], MAT.fanBlade, { segments: 24 });
  hub.castShadow = true;
  for (let i = 0; i < 7; i += 1) {
    const bladeGroup = new THREE.Group();
    const blade = addBox(
      bladeGroup,
      [radius * 0.62, 0.06, radius * 0.26],
      [radius * 0.62, 0, 0],
      MAT.fanBlade,
    );
    blade.rotation.z = 0.32;
    bladeGroup.rotation.y = (i / 7) * Math.PI * 2;
    group.add(bladeGroup);
  }
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    addScrew(group, Math.cos(angle) * (radius - 0.45), thickness / 2 + 0.01, Math.sin(angle) * (radius - 0.45), 0.12, 0.1);
  }
  return group;
}

function buildNasFan([w, h]) {
  const group = new THREE.Group();
  const edge = w / 2;
  const radius = w * 0.44;
  const frame = new THREE.Shape().moveTo(-edge, -edge).lineTo(-edge, edge).lineTo(edge, edge).lineTo(edge, -edge).closePath();
  frame.holes.push(new THREE.Path().absarc(0, 0, radius, 0, 2 * Math.PI));
  const fanFrame = new THREE.Mesh(new THREE.ExtrudeGeometry(frame, { depth: h, bevelEnabled: false }), MAT.pcbBlueLight);
  fanFrame.rotation.x = -Math.PI / 2;
  fanFrame.position.y = -h / 2;
  fanFrame.castShadow = true;
  group.add(fanFrame, buildFan(radius - 0.06, h - 0.1));
  for (let i = -5; i <= 5; i += 1) {
    const x = i * w * 0.072;
    addBox(group, [0.095, 0.07, 2 * Math.sqrt(radius ** 2 - x ** 2)], [x, h / 2, 0], MAT.fan);
  }
  for (const x of [-edge + 0.38, edge - 0.38]) {
    for (const z of [-edge + 0.38, edge - 0.38]) {
      addBox(group, [0.58, 0.50, 0.58], [x, -h / 2 - 0.225, z], MAT.fan);
      addScrew(group, x, h / 2 + 0.035, z, 0.16, 0.09);
    }
  }
  return group;
}

function addFinStack(group, [w, h, d], [x, y, z], alongX = true) {
  addBox(group, [w, h * 0.28, d], [x, y, z], MAT.portBlack);
  const span = alongX ? w : d;
  const fins = Math.round(span / 0.21);
  for (let i = 0; i < fins; i += 1) {
    const offset = span * ((i + 0.5) / fins - 0.5);
    if (alongX) addBox(group, [0.067, h, d], [x + offset, y, z], MAT.metalDark);
    else addBox(group, [w, h, 0.067], [x, y, z + offset], MAT.metalDark);
  }
}

function buildThermalModule([w, h, d]) {
  const group = new THREE.Group();
  group.add(buildFanPair(3.2, h - 0.24));
  for (const sign of [-1, 1]) {
    addBox(group, [4.0, 0.18, 3.65], [sign * 3.15, -0.59, 0.85], MAT.metalDark);
    addBox(group, [3.2, 0.16, 2.65], [sign * 3.15, -0.48, 0.85], MAT.copper);
    addFinStack(group, [5.05, h, 0.82], [sign * (w / 2 - 2.75), 0, -d / 2 + 0.45]);
    addFinStack(group, [0.82, h, 4.2], [sign * (w / 2 - 0.46), 0, -0.95], false);
  }
  for (let i = 0; i < 3; i += 1) {
    const z = i * 0.62;
    addCable(group, [[-12.8, 0.34, -4.53], [-10.2, 0.34, -3.9 + z], [-6.8, 0.34, -0.7 + z],
      [0, 0.34, -0.1 + z], [6.8, 0.34, -0.7 + z], [10.2, 0.34, -3.9 + z], [12.8, 0.34, -4.53]],
    0xb0734e, 0.18).scale.y = 0.67;
  }
  return group;
}

function buildTray(size, material = MAT.chassis) {
  const group = new THREE.Group();
  const [w, h, d] = size;
  addBox(group, [w, 0.24, d], [0, -h / 2 + 0.12, 0], material, { castShadow: true });
  addBox(group, [w, h, 0.18], [0, 0, -d / 2 + 0.09], material);
  addBox(group, [w, h, 0.18], [0, 0, d / 2 - 0.09], material);
  addBox(group, [0.18, h, d], [-w / 2 + 0.09, 0, 0], material);
  addBox(group, [0.18, h, d], [w / 2 - 0.09, 0, 0], material);
  for (let i = 0; i < 4; i += 1) {
    addCylinder(group, 0.42, 0.18, [-(w / 2 - 1.2) + (i % 2) * (w - 2.4), -h / 2 - 0.02, -(d / 2 - 1.2) + Math.floor(i / 2) * (d - 2.4)], MAT.fan, {
      segments: 14,
    });
  }
  return group;
}

function buildBattery(size) {
  const group = new THREE.Group();
  const [w, h, d] = size;
  addRoundedBox(group, [w, h, d - 0.90], [0, 0, 0.43], 0.26, MAT.chassisEdge);
  addBox(group, [w - 4.5, h, 0.93], [-0.40, 0, -d / 2 + 0.45], MAT.chassisEdge);
  addBox(group, [w - 1.65, 0.045, d - 1.15], [0, h / 2 + 0.028, 0.26], MAT.portBlack);
  addBox(group, [w * 0.36, 0.03, d * 0.23], [-3.2, h / 2 + 0.06, 0.65], MAT.label);
  addCable(group, [[0.4, 0.13, -d / 2 + 0.04], [0.42, 0.13, -d / 2 - 0.52], [1.55, 0.13, -d / 2 - 0.81]], 0x141514, 0.09);
  addBox(group, [1.28, 0.2, 0.35], [1.76, 0.13, -d / 2 - 0.85], MAT.chipTop);
  return group;
}

function buildCmos() {
  const group = new THREE.Group();
  addCylinder(group, 1.0, 0.24, [0, 0, 0], MAT.screw, { segments: 28 });
  addCylinder(group, 0.82, 0.05, [0, 0.14, 0], MAT.label, { segments: 28 });
  return group;
}

function buildSpeaker(size) {
  const group = new THREE.Group();
  const [w, h, d] = size;
  addBox(group, [w, h, d], [0, 0, 0], MAT.chassisEdge, { castShadow: true });
  addCylinder(group, w * 0.3, 0.05, [0, h / 2 + 0.03, 0], MAT.fan, { segments: 20 });
  for (let i = 0; i < 5; i += 1) {
    addBox(group, [w * 0.5, 0.02, 0.04], [0, h / 2 + 0.04, -0.25 + i * 0.13], MAT.metalDark);
  }
  return group;
}

function buildLegionSpeakers(size) {
  const group = new THREE.Group();
  for (const side of [-1, 1]) {
    const speaker = buildSpeaker(size);
    speaker.position.set(side * 15.1, 0, -0.20);
    group.add(speaker);
  }
  addCable(group, [[-15.1, 0.07, 0.60], [-14.7, 0.07, 1.65], [-5.7, 0.07, 1.82],
    [7.4, 0.07, 1.82], [14.6, 0.07, 1.70], [15.1, 0.07, 0.6]], 0x5e4544, 0.06);
  return group;
}

function buildLegionCmos() {
  const group = buildCmos();
  addCylinder(group, 1.01, 0.028, [0, 0.149, 0], MAT.chipTop, { segments: 24 });
  addCable(group, [[0.78, 0.1, -0.52], [1.31, 0.1, -0.91], [1.80, 0.1, -0.89]], 0xa2433a, 0.04);
  addCable(group, [[0.81, 0.1, -0.43], [1.32, 0.1, -0.81], [1.80, 0.1, -0.80]], 0x141514, 0.04);
  addBox(group, [0.43, 0.15, 0.36], [1.90, 0.1, -0.79], MAT.label);
  return group;
}

function buildLegionMemoryShield(size) {
  const group = buildFormedCover(size, MAT.metalDark);
  addBox(group, [3.4, 0.03, 1.34], [1.05, size[1] / 2 + 0.015, 0.20], MAT.label);
  return group;
}

function buildLegionSsdPlates(size) {
  const group = new THREE.Group();
  for (const [x, z] of [[-10.4, 0.4], [10.4, 1.2]]) {
    addBox(group, size, [x, 0, z], MAT.metalDark);
    addBox(group, [5.7, 0.08, 1.55], [x, -0.20, z], MAT.acrylic);
  }
  return group;
}

function buildRamStack(size, count, step = size[2] + 0.45) {
  const group = new THREE.Group();
  for (let i = 0; i < count; i += 1) {
    const stick = buildRam(size, `${i}`);
    stick.position.z = (i - (count - 1) / 2) * step;
    group.add(stick);
  }
  return group;
}

function buildFanPair(radius, thickness) {
  const group = new THREE.Group();
  for (const side of [-1, 1]) {
    const fan = buildFan(radius, thickness);
    fan.position.set(side * 11.28, 0, -0.65);
    addBox(fan, [radius * 2, 0.16, radius * 2], [0, -thickness / 2, 0], MAT.fan);
    addBox(fan, [radius + 0.48, thickness, 0.42], [side * radius * 0.47, 0, -radius * 0.91], MAT.fan);
    addBox(fan, [0.42, thickness, radius + 0.55], [side * radius * 0.91, 0, -radius * 0.41], MAT.fan);
    group.add(fan);
  }
  return group;
}

function buildSchukoFace([w, h, depth], sockets, radius) {
  const group = new THREE.Group();
  const xEdge = w / 2;
  const yEdge = h / 2;
  const corner = Math.min(0.42, h * 0.06);
  const face = new THREE.Shape().moveTo(-xEdge + corner, -yEdge).lineTo(xEdge - corner, -yEdge)
    .quadraticCurveTo(xEdge, -yEdge, xEdge, -yEdge + corner).lineTo(xEdge, yEdge - corner)
    .quadraticCurveTo(xEdge, yEdge, xEdge - corner, yEdge).lineTo(-xEdge + corner, yEdge)
    .quadraticCurveTo(-xEdge, yEdge, -xEdge, yEdge - corner).lineTo(-xEdge, -yEdge + corner)
    .quadraticCurveTo(-xEdge, -yEdge, -xEdge + corner, -yEdge).closePath();
  for (const [x, y] of sockets) {
    face.holes.push(new THREE.Path().absarc(x, y, radius, 0, 2 * Math.PI));
    const well = addCylinder(group, radius * 0.99, 0.1, [x, y, -depth / 2 + 0.06], MAT.chipTop, FORWARD_CYLINDER);
    well.name = "Schuko socket well";
    for (const sign of [-1, 1]) {
      addCylinder(group, radius * 0.10, 0.025, [x + sign * radius * 0.36, y, -depth / 2 + 0.119], MAT.portBlack, FORWARD_CYLINDER);
      addBox(group, [radius * 0.24, 0.07, 0.16], [x, y + sign * radius * 0.96, 0], MAT.metalDark);
    }
  }
  const panel = new THREE.Mesh(new THREE.ExtrudeGeometry(face, {
    depth, bevelEnabled: false, curveSegments: 12,
  }), MAT.chassisEdge);
  panel.position.z = -depth / 2;
  group.add(panel);
  return group;
}

const UPS_SOCKET_X = 0.249;
const UPS_SOCKET_ROWS = [-0.283, -0.1, 0.083];

function buildOutletPanel([w, h, d]) {
  const sockets = [-UPS_SOCKET_X, UPS_SOCKET_X].flatMap((col) => UPS_SOCKET_ROWS.map((row) => [w * col, h * row]));
  const group = buildSchukoFace([w, h, d], sockets, Math.min(w * 0.222, h * 0.078));
  const front = d / 2;
  const inletX = w * 0.245;
  const lowerY = -h * 0.42;
  addRoundedBox(group, [w * 0.31, h * 0.072, 0.13], [inletX, lowerY, front + 0.03], 0.06, MAT.portBlack).name = "IEC C14 inlet";
  for (const [x, y] of [[-0.25, -0.16], [0.25, -0.16], [0, 0.24]]) {
    addBox(group, [0.13, 0.31, 0.036], [inletX + x * w * 0.30, lowerY + y, front + 0.11], MAT.metalDark);
  }
  addCylinder(group, 0.51, 0.14, [-inletX, lowerY, front + 0.04], MAT.portBlack, FORWARD_CYLINDER).name = "Circuit breaker";
  addCylinder(group, 0.19, 0.11, [-inletX, lowerY, front + 0.1], MAT.rocker, FORWARD_CYLINDER);
  for (const y of [h * 0.34, h * 0.415]) addRj45(group, 0, y, front - 0.035, 0.57);
  const dataX = w * 0.335;
  addBox(group, [0.65, 0.67, 0.11], [dataX, h * 0.408, front + 0.04], MAT.metalDark).name = "USB-B monitoring port";
  addBox(group, [0.42, 0.42, 0.032], [dataX, h * 0.408, front + 0.1], MAT.portBlack);
  addBox(group, [0.63, 1.30, 0.11], [dataX, h * 0.303, front + 0.04], MAT.metalDark).name = "Serial monitoring port";
  addBox(group, [0.45, 1.03, 0.032], [dataX, h * 0.303, front + 0.1], MAT.portBlack);
  return group;
}

function addSfpCage(parent, [w, h, d], [x, y, z]) {
  const thickness = 0.14;
  for (const offset of [-1, 1]) {
    addBox(parent, [w, thickness, d], [x, y + offset * (h - thickness) / 2, z], MAT.metal);
    addBox(parent, [thickness, h, d], [x + offset * (w - thickness) / 2, y, z], MAT.metalDark);
  }
  addBox(parent, [w - thickness, h - thickness, 0.16], [x, y, z - d / 2], MAT.portBlack);
}

function buildGpioHeader([w, h, d], count) {
  const group = new THREE.Group();
  addBox(group, [w, h * 0.55, d], [0, -h * 0.225, 0], MAT.portBlack);
  for (let i = 0; i < count / 2; i += 1) {
    const x = w * ((i + 0.5) / (count / 2) - 0.5);
    for (const z of [-d / 4, d / 4]) {
      addBox(group, [0.11, h * 0.55, 0.11], [x, h * 0.225, z], MAT.gold);
    }
  }
  return group;
}

function buildPassiveCooler([w, h, d]) {
  const group = new THREE.Group();
  addBox(group, [w, h * 0.2, d], [0, -h * 0.4, 0], MAT.metalDark, { castShadow: true });
  for (let i = -3; i <= 3; i += 1) {
    addBox(group, [w * 0.1, h * 0.8, d], [i * w * 0.14, h * 0.1, 0], MAT.metal);
  }
  return group;
}

function buildFormedCover([w, h, d], material) {
  const group = new THREE.Group();
  addRoundedBox(group, [w, 0.28, d], [0, (h - 0.28) / 2, 0], 0.28, material);
  for (const x of [-1, 1]) addBox(group, [0.22, h - 0.25, d - 0.3], [x * (w - 0.22) / 2, -0.125, 0], material);
  for (const z of [-1, 1]) addBox(group, [w - 0.32, h - 0.25, 0.22], [0, -0.125, z * (d - 0.22) / 2], material);
  return group;
}

function buildPerforatedPlate([w, h, d], material, holes) {
  const outline = new THREE.Shape().moveTo(-w / 2, -d / 2).lineTo(-w / 2, d / 2)
    .lineTo(w / 2, d / 2).lineTo(w / 2, -d / 2).closePath();
  outline.holes.push(...holes);
  const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(outline, { depth: h, bevelEnabled: false, curveSegments: 8 }), material);
  plate.rotation.x = Math.PI / 2;
  plate.position.y = h / 2;
  plate.castShadow = true;
  const group = new THREE.Group();
  group.add(plate);
  return group;
}

function buildAuBoxBase(size) {
  const [w, h, d] = size;
  const holes = [];
  for (let row = -9; row <= 9; row += 1) {
    const z = row * 0.47;
    const edge = 4.24 * Math.min(1, (4.73 - Math.abs(z)) / 2.36);
    holes.push(new THREE.Path().moveTo(-edge, z - 0.11).lineTo(edge, z - 0.11)
      .lineTo(edge, z + 0.11).lineTo(-edge, z + 0.11).closePath());
  }
  for (const x of [-4.2, 4.2]) holes.push(new THREE.Path().absarc(x, 3.42, 0.21, 0, 2 * Math.PI));
  const group = buildPerforatedPlate(size, MAT.chassisEdge, holes);
  for (const x of [-w / 2 + 1.3, w / 2 - 1.3]) {
    for (const z of [-d / 2 + 1.3, d / 2 - 1.3]) {
      const foot = addRoundedBox(group, [0.94, 0.24, 1.78], [x, -h / 2 - 0.12, z], 0.36, MAT.fan);
      foot.rotation.y = Math.sign(x * z) * Math.PI / 4;
      addScrew(group, x, -h / 2 - 0.15, z, 0.15, 0.10);
    }
  }
  return group;
}

function addMemorySocket(group, width, x, y, z) {
  addBox(group, [width + 0.13, 0.30, 0.31], [x, y, z], MAT.chipTop);
  for (const sign of [-1, 1]) addBox(group, [0.16, 0.24, 3], [x + sign * width / 2, y, z + 1.50], MAT.metalDark);
}

function addM2Socket(group, x, y, z, length = 8, width = 2.2) {
  addBox(group, [0.36, 0.3, width], [x - length / 2 + 0.05, y, z], MAT.chipTop);
  addCylinder(group, 0.14, 0.20, [x + length / 2 - 0.5, y - 0.05, z], MAT.gold);
}

function buildAuBoxBoard(size) {
  const group = buildBoard(size, "aubox", { components: 0, detail: true });
  for (const z of [0.25, 3.50]) addMemorySocket(group, 6.96, 1.9, 0.17, z);
  for (const z of [-4.95, -2.56]) addM2Socket(group, -1.75, 0.18, z);
  addM2Socket(group, 4.3, 0.18, -4.8, 3);
  return group;
}

function buildAuBoxThermal() {
  const group = new THREE.Group();
  addBox(group, [4.05, 0.3, 4.05], [1.0, 0.20, -0.25], MAT.copper);
  addBox(group, [5.2, 0.18, 4.4], [1.0, 0.04, -0.25], MAT.metalDark);
  addFinStack(group, [1.07, 0.95, 8.1], [-6.15, -0.17, -0.20], false);
  for (const z of [-1.45, -0.25, 0.95]) {
    addCable(group, [[-6.45, -0.25, z - 1.1], [-4.5, -0.25, z - 0.75], [-1.65, -0.25, z],
      [0.2, -0.25, z], [3.0, -0.25, z]], 0xb0734e, 0.25).scale.y = 0.56;
  }
  return group;
}

function buildAuBoxFan() {
  const group = buildFan(4, 0.92);
  addBox(group, [8.55, 0.13, 8.4], [-0.23, 0.47, 0], MAT.fan);
  for (const sign of [-1, 1]) addBox(group, [1.5, 0.88, 0.26], [-4.04, 0, sign * 3.30], MAT.fan);
  group.rotation.x = Math.PI;
  return group;
}

function buildNasBase(size) {
  const group = buildTray(size, MAT.metalDark);
  const io = buildNasIo();
  io.position.set(0, 1.76, size[2] / 2);
  io.scale.set(0.81, 0.68, 1);
  group.add(io);
  addBox(group, [3.05, 0.28, 3.05], [-1.95, 0.62, -1.25], MAT.copper);
  return group;
}

function buildNasBoard(size) {
  const group = buildBoard(size, "n305", { components: 9, detail: false });
  addMemorySocket(group, 6.96, 0, 0.17, 0.75);
  addBox(group, [2.0, 0.21, 0.7], [2.9, 0.16, -3.4], MAT.chipTop);
  return group;
}

function buildNasRiser(size) {
  const group = buildBoard(size, "nvme expansion", { components: 0, detail: false });
  for (const x of [-3.45, -1.15, 1.15, 3.45]) {
    addBox(group, [2.2, 0.3, 0.41], [x, 0.22, 3.85], MAT.chipTop);
    addCylinder(group, 0.15, 0.25, [x, 0.19, -3.45], MAT.gold);
  }
  addBox(group, [2, 0.45, 0.72], [2.9, -0.28, -3.4], MAT.gold);
  return group;
}

function buildNasDrives(size, count, seed) {
  const group = new THREE.Group();
  for (let slot = 0; slot < count; slot += 1) {
    const drive = buildNvme(size, `${seed}-${slot}`);
    drive.rotation.y = Math.PI / 2;
    drive.position.x = (slot - (count - 1) / 2) * 2.3;
    drive.name = seed === "nvme" ? "128 GB boot SSD" : `RAID SSD ${slot + 1}`;
    group.add(drive);
  }
  return group;
}

function buildNasLid([w, h, d]) {
  const group = new THREE.Group();
  addBox(group, [w, 0.46, d], [0, -h / 2 + 0.23, 0], MAT.chassis);
  for (let i = -7; i <= 7; i += 1) addBox(group, [0.22, h - 0.46, d - 0.27], [i * 0.66, 0.23, 0], MAT.portBlack);
  for (const x of [-3.45, -1.15, 1.15, 3.45]) addBox(group, [1.48, 0.16, 4.85], [x, -h / 2 - 0.08, 0], MAT.acrylic);
  return group;
}

function buildSwitchBase(size) {
  const group = buildTray(size, MAT.metal);
  addSwitchVents(group, size);
  return group;
}

function buildSwitchCover(size) {
  const group = buildFormedCover(size, MAT.metal);
  addSwitchVents(group, size);
  return group;
}

function addSwitchVents(group, [w, , d]) {
  for (const sign of [-1, 1]) {
    for (let slot = 0; slot < 12; slot += 1) {
      for (const y of [-0.38, 0, 0.38]) addBox(group, [0.035, 0.13, 0.17], [sign * w / 2, y, -d * 0.3 + slot * 0.45], MAT.fan);
    }
  }
}

function buildSwitchPorts() {
  const group = new THREE.Group();
  for (let i = 0; i < 8; i += 1) {
    const [x, , z] = switchJack(i);
    const front = z - SWITCH_FRONT + SWITCH_DEPTH / 2;
    addBox(group, [1.29, 1.12, 1.58], [x, 0, front - 0.78], MAT.metal);
    addRj45(group, x, 0, front + 0.04, 0.82);
  }
  return group;
}

function buildSbcBoard([w, h, d], is5b) {
  const group = buildBoard([w, h, d], is5b ? "5B" : "4 LTS", { components: 0, detail: false });
  group.children[0].material = MAT.pcbBlue;
  group.children[1].material = MAT.pcbBlueLight;
  addStencil(group, [2.8, 0.52], [1.5, 0.118, 1.62], is5b ? "OrangePi 5B" : "OrangePi 4 LTS", { rotation: [-Math.PI / 2, 0, 0] });
  return group;
}

function addFfc(group, x, z, width) {
  addBox(group, [width, 0.19, 0.55], [x, 0.14, z], MAT.portBlack);
  addBox(group, [width * 0.90, 0.05, 0.28], [x, 0.25, z - 0.04], MAT.label);
  addBox(group, [width * 0.83, 0.055, 0.13], [x, 0.25, z + 0.17], MAT.gold);
}

function buildSbcVideoPorts(is5b) {
  const group = new THREE.Group();
  if (is5b) {
    addBarrelJack(group, -2.25, 0.28, 3.11, 0.23);
    addHdmi(group, -0.90, 0.38, 3.12);
    addUsbC(group, 0.55, 0.29, 3.12);
    for (const x of [1.5, 2.74, 3.89]) addFfc(group, x, 2.70, 0.98);
  } else {
    addHdmi(group, -0.05, 0.39, 2.81);
    addBarrelJack(group, 1.5, 0.32, 2.82, 0.22);
    addBarrelJack(group, 4.15, 0.31, 2.82, 0.33);
    addFfc(group, -3.35, 2.46, 1.45);
    addFfc(group, -3.55, -2.40, 1.26);
    const expansion = buildGpioHeader([3.05, 0.47, 0.52], 24);
    expansion.position.set(-2.45, 0.28, -1.78);
    group.add(expansion);
  }
  return group;
}

function buildSbcUsbPower() {
  const group = new THREE.Group();
  addUsbC(group, 0, 0, 0.02);
  addBox(group, [0.78, 0.29, 0.47], [0, 0, -0.28], MAT.metal);
  return group;
}

function buildSbcNetwork(is5b) {
  const group = new THREE.Group();
  const side = new THREE.Group();
  side.rotation.y = Math.PI / 2;
  side.position.x = is5b ? 5 : 4.55;
  group.add(side);
  const [lan, stacked, single] = is5b ? [0, 1.98, -1.86] : [1.64, -1.60, -0.02];
  addBox(side, [1.52, 1.16, 1.75], [lan, 0.66, -0.84], MAT.metal);
  addRj45(side, lan, 0.62, 0.03, 0.9);
  addBox(side, [1.35, 1.15, 1.45], [stacked, 0.66, -0.66], MAT.metal);
  addUsbA(side, stacked, 0.41, 0.025, false);
  addUsbA(side, stacked, 0.94, 0.025, false);
  addBox(side, [1.32, 0.54, 1.44], [single, 0.36, -0.66], MAT.metal);
  addUsbA(side, single, 0.36, 0.025, true);
  return group;
}

function buildSbcStorage(is5b) {
  const group = new THREE.Group();
  if (is5b) {
    const emmc = buildChip([1.35, 0.17, 1.0], "5b emmc");
    emmc.position.set(1.5, 0.165, 0.25);
    group.add(emmc);
  } else {
    addBox(group, [1.35, 0.04, 1.30], [-0.6, -0.095, -0.45], MAT.pcbBlueLight).name = "Unpopulated optional 16 GB eMMC footprint";
    for (let row = 0; row < 6; row += 1) {
      for (let col = 0; col < 6; col += 1) addBox(group, [0.11, 0.02, 0.11], [-1.06 + col * 0.18, -0.122, -0.91 + row * 0.18], MAT.gold);
    }
  }
  const microSd = is5b ? -2.3 : 2.65;
  addBox(group, [1.18, 0.18, 1.2], [microSd, -0.18, is5b ? -2.57 : -2.26], MAT.metal);
  addBox(group, [1.04, 0.075, 0.05], [microSd, -0.18, is5b ? -3.19 : -2.88], MAT.portBlack);
  return group;
}

function buildSbcRam(is5b) {
  const group = new THREE.Group();
  const positions = is5b ? [[-2.0, 0], [-0.35, -1.45]] : [[-1.45, 0.4], [1.4, -0.40]];
  for (const [x, z] of positions) {
    addBox(group, [1.04, 0.14, 0.8], [x, 0.154, z], MAT.chip);
    addBox(group, [0.48, 0.025, 0.075], [x, 0.231, z + 0.23], MAT.label);
  }
  return group;
}

function buildSbcMount([w, h, d], upper = false) {
  const group = new THREE.Group();
  addBox(group, [w, 0.12, d], [0, 0, 0], MAT.acrylic);
  for (const x of [-w / 2 + 0.5, w / 2 - 0.5]) {
    for (const z of [-d / 2 + 0.47, d / 2 - 0.47]) {
      if (upper) addScrew(group, x, 0.07, z, 0.18, 0.08);
      else addCylinder(group, 0.19, h, [x, -h / 2, z], MAT.gold, { segments: 6 });
    }
  }
  if (upper) {
    const fan = buildFan(1.98, 0.62);
    fan.position.set(-0.4, -0.4, 0);
    group.add(fan);
    for (const x of [-2.2, 1.4]) {
      for (const z of [-1.8, 1.8]) addBox(group, [0.34, 0.61, 0.34], [x, -0.4, z], MAT.fan);
    }
  }
  return group;
}

export function buildPartMesh(part) {
  const group = part.build(part.size);
  if (part.rotation) group.rotation.set(...part.rotation);
  return group;
}

function buildMiniPC(w = 15.4, h = 4.2, d = 15.2, hollow = false) {
  const group = new THREE.Group();
  const front = d / 2;
  const back = -d / 2;
  if (hollow) {
    group.add(buildFormedCover([w, h, d], MAT.metal));
  } else {
    addRoundedBox(group, [w, h, d], [0, 0, 0], 0.42, MAT.metal);
    addBox(group, [w + 0.04, 0.05, d + 0.04], [0, -1.45, 0], MAT.chassisEdge);
  }

  addCylinder(group, 0.62, 0.08, [5.2, 0.05, front + 0.02], MAT.metalDark, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 24,
  });
  addCylinder(group, 0.48, 0.12, [5.2, 0.05, front + 0.06], MAT.metal, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 24,
  });
  addCylinder(group, 0.07, 0.04, [5.2, 0.05, front + 0.12], MAT.plastic, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 10,
  });
  addBox(group, [1.52, 1.52, 0.08], [-5.2, 0.05, front + 0.02], MAT.orange);
  addBox(group, [1.38, 1.36, 0.06], [-5.2, 0.05, front + 0.05], MAT.chip);
  addStencil(group, [1.22, 0.34], [-5.2, 0.39, front + 0.083], "AMD");
  addStencil(group, [1.22, 0.32], [-5.2, 0.05, front + 0.083], "RYZEN");
  addStencil(group, [0.38, 0.3], [-4.77, -0.37, front + 0.083], "7");

  const rearPorts = new THREE.Group();
  rearPorts.position.z = back;
  rearPorts.rotation.y = Math.PI;
  group.add(rearPorts);
  const sidePorts = new THREE.Group();
  sidePorts.position.x = w / 2;
  sidePorts.rotation.y = Math.PI / 2;
  group.add(sidePorts);
  const sideY = h / 2 - 0.75;
  addCylinder(sidePorts, 0.085, 0.05, [-4.2, sideY, 0.03], MAT.portBlack, FORWARD_CYLINDER);
  addUsbC(sidePorts, -2.9, sideY, 0.04);
  addUsbA(sidePorts, -1.05, sideY, 0.04);
  addUsbA(sidePorts, 1.08, sideY, 0.04);
  addBox(sidePorts, [0.72, 0.31, 0.12], [3.0, sideY, 0.03], MAT.chassisEdge);
  addCylinder(rearPorts, 0.38, 0.16, [-6.5, -0.3, 0.02], MAT.metalDark, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 18,
  });
  addCylinder(rearPorts, 0.2, 0.1, [-6.5, -0.3, 0.1], MAT.portBlack, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 14,
  });
  addUsbC(rearPorts, -5.35, -0.3, 0.04);
  addCylinder(rearPorts, 0.2, 0.14, [-4.55, -0.3, 0.02], MAT.portBlack, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 14,
  });
  addBox(rearPorts, [0.66, 0.72, 0.2], [-3.55, -0.3, 0.03], MAT.metalDark);
  addBox(rearPorts, [0.46, 0.5, 0.08], [-3.55, -0.3, 0.12], MAT.portBlack);
  addHdmi(rearPorts, -2.45, -0.3, 0.03);
  addUsbA(rearPorts, -1.0, -0.3, 0.04, false);
  addUsbA(rearPorts, -1.0, 0.45, 0.04, false);
  addRj45(rearPorts, 2.35, -0.3, 0.03);
  addRj45(rearPorts, 4.25, -0.3, 0.03);

  // Rubber feet sit over the case screws.
  for (let i = 0; !hollow && i < 4; i += 1) {
    addCylinder(
      group,
      0.42,
      0.28,
      [-(w / 2 - 1.3) + (i % 2) * (w - 2.6), -h / 2 - 0.12, -(d / 2 - 1.3) + Math.floor(i / 2) * (d - 2.6)],
      MAT.fan,
      { segments: 16 },
    );
  }

  for (let i = 0; i < 7; i += 1) {
    addBox(group, [0.04, 0.75, 0.39], [-w / 2 - 0.01, -0.55, -4.65 + i * 1.42], MAT.chassisEdge);
  }
  return group;
}

const SWITCH_FRONT = 6;
const SWITCH_DEPTH = 9;
const SWITCH_DC = [5.65, -0.38, SWITCH_FRONT - SWITCH_DEPTH];
const switchJack = (index) => [-6.8 + index * 1.34, -0.25, SWITCH_FRONT];
const switchCable = (index) => switchJack(index).map((value, axis) => axis === 2 ? value + 1.06 : value);

function buildSwitch(w = 16, h = 3.5, d = SWITCH_DEPTH) {
  const group = new THREE.Group();
  const front = SWITCH_FRONT;
  addBox(group, [w, h, d], [0, 0.25, front - d / 2], MAT.metal, { castShadow: true });
  addBox(group, [w, h - 0.04, 0.15], [0, 0.25, front], MAT.metal);
  for (let i = 0; i < 8; i += 1) {
    const [x, y, z] = switchJack(i);
    addRj45(group, x, y, z + 0.12, 0.82);
    const plug = [MAT.yellowPlug, MAT.plastic][i] || MAT.chassisEdge;
    addBox(group, [0.82, 0.52, 0.56], [x, y, z + 0.46], plug);
    addBox(group, [0.61, 0.29, 0.42], [x, y, z + 0.90], plug);
  }
  addSfpCage(group, [1.65, 1.26, 0.42], [6.1, -0.17, front + 0.26]);
  addStencil(group, [1.85, 0.22], [6.1, 0.77, front + 0.12], "SFP+ 10G", {
    color: "#191d18",
    font: "700 42px monospace",
  });
  addStencil(group, [6.1, 0.44], [-w / 2 + 3.65, 0.87, front + 0.09], "2.5G Web Managed Switch", {
    color: "#191d18", font: "700 37px sans-serif",
  });
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      addBox(group, [0.035, 0.13, 0.15], [w / 2 + 0.007, (row - 1) * 0.32, front - d / 2 + (col - 5.5) * 0.42], MAT.fan);
    }
  }
  const power = new THREE.Group();
  power.position.set(...SWITCH_DC);
  power.rotation.y = Math.PI;
  addBarrelJack(power, 0, 0, 0, 0.34);
  addCylinder(power, 0.27, 0.78, [0, 0, 0.43], MAT.chassisEdge, FORWARD_CYLINDER).name = "HORACO 12 V barrel plug";
  group.add(power);
  return group;
}

const SBC4_DC = [-2.8, 0.34, 3.3];

function buildSbc(tier) {
  const w = 10;
  const d = 6.2;
  const front = d / 2;
  const group = new THREE.Group();
  addBox(group, [w, 0.22, d], [0, 0, 0], MAT.pcbBlue, { castShadow: true });
  addBox(group, [w - 0.28, 0.04, d - 0.28], [0, 0.12, 0], MAT.pcbBlueLight);
  addBox(group, [12.4, 0.10, 7.6], [0, -0.18, 0], MAT.acrylic);
  if (tier === 3) addBox(group, [12.4, 0.1, 7.6], [0, 2.65, 0], MAT.acrylic);

  const gpio = buildGpioHeader([4.4, 0.42, 0.5], 26);
  gpio.position.set(-0.7, 0.32, -d / 2 + 0.38);
  group.add(gpio);

  // SoC, memory, eMMC and the Wi-Fi module.
  addBox(group, [1.9, 0.14, 1.7], [-1.35, 0.2, -0.45], MAT.chip);
  addBox(group, [0.9, 0.06, 0.5], [-1.35, 0.3, -0.45], MAT.label);
  addBox(group, [0.8, 0.1, 0.65], [0.35, 0.18, -1.55], MAT.chipTop);
  addBox(group, [0.8, 0.1, 0.65], [1.25, 0.18, -1.55], MAT.chipTop);
  addBox(group, [1.3, 0.12, 0.9], [3.15, 0.18, -1.25], MAT.chip);
  addBox(group, [1.0, 0.05, 0.3], [3.15, 0.26, -1.25], MAT.label);

  addBox(group, [3.6, 0.26, 3.0], [-1.35, 0.40, -0.45], MAT.metalDark, { castShadow: true });
  for (let i = 0; i < 8; i += 1) {
    addBox(group, [3.4, 0.68, 0.09], [-1.35, 0.86, -1.7 + i * 0.36], MAT.metalDark);
  }

  addUsbC(group, -3.35, 0.27, front + 0.02);
  addBox(group, [0.63, 0.32, 0.76], [-3.35, 0.27, front + 0.50], MAT.chassisEdge);
  addHdmi(group, -0.25, 0.36, front + 0.02);
  addUsbC(group, 1.6, 0.27, front + 0.02);
  addCylinder(group, 0.08, 0.06, [0.55, 0.20, front - 0.12], MAT.led, { segments: 8 });
  const sidePorts = new THREE.Group();
  sidePorts.position.x = w / 2;
  sidePorts.rotation.y = Math.PI / 2;
  group.add(sidePorts);
  addRj45(sidePorts, 0, 0.62, 0.02, 0.9);
  addBox(sidePorts, [0.76, 0.48, 0.55], [0, 0.62, 0.46], MAT.chassisEdge);
  addUsbA(sidePorts, -1.65, 0.44, 0.02);

  addStencil(group, [2.3, 0.5], [1.7, 0.17, 1.35], "OrangePi 5B", {
    color: "rgba(244, 242, 236, 0.85)",
    font: "700 56px sans-serif",
    rotation: [-Math.PI / 2, 0, 0],
  });
  for (const x of [-5.7, 5.7]) {
    for (const z of [-3.34, 3.34]) {
      const leg = tier === 1 ? 1.245 : 2.75;
      addCylinder(group, 0.17, leg, [x, -0.23 - leg / 2, z], MAT.gold, { segments: 8 });
      if (tier === 3) addCylinder(group, 0.17, 2.73, [x, 1.235, z], MAT.gold, { segments: 8 });
      addScrew(group, x, tier === 3 ? 2.72 : -0.10, z, 0.19, 0.08);
    }
  }
  for (const x of [-4.45, 4.45]) {
    for (const z of [-2.55, 2.55]) addCylinder(group, 0.19, 0.08, [x, -0.12, z], MAT.gold, { segments: 8 });
  }
  return group;
}

function buildSbc4() {
  const group = new THREE.Group();
  const board = new THREE.Group();
  board.rotation.y = -Math.PI / 2;
  for (const part of INTERNALS_LAYOUT.orpi4) {
    const mesh = buildPartMesh(part);
    mesh.position.set(...part.pos);
    if (part.id === "power") addBox(mesh, [0.66, 0.31, 0.75], [0, 0, 0.48], MAT.tealPlug).name = "OrangePi 4 LTS power plug";
    board.add(mesh);
  }
  group.add(board);
  return group;
}

function buildNas(w = 12, h = 6.4, d = 12.6) {
  const group = new THREE.Group();
  const front = d / 2;
  addRoundedBox(group, [w, h, d], [0, -1.0, 0], 0.34, MAT.chassis);
  addRoundedBox(group, [w, 1.8, d], [0, 3.1, 0], 0.2, MAT.chassis, { bevel: 0.04 });

  // Heatsink fins sit under the external fan and beside the orange top strip.
  for (let i = 0; i < 13; i += 1) {
    addBox(group, [0.22, 0.46, d - 1.0], [-3.8 + i * 0.76, 4.23, 0], MAT.chassisEdge);
  }
  addBox(group, [1.35, 0.1, d - 1.9], [4.9, 4.06, 0], MAT.orange);
  const fan = buildNasFan([8.2, 1.45]);
  fan.position.set(0, 5.2, -0.25);
  group.add(fan);
  const io = buildNasIo(true);
  io.position.z = front;
  group.add(io);

  // Side vents and feet.
  for (let i = 0; i < 8; i += 1) {
    addBox(group, [0.04, 0.55, 0.3], [-w / 2 - 0.01, -1.4, -4.0 + i * 1.1], MAT.chassisEdge);
    addBox(group, [0.04, 0.55, 0.3], [w / 2 + 0.01, -1.4, -4.0 + i * 1.1], MAT.chassisEdge);
  }
  for (let i = 0; i < 4; i += 1) {
    addCylinder(group, 0.4, 0.46, [-(w / 2 - 0.95) + (i % 2) * (w - 1.9), -4.4,
      -(d / 2 - 0.95) + Math.floor(i / 2) * (d - 1.9)], MAT.fan, { segments: 16 });
  }
  for (let i = 0; i < 7; i += 1) {
    addBox(group, [w * 0.6, 0.12, 0.04], [0, -2.2 + i * 0.45, -d / 2 - 0.01], MAT.chassisEdge);
  }
  return group;
}

function buildNasIo(connected = false) {
  const group = new THREE.Group();
  const front = 0;
  addBox(group, [10.7, 3.4, 0.08], [0.2, -2.45, 0.03], MAT.chassisEdge);
  addBox(group, [10.4, 3.1, 0.1], [0.2, -2.45, 0.06], MAT.portBlack);
  addCylinder(group, 0.38, 0.18, [-4.5, -2.45, front + 0.08], MAT.metalDark, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 18,
  });
  addCylinder(group, 0.2, 0.1, [-4.5, -2.45, front + 0.17], MAT.portBlack, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 14,
  });
  if (connected) addCylinder(group, 0.33, 0.75, [-4.5, -2.45, front + 0.55], MAT.chassisEdge, FORWARD_CYLINDER).name = "NAS 12 V barrel plug";
  addStencil(group, [1.5, 0.3], [-4.5, -1.45, front + 0.12], "DC-12V", {
    color: "rgba(244, 242, 236, 0.62)",
    font: "600 44px sans-serif",
  });
  addRj45(group, -2.7, -2.45, front + 0.1, 0.95);
  addRj45(group, -1.0, -2.45, front + 0.1, 0.95);
  addStencil(group, [1.1, 0.3], [-2.7, -1.45, front + 0.12], "ETH1", {
    color: "rgba(244, 242, 236, 0.62)",
    font: "600 44px sans-serif",
  });
  addStencil(group, [1.1, 0.3], [-1.0, -1.45, front + 0.12], "ETH0", {
    color: "rgba(244, 242, 236, 0.62)",
    font: "600 44px sans-serif",
  });
  addUsbA(group, 1.45, -2.15, front + 0.1, true, 0.95);
  addUsbA(group, 1.45, -2.85, front + 0.1, true, 0.95);
  addHdmi(group, 3.6, -2.15, front + 0.1, 0.95);
  addHdmi(group, 3.6, -2.85, front + 0.1, 0.95);
  addCylinder(group, 0.48, 0.12, [5.15, -2.45, front + 0.08], MAT.metalDark, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 24,
  });
  addCylinder(group, 0.32, 0.12, [5.15, -2.45, front + 0.16], MAT.portBlack, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 20,
  });
  addCylinder(group, 0.06, 0.05, [5.15, -1.72, front + 0.14], MAT.led, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 8,
  });
  addStencil(group, [3.3, 0.9], [0.3, 0.5, front + 0.04], "CWWK", {
    color: "rgba(244, 242, 236, 0.9)",
    font: "700 96px sans-serif",
  });

  return group;
}

const PDU_PLUG_X = [-6.25, -2.0, 2.25, 6.5];
const PDU_FRONT = 3;
const PDU_CORD = [7.1, 0, -3.45];
const PDU_GAN_SLOT = 1;
const PDU_GAN_CORD = [PDU_PLUG_X[PDU_GAN_SLOT], -0.11, PDU_FRONT + 2.12];

function buildPdu(w = 22, h = 4.7, d = 6) {
  const group = new THREE.Group();
  addRoundedBox(group, [w, h, d], [0, 0, 0], 0.25, MAT.chassis);
  const front = d / 2;
  PDU_PLUG_X.forEach((x, i) => {
    const white = i === 0 || i === 3;
    const plug = white ? MAT.plastic : MAT.fan;
    const tilt = i === 0 ? -0.52 : i === 3 ? 0.44 : -0.32;
    addCylinder(group, 1.47, 0.14, [x, 0, front + 0.04], MAT.portBlack, {
      rotation: [Math.PI / 2, 0, 0],
      segments: 24,
    });
    addCylinder(group, 1.10, 0.3, [x, 0, front + 0.23], plug, {
      rotation: [Math.PI / 2, 0, 0],
      segments: 20,
    });
    const housing = addRoundedBox(group, [white ? 1.72 : 1.45, 1.60, 1.75], [x, -0.11, front + 0.98], 0.18, plug, {
      bevel: 0.12,
    });
    housing.rotation.z = tilt;
    if (i === PDU_GAN_SLOT) {
      housing.name = "GaN AC plug in front strip (schematic)";
      addCylinder(group, 0.23, 0.46, [x, -0.11, front + 1.91], MAT.chassisEdge, FORWARD_CYLINDER).name = "GaN AC plug cable exit";
    }
  });
  addBox(group, [1.31, 2.25, 0.22], [-9.6, 0, front + 0.06], MAT.portBlack);
  addBox(group, [0.95, 1.84, 0.38], [-9.6, 0, front + 0.22], MAT.rocker, { rotation: [-0.16, 0, 0] });
  addBox(group, [0.35, 0.06, 0.04], [-9.6, 0.37, front + 0.48], MAT.plastic);
  addCylinder(group, 0.29, 0.54, [PDU_CORD[0], PDU_CORD[1], -front - 0.23], MAT.chassisEdge, FORWARD_CYLINDER).name = "Front strip cord entry";
  return group;
}

const GAN_PORT_Y = [1.08, 0.22, -0.64, -1.50, -2.36, -3.22];
const GAN_FRONT = 3.5;
const GAN_AC = [0, -1.65, -4.18];

function buildUsbPsu() {
  const group = new THREE.Group();
  const w = 3.15;
  const h = 8.30;
  addRoundedBox(group, [w, h, 6.78], [0, 0, -0.11], 0.23, MAT.portBlack, { bevel: 0.12 });
  addBox(group, [w - 0.28, 5.86, 0.22], [0, -1.06, GAN_FRONT - 0.11], MAT.chassisEdge);
  for (const x of [-1.17, 1.17]) addBox(group, [0.51, 1.89, 0.22], [x, 2.83, GAN_FRONT - 0.11], MAT.chassisEdge);
  addBox(group, [w - 0.28, 0.22, 0.22], [0, 3.89, GAN_FRONT - 0.11], MAT.chassisEdge);
  addBox(group, [1.82, 1.86, 0.065], [0, 2.83, GAN_FRONT - 0.16], MAT.glass).name = "GaN display recess";
  for (const [y, text] of [[3.15, "12.89"], [2.58, "10.3"]]) {
    addStencil(group, [1.62, 0.53], [0, y, GAN_FRONT - 0.12], text, { color: "#82c85c", font: "700 112px monospace" });
  }
  GAN_PORT_Y.forEach((y, i) => {
    if (i < 3) addUsbC(group, 0, y, GAN_FRONT - 0.07, 1.18);
    else addUsbA(group, 0, y, GAN_FRONT - 0.07, true, 1.18);
    if (i === 3) return;
    const material = i === 4 ? MAT.tealPlug : MAT.chassisEdge;
    const type = i < 3 ? `C${i + 1}` : `A${i - 2}`;
    addRoundedBox(group, [i < 3 ? 0.77 : 1.05, i < 3 ? 0.36 : 0.47, 0.88], [0, y, GAN_FRONT + 0.48], 0.12, material).name = `GaN ${type} plug`;
    if (i === 5) addBox(group, [1.03, 0.30, 0.20], [0, y, GAN_FRONT + 0.87], MAT.orange);
  });
  addRoundedBox(group, [1.36, 0.79, 0.77], [GAN_AC[0], GAN_AC[1], GAN_AC[2] + 0.4], 0.13, MAT.chassisEdge).name = "GaN rear AC connector (schematic)";
  addCylinder(group, 0.24, 0.34, GAN_AC, MAT.chassisEdge, FORWARD_CYLINDER).name = "GaN AC cable exit";
  return group;
}

const SPLITTER_SIZE = [19.5, 3.7, 3.6];
const SPLITTER_SOCKETS = [-7.55, -4.53, -1.51, 1.51, 4.53, 7.55];
const SPLITTER_LOADS = { chuwi: 0, legion: 1, nas: 3, front: 5 };
const SPLITTER_CORD = [-9.9, 0, 0];
const SPLITTER_FACE_Z = -SPLITTER_SIZE[2] / 2 + 0.28;
const SPLITTER_PLUG_EXIT = 1.14;

function addMainsPlug(parent, x, y, z) {
  const plug = addCylinder(parent, 0.96, 0.93, [x, y, z + 0.25], MAT.fan, FORWARD_CYLINDER);
  addCylinder(plug, 0.37, 0.51, [0, 0.63, 0], MAT.chassisEdge);
  return plug;
}

function buildRearSplitter() {
  const group = new THREE.Group();
  const [w, h, d] = SPLITTER_SIZE;
  addRoundedBox(group, [w, h, d - 0.56], [0, 0, 0.28], 0.35, MAT.chassis);
  const panel = buildSchukoFace([w, h, 0.56], SPLITTER_SOCKETS.map((x) => [-x, 0]), 1.38);
  panel.position.z = SPLITTER_FACE_Z;
  panel.rotation.y = Math.PI;
  group.add(panel);
  Object.entries(SPLITTER_LOADS).forEach(([load, socket]) => {
    const x = -SPLITTER_SOCKETS[socket];
    addMainsPlug(panel, x, 0, 0.20).name = `Rear splitter ${load} plug`;
    addCylinder(panel, 0.23, 0.30, [x, 0, SPLITTER_PLUG_EXIT - 0.13], MAT.chassisEdge, FORWARD_CYLINDER).name = `Rear splitter ${load} cable exit`;
  });
  addCylinder(group, 0.32, 0.4, [SPLITTER_CORD[0] + 0.14, 0, 0], MAT.fan, { rotation: [0, 0, Math.PI / 2] }).name = "Rear splitter cord entry";
  return group;
}

const CHUWI_CHARGER_HEIGHT = 13.2;
const NAS_ADAPTER_AC = [-3.46, 0, 0];
const NAS_ADAPTER_DC = [3.46, 0, 0];

function buildNasAdapter() {
  const group = new THREE.Group();
  addRoundedBox(group, [6.35, 2.05, 3.45], [0, 0, 0], 0.32, MAT.chassis);
  addBox(group, [3.26, 0.035, 1.92], [0, 1.04, 0], MAT.metalDark);
  for (const [x, name] of [[NAS_ADAPTER_AC[0], "AC"], [NAS_ADAPTER_DC[0], "DC"]]) {
    addCylinder(group, 0.24, 0.60, [x * 0.95, 0, 0], MAT.chassisEdge, { rotation: [0, 0, Math.PI / 2] }).name = `NAS adapter ${name} cable exit`;
  }
  return group;
}

function buildCharger([w, h, d], cloverleaf) {
  const group = new THREE.Group();
  addRoundedBox(group, [w, h, d], [0, 0, 0], 0.52, MAT.chassis, { bevel: 0.18 });
  addCylinder(group, 0.36, 0.72, [0, h / 2 + 0.25, 0], MAT.chassisEdge).name = "Charger cable exit";
  const ac = addRoundedBox(group, [2.15, 1.01, 1.31], [0, -h / 2 - 0.31, 0], 0.24, MAT.fan);
  ac.name = cloverleaf ? "IEC C5 AC plug" : "AC inlet plug";
  if (cloverleaf) {
    for (const [x, z] of [[-0.51, 0], [0.51, 0], [0, 0.37]]) {
      addCylinder(ac, 0.51, 0.51, [x, 0.23, z], MAT.fan);
    }
  }
  return group;
}

function buildRoofCharger(w = 16, h = 2.3, d = 7.5) {
  const group = new THREE.Group();
  addRoundedBox(group, [w, h, d], [0, 0, 0], 0.55, MAT.chassis, { bevel: 0.16 });
  addBox(group, [w - 0.8, 0.05, d - 0.8], [0, h / 2 + 0.02, 0], MAT.chassisEdge);
  for (let i = 0; i < 6; i += 1) {
    addBox(group, [0.1, 0.04, d * 0.55], [-5 + i * 2, h / 2 + 0.08, 0], MAT.fan);
  }
  addBox(group, [0.16, 1.02, 1.6], [-w / 2 - 0.04, 0, 0], MAT.portBlack).name = "AC inlet";
  addCylinder(group, 0.26, 0.5, [w / 2 + 0.2, 0, 0], MAT.chassisEdge, {
    rotation: [0, 0, Math.PI / 2],
  }).name = "DC cable exit";
  return group;
}

const UPS_PANEL_SIZE = [6.62, 17.8, 0.56];
const UPS_DEPTH = 26.53;
const UPS_OUTPUT_X = UPS_PANEL_SIZE[0] * UPS_SOCKET_X;
const UPS_OUTPUT_Y = UPS_PANEL_SIZE[1] * UPS_SOCKET_ROWS[0];
const UPS_MONITOR_X = UPS_PANEL_SIZE[0] * 0.335;
const UPS_MONITOR_Y = UPS_PANEL_SIZE[1] * 0.408;

function buildUps(w = 7.17, h = 19.0, d = UPS_DEPTH, service = false) {
  const group = new THREE.Group();
  const shellHeight = h - 0.25;
  const front = d / 2;
  const fasciaScale = w / 10.1;
  if (service) {
    const bottom = -shellHeight / 2;
    const batteryTop = bottom + 11.2;
    const mainHeight = shellHeight / 2 - batteryTop;
    addRoundedBox(group, [w, d - 0.8, mainHeight], [0, batteryTop + mainHeight / 2, 0.16], 0.78, MAT.chassis).rotation.x = Math.PI / 2;
    addBox(group, [w - 0.1, 0.27, d - 0.64], [0, bottom + 0.14, 0.07], MAT.chassis);
    addBox(group, [w - 0.1, 11.2, 0.29], [0, bottom + 5.6, -front + 0.63], MAT.chassis);
    for (const x of [-w / 2 + 0.18, w / 2 - 0.18]) {
      addRoundedBox(group, [0.36, 11.1, d - 0.80], [x, bottom + 5.6, 0.14], 0.16, MAT.chassis);
    }
    addRoundedBox(group, [w * 0.86, 0.20, mainHeight - 0.4], [0, batteryTop + mainHeight / 2, front - 0.16], 0.30, MAT.chassisEdge).rotation.x = Math.PI / 2;
    addRoundedBox(group, [w * 0.77, 0.13, mainHeight - 0.9], [0, batteryTop + mainHeight / 2, front - 0.07], 0.28, MAT.glass).rotation.x = Math.PI / 2;
  } else {
    addRoundedBox(group, [w, d - 0.80, shellHeight], [0, 0, 0.16], 0.87, MAT.chassis, { bevel: 0.14 }).rotation.x = Math.PI / 2;
    addRoundedBox(group, [w * 0.86, 0.20, h - 1.15], [0, -0.08, front - 0.16], 0.45, MAT.chassisEdge).rotation.x = Math.PI / 2;
    addRoundedBox(group, [w * 0.77, 0.13, h - 1.85], [0, -0.08, front - 0.07], 0.30, MAT.glass).rotation.x = Math.PI / 2;
  }

  // Power button and status LEDs.
  addCylinder(group, 0.71 * fasciaScale, 0.12, [0, 7.0, front - 0.015], MAT.metal, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 28,
  });
  addCylinder(group, 0.57 * fasciaScale, 0.1, [0, 7.0, front + 0.012], MAT.portBlack, {
    rotation: [Math.PI / 2, 0, 0],
    segments: 24,
  });
  addStencil(group, [0.74 * fasciaScale, 0.58], [0, 7.0, front + 0.067], "⏻");

  const displayY = service ? 5.5 : 3.8;
  const buttonY = service ? 2.72 : -0.25;
  addBox(group, [5.65 * fasciaScale, service ? 2.24 : 3.08, 0.035], [0, displayY, front - 0.005], MAT.portBlack);
  addStencil(group, [2.18 * fasciaScale, 0.65], [0, displayY - 0.12, front + 0.018], "230 V", { color: "#5b6e73", font: "700 84px monospace" });
  [["SELECT", "DISPLAY", -1.5], ["ENTER", "MUTE", 1.5]].forEach(([label, button, offset]) => {
    const x = offset * fasciaScale;
    addStencil(group, [1.85 * fasciaScale, 0.37], [x, buttonY + 0.70, front + 0.019], label);
    addBox(group, [2.15 * fasciaScale, 0.61, 0.12], [x, buttonY, front + 0.015], MAT.metalDark);
    addStencil(group, [1.85 * fasciaScale, 0.4], [x, buttonY, front + 0.08], button);
  });
  if (!service) addStencil(group, [5.6 * fasciaScale, 1.0], [0, -7.0, front + 0.018], "CyberPower", {
    color: "rgba(244, 242, 236, 0.94)",
    font: "700 78px sans-serif",
  });

  for (const x of [-w / 2, w / 2]) {
    for (const y of [-7.5, 5.6]) {
      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 9; col += 1) {
          addBox(group, [0.035, 0.19, 1.64], [x, y + row * 0.44, -9.65 + col * 2.42], MAT.portBlack);
        }
      }
    }
  }
  for (let i = 0; i < 4; i += 1) {
    addCylinder(
      group,
      0.36,
      0.28,
      [-(w / 2 - 0.85) + (i % 2) * (w - 1.7), -shellHeight / 2 - 0.11, -(d / 2 - 0.85) + Math.floor(i / 2) * (d - 1.7)],
      MAT.fan,
      { segments: 14 },
    );
  }
  if (!service) group.add(buildUpsRear(true));
  return group;
}

function buildUpsRear(connected = false) {
  const rearPanel = buildOutletPanel(UPS_PANEL_SIZE);
  rearPanel.position.z = -UPS_DEPTH / 2 + UPS_PANEL_SIZE[2] / 2;
  rearPanel.rotation.y = Math.PI;
  if (connected) {
    addMainsPlug(rearPanel, -UPS_OUTPUT_X, UPS_OUTPUT_Y, 0.19).name = "UPS battery-backed output plug";
    addBox(rearPanel, [0.73, 0.64, 0.66], [UPS_MONITOR_X, UPS_MONITOR_Y, 0.62], MAT.metalDark).name = "UPS USB-B plug";
  }
  return rearPanel;
}

function buildFullSizeUps(size, rear = false) {
  const group = new THREE.Group();
  group.scale.set(size[0] / 7.17, size[1] / 19.0, size[2] / UPS_DEPTH);
  group.add(rear ? buildUpsRear() : buildUps(7.17, 19.0, UPS_DEPTH, true));
  return group;
}

function buildBatteryCover([w, h, d]) {
  const group = new THREE.Group();
  addRoundedBox(group, [w, d, h], [0, 0, 0], 0.53, MAT.chassisEdge).rotation.x = Math.PI / 2;
  addRoundedBox(group, [w * 0.9, 0.13, h - 0.38], [0, 0, d / 2], 0.34, MAT.glass).rotation.x = Math.PI / 2;
  addStencil(group, [5.5, 1.0], [0, -3.9, d / 2 + 0.085], "CyberPower");
  for (const x of [-w / 2 + 0.55, w / 2 - 0.55]) addBox(group, [0.32, h - 0.32, 0.38], [x, -0.12, -0.4], MAT.chassis);
  return group;
}

function buildUpsCartridge([w, h, d]) {
  const group = new THREE.Group();
  for (const z of [-d / 4, d / 4]) {
    addRoundedBox(group, [w, h - 0.30, d / 2 - 0.12], [0, -0.15, z], 0.13, MAT.chassisEdge).name = "Sealed lead-acid cell";
    addBox(group, [w, 0.34, d / 2 - 0.12], [0, h / 2 - 0.17, z], MAT.portBlack);
  }
  for (const y of [-h / 2 + 0.4, h / 2 - 0.68]) addBox(group, [w + 0.06, 0.30, d * 0.76], [0, y, 0], MAT.metalDark);
  for (const x of [-w / 2, w / 2]) addBox(group, [0.044, h - 0.4, 0.22], [x, -0.15, 0], MAT.portBlack);
  addBox(group, [4.86, 0.05, 2.90], [0, h / 2 + 0.04, 4.5], MAT.label);
  const terminal = h / 2 + 0.12;
  addCable(group, [[-1.25, terminal, 7.6], [-1.2, terminal + 0.42, 8.8], [-0.38, terminal + 0.2, 9.70]], 0xb24643, 0.09);
  addCable(group, [[1.25, terminal, 7.6], [1.2, terminal + 0.42, 8.8], [0.38, terminal + 0.2, 9.70]], 0x141514, 0.09);
  addBox(group, [1.34, 0.50, 0.69], [0, terminal + 0.2, 9.73], MAT.chipTop).name = "Keyed battery harness (schematic)";
  addBox(group, [0.34, 0.18, 0.54], [0.31, terminal + 0.52, 9.73], MAT.chipTop);
  return group;
}

function buildUpperCase(w = 36, d = 26) {
  const group = new THREE.Group();
  addRoundedBox(group, [w, 0.5, d], [0, 0, 0], 0.54, MAT.legionBase, { bevel: 0.09 });
  addBox(group, [w - 0.64, 0.5, 0.19], [0, -0.48, d / 2 - 0.25], MAT.legionBase);
  for (const x of [-w / 2 + 0.23, w / 2 - 0.23]) addBox(group, [0.19, 0.5, d - 8.5], [x, -0.48, 4.0], MAT.legionBase);
  addRoundedBox(group, [32.5, 0.06, 10.7], [0, 0.28, -1.9], 0.31, MAT.chassis);
  const keyRows = ["ESC F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 DEL", "` 1 2 3 4 5 6 7 8 9 0 - + BS",
    "TAB Q W E R T Y U I O P [ ] \\", "CAP A S D F G H J K L ; ' ENTER", "SHIFT Z X C V B N M , . / SHIFT", "CTRL FN WIN ALT SPACE ALT CTRL ← ↓ →"];
  const numpad = ["NUM / * -", "7 8 9 +", "4 5 6 +", "1 2 3 ↵", "0 0 . ↵"];
  keyRows.forEach((row, index) => {
    let left = -15.65;
    for (const key of row.split(" ")) {
      const width = key === "SPACE" ? 7.7 : ["SHIFT", "ENTER", "BS"].includes(key) ? 2.38 : index === 0 ? 1.65 : 1.56;
      const x = left + width / 2;
      const z = -6.25 + index * 1.73;
      addRoundedBox(group, [width, 0.17, index === 0 ? 0.84 : 1.40], [x, 0.39, z], 0.18, MAT.chassisEdge);
      if (key !== "SPACE") addStencil(group, [Math.min(0.9, width - 0.15), 0.43], [x, 0.482, z], key, { rotation: [-Math.PI / 2, 0, 0] });
      left += width + 0.15;
    }
  });
  numpad.forEach((row, index) => row.split(" ").forEach((key, col) => {
    const x = 10.35 + col * 1.54;
    const z = -4.53 + index * 1.73;
    addRoundedBox(group, [1.38, 0.17, 1.40], [x, 0.39, z], 0.18, MAT.chassisEdge);
    addStencil(group, [0.61, 0.43], [x, 0.482, z], key, { rotation: [-Math.PI / 2, 0, 0] });
  }));
  addRoundedBox(group, [10.6, 0.10, 7.0], [-4.2, 0.29, 7.65], 0.30, MAT.chassis);
  addCylinder(group, 0.62, 0.11, [0, 0.32, -8.55], MAT.chassis, { segments: 22 });
  addCylinder(group, 0.10, 0.06, [0, 0.39, -8.55], MAT.plastic, { segments: 10 });
  return group;
}

function buildDisplay(w, d) {
  const group = new THREE.Group();
  addRoundedBox(group, [w, 0.50, d], [0, 0, d / 2], 0.74, MAT.legionLid);
  addBox(group, [w - 0.86, 0.06, d - 0.82], [0, -0.27, d / 2], MAT.portBlack);
  addBox(group, [w - 1.42, 0.04, 19.5], [0, -0.31, d / 2 + 0.40], MAT.glass).name = "LCD panel";
  addCylinder(group, 0.15, 0.04, [0, -0.31, d - 0.85], MAT.metalDark, { segments: 12 });
  addStencil(group, [5.5, 1.1], [-12.4, 0.254, d - 1.7], "LEGION", { rotation: [-Math.PI / 2, 0, 0] });
  return group;
}

function buildHingeStrip([w, h, d]) {
  const group = new THREE.Group();
  addRoundedBox(group, [w, h, d], [0, 0, -d / 2], 0.34, MAT.legionBase);
  for (const x of [-w * 0.33, w * 0.33]) {
    addCylinder(group, 0.23, 1.8, [x, 0.0, 0], MAT.metalDark, { rotation: [0, 0, Math.PI / 2] });
  }
  return group;
}

function buildLegionBoard() {
  const group = new THREE.Group();
  const outline = [[-17.1, -12.7], [17.1, -12.7], [17.1, -10.7], [11.2, -10.7], [11.2, -2.25], [16.55, -2.25],
    [16.55, 2.95], [12.2, 2.95], [12.2, 4.7], [-10.7, 4.7], [-10.7, 2.38], [-17.0, 2.38],
    [-17.0, -3.35], [-11.7, -3.35], [-11.7, -10.7], [-17.1, -10.7]];
  const shape = new THREE.Shape().moveTo(outline[0][0], outline[0][1]);
  outline.slice(1).forEach(([x, z]) => shape.lineTo(x, z));
  const pcb = new THREE.Mesh(new THREE.ExtrudeGeometry(shape.closePath(), { depth: 0.16, bevelEnabled: false }), MAT.pcb);
  pcb.rotation.x = Math.PI / 2;
  pcb.position.y = 0.08;
  pcb.castShadow = true;
  group.add(pcb, buildLegionRearPorts(-0.10));
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 6; i += 1) {
      addBox(group, [0.54, 0.21, 0.46], [sign * (2 + i * 0.62), 0.21, -8.3], MAT.chipTop);
      addBox(group, [0.32, 0.16, 0.36], [sign * (2 + i * 0.62), 0.17, -9.04], MAT.gold);
    }
  }
  for (const z of [0.60, 3.95]) addMemorySocket(group, 6.76, 0, 0.19, z - 1.50);
  for (const [x, z] of [[-10.4, 0.4], [10.4, 1.2]]) addM2Socket(group, x, 0.16, z);
  addM2Socket(group, -13.25, 0.16, 0.5, 3);
  return group;
}

function buildLegionBottom([w, h, d]) {
  const holes = [];
  for (let row = 0; row < 14; row += 1) {
    for (const x of [-10.3, -3.45, 3.45, 10.3]) {
      const z = -8.6 + row * 0.48;
      holes.push(new THREE.Path().moveTo(x - 3.22, z).lineTo(x + 3.22, z)
        .lineTo(x + 3.22, z + 0.24).lineTo(x - 3.22, z + 0.24).closePath());
    }
  }
  const group = buildPerforatedPlate([w, h, d], MAT.legionBase, holes);
  addBox(group, [w - 0.6, 1.09, 0.2], [0, 0.63, d / 2 - 0.17], MAT.legionBase);
  for (const x of [-w / 2 + 0.14, w / 2 - 0.14]) addBox(group, [0.2, 1.09, d - 8.4], [x, 0.63, 4.02], MAT.legionBase);
  for (const z of [-10.30, 11.75]) {
    for (const x of [-w * 0.3, w * 0.3]) addRoundedBox(group, [w * 0.28, 0.28, 0.61], [x, -0.24, z], 0.19, MAT.fan);
  }
  for (const z of [-11.7, 11.7]) {
    for (const x of [-16.6, -8.3, 0, 8.3, 16.6]) addScrew(group, x, -0.37, z, 0.16, 0.12);
  }
  return group;
}

function buildIoBoard() {
  const group = new THREE.Group();
  addBox(group, [2.35, 0.16, 3.45], [0, 0, 0], MAT.pcb, { castShadow: true });
  const side = new THREE.Group();
  side.position.set(1.12, 0.27, -0.20);
  side.rotation.y = Math.PI / 2;
  addUsbA(side, 0.38, 0, 0.02);
  addBox(side, [0.55, 0.15, 0.24], [-0.73, -0.03, 0.03], MAT.portBlack);
  group.add(side);
  addBox(group, [0.52, 0.22, 0.90], [-0.66, 0.16, 0.70], MAT.chip);
  addBox(group, [3.85, 0.05, 0.82], [-2.15, 0.18, 0.82], MAT.label).name = "I/O ribbon";
  addBox(group, [0.52, 0.07, 0.82], [-3.99, 0.19, 0.82], MAT.pcbBlueLight);
  return group;
}

function buildDcBracket() {
  const group = new THREE.Group();
  addBox(group, [2.52, 0.13, 1.72], [0, -0.39, 0.54], MAT.metalDark, { castShadow: true });
  addRoundedBox(group, [1.69, 0.85, 1.21], [0, 0, 0.62], 0.13, MAT.portBlack);
  addBox(group, [1.27, 0.57, 0.05], [0, 0, -0.01], MAT.yellowPlug);
  addBox(group, [1.08, 0.38, 0.05], [0, 0, -0.04], MAT.portBlack);
  addBox(group, [0.09, 0.17, 0.08], [0, 0, -0.07], MAT.gold);
  addScrew(group, 1.05, -0.24, 0.88, 0.16, 0.1);
  return group;
}

const LEGION_DEPTH = 26.061;
const LEGION_ETHERNET_X = 10.8;
const LEGION_POWER_X = -10.8;
const LEGION_PORT_Y = -0.36;
const LEGION_ETHERNET_EXIT = 1.06;
const LEGION_POWER_EXIT = 1.72;

function buildLegionRearPorts(y) {
  const ports = new THREE.Group();
  ports.position.set(0, y, -LEGION_DEPTH / 2);
  ports.rotation.y = Math.PI;
  addRj45(ports, -LEGION_ETHERNET_X, 0, 0.10, 0.9);
  addUsbC(ports, -7.5, 0, 0.10);
  addUsbA(ports, -4.2, 0, 0.10);
  addUsbA(ports, -0.9, 0, 0.10);
  addHdmi(ports, 3.1, 0, 0.10);
  addUsbA(ports, 7.1, 0, 0.10, false);
  return ports;
}

function buildClosedLaptop(w = 36.256, d = LEGION_DEPTH) {
  const group = new THREE.Group();
  const body = new THREE.Group();
  body.name = "Legion body";
  group.add(body);
  const edge = w / 2;
  const rear = -d / 2;
  const front = d / 2;
  const deck = 1.8;
  const bottom = -1.16;
  const sideStart = rear + 1.03;
  const sideEnd = sideStart + 9.5;
  const rearInner = 12.70;
  const rearOuter = rearInner + 5;

  // The middle layer steps inward where the exhausts open into the base.
  const right = [[0, rear], [rearInner, rear], [rearInner, rear + 0.77], [rearOuter, rear + 0.77],
    [rearOuter, rear], [edge, rear], [edge, sideStart], [edge - 0.7, sideStart],
    [edge - 0.7, sideEnd], [edge, sideEnd], [edge, front - 0.6], [edge - 0.6, front], [0, front]];
  const outline = new THREE.Shape().moveTo(0, -rear);
  right.slice(1).forEach(([x, z]) => outline.lineTo(x, -z));
  right.slice(1, -1).reverse().forEach(([x, z]) => outline.lineTo(-x, -z));
  outline.closePath();
  const base = new THREE.Mesh(new THREE.ExtrudeGeometry(outline, { depth: 1.50, bevelEnabled: false }), MAT.legionBase);
  base.rotation.x = -Math.PI / 2;
  base.position.y = -0.96;
  base.castShadow = true;
  base.receiveShadow = true;
  body.add(base);
  addRoundedBox(body, [w, 0.20, d], [0, bottom + 0.10, 0], 0.64, MAT.legionBase, { bevel: 0.06 });
  addRoundedBox(body, [w, 0.16, d], [0, 0.62, 0], 0.57, MAT.legionBase, { bevel: 0.05 });
  addRoundedBox(body, [w, 0.715, deck], [0, 1.0575, rear + deck / 2], 0.35, MAT.legionBase).name = "Legion rear deck";
  addRoundedBox(body, [w - 0.16, 0.50, d - deck - 0.10], [0, 1.00, deck / 2 + 0.03], 0.75, MAT.legionLid).name = "Legion Phantom Blue lid";
  for (const x of [-w * 0.33, w * 0.33]) {
    addBox(body, [2.24, 0.42, 0.12], [x, 0.93, rear + deck - 0.06], MAT.portBlack);
    addCylinder(body, 0.21, 1.75, [x, 0.92, rear + deck + 0.02], MAT.metalDark, { rotation: [0, 0, Math.PI / 2] }).name = "Legion recessed hinge";
  }
  addStencil(body, [5.5, 1.1], [-w * 0.37, 1.253, front - 1.7], "LEGION", {
    color: "rgba(244, 242, 236, 0.38)",
    font: "700 60px sans-serif",
    rotation: [-Math.PI / 2, 0, 0],
  });

  for (const sign of [-1, 1]) {
    const side = sign === 1 ? "right" : "left";
    const sideVent = new THREE.Group();
    sideVent.name = `Legion ${side} side exhaust`;
    body.add(sideVent);
    addBox(sideVent, [0.05, 1.48, 9.5], [sign * (edge - 0.68), -0.21, (sideStart + sideEnd) / 2], MAT.portBlack);
    for (let i = 0; i < 13; i += 1) {
      addBox(sideVent, [0.64, 1.45, 0.14], [sign * (edge - 0.355), -0.21, sideStart + (i + 0.5) * 9.5 / 13], MAT.legionBase);
    }
    const rearVent = new THREE.Group();
    rearVent.name = `Legion ${side} rear exhaust`;
    body.add(rearVent);
    const center = sign * (rearInner + rearOuter) / 2;
    addBox(rearVent, [5, 1.48, 0.06], [center, -0.21, rear + 0.74], MAT.portBlack);
    for (const y of [-0.89, 0.47]) addBox(rearVent, [5, 0.16, 0.78], [center, y, rear + 0.39], MAT.legionBase);
    for (let i = 0; i < 7; i += 1) {
      addBox(rearVent, [0.13, 1.20, 0.68], [sign * (rearInner + (i + 0.5) * 5 / 7), -0.21, rear + 0.37], MAT.legionBase);
    }
  }

  const intake = new THREE.Group();
  intake.name = "Legion underside intake";
  body.add(intake);
  addBox(intake, [w - 7.9, 0.035, 7.3], [0, bottom - 0.012, -5.22], MAT.portBlack);
  for (let i = 0; i < 16; i += 1) {
    addBox(intake, [w - 8.05, 0.034, 0.16], [0, bottom - 0.039, -8.6 + i * 0.45], MAT.legionBase);
  }
  for (const x of [-4.7, 4.7]) addBox(intake, [0.21, 0.032, 7.15], [x, bottom - 0.058, -5.22], MAT.legionBase);
  for (const z of [rear + 2.7, front - 1.28]) {
    for (const x of [-w * 0.30, w * 0.30]) addRoundedBox(body, [w * 0.28, 0.14, 0.59], [x, bottom - 0.07, z], 0.19, MAT.fan);
  }

  const rightPorts = new THREE.Group();
  rightPorts.position.x = edge;
  rightPorts.rotation.y = Math.PI / 2;
  addUsbA(rightPorts, 0.75, -0.24, 0.02);
  addCylinder(rightPorts, 0.045, 0.05, [-0.51, -0.20, 0.06], MAT.plastic, FORWARD_CYLINDER).name = "Legion status indicator";
  addBox(rightPorts, [0.7, 0.21, 0.06], [-1.57, -0.22, 0.03], MAT.portBlack);
  addBox(rightPorts, [0.22, 0.18, 0.06], [-1.73, -0.22, 0.07], MAT.fanBlade).name = "Legion e-camera shutter";
  const leftPorts = new THREE.Group();
  leftPorts.position.x = -edge;
  leftPorts.rotation.y = -Math.PI / 2;
  addUsbC(leftPorts, -0.58, -0.25, 0.02);
  addBarrelJack(leftPorts, 0.90, -0.28, 0.02, 0.21);
  body.add(leftPorts, rightPorts);

  const rearPorts = buildLegionRearPorts(LEGION_PORT_Y);
  addBox(rearPorts, [1.65, 0.91, 0.16], [-LEGION_POWER_X, 0, 0.06], MAT.portBlack);
  body.add(rearPorts);
  const connections = new THREE.Group();
  connections.position.copy(rearPorts.position);
  connections.rotation.copy(rearPorts.rotation);
  group.add(connections);
  addBox(connections, [0.84, 0.52, 0.80], [-LEGION_ETHERNET_X, 0, LEGION_ETHERNET_EXIT - 0.40], MAT.yellowPlug).name = "Legion RJ45 plug";
  addBox(connections, [1.28, 0.69, 0.35], [-LEGION_POWER_X, 0, 0.21], MAT.yellowPlug);
  addRoundedBox(connections, [1.47, 0.85, 1.02], [-LEGION_POWER_X, 0, 0.85], 0.14, MAT.metalDark).name = "Legion Slim Tip plug";
  addCylinder(connections, 0.245, 0.46, [-LEGION_POWER_X, 0, LEGION_POWER_EXIT - 0.19], MAT.chassisEdge, FORWARD_CYLINDER).name = "Legion Slim Tip strain relief";
  return group;
}

export function buildRackFrame() {
  const group = new THREE.Group();
  const halfW = 13.175;
  const halfD = 12.3;
  const lidTop = RACK.height;
  const postHeight = lidTop - 0.25;
  const shadow = { castShadow: true };
  const post = new THREE.Shape().moveTo(-0.875, 0).lineTo(-0.875, postHeight)
    .lineTo(0.875, postHeight).lineTo(0.875, 0).closePath();
  for (let i = 0; i < 17; i += 1) {
    post.holes.push(new THREE.Path().absarc(0, 2 + 2 * i, 0.17, 0, Math.PI * 2));
  }
  const postGeometry = new THREE.ExtrudeGeometry(post, { depth: 1.2, bevelEnabled: false, curveSegments: 5 });
  for (const x of [-halfW, halfW]) {
    const frontPost = new THREE.Mesh(postGeometry, MAT.metal);
    frontPost.position.set(x, 0, halfD - 0.6);
    frontPost.castShadow = true;
    frontPost.receiveShadow = true;
    group.add(frontPost);
    addBox(group, [1.75, postHeight, 1.2], [x, postHeight / 2, -halfD], MAT.metal, shadow);
    addBox(group, [1.65, 0.05, 1.15], [x, -0.025, halfD], MAT.metalDark);
    addBox(group, [1.65, 0.05, 1.15], [x, -0.025, -halfD], MAT.metalDark);
    for (const y of [0.45, 37.30]) {
      addBox(group, [1.2, 0.9, 24.6], [x, y, 0], MAT.metal, shadow);
    }
  }
  for (const y of [0.45, 37.30]) {
    addBox(group, [24.6, 0.9, 1.2], [0, y, -halfD], MAT.metal, shadow);
  }
  addBox(group, [26, 0.9, 0.8], [0, 0.45, 6.0], MAT.metal, shadow);
  addBox(group, [24.6, 2.7, 0.95], [0, 36.4, halfD], MAT.metal, shadow);

  for (const y of [5.32, 14.25, 25.46, 29.64]) {
    addBox(group, [24.4, 0.25, 21.5], [0, y, 0], MAT.chassis, shadow);
    addBox(group, [24.4, 0.45, 0.2], [0, y - 0.1, 10.65], MAT.chassisEdge);
    for (const x of [-halfW, halfW]) {
      addBox(group, [1.55, 0.28, 24.6], [x - Math.sign(x) * 0.4, y, 0], MAT.chassis);
    }
  }
  for (const [y, screws] of [[7.15, [6, 8]], [15.15, [14, 16]], [26.95, [26, 28]], [31.15, [30, 32]], [2.1, [1, 3]]]) {
    for (const x of [-halfW, halfW]) {
      addBox(group, [1.22, 3.6, 0.24], [x, y, 12.91], MAT.chassisEdge);
      for (const screwY of screws) {
        addScrew(group, x, screwY, 13.04, 0.23, 0.09).rotation.x = Math.PI / 2;
      }
    }
  }
  for (const x of [-12.1, 12.1]) addBox(group, [2.3, 3.45, 0.44], [x, 2.1, 12.61], MAT.chassisEdge);

  const w = RACK.width / 2;
  const d = RACK.depth / 2;
  const lid = new THREE.Shape().moveTo(-w, -d).lineTo(-w, d).lineTo(w, d).lineTo(w, -d).closePath();
  for (let column = 0; column < 14; column += 1) {
    for (let row = 0; row < 6; row += 1) {
      const x = (column - 6.5) * 1.58;
      const y = (row - 2.5) * 2.8;
      lid.holes.push(new THREE.Path().absarc(x, y - 0.5, 0.325, Math.PI, 2 * Math.PI)
        .absarc(x, y + 0.5, 0.325, 0, Math.PI).closePath());
    }
  }
  const lidMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(lid, {
    depth: 0.25, bevelEnabled: false, curveSegments: 4,
  }), MAT.chassis);
  lidMesh.rotation.x = -Math.PI / 2;
  lidMesh.position.y = postHeight;
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  group.add(lidMesh);

  const handleProfile = new THREE.Shape().moveTo(-4.68, 0.3).lineTo(-4.68, 2.15)
    .quadraticCurveTo(-4.68, 2.92, -3.94, 2.92).lineTo(3.94, 2.92)
    .quadraticCurveTo(4.68, 2.92, 4.68, 2.15).lineTo(4.68, 0.3)
    .lineTo(4.18, 0.3).lineTo(4.18, 2.10).quadraticCurveTo(4.18, 2.43, 3.87, 2.43)
    .lineTo(-3.87, 2.43).quadraticCurveTo(-4.18, 2.43, -4.18, 2.10)
    .lineTo(-4.18, 0.3).closePath();
  const handleGeometry = new THREE.ExtrudeGeometry(handleProfile, {
    depth: 1.39, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2,
  });
  for (const x of [-11.5, 11.5]) {
    for (const z of [-4.5, 4.5]) {
      addRoundedBox(group, [1.55, 0.30, 2.1], [x, lidTop + 0.15, z], 0.18, MAT.metal);
      const screwZ = z + Math.sign(z) * 0.57;
      addCylinder(group, 0.28, 0.02, [x, lidTop + 0.295, screwZ], MAT.metalDark);
      addScrew(group, x, lidTop + 0.301, screwZ, 0.21, 0.02);
    }
    const handle = new THREE.Mesh(handleGeometry, MAT.metal);
    handle.name = "Rack lift handle";
    handle.rotation.y = Math.PI / 2;
    handle.position.set(x - 0.695, lidTop, 0);
    handle.castShadow = true;
    group.add(handle);
  }

  return group;
}

function addCable(parent, points, color = 0x2a2f28, radius = 0.14, width = 1) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  const segments = Math.max(24, points.length * 5);
  const sides = 6;
  const geometry = new THREE.TubeGeometry(curve, segments, radius, sides, false);
  if (width > 1) {
    const vertices = geometry.attributes.position;
    const point = new THREE.Vector3();
    const crosswise = new THREE.Vector3();
    for (let i = 0; i <= segments; i += 1) {
      const center = curve.getPointAt(i / segments);
      const tangent = geometry.tangents[i];
      crosswise.set(1, 0, 0).addScaledVector(tangent, -tangent.x).normalize();
      for (let j = 0; j <= sides; j += 1) {
        const index = i * (sides + 1) + j;
        point.fromBufferAttribute(vertices, index).sub(center);
        point.addScaledVector(crosswise, point.dot(crosswise) * (width - 1)).add(center);
        vertices.setXYZ(index, point.x, point.y, point.z);
      }
    }
    geometry.computeVertexNormals();
  }
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.8 }),
  );
  mesh.userData.curve = curve;
  mesh.castShadow = false;
  parent.add(mesh);
  return mesh;
}

export function buildRackCables(rack, devices) {
  const black = 0x151815;
  const white = 0xdedbd1;
  const endpoint = (id, x, y, z) => devices[id].localToWorld(new THREE.Vector3(x, y, z)).toArray();
  const switchPort = (index) => endpoint("hsw", ...switchCable(index));
  const switchY = switchPort(0)[1];
  const laptopEthernet = endpoint("legion", LEGION_ETHERNET_X, LEGION_PORT_Y, -LEGION_DEPTH / 2 - LEGION_ETHERNET_EXIT);
  const ethernetApproach = endpoint("legion", LEGION_ETHERNET_X, LEGION_PORT_Y, -LEGION_DEPTH / 2 - LEGION_ETHERNET_EXIT - 1.65);
  addCable(rack, [switchPort(0), [-4.5, switchY, 11.12], [-5.7, 27.0, 11.38],
    [-7.1, 28.1, 10.0], [-7.6, 28.45, 3.0], [-8.1, 28.25, -9.4], [-6.8, 27.1, -11.4],
    [7.4, 26.9, -12.35], [10.3, 26.55, -13.85], [14.6, 27.1, -14.35],
    [15.8, 29.1, -10.1], [15.7, 29.2, 2.5], ethernetApproach, laptopEthernet], 0xe6bb30, 0.19).name = "Legion Ethernet lead";
  addCable(rack, [switchPort(1), [-3.2, 26.7, 11.16], [-5.1, 25.9, 11.4], [-10, 26.1, 11.36],
    [-11.3, 27, 8.3], [-11.45, 27.3, -9.0], [-11.74, 25.55, -11.45], [-11.74, 22, -12.35],
    [-11.78, 2.0, -12.75], [-11.97, 0.79, -12.95], [-12.55, 0.23, -12.71]], white, 0.17);

  const ethernetEnds = [
    [[4.8, 22.18, 7.0], [1.3, 22.17, 4.7], [0.2, 22.17, 4.7]],
    [[5.0, 19.34, 7.2], [1.5, 19.32, 4.7], [0.2, 19.32, 4.7]],
    [[5.0, 16.47, 7.1], [1.45, 16.47, 4.7], [0.2, 16.47, 4.7]],
    [[8.0, 16.7, 11.6], [5.25, 15.6, 11.4], [5.26, 15.34, 10.16]],
    [[10.8, 14.4, 11.4], [10.5, 10.5, 11.8], [5.2, 7.5, 10.8], [3.36, 7.016, 8.48]],
    [[11.3, 20.4, 10.3], [11.65, 20.15, 4.2], [11.6, 22, -10.2], [10.3, 24.45, -11.6],
      [8.2, 29.9, -11.5], [3.1, 31.5, -9.05], [-1.15, 31.825, -6.45]],
  ];
  ethernetEnds.forEach((route, i) => {
    const plug = switchPort(i + 2);
    const [x] = plug;
    addCable(rack, [plug, [x, 26.7, 11.18],
      [x + 0.92 + i * 0.44, 24.9, 11.7 + i * 0.26], [3.45 + i * 1.3, 22.9 - i * 0.54, 10.3 + i * 0.38], ...route],
    black, 0.095, 2.65);
  });

  const gan = (port) => endpoint("usb-psu", 0, GAN_PORT_Y[port], GAN_FRONT + 0.90);
  for (const [port, tier] of [3, 2, 1].entries()) {
    const y = devices[`orpi5b-${tier}`].position.y + 0.27;
    const x = -10.45 - port * 0.22;
    const loomZ = 11.28 + port * 0.28;
    const ganY = gan(port)[1];
    addCable(rack, [gan(port), [-9.67, ganY, loomZ + 0.36], [x, ganY + 0.48, loomZ],
      [x, 14.1, loomZ], [x + 0.32, y - 0.78, loomZ], [-9.42, y, 9.57],
      endpoint(`orpi5b-${tier}`, -3.35, 0.27, 3.98)], black, 0.14).name = `GaN C${port + 1} to OrangePi 5B #${tier}`;
  }
  addCable(rack, [gan(4), [-8.54, 7.2, 11.98], [-7.20, 7.26, 11.67], [-3.1, 8.74, 10.92],
    [0.48, 12.87, 10.97], [1.73, 14.2, 11.14], [2.32, 15.08, 9.38],
    endpoint("orpi4", SBC4_DC[0] - 0.85, SBC4_DC[1], SBC4_DC[2])], 0x328f82, 0.14).name = "GaN A2 to OrangePi 4 LTS";

  // The voltage transition is schematic; the installed USB-to-12 V hardware is unconfirmed.
  addCable(rack, [gan(5), [-8.95, 6.35, 11.86], [-10.64, 6.43, 11.1], [-11.72, 6.8, 8.4],
    [-11.59, 6.94, -9.2], [-11.3, 7.5, -11.37], [-11.35, 12.02, -11.68]], black, 0.15).name = "GaN A3 power lead";
  addRoundedBox(rack, [0.55, 1.14, 0.59], [-11.35, 12.55, -11.68], 0.11, MAT.chassisEdge).name = "HORACO 12 V transition (schematic)";
  addCable(rack, [[-11.35, 13.06, -11.68], [-11.32, 24.0, -11.7], [-10.64, 26.3, -10.97],
    [-3.44, 26.68, -9.1], [7.53, 26.7, -8.3], [8.01, 26.7, -4.65],
    endpoint("hsw", SWITCH_DC[0], SWITCH_DC[1], SWITCH_DC[2] - 0.82)], black, 0.14).name = "HORACO 12 V barrel lead";

  const upsOut = endpoint("ups", UPS_OUTPUT_X, UPS_OUTPUT_Y, -UPS_DEPTH / 2 - 1.025);
  addCable(rack, [upsOut, [upsOut[0], 4.2, -16.6], [-14.6, 2.8, -15.5], [-10.8, 2.8, -15.35],
    [-10.99, 2.8, -12.85], endpoint("rear-splitter", ...SPLITTER_CORD)], black, 0.20).name = "UPS to rear splitter mains lead";

  const splitPlug = (load) => endpoint("rear-splitter", SPLITTER_SOCKETS[SPLITTER_LOADS[load]], 0, SPLITTER_FACE_Z - SPLITTER_PLUG_EXIT);
  addCable(rack, [splitPlug("chuwi"), [-7.55, 3.0, -16.42], [-6.40, 5.0, -16.28], [-6.0, 8.5, -14.72],
    endpoint("chuwi-psu", 0, -CHUWI_CHARGER_HEIGHT / 2 - 0.78, 0)], black, 0.18).name = "CHUWI AC lead";
  addCable(rack, [splitPlug("legion"), [-4.53, 3.1, -16.08], [-4.72, 4.2, -15.65], [-7.2, 9.6, -15.8],
    [-11.5, 22.0, -12.6], [-12.0, 35.0, -7.2], [-10.6, 38.6, -2.0],
    endpoint("psu", -8.35, 0, 0)], black, 0.18).name = "Legion AC lead";
  addCable(rack, [splitPlug("nas"), [1.51, 3.16, -16.01], [0.15, 5.0, -17.2], [-0.50, 7.4, -15.8],
    endpoint("nas-psu", ...NAS_ADAPTER_AC)], black, 0.16).name = "NAS adapter AC lead";
  addCable(rack, [endpoint("nas-psu", ...NAS_ADAPTER_DC), [9.7, 8.6, -15.4], [10.6, 7.9, -11.15],
    [10.85, 6.82, -3.3], [10.55, 6.48, 9.4], [7.2, 6.8, 11.8], [3.2, 7.17, 10.6],
    endpoint("cwwk", -4.5, -2.45, 7.225)], black, 0.17).name = "NAS 12 V lead";
  addCable(rack, [splitPlug("front"), [7.55, 2.95, -16.21], [10.2, 2.3, -15.1], [11.44, 2.03, -10.82],
    [10.7, 2.35, -2.0], [8.2, 2.35, 4.32], endpoint("pdu", ...PDU_CORD)], black, 0.20).name = "Front strip feed from rear splitter";
  addCable(rack, [endpoint("pdu", ...PDU_GAN_CORD), [-2.3, 1.60, 15.04], [-5.4, 1.19, 15.15], [-9.66, 2.17, 13.32],
    [-11.13, 4.66, 9.78], [-10.97, 6.70, 4.0], [-9.34, 7.66, 1.79], endpoint("usb-psu", ...GAN_AC)], black, 0.16).name = "GaN AC lead from front strip";

  const laptopPower = endpoint("legion", LEGION_POWER_X, LEGION_PORT_Y, -LEGION_DEPTH / 2 - LEGION_POWER_EXIT);
  const powerApproach = endpoint("legion", LEGION_POWER_X, LEGION_PORT_Y, -LEGION_DEPTH / 2 - LEGION_POWER_EXIT - 1.65);
  addCable(rack, [endpoint("psu", 8.35, 0, 0), [10.4, 38.7, 0.4], [12.8, 36.2, -5.4],
    [13.7, 32.4, -11.2], [14.2, 29.6, -14.8], powerApproach, laptopPower], black, 0.22).name = "Legion DC lead";
  for (let i = 0; i < 3; i += 1) {
    const coil = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.1, 6, 18),
      new THREE.MeshStandardMaterial({ color: black, metalness: 0.1, roughness: 0.8 }),
    );
    coil.rotation.x = Math.PI / 2;
    coil.position.set(7.2, 39.55, 0.1 + i * 0.3);
    coil.name = "Legion charger cable coil";
    rack.add(coil);
  }

  const chuwiPower = endpoint("chuwiaubox", 6.5, -0.3, -8.36);
  addCylinder(rack, 0.31, 0.74, [chuwiPower[0], chuwiPower[1], chuwiPower[2] + 0.36], MAT.chassisEdge, FORWARD_CYLINDER).name = "CHUWI DC barrel plug";
  addCable(rack, [endpoint("chuwi-psu", 0, CHUWI_CHARGER_HEIGHT / 2 + 0.59, 0), [-6.02, 26.0, -14.0],
    [-4.42, 30.85, -13.05], [3.8, 31.83, -10.78], [7.5, 31.83, -8.66], chuwiPower], black, 0.16).name = "CHUWI DC lead";

  const monitoring = endpoint("ups", -UPS_MONITOR_X, UPS_MONITOR_Y, -UPS_DEPTH / 2 - 0.66);
  const nasUsb = endpoint("cwwk", 1.45, -2.15, 7.15);
  addBox(rack, [0.65, 0.34, 0.59], [nasUsb[0], nasUsb[1], nasUsb[2] - 0.24], MAT.metalDark).name = "NAS USB monitoring plug";
  addCable(rack, [monitoring, [monitoring[0], 16.3, -16.0], [-16.35, 10.8, -15.53], [-14.5, 4.45, -13.87],
    [-14.65, 3.5, -8.7], [-13.25, 3.5, 6.56], [-11.24, 3.34, 10.3], [0.9, 4.46, 11.07],
    [5.9, 6.65, 10.75], [nasUsb[0], nasUsb[1], 9.65], nasUsb], 0x424540, 0.12).name = "UPS USB monitoring lead to NAS";
}

export const RACK_LAYOUT = {
  chuwiaubox: { pos: [1.2, 32.125, 1.5], build: buildMiniPC },
  hsw: { pos: [2.3, 27.085, 3.4], build: buildSwitch },
  "orpi5b-1": { pos: [-5.5, 15.85, 4.7], build: () => buildSbc(1) },
  "orpi5b-2": { pos: [-5.5, 18.70, 4.7], build: () => buildSbc(2) },
  "orpi5b-3": { pos: [-5.5, 21.55, 4.7], build: () => buildSbc(3) },
  orpi4: { pos: [6.9, 14.75, 5.5], build: buildSbc4 },
  cwwk: { pos: [5.3, 8.78, 3.7], scale: 0.72, build: buildNas },
  "usb-psu": { pos: [-8.65, 9.60, 6.80], build: buildUsbPsu },
  pdu: { pos: [0, 2.35, 9.5], build: buildPdu },
  psu: { pos: [-2.6, 39.15, 0], build: buildRoofCharger },
  "chuwi-psu": { pos: [-6.0, 17.0, -14.0], build: () => buildCharger([5.7, CHUWI_CHARGER_HEIGHT, 3.2], true) },
  "nas-psu": { pos: [4.1, 8.7, -15.8], build: buildNasAdapter },
  "rear-splitter": { pos: [0, 2.8, -12.35], build: buildRearSplitter },
  ups: { pos: [-18.0, 9.45, -0.97], ground: true, build: buildUps },
  legion: { pos: [17.40, 12.60, -5.40], scale: 0.97, rotation: [0, -Math.PI / 2, Math.PI / 2 + 0.15, "ZYX"], ground: "Legion body", build: buildClosedLaptop },
};

function part(id, build, size, pos, explodedY, annotations = {}) {
  return { id, build, size, pos, exploded: [pos[0], explodedY, pos[2]], ...annotations };
}

const landed = (id, build, size, pos, annotations) => part(id, build, size, pos, pos[1], annotations);
const chip = (id) => (size) => buildChip(size, id);
const pcb = (id, components) => (size) => buildBoard(size, id, { components, detail: false });
const gpio = (size) => buildGpioHeader(size, 26);
const screw = () => {
  const group = new THREE.Group();
  addScrew(group, 0, 0, 0, 0.19, 0.14);
  return group;
};

export const INTERNALS_LAYOUT = {
  chuwiaubox: [
    part("case", ([w, h, d]) => buildMiniPC(w, h, d, true), [15.4, 3.86, 15.2], [0, 0.48, 0], 8,
      { exploded: [0, 8, -2.4], labelAnchor: [0, 1.5, 2.4], labelNarrow: [45, -23] }),
    part("base", buildAuBoxBase, [15.4, 0.4, 15.2], [0, -1.65, 0], -8, { labelAnchor: [0, 0, 5.7], labelNarrow: [-64, 20] }),
    landed("board", buildAuBoxBoard, [13.6, 0.16, 13], [0, 0.27, 0]),
    landed("cpu", chip("ryzen 8745hs"), [3.4, 0.23, 3.4], [1.0, 0.075, -0.25], { rotation: [Math.PI, 0, 0] }),
    part("heatsink", buildAuBoxThermal, null, [0, -0.36, 0], -4, { labelAnchor: [-5.65, 0, -1.8], labelNarrow: [-74, 3] }),
    part("fan", buildAuBoxFan, null, [-1.37, -0.89, -0.20], -4.65, { labelAnchor: [-1.8, 0, 2.5], labelNarrow: [66, 18] }),
    part("ram", (size) => buildRamStack(size, 2, 3.25), [6.96, 0.22, 3], [1.90, 0.64, 3.37], 3, { labelNarrow: [54, 21] }),
    part("nvme", (size) => buildNvme(size, "aubox"), [8, 0.25, 2.2], [-1.75, 0.57, -4.95], 3.1),
    part("wifi", buildWifi, [3, 0.22, 2.2], [4.3, 0.56, -4.8], 3.0),
    part("cmos", buildCmos, null, [4.95, -0.30, 4.65], -4.24, { rotation: [Math.PI, 0, 0] }),
  ],
  cwwk: [
    part("case", buildNasBase, [10, 4.15, 10], [0, -0.88, 0], -6),
    part("board", buildNasBoard, [9, 0.16, 9], [0, -0.16, 0], -2, { labelScreen: [-68, 19] }),
    part("cpu", chip("n305"), [2.55, 0.28, 2.55], [-1.95, -0.38, -1.25], -2.22, { rotation: [Math.PI, 0, 0] }),
    part("ram", (size) => buildRam(size, "n305"), [6.96, 0.22, 3], [0, 0.17, 2.25], -1.2, { labelScreen: [81, 21] }),
    part("riser", buildNasRiser, [9.15, 0.16, 8.7], [0, 0.5, 0], 1.5, { labelAnchor: [-3.3, 0.12, 2.9], labelNarrow: [-82, 9] }),
    part("nvme", (size) => buildNasDrives(size, 1, "nvme"), [8, 0.3, 2.2], [3.45, 0.83, 0], 3.8, { labelAnchor: [0, 0.18, 3.3], labelNarrow: [70, 19] }),
    part("raid", (size) => buildNasDrives(size, 3, "raid"), [8, 0.3, 2.2], [-1.15, 0.83, 0], 3.8, { labelAnchor: [-2.3, 0.18, 2.3], labelNarrow: [-81, -15] }),
    part("lid", buildNasLid, [10, 1.75, 10], [0, 2, 0], 6.5, { exploded: [0, 6.5, -2.4], labelNarrow: [68, -5] }),
    part("fan", buildNasFan, [7, 1.5, 7], [0, 4.10, -0.25], 9.5, { exploded: [0, 9.5, -2.65], labelNarrow: [61, -17] }),
  ],
  legion: [
    part("display", ([w, , d]) => buildDisplay(w, d), [36, 0.5, 23.5], [0, 1.42, -11.21], 8.15,
      { explodedRotation: [-105 * Math.PI / 180, 0, 0], labelAnchor: [11.5, -0.36, 16.5], labelNarrow: [54, -19] }),
    part("hinge", buildHingeStrip, [36.256, 0.68, 1.82], [0, 1.15, -11.21], 7.75),
    part("upper", ([w, , d]) => buildUpperCase(w, d), [36.256, 0.5, LEGION_DEPTH], [0, 0.70, 0], 7,
      { labelAnchor: [-8.5, 0.4, 8.15], labelNarrow: [-69, -13] }),
    part("case", buildLegionBottom, [36.256, 0.34, LEGION_DEPTH], [0, -1.22, 0], -9,
      { labelAnchor: [0, 0, 10.5], labelScreen: [-43, 21] }),
    landed("board", buildLegionBoard, null, [0, 0, 0], { labelAnchor: [12.2, 0, 1.95], labelNarrow: [59, 16] }),
    part("battery", buildBattery, [26.7, 0.82, 8.4], [0, -0.47, 8.5], -4, { labelAnchor: [5.7, 0, 2.95], labelNarrow: [49, 12] }),
    part("ram", (size) => buildRamStack(size, 2), [6.76, 0.20, 3], [0, 0.33, 2.275], -3.05),
    part("ram-shield", buildLegionMemoryShield, [7.48, 0.33, 6.78], [0, 0.51, 2.28], -4.25),
    part("ssd", (size) => buildNvme(size, "legion"), [8, 0.24, 2.2], [10.4, 0.32, 1.2], -3.45),
    part("ssd-plates", buildLegionSsdPlates, [8.25, 0.24, 2.42], [0, 0.65, 0], -4.65),
    landed("cpu", chip("5600h"), [2.8, 0.22, 2.8], [3.15, 0.19, -6.40]),
    landed("gpu", chip("3060"), [3.05, 0.25, 3.05], [-3.15, 0.21, -6.40]),
    part("thermal", buildThermalModule, [31, 1.4, 10], [0, 0.31, -7.25], -3.15,
      { exploded: [-10.2, -3.15, 7.6], labelAnchor: [-11.3, 0.6, -0.65], labelNarrow: [-48, 14] }),
    part("wifi", buildWifi, [3, 0.21, 2.2], [-13.25, 0.31, 0.50], -3.22),
    part("cmos", buildLegionCmos, null, [-12.1, -0.32, 4.18], -4.25),
    part("speakers", buildLegionSpeakers, [2.58, 0.63, 3.5], [0, -0.47, 10.62], -4.0, { labelAnchor: [15.1, 0, 0] }),
    part("io", buildIoBoard, null, [16.35, -0.02, 0.20], -3.72),
    part("dc", buildDcBracket, null, [LEGION_POWER_X, -0.15, -13.01], -3.35),
  ],
  ups: [
    landed("case", buildFullSizeUps, [10, 26.5, 37], [0, 0, 0]),
    part("cover", buildBatteryCover, [9.1, 15.05, 0.52], [0, -5.22, 18.3], -9.72,
      { exploded: [0, -9.72, 20.0], labelAnchor: [1.3, -4.8, 0.35], labelNarrow: [-64, 17] }),
    part("battery", buildUpsCartridge, [6.5, 15.1, 19.9], [0, -5.17, 7.8], -5.17,
      { exploded: [0, -5.17, 19.1], labelAnchor: [2.75, 6.8, 9.1], labelNarrow: [61, 19] }),
    landed("outlets", (size) => buildFullSizeUps(size, true), [10, 26.5, 37], [0, 0, 0],
      { labelAnchor: [2.65, 3.4, -18.38], labelNarrow: [60, -17] }),
    part("fasteners", screw, null, [0, -13.01, 17.25], -14.92, { rotation: [Math.PI, 0, 0] }),
  ],
  hsw: [
    part("case", buildSwitchBase, [16, 1.75, 9], [0, -0.88, 0], -3.5),
    part("lid", buildSwitchCover, [16, 1.75, 9], [0, 0.87, 0], 6,
      { exploded: [0, 6, -1.55], labelAnchor: [-2.8, 0.85, 2.1], labelNarrow: [-58, -20] }),
    part("board", pcb("switch", 23), [14.8, 0.16, 7.6], [0, -0.80, 0], 0),
    part("controller", chip("switch controller"), [2.13, 0.23, 2.13], [0.8, -0.60, -1.27], 0.20),
    part("phy", chip("ethernet phy"), [1.84, 0.23, 1.84], [-2.7, -0.60, -1.27], 0.20),
    part("heatsinks", (size) => {
      const group = buildPassiveCooler(size);
      const other = buildPassiveCooler(size);
      other.position.x = -3.5;
      group.add(other);
      return group;
    }, [2.6, 0.9, 2.75], [0.8, 0.16, -1.27], 2.7, { labelNarrow: [65, -18] }),
    part("power", () => {
      const group = new THREE.Group();
      addBox(group, [1.03, 0.83, 1.40], [0, 0, -0.65], MAT.chipTop);
      addBarrelJack(group, 0, 0, 0, 0.34);
      return group;
    }, null, [5.65, -0.24, -4.5], 0.56, { rotation: [0, Math.PI, 0], labelNarrow: [61, 9] }),
    part("rj45", buildSwitchPorts, null, [0, -0.16, 0], 0.64, { labelAnchor: [-4, 0.2, 4.3], labelNarrow: [-65, 15] }),
    part("sfp", (size) => {
      const group = new THREE.Group();
      addSfpCage(group, size, [0, 0, 0]);
      return group;
    }, [1.65, 1.25, 3.2], [6.10, -0.16, 2.92], 0.64, { labelAnchor: [0, 0, 1.3], labelNarrow: [53, 25] }),
  ],
  orpi5b: [
    landed("board", (size) => buildSbcBoard(size, true), [10, 0.16, 6.2], [0, 0, 0]),
    landed("soc", chip("rk3588s"), [1.75, 0.16, 1.75], [-0.4, 0.16, 0], { labelNarrow: [-49, 22] }),
    landed("ram", () => buildSbcRam(true), null, [0, 0, 0], { labelAnchor: [-2, 0.18, 0] }),
    landed("emmc", () => buildSbcStorage(true), null, [0, 0, 0], { labelAnchor: [1.5, 0.20, 0.25] }),
    landed("wifi", chip("ap6275p"), [1.45, 0.18, 1.10], [2.05, 0.17, -1.85]),
    part("heatsink", buildPassiveCooler, [3.15, 0.91, 2.70], [-0.4, 0.85, 0], 2.5),
    landed("gpio", gpio, [3.3, 0.46, 0.57], [-0.6, 0.31, -2.72], { labelNarrow: [-51, -22] }),
    landed("ports", () => buildSbcNetwork(true), null, [0, 0, 0], { labelAnchor: [5, 0.61, 0], labelNarrow: [58, 12] }),
    landed("power", buildSbcUsbPower, null, [-3.35, 0.27, 3.1], { labelNarrow: [-50, 16] }),
    landed("video", () => buildSbcVideoPorts(true), null, [0, 0, 0], { labelAnchor: [0, 0.27, 3.1] }),
    part("fasteners", buildSbcMount, [12.4, 0.84, 7.6], [0, -0.27, 0], -3.5),
    part("fan", (size) => buildSbcMount(size, true), [12.4, 0.84, 7.6], [0, 2.58, 0], 5.5,
      { labelAnchor: [-0.4, -0.40, 0], labelNarrow: [58, -19] }),
  ],
  orpi4: [
    landed("board", (size) => buildSbcBoard(size, false), [9.1, 0.16, 5.6], [0, 0, 0]),
    landed("soc", chip("rk3399"), [1.58, 0.17, 1.52], [0, 0.165, 0.40], { labelNarrow: [-55, 4] }),
    landed("ram", () => buildSbcRam(false), null, [0, 0, 0], { labelAnchor: [1.4, 0.18, -0.40] }),
    landed("emmc", () => buildSbcStorage(false), null, [0, 0, 0], { labelAnchor: [0.15, -0.15, -2.35], labelNarrow: [58, 31] }),
    landed("wifi", chip("uwe5622"), [1.23, 0.15, 0.98], [-2.72, 0.16, 0.82]),
    part("heatsink", buildPassiveCooler, [2.65, 0.54, 1.95], [0, 0.57, 0.40], 2.8, { labelNarrow: [62, -11] }),
    landed("gpio", gpio, [3.31, 0.44, 0.53], [-0.61, 0.31, 2.25], { labelNarrow: [-60, 28] }),
    landed("ports", () => buildSbcNetwork(false), null, [0, 0, 0], { labelAnchor: [4.55, 0.62, 1.0], labelNarrow: [56, 7] }),
    landed("power", buildSbcUsbPower, null, [3.3, 0.34, 2.8]),
    landed("video", () => buildSbcVideoPorts(false), null, [0, 0, 0], { labelAnchor: [0, 0.25, 2.8] }),
    part("fasteners", buildSbcMount, [10.1, 0.155, 7.1], [0, -0.22, 0], -3),
  ],
};

export const INTERNALS_VIEW = {
  chuwiaubox: [-0.65, 0.7, 1],
  cwwk: [0.45, 0.8, 1],
  legion: [0.45, 0.65, 1],
  ups: [0.55, 0.35, 1],
  hsw: [0.45, 0.55, 1],
  orpi5b: [0.6, 0.75, 1],
  orpi4: [0.55, 0.8, 1],
};

export const RACK_VIEW = { pos: [18.5, 36, 88], target: [-3.5, 18.4, 0], fov: 40 };
export const STACKED_RACK_VIEW = { pos: [15.5, 34, 85], target: [-3.5, 21, 0], fov: 42 };
