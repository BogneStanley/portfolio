import {
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from 'three';

const columns = 45;
const rows = 23;

export function createHeroMesh(slot: HTMLElement) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return undefined;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setClearColor(0xffffff, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.domElement.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';

  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 3, -3, 0.1, 35);
  camera.position.z = 12;

  const vertices = new Float32Array(columns * rows * 3);
  const positions = new BufferAttribute(vertices, 3);
  const quads = new BufferGeometry().setAttribute('position', positions);
  const grid = new BufferGeometry().setAttribute('position', positions);
  const triangles: number[] = [];
  const edges: number[] = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const i = row * columns + col;
      if (col < columns - 1) edges.push(i, i + 1);
      if (row < rows - 1) edges.push(i, i + columns);
      if (col < columns - 1 && row < rows - 1) {
        triangles.push(i, i + 1, i + columns, i + 1, i + columns + 1, i + columns);
      }
    }
  }

  quads.setIndex(triangles);
  grid.setIndex(edges);
  const face = new MeshBasicMaterial({
    color: 0xf9f9f7,
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const ink = new LineBasicMaterial({ color: 0x2b2b29, transparent: true, opacity: 0.69 });
  const sheet = new Group();
  const surface = new Mesh(quads, face);
  const lines = new LineSegments(grid, ink);
  surface.frustumCulled = lines.frustumCulled = false;
  sheet.add(surface, lines);
  scene.add(sheet);

  let progress = 0;
  let disposed = false;

  function draw() {
    if (disposed) return;
    for (let row = 0; row < rows; row++) {
      const v = (row / (rows - 1)) * 2 - 1;
      for (let col = 0; col < columns; col++) {
        const u = (col / (columns - 1)) * 2 - 1;
        const index = (row * columns + col) * 3;
        vertices[index] = 3.44 * u + 0.29 * Math.sin(Math.PI * v) * Math.sin(Math.PI * u);
        vertices[index + 1] =
          (1.18 + 0.38 * Math.cos(Math.PI * u)) * v * (0.78 + 0.31 * progress) +
          0.46 * Math.sin(1.9 * u) +
          0.47 * u;
        vertices[index + 2] =
          (1.22 + 0.23 * Math.sin(3 * u)) *
            Math.sin(2.65 * u + 1.48 * v) *
            (0.78 + 0.22 * Math.cos(Math.PI * v)) *
            (1 - 0.5 * progress) +
          0.56 * v * Math.sin(3.9 * u);
      }
    }
    positions.needsUpdate = true;
    sheet.rotation.set(-0.67 + 0.32 * progress, -0.29 + 0.41 * progress, -0.13 - 0.06 * progress);
    renderer.render(scene, camera);
  }

  function resize() {
    const { width, height } = slot.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    const horizontal = Math.max(3.9, 2.3 * aspect);
    const vertical = horizontal / aspect;
    camera.left = -horizontal;
    camera.right = horizontal;
    camera.top = vertical;
    camera.bottom = -vertical;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }

  const observer = new ResizeObserver(resize);
  renderer.domElement.addEventListener(
    'webglcontextlost',
    () => {
      slot.removeAttribute('data-rendered');
      renderer.domElement.remove();
    },
    { once: true },
  );
  slot.append(renderer.domElement);
  observer.observe(slot);
  resize();
  slot.setAttribute('data-rendered', '');

  return {
    update(value: number) {
      progress = value;
      draw();
    },
    dispose() {
      disposed = true;
      observer.disconnect();
      quads.dispose();
      grid.dispose();
      face.dispose();
      ink.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      slot.removeAttribute('data-rendered');
    },
  };
}
