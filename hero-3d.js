// three.js is downloaded only once the page has loaded (dynamic import in init below): its 290 KB never
// delay the first display, and it is not downloaded at all on a slow connection or in data-saver mode
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
let THREE;

const container = document.getElementById('heroScene');
if (!container) throw new Error('Hero scene container not found');

const fallback = container.querySelector('.hero-scene-fallback');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const clamp = (value, min = 0, max = 1) => Math.min(Math.max(value, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
const easeOutBack = t => {
  const c1 = 1.25;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

// critically-damped-ish spring: smooth follow with a touch of overshoot
const createSpring = (value, stiffness = 42, damping = 10.5) => ({ value, target: value, velocity: 0, stiffness, damping });
const stepSpring = (spring, dt) => {
  const force = (spring.target - spring.value) * spring.stiffness - spring.velocity * spring.damping;
  spring.velocity += force * dt;
  spring.value += spring.velocity * dt;
  return spring.value;
};

const makeGlowTexture = (inner, outer) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, inner);
  gradient.addColorStop(1, outer);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

const makeTagTexture = (label, color) => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(17,24,39,0.82)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 24, 240, 80, 40);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.font = 'bold 44px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 66);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
};

// Built once the browser is idle: the scene (geometry, textures, shader compilation) is the heaviest
// work of the page, it must not block the first paint nor the first scroll. The text fallback shows meanwhile.
const init = async () => {
try {
  THREE = await import(THREE_URL);
} catch (error) {
  console.warn('Scène 3D non chargée, image de remplacement conservée.', error);
  return;
}
try {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 60);
  const cameraBase = new THREE.Vector3(0.45, 7.2, 11.8);
  const lookTarget = new THREE.Vector3(0, 0.9, 0);
  camera.position.copy(cameraBase);
  camera.lookAt(lookTarget);

  // phones also run the satin background: a smaller buffer keeps both under budget
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  // antialiasing only where pixels are big (dpr < 1.5); dense screens are sharp enough without it.
  // The pixel ratio starts at a sensible cap and drops further while frames run long (see adapt()).
  const dpr = window.devicePixelRatio || 1;
  // integrated / mobile GPUs also draw the full-screen satin background: there the laptop drops
  // antialiasing and renders at 30 fps (its motion is slow, the difference does not show)
  const weakGpu = (() => {
    try {
      const probe = document.createElement('canvas').getContext('webgl');
      const info = probe && probe.getExtension('WEBGL_debug_renderer_info');
      const name = info ? probe.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
      probe?.getExtension('WEBGL_lose_context')?.loseContext();
      return coarse || /intel|swiftshader|llvmpipe|mali|adreno|powervr|microsoft basic/i.test(name);
    } catch { return true; }
  })();
  const FRAME_GAP = weakGpu ? 1000 / 30 - 2 : 0;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: dpr < 1.5 && !weakGpu, powerPreference: 'high-performance' });
  let pixelRatio = Math.min(dpr, coarse ? 1.25 : 1.5);
  renderer.setPixelRatio(pixelRatio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  container.append(renderer.domElement);
  fallback.hidden = true;

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0b1120, 1.6));
  const keyLight = new THREE.DirectionalLight(0xffffff, 3);
  keyLight.position.set(-3, 6, 5);
  scene.add(keyLight);
  const mintLight = new THREE.PointLight(0xa5b4fc, 18, 12);
  mintLight.position.set(-4, 2, 1);
  scene.add(mintLight);
  const limeLight = new THREE.PointLight(0x60a5fa, 12, 10);
  limeLight.position.set(4, 2, -2);
  scene.add(limeLight);
  const coralLight = new THREE.PointLight(0xf28b82, 0, 9);
  coralLight.position.set(3, 3.5, 3);
  scene.add(coralLight);

  /* ---------- laptop ---------- */
  const rig = new THREE.Group();
  scene.add(rig);
  const laptop = new THREE.Group();
  rig.add(laptop);

  const chassisMaterial = new THREE.MeshStandardMaterial({ color: 0x3f4a5c, metalness: 0.75, roughness: 0.28 });
  const deckMaterial = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.62, roughness: 0.34 });
  const keyMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x172554, emissiveIntensity: 0.5, metalness: 0.35, roughness: 0.42 });
  const spaceMaterial = new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: 0x172554, emissiveIntensity: 0.5, metalness: 0.35, roughness: 0.42 });
  const accentMaterial = new THREE.MeshStandardMaterial({ color: 0x60a5fa, emissive: 0x1d4ed8, emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.28 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.16, 2.65), chassisMaterial);
  base.position.set(0, 0.06, 0.25);
  laptop.add(base);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.035, 2.53), deckMaterial);
  deck.position.set(0, 0.145, 0.25);
  laptop.add(deck);

  const KEY_COUNT = 56;
  const keyboardKeys = new THREE.InstancedMesh(new THREE.BoxGeometry(0.19, 0.035, 0.14), keyMaterial, KEY_COUNT);
  const keyTransform = new THREE.Object3D();
  const keyBaseColor = new THREE.Color(0x94a3b8);
  const keyGlowColor = new THREE.Color(0x60a5fa);
  const keyColor = new THREE.Color();
  const keyGlow = new Float32Array(KEY_COUNT);
  for (let row = 0, index = 0; row < 4; row += 1) {
    for (let column = 0; column < 14; column += 1, index += 1) {
      keyTransform.position.set(-1.68 + column * 0.25, 0.18, -0.48 + row * 0.21);
      keyTransform.updateMatrix();
      keyboardKeys.setMatrixAt(index, keyTransform.matrix);
      keyboardKeys.setColorAt(index, keyBaseColor);
    }
  }
  keyboardKeys.instanceMatrix.needsUpdate = true;
  laptop.add(keyboardKeys);

  const spacebar = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.036, 0.14), spaceMaterial);
  spacebar.position.set(0, 0.18, 0.39);
  laptop.add(spacebar);

  const trackpadBorder = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.018, 0.64),
    new THREE.MeshStandardMaterial({ color: 0xa5b4fc, metalness: 0.5, roughness: 0.4 })
  );
  trackpadBorder.position.set(0, 0.17, 1.13);
  laptop.add(trackpadBorder);

  const trackpad = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.022, 0.58),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.56, roughness: 0.38 })
  );
  trackpad.position.set(0, 0.185, 1.13);
  laptop.add(trackpad);

  const frontAccent = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.018, 0.035), accentMaterial);
  frontAccent.position.set(0, 0.12, 1.57);
  laptop.add(frontAccent);

  const powerIndicator = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), accentMaterial);
  powerIndicator.position.set(2.05, 0.18, 1.34);
  laptop.add(powerIndicator);

  const hinge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 4.15, 20),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.84, roughness: 0.25 })
  );
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.2, -1.04);
  laptop.add(hinge);

  const LID_OPEN = -0.075;
  const LID_CLOSED = 1.5;
  const screenRig = new THREE.Group();
  screenRig.position.set(0, 0.16, -1.04);
  screenRig.rotation.x = LID_CLOSED;
  laptop.add(screenRig);

  const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(4.38, 2.92, 0.15), chassisMaterial);
  screenFrame.position.y = 1.43;
  screenRig.add(screenFrame);

  const lidLogo = new THREE.Mesh(new THREE.CircleGeometry(0.22, 32), accentMaterial);
  lidLogo.position.set(0, 1.43, -0.077);
  lidLogo.rotation.y = Math.PI;
  screenRig.add(lidLogo);

  /* ---------- animated screen ---------- */
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 1024;
  screenCanvas.height = 680;
  const ctx = screenCanvas.getContext('2d');

  const codeLines = [
    ['const portfolio = {', '#a5b4fc'],
    ['  name: "Jamar Carty",', '#60a5fa'],
    ['  studies: "BTS SIO",', '#e5e7eb'],
    ['  option: "SLAM",', '#f28b82'],
    ['  skills: [', '#a5b4fc'],
    ['    "PHP", "JavaScript",', '#e5e7eb'],
    ['    "React Native",', '#e5e7eb'],
    ['    "Three.js"', '#e5b567'],
    ['  ],', '#a5b4fc'],
    ['  next: "Alternance"', '#60a5fa'],
    ['};', '#a5b4fc'],
    ['', '#e5e7eb'],
    ['export default portfolio;', '#f28b82']
  ];
  const totalChars = codeLines.reduce((sum, [code]) => sum + code.length + 1, 0);

  const drawScreen = (typed, cursorOn, status) => {
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, 1024, 680);
    const glow = ctx.createRadialGradient(700, 200, 0, 700, 200, 620);
    glow.addColorStop(0, 'rgba(165,180,252,0.08)');
    glow.addColorStop(1, 'rgba(165,180,252,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1024, 680);

    ctx.fillStyle = '#1a2333';
    ctx.fillRect(0, 0, 1024, 58);
    [['#f28b82', 27], ['#e5b567', 53], ['#a5b4fc', 79]].forEach(([color, x]) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, 29, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#9ca3af';
    ctx.font = '18px monospace';
    ctx.fillText('jamar-carty.dev  /  portfolio.js', 112, 36);
    ctx.fillStyle = '#131b2c';
    ctx.fillRect(0, 58, 86, 572);

    ctx.font = '22px monospace';
    let remaining = typed;
    let cursorX = 160;
    let cursorY = 112;
    codeLines.forEach(([code, color], index) => {
      const y = 112 + index * 39;
      ctx.fillStyle = '#64748b';
      ctx.fillText(String(index + 1).padStart(2, '0'), 108, y);
      if (remaining <= 0) return;
      const visible = code.slice(0, remaining);
      ctx.fillStyle = color;
      ctx.fillText(visible, 160, y);
      cursorX = 160 + ctx.measureText(visible).width;
      cursorY = y;
      remaining -= code.length + 1;
      if (remaining > 0 && index < codeLines.length - 1) {
        cursorX = 160;
        cursorY = y + 39;
      }
    });
    if (cursorOn) {
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(cursorX + 2, cursorY - 20, 12, 26);
    }

    ctx.fillStyle = '#0f1626';
    ctx.fillRect(0, 630, 1024, 50);
    ctx.font = '18px monospace';
    ctx.fillStyle = status ? '#a5b4fc' : '#64748b';
    ctx.fillText(status || '● main   UTF-8   JavaScript', 24, 662);
    screenTexture.needsUpdate = true;
  };

  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  // redrawn on every typed character: no mipmaps to rebuild on each upload
  screenTexture.generateMipmaps = false;
  screenTexture.minFilter = THREE.LinearFilter;
  screenTexture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const screenMaterial = new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false, color: 0x000000 });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4.12, 2.66), screenMaterial);
  screen.position.set(0, 1.43, 0.081);
  screenRig.add(screen);

  const screenLight = new THREE.PointLight(0xa5b4fc, 0, 6);
  screenLight.position.set(0, 1.4, 1.2);
  screenRig.add(screenLight);

  const cameraDot = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), new THREE.MeshBasicMaterial({ color: 0xa5b4fc }));
  cameraDot.position.set(0, 2.88, 0.081);
  screenRig.add(cameraDot);

  /* ---------- ground glow ---------- */
  const groundGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 5.2),
    new THREE.MeshBasicMaterial({
      map: makeGlowTexture('rgba(96,165,250,0.55)', 'rgba(96,165,250,0)'),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35
    })
  );
  groundGlow.rotation.x = -Math.PI / 2;
  groundGlow.position.set(0, -0.35, 0.3);
  scene.add(groundGlow);

  /* ---------- particles ---------- */
  const PARTICLE_COUNT = window.innerWidth < 700 ? 140 : 260;
  const particleGeometry = new THREE.BufferGeometry();
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const palette = [new THREE.Color(0x60a5fa), new THREE.Color(0xa5b4fc), new THREE.Color(0xf28b82)];
  for (let i = 0; i < PARTICLE_COUNT; i += 1) {
    const radius = 3.6 + Math.random() * 3.4;
    const angle = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = -0.8 + Math.random() * 5.2;
    positions[i * 3 + 2] = Math.sin(angle) * radius * 0.7;
    const color = palette[Math.random() < 0.55 ? 0 : Math.random() < 0.8 ? 1 : 2];
    colors.set([color.r, color.g, color.b], i * 3);
  }
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({
    size: 0.11, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false,
    blending: THREE.AdditiveBlending, map: makeGlowTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)')
  }));
  scene.add(particles);

  /* ---------- floating tags & shapes ---------- */
  const floaters = [];
  [['</>', '#60a5fa'], ['API', '#a5b4fc'], ['PHP', '#e5b567'], ['{ }', '#f28b82'], ['SQL', '#a5b4fc'], ['JS', '#60a5fa']].forEach(([label, color], index, list) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeTagTexture(label, color), transparent: true, depthWrite: false, opacity: 0 }));
    sprite.scale.set(1.1, 0.55, 1);
    scene.add(sprite);
    floaters.push({
      object: sprite,
      angle: (index / list.length) * Math.PI * 2,
      radius: 4.1 + (index % 2) * 0.6,
      height: 1.1 + (index % 3) * 1.05,
      speed: 0.12 + (index % 3) * 0.03,
      phase: index * 1.7
    });
  });

  const shapes = [];
  [[new THREE.OctahedronGeometry(0.32), 0x60a5fa, [-3.3, 3.6, -1.2]], [new THREE.IcosahedronGeometry(0.26), 0xa5b4fc, [3.4, 3.9, -0.6]], [new THREE.TorusGeometry(0.24, 0.07, 12, 32), 0xf28b82, [2.9, 0.5, 2.1]]]
    .forEach(([geometry, color, [x, y, z]], index) => {
      const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, metalness: 0.4, roughness: 0.3, wireframe: index !== 2 }));
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(0.001);
      scene.add(mesh);
      shapes.push({ mesh, base: new THREE.Vector3(x, y, z), phase: index * 2.1 });
    });

  /* ---------- interaction ---------- */
  const tiltX = createSpring(0);
  const tiltY = createSpring(0);
  const hover = createSpring(0, 30, 9);
  const pointer = { x: 0, y: 0, inside: false };
  const drag = { active: false, lastX: 0, offset: 0, velocity: 0 };

  // container box cached (refreshed on resize and scroll) so pointer moves never force a layout
  let bounds = container.getBoundingClientRect();
  let heroHeight = container.offsetHeight || 1;
  let boundsDirty = false;
  let inView = true;
  // while the page scrolls, the scene keeps its last frame (the GPU is left to the scroll and the satin
  // background); it starts again a moment after the scroll stops
  let scrollingUntil = 0;
  window.addEventListener('scroll', () => { boundsDirty = true; scrollingUntil = performance.now() + 160; }, { passive: true });
  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches || !inView) return;
    if (boundsDirty) { bounds = container.getBoundingClientRect(); boundsDirty = false; }
    pointer.x = clamp((event.clientX - (bounds.left + bounds.width / 2)) / (window.innerWidth / 2), -1, 1);
    pointer.y = clamp((event.clientY - (bounds.top + bounds.height / 2)) / (window.innerHeight / 2), -1, 1);
  }, { passive: true });
  document.addEventListener('mouseout', event => { if (!event.relatedTarget) { pointer.x = 0; pointer.y = 0; } });
  container.addEventListener('pointerenter', () => { pointer.inside = true; });
  container.addEventListener('pointerleave', () => { pointer.inside = false; });

  container.addEventListener('pointerdown', event => {
    if (reducedMotion.matches) return;
    drag.active = true;
    drag.lastX = event.clientX;
    drag.velocity = 0;
    container.setPointerCapture(event.pointerId);
    container.classList.add('is-dragging');
  });
  container.addEventListener('pointermove', event => {
    if (!drag.active) return;
    const dx = (event.clientX - drag.lastX) / container.clientWidth;
    drag.lastX = event.clientX;
    drag.offset += dx * Math.PI * 1.6;
    drag.velocity = dx * Math.PI * 1.6 * 60;
  });
  const endDrag = () => {
    drag.active = false;
    container.classList.remove('is-dragging');
  };
  container.addEventListener('pointerup', endDrag);
  container.addEventListener('pointercancel', endDrag);

  /* ---------- sizing & visibility ---------- */
  const resize = () => {
    bounds = container.getBoundingClientRect();
    heroHeight = container.offsetHeight || 1;
    if (!bounds.width || !bounds.height) return;
    renderer.setSize(bounds.width, bounds.height, false);
    camera.aspect = bounds.width / bounds.height;
    camera.fov = camera.aspect < 0.9 ? 54 : 46;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  new ResizeObserver(resize).observe(container);

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    updateAnimation();
  }).observe(container);

  /* ---------- typing state ---------- */
  const typing = { chars: 0, nextAt: 0, holdUntil: 0, status: '' };
  let lastDrawKey = '';
  const pressRandomKey = () => {
    keyGlow[Math.floor(Math.random() * KEY_COUNT)] = 1;
  };

  /* ---------- loop ---------- */
  let startTime = 0;
  let previousTime = 0;
  let animationFrame = 0;

  let lastRender = 0;
  let scrollEase = clamp(window.scrollY / heroHeight);
  const render = time => {
    if (lastRender && time < scrollingUntil && !reducedMotion.matches) {
      animationFrame = document.hidden || !inView ? 0 : requestAnimationFrame(render);
      return;
    }
    // weak GPU: the satin background (background.js) and this scene draw on alternate frames
    if (FRAME_GAP && lastRender && (time - lastRender < FRAME_GAP || window.__gpuFrame === time)) {
      animationFrame = document.hidden || !inView ? 0 : requestAnimationFrame(render);
      return;
    }
    lastRender = time;
    if (!startTime) startTime = time;
    const dt = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 1 / 60;
    previousTime = time;
    const elapsed = (time - startTime) / 1000;
    const still = reducedMotion.matches;
    const t = still ? 10 : elapsed;

    // intro: rise in, open the lid, power on the screen
    const enter = easeOutCubic(clamp(t / 1.3));
    const lid = easeOutBack(clamp((t - 0.45) / 1.25));
    const power = clamp((t - 1.25) / 0.6);
    screenRig.rotation.x = lerp(LID_CLOSED, LID_OPEN, lid);
    screenMaterial.color.setScalar(power);
    screenLight.intensity = power * 4.5;

    // pointer tilt + hover
    tiltX.target = still ? 0 : pointer.y * 0.16;
    tiltY.target = still ? 0 : pointer.x * 0.32;
    hover.target = pointer.inside || drag.active ? 1 : 0;
    stepSpring(tiltX, dt);
    stepSpring(tiltY, dt);
    stepSpring(hover, dt);

    // drag spin with inertia, settling back on the nearest full turn
    if (!drag.active) {
      if (Math.abs(drag.velocity) > 0.25) {
        drag.offset += drag.velocity * dt;
        drag.velocity *= Math.exp(-2.6 * dt);
      } else {
        const rest = Math.round(drag.offset / (Math.PI * 2)) * Math.PI * 2;
        drag.velocity = 0;
        drag.offset += (rest - drag.offset) * (1 - Math.exp(-4 * dt));
      }
    }

    // scroll: tilt away as the hero leaves the viewport
    // eased, so the scene settles smoothly after a scroll pause instead of jumping
    scrollEase = still ? clamp(window.scrollY / heroHeight) : lerp(scrollEase, clamp(window.scrollY / heroHeight), 1 - Math.exp(-9 * dt));
    const scrollProgress = scrollEase;

    const idle = still ? 0 : t;
    rig.position.y = lerp(-1.4, 0, enter) + Math.sin(idle * 0.9) * 0.08 + hover.value * 0.18 - scrollProgress * 0.8;
    rig.rotation.x = -0.035 + tiltX.value + Math.sin(idle * 0.45) * 0.015 + scrollProgress * 0.35;
    rig.rotation.y = -0.16 + lerp(-0.9, 0, enter) + tiltY.value + drag.offset + Math.sin(idle * 0.36) * 0.04;
    rig.rotation.z = Math.sin(idle * 0.5) * 0.012 - tiltY.value * 0.08;
    rig.scale.setScalar(1.18 * lerp(0.82, 1, enter) * (1 + hover.value * 0.03));

    camera.position.set(cameraBase.x + tiltY.value * 1.2, cameraBase.y - tiltX.value * 1.5, cameraBase.z);
    camera.lookAt(lookTarget);

    groundGlow.material.opacity = (0.22 + hover.value * 0.18 + Math.sin(idle * 1.6) * 0.04) * enter;
    groundGlow.scale.setScalar(1 - (rig.position.y + 0.2) * 0.12);
    coralLight.intensity = hover.value * 8;
    accentMaterial.emissiveIntensity = 0.7 + Math.sin(idle * 2.2) * 0.3;

    particles.rotation.y = idle * 0.035;
    particles.position.y = Math.sin(idle * 0.4) * 0.15;
    particles.material.opacity = 0.85 * enter;

    floaters.forEach(floater => {
      const angle = floater.angle + idle * floater.speed;
      floater.object.position.set(
        Math.cos(angle) * floater.radius,
        floater.height + Math.sin(idle * 1.1 + floater.phase) * 0.22,
        Math.sin(angle) * floater.radius * 0.55
      );
      // fade tags that pass behind the laptop
      const front = clamp((floater.object.position.z + 1.6) / 2.4);
      floater.object.material.opacity = clamp((t - 1.6) / 0.8) * lerp(0.25, 0.95, front);
    });

    shapes.forEach(({ mesh, base: origin, phase }) => {
      mesh.scale.setScalar(Math.max(easeOutBack(clamp((t - 1.4) / 0.9)), 0.001));
      mesh.rotation.x = idle * 0.6 + phase;
      mesh.rotation.y = idle * 0.8 + phase;
      mesh.position.set(origin.x + tiltY.value * 0.8, origin.y + Math.sin(idle * 0.9 + phase) * 0.25, origin.z);
    });

    // typing on screen + keyboard flashes
    if (still) {
      typing.chars = totalChars;
    } else if (t > 1.7) {
      if (typing.chars < totalChars) {
        if (elapsed >= typing.nextAt) {
          typing.chars += 1;
          typing.nextAt = elapsed + 0.028 + Math.random() * 0.06;
          pressRandomKey();
          if (Math.random() < 0.3) pressRandomKey();
        }
      } else if (!typing.holdUntil) {
        typing.status = '▶ npm run dev   ✓ ready in 312 ms';
        typing.holdUntil = elapsed + 4.2;
      } else if (elapsed > typing.holdUntil) {
        typing.chars = 0;
        typing.holdUntil = 0;
        typing.status = '';
        typing.nextAt = elapsed + 0.6;
      }
    }
    const cursorOn = still || Math.floor(elapsed / 0.53) % 2 === 0;
    const drawKey = `${typing.chars}|${cursorOn}|${typing.status}`;
    if (drawKey !== lastDrawKey) {
      lastDrawKey = drawKey;
      drawScreen(typing.chars, cursorOn, typing.status);
    }

    const decay = Math.exp(-7 * dt);
    for (let i = 0; i < KEY_COUNT; i += 1) {
      keyGlow[i] *= decay;
      keyboardKeys.setColorAt(i, keyColor.copy(keyBaseColor).lerp(keyGlowColor, keyGlow[i]));
    }
    keyboardKeys.instanceColor.needsUpdate = true;

    renderer.render(scene, camera);
    window.__gpuFrame = time;
    window.__heroAt = time; // background.js steps down to 30 fps on weak GPUs while this scene draws
    if (!still) adapt(dt);
    animationFrame = still || document.hidden || !inView ? 0 : requestAnimationFrame(render);
  };

  // lower the resolution step by step while frames keep running long (weak GPUs, two WebGL scenes at once)
  let slowFrames = 0;
  function adapt(dt) {
    // at 30 fps a frame lasts 0.033 s: above 0.038 s (under ~26 fps) the frame is late
    slowFrames = dt > (FRAME_GAP ? 0.038 : 0.024) ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 30 && pixelRatio > 0.7) {
      slowFrames = 0;
      pixelRatio = Math.max(0.7, pixelRatio * 0.85);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(bounds.width, bounds.height, false);
    }
  }

  function updateAnimation() {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    previousTime = 0;
    lastRender = 0;
    animationFrame = requestAnimationFrame(render);
  }

  reducedMotion.addEventListener('change', updateAnimation);
  document.addEventListener('visibilitychange', updateAnimation);
  resize();
  updateAnimation();
} catch (error) {
  console.error('Impossible de créer la scène 3D du hero.', error);
  fallback.hidden = false;
}
};
// slow connection, data saver or a phone with little memory: the text fallback stays, no 3D download
const connection = navigator.connection;
const lite = Boolean(connection?.saveData) || /2g|3g/.test(connection?.effectiveType || '') || (navigator.deviceMemory || 8) <= 2;
const schedule = () => {
  if ('requestIdleCallback' in window) requestIdleCallback(init, { timeout: 1500 });
  else setTimeout(init, 200);
};
if (!lite) {
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
}
