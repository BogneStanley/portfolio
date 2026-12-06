import {
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Texture,
  WebGLRenderer,
} from 'three';

export function warpProjectImages(host: HTMLElement): (() => void) | undefined {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return undefined;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.setClearColor(0xffffff, 0);
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 5;
  const geometry = new PlaneGeometry(2, 2, 32, 18);
  const positions = geometry.getAttribute('position');
  const material = new MeshBasicMaterial();
  const plane = new Mesh(geometry, material);
  plane.frustumCulled = false;
  scene.add(plane);
  const xPositions = Array.from({ length: positions.count }, (_, index) => positions.getX(index));
  const yPositions = Array.from({ length: positions.count }, (_, index) => positions.getY(index));

  let active: HTMLElement | undefined;
  let frame = 0;
  let texture: Texture | undefined;
  let lost = false;
  const observed = new Map<HTMLElement, number>();

  function deactivate() {
    active?.removeAttribute('data-warped');
    active = undefined;
    canvas.remove();
    texture?.dispose();
    texture = undefined;
  }

  function draw() {
    frame = 0;
    if (lost) return;
    const best = [...observed].sort(([, a], [, b]) => b - a)[0];
    const next = best && best[1] > 0.35 ? best[0] : undefined;
    if (!next) {
      if (active) deactivate();
      return;
    }
    const image = next.querySelector('img');
    if (!image?.naturalWidth) return;
    const rect = next.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    if (active !== next) {
      deactivate();
      active = next;
      texture = new Texture(image);
      texture.colorSpace = SRGBColorSpace;
      texture.needsUpdate = true;
      material.map = texture;
      material.needsUpdate = true;
      next.append(canvas);
    }

    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    const pixelRatio = renderer.getPixelRatio();
    if (
      canvas.width !== Math.floor(width * pixelRatio) ||
      canvas.height !== Math.floor(height * pixelRatio)
    ) {
      renderer.setSize(width, height, false);
    }
    const aspect = image.naturalWidth / image.naturalHeight;
    const scale = rect.width / rect.height;
    const xFit = Math.min(1, aspect / scale);
    const yFit = Math.min(1, scale / aspect);
    const progress = Math.min(
      1,
      Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)),
    );
    const amplitude = 0.11 * Math.cos(Math.PI * progress) ** 2;

    for (let i = 0; i < positions.count; i++) {
      const x = xPositions[i];
      const y = yPositions[i];
      const ripple = Math.sin(y * 4 + progress * Math.PI * 2) * amplitude * (1 - 0.3 * Math.abs(x));
      positions.setXY(
        i,
        x * xFit * (1 - 0.045 * amplitude) + ripple,
        y * yFit + Math.sin(x * 3) * amplitude * 0.34,
      );
    }
    positions.needsUpdate = true;
    renderer.render(scene, camera);
    next.setAttribute('data-warped', '');
  }

  function schedule() {
    if (!frame && !lost) frame = requestAnimationFrame(draw);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting)
          observed.set(entry.target as HTMLElement, entry.intersectionRatio);
        else observed.delete(entry.target as HTMLElement);
      }
      schedule();
    },
    { threshold: [0, 0.35, 0.5, 0.65, 0.8, 1] },
  );
  const rasters = [...host.querySelectorAll<HTMLElement>('[data-project-raster]')];
  for (const raster of rasters) {
    observer.observe(raster);
    raster.addEventListener('load', schedule, true);
  }
  window.addEventListener('resize', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  canvas.addEventListener(
    'webglcontextlost',
    () => {
      lost = true;
      deactivate();
    },
    { once: true },
  );

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    window.removeEventListener('resize', schedule);
    window.removeEventListener('scroll', schedule);
    for (const raster of rasters) raster.removeEventListener('load', schedule, true);
    deactivate();
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
