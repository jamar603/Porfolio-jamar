// animated site background: flowing satin rendered with a WebGL2 shader —
// six wide ribbons that bulge and twist, shaded like glossy fabric (navy body, teal sheen, soft specular),
// casting soft shadows on the layers beneath and sinking into darkness at the edges.
// Each page section has its own cloth form; scrolling morphs between them and stirs the folds.
// The cursor moves the light across the satin, glows softly under it and stirs the folds it passes over;
// entering a new section sends a gentle swell through the cloth, and a thin iridescent sheen
// (blue to coral, the site's two accents) runs along the twisted edges.
(() => {
  const canvas = document.createElement('canvas');
  canvas.className = 'bg-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) { canvas.remove(); return; } // the CSS background stays as a fallback

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = window.matchMedia('(pointer: coarse)').matches; // phones and tablets: lighter buffer, 60 fps cap
  // integrated GPUs (Intel laptops) also draw the 3D hero: the slow satin is drawn at 30 fps there,
  // which leaves the GPU to the scroll itself (the difference does not show on this slow motion)
  const weakGpu = !coarse && (() => {
    try {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      return /intel|swiftshader|llvmpipe|microsoft basic/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '');
    } catch { return false; }
  })();
  // the 30 fps step is only taken while the GPU is busy elsewhere: the 3D hero drawing (window.__heroAt)
  // or the page scrolling; the rest of the time the satin runs at the display rate, so it stays fluid
  const HALF_RATE = 1000 / 30 - 2;
  let scrollingUntil = 0;
  const frameGap = now => {
    if (coarse) return 15;
    if (!weakGpu) return 0;
    return now - (window.__heroAt || -1e9) < 250 || now < scrollingUntil ? HALF_RATE : 0;
  };

  const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

  const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uRes;    // drawing buffer size
uniform float uTime;
uniform float uRoll;  // smoothed scroll, slides the folds along the ribbons
uniform vec2 uLight;  // smoothed cursor, -1..1, steers the light
uniform float uFade;
uniform float uSwirl; // scroll speed, stirs the cloth
// current form, blended between presets as the page scrolls
uniform float uAngle;  // main sweep direction
uniform float uSpread; // distance between ribbons
uniform float uAmp;    // wave height
uniform float uFreq;   // wave length
uniform float uWidth;  // ribbon width
uniform float uTwist;  // how far ribbons roll over
uniform vec2 uSpot;    // where the cloth sits in the frame
uniform float uHue;    // 0 teal, 1 the site's blue
uniform vec2 uPtr;     // cursor position in cloth space
uniform float uStir;   // cursor speed, 0..1: ripples the folds under it
uniform float uGlow;   // 0 without a mouse, 1 once the mouse has moved
uniform float uPulse;  // 1 when a new section comes in, fades to 0
out vec4 outColor;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// one satin ribbon: returns colour in rgb, coverage in a, and writes a soft shadow factor
vec4 ribbon(vec2 p, float i, float t, vec3 L, float px, out float shadow) {
  float ang = uAngle + 0.22 * sin(i * 2.1);               // each ribbon sweeps at its own diagonal
  vec2 q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p;
  float x = q.x + uRoll * (0.6 + i * 0.12);               // scrolling slides the folds along, never off screen
  float amp = uAmp * (1.0 + 0.28 * uPulse);
  vec2 dp = p - uPtr;
  float near = exp(-dot(dp, dp) * 2.6);                    // how close this point lies to the cursor
  float centre = amp * sin(x * uFreq + t * 0.55 + i * 1.3)
               + amp * 0.42 * sin(x * uFreq * 2.2 - t * 0.38 + i * 2.7 + uSwirl * 2.0)
               + uStir * 0.14 * near * sin(x * 3.2 - uTime * 2.2 + i * 1.7)
               + (i - 2.5) * uSpread;
  float halfW = uWidth * (1.0 + 0.42 * sin(x * 1.25 + t * 0.47 + i * 0.9)) * (1.0 + 0.1 * uPulse * sin(x * 2.0 + i));
  float d = (q.y - centre) / halfW;                        // -1..1 across the ribbon
  shadow = 1.0 - 0.6 * exp(-max(abs(d) - 1.0, 0.0) * halfW / 0.09);
  if (abs(d) > 1.0) return vec4(0.0);

  // cross-section bulges like a cylinder, then twists around the ribbon's long axis
  float tw = (uTwist + uSwirl) * sin(x * 0.75 + t * 0.33 + i * 1.9);
  float ny = d;
  float nz = sqrt(max(1.0 - d * d, 0.0));
  float ry = ny * cos(tw) - nz * sin(tw);
  float rz = ny * sin(tw) + nz * cos(tw);
  float back = step(rz, 0.0);                              // seeing the reverse side of the cloth
  rz = abs(rz);
  vec2 nxy = mat2(cos(-ang), -sin(-ang), sin(-ang), cos(-ang)) * vec2(0.0, ry);
  vec3 n = normalize(vec3(nxy, rz));

  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float diffuse = smoothstep(-0.3, 0.8, dot(n, L));
  float nh = max(dot(n, H), 0.0);

  vec3 black = vec3(0.02, 0.03, 0.06);
  vec3 navy = vec3(0.1, 0.16, 0.36);
  vec3 teal = mix(vec3(0.12, 0.48, 0.62), vec3(0.15, 0.3, 0.62), uHue);
  vec3 glint = mix(vec3(0.55, 0.86, 0.95), vec3(0.55, 0.72, 0.95), uHue);
  vec3 col = mix(black, mix(navy, teal, smoothstep(0.3, 1.0, diffuse) * (1.0 - back * 0.6)), diffuse);
  col += teal * pow(nh, 6.0) * 0.5 + glint * pow(nh, 50.0) * 0.75;
  // thin-film sheen on the twisted parts, drifting between the site's blue and coral
  vec3 coral = vec3(0.95, 0.54, 0.5);
  float film = 0.5 + 0.5 * sin(tw * 2.0 + x * 1.6 + i + t * 0.8);
  col += mix(teal, coral, film * 0.6) * pow(nh, 14.0) * 0.24 * abs(sin(tw));
  col += glint * near * uGlow * pow(nh, 20.0) * 0.35;      // the cursor catches a highlight on the cloth
  col *= mix(0.5, 1.0, i / 5.0);                           // ribbons further back sit in shadow

  float edge = 1.0 - smoothstep(1.0 - px / halfW * 1.5, 1.0, abs(d));
  return vec4(col, edge);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float minRes = min(uRes.x, uRes.y);
  float px = 2.6 / minRes;
  vec2 p = (gl_FragCoord.xy - uRes * 0.5) / minRes * 2.6;
  float t = uTime * 0.16;
  vec3 L = normalize(vec3(-0.75 + uLight.x * 0.5, 0.65 + uLight.y * 0.4, 0.55)); // key light upper left, follows the cursor

  vec3 col = vec3(0.02, 0.03, 0.055);
  for (int k = 0; k < 6; k++) {                            // back to front
    float shadow;
    vec4 r = ribbon(p, float(k), t, L, px, shadow);
    col *= shadow;                                         // each ribbon darkens what lies just under its edges
    col = mix(col, r.rgb, r.a);
  }

  // the cloth melts into darkness toward the corners, like a studio backdrop
  vec2 c = uv - uSpot;
  float spot = exp(-dot(c * vec2(1.1, 1.0), c * vec2(1.1, 1.0)) * 1.8);
  col = mix(vec3(0.02, 0.03, 0.055), col, 0.3 + 0.7 * spot);
  vec2 dc = p - uPtr;
  col += vec3(0.12, 0.24, 0.52) * 0.07 * uGlow * exp(-dot(dc, dc) * 1.4); // soft light pooled under the cursor
  col *= 1.0 + 0.08 * uPulse;

  col += (hash(gl_FragCoord.xy + fract(uTime * 7.0)) - 0.5) / 255.0; // dither away banding
  outColor = vec4(max(col, 0.0), 1.0) * uFade;
}`;

  // one cloth form per page section; the background morphs between them while scrolling
  const FORMS = [
    { angle: -0.55, spread: 0.3, amp: 0.38, freq: 0.85, width: 0.28, twist: 1.3, spot: [0.45, 0.55], hue: 0 },   // diagonal sweep
    { angle: -0.08, spread: 0.2, amp: 0.24, freq: 0.6, width: 0.36, twist: 0.7, spot: [0.7, 0.5], hue: 0.6 },    // calm horizontal swell
    { angle: -1.15, spread: 0.34, amp: 0.5, freq: 1.05, width: 0.22, twist: 1.9, spot: [0.3, 0.5], hue: 0.2 },   // steep cascade
    { angle: 0.55, spread: 0.12, amp: 0.55, freq: 1.3, width: 0.26, twist: 2.3, spot: [0.62, 0.42], hue: 0.85 }, // tight twisted braid
    { angle: -0.32, spread: 0.42, amp: 0.3, freq: 0.5, width: 0.46, twist: 0.9, spot: [0.5, 0.6], hue: 0.35 },   // wide drape
  ];
  const KEYS = ['angle', 'spread', 'amp', 'freq', 'width', 'twist', 'hue'];

  const pointer = { x: 0, y: 0, tx: 0, ty: 0, fx: 0, fy: 0, stir: 0, glow: 0, seen: false };
  const scroll = { current: window.scrollY, swirl: 0 };
  let anchors = [0]; // page offsets where each form takes over: top of page, then every section
  let pageHeight = 0; // cached with the anchors: reading scrollHeight every frame would force a layout
  let anchorsDirty = true;
  let form = 0;      // smoothed position in FORMS, fractional while morphing
  let program = null;
  let uniforms = {};
  let width = 0;
  let height = 0;
  let scale = 0.6; // drawing buffer resolution relative to CSS px; smooth cloth survives upscaling
  let frame = 0;
  let clock = 0;
  let previous = 0;
  let fadeIn = 0;
  let slowFrames = 0;
  let pulse = 0;
  let section = -1; // section under the middle of the viewport, a change sends a swell through the cloth

  const damp = (from, to, rate, dt) => to + (from - to) * Math.exp(-rate * dt);
  const easeOutCubic = t => 1 - (1 - t) ** 3;

  const compile = (type, source) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  };

  const setup = () => {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    ['uRes', 'uTime', 'uRoll', 'uLight', 'uFade', 'uSwirl', 'uAngle', 'uSpread', 'uAmp', 'uFreq', 'uWidth', 'uTwist', 'uSpot', 'uHue', 'uPtr', 'uStir', 'uGlow', 'uPulse']
      .forEach(name => { uniforms[name] = gl.getUniformLocation(program, name); });
  };

  const sizeBuffer = () => {
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  // the canvas is sized by CSS (100vh = the tallest viewport on phones), so the mobile address bar
  // showing or hiding only changes innerHeight: ignore that instead of reallocating the buffer mid-scroll
  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (w === width && Math.abs(h - height) < height * 0.25) return;
    width = w;
    height = h;
    scale = Math.min(window.devicePixelRatio || 1, 1.5) * (coarse ? 0.42 : width < 700 ? 0.5 : 0.6);
    sizeBuffer();
  };

  const measureAnchors = () => {
    const sections = [...document.querySelectorAll('section[id]')]; // the hero has no id, it keeps the first form
    anchors = [0, ...sections.map(s => s.getBoundingClientRect().top + window.scrollY)].sort((a, b) => a - b);
    pageHeight = document.documentElement.scrollHeight;
    anchorsDirty = false;
  };
  // re-measure only when the page height changes, and once it has stopped changing: while the page loads
  // (articles, images, fonts) the height changes many times, and each measure forces a layout of the whole page
  let measureTimer = 0;
  new ResizeObserver(() => {
    clearTimeout(measureTimer);
    measureTimer = setTimeout(() => { anchorsDirty = true; }, 250);
  }).observe(document.body);

  // which form the page is on: the section under the middle of the viewport,
  // morphing into the next one over the last third of each section
  const targetForm = () => {
    const mid = window.scrollY + window.innerHeight * 0.5;
    let k = 0;
    while (k < anchors.length - 1 && anchors[k + 1] <= mid) k += 1;
    const end = anchors[k + 1] ?? pageHeight;
    const f = Math.min(1, Math.max(0, (mid - anchors[k]) / Math.max(1, end - anchors[k])));
    const g = f < 0.66 ? 0 : (f - 0.66) / 0.34;
    return k + g * g * (3 - 2 * g);
  };

  const update = dt => {
    clock += dt;
    if (anchorsDirty) measureAnchors(); // content (articles, images) can shift sections after load
    const before = scroll.current;
    scroll.current = damp(scroll.current, window.scrollY, 4, dt);
    scroll.swirl = damp(scroll.swirl, Math.min(Math.abs(scroll.current - before) / dt / 3000, 0.6), 2.5, dt);
    const target = targetForm();
    form = damp(form, target, 2.2, dt);
    const current = Math.round(target);
    if (section !== -1 && current !== section) pulse = 1;
    section = current;
    pulse = damp(pulse, 0, 1.1, dt);
    pointer.x = damp(pointer.x, pointer.tx, 1.5, dt);   // the light follows slowly
    pointer.y = damp(pointer.y, pointer.ty, 1.5, dt);
    const fx = damp(pointer.fx, pointer.tx, 7, dt);     // the ripple and glow follow closely
    const fy = damp(pointer.fy, pointer.ty, 7, dt);
    const speed = Math.hypot(fx - pointer.fx, fy - pointer.fy) / dt;
    pointer.fx = fx;
    pointer.fy = fy;
    pointer.stir = damp(pointer.stir, Math.min(speed / 1.6, 1), speed / 1.6 > pointer.stir ? 6 : 1.4, dt);
    pointer.glow = damp(pointer.glow, pointer.seen ? 1 : 0, 2, dt);
    fadeIn = Math.min(1, fadeIn + dt / 1.6);
  };

  const draw = () => {
    if (!program) return;
    const k = Math.floor(form);
    const a = FORMS[k % FORMS.length];
    const b = FORMS[(k + 1) % FORMS.length];
    const f = form - k;
    const mix = key => a[key] + (b[key] - a[key]) * f;
    gl.uniform2f(uniforms.uRes, canvas.width, canvas.height);
    gl.uniform1f(uniforms.uTime, clock);
    gl.uniform1f(uniforms.uRoll, scroll.current * 0.0006);
    gl.uniform2f(uniforms.uLight, pointer.x, pointer.y);
    gl.uniform1f(uniforms.uFade, easeOutCubic(fadeIn));
    gl.uniform1f(uniforms.uSwirl, scroll.swirl);
    KEYS.forEach(key => gl.uniform1f(uniforms[`u${key[0].toUpperCase()}${key.slice(1)}`], mix(key)));
    gl.uniform2f(uniforms.uSpot, a.spot[0] + (b.spot[0] - a.spot[0]) * f, a.spot[1] + (b.spot[1] - a.spot[1]) * f);
    // cursor from -1..1 screen units to the cloth space of the shader (shortest side = 2.6)
    const unit = 2.6 / Math.max(1, Math.min(width, height));
    gl.uniform2f(uniforms.uPtr, pointer.fx * width * 0.5 * unit, pointer.fy * height * 0.5 * unit);
    gl.uniform1f(uniforms.uStir, reducedMotion.matches ? 0 : pointer.stir);
    gl.uniform1f(uniforms.uGlow, pointer.glow);
    gl.uniform1f(uniforms.uPulse, reducedMotion.matches ? 0 : pulse);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // drop the resolution step by step while frames keep running long
  const adapt = (elapsed, gap) => {
    // late = clearly longer than the frame rate aimed at (60 fps, or 30 fps while the GPU is shared)
    slowFrames = elapsed > (gap > 20 ? 0.042 : 0.024) ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 45 && scale > 0.3) {
      slowFrames = 0;
      scale *= 0.8;
      sizeBuffer();
    }
  };

  const loop = now => {
    // 120 Hz phones would shade every pixel twice as often for no visible gain
    // weak GPU: never on the same frame as the 3D hero (window.__gpuFrame), the two scenes alternate
    const gap = frameGap(now);
    if (gap && previous && (now - previous < gap || (weakGpu && window.__gpuFrame === now))) {
      frame = requestAnimationFrame(loop);
      return;
    }
    const elapsed = previous ? Math.min((now - previous) / 1000, 0.1) : 1 / 60;
    previous = now;
    update(elapsed);
    draw();
    window.__gpuFrame = now;
    adapt(elapsed, gap);
    frame = requestAnimationFrame(loop);
  };

  const start = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    if (gl.isContextLost() || !program) return; // not booted yet (boot() below)
    if (reducedMotion.matches) {
      fadeIn = 1;
      scroll.current = window.scrollY;
      measureAnchors();
      form = targetForm();
      if (!clock) clock = 10;
      draw();
    } else if (!document.hidden) {
      frame = requestAnimationFrame(loop);
    }
  };

  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    pointer.seen = true;
    pointer.tx = (event.clientX / width) * 2 - 1;
    pointer.ty = 1 - (event.clientY / height) * 2;
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { pointer.seen = false; });
  window.addEventListener('resize', () => { resize(); if (reducedMotion.matches) draw(); });
  window.addEventListener('scroll', () => { scrollingUntil = performance.now() + 200; if (reducedMotion.matches) { scroll.current = window.scrollY; form = targetForm(); draw(); } }, { passive: true });
  document.addEventListener('visibilitychange', start);
  reducedMotion.addEventListener('change', start);
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); cancelAnimationFrame(frame); });
  canvas.addEventListener('webglcontextrestored', () => { setup(); resize(); start(); });

  // started once the page has loaded: compiling the shader and measuring the sections are the heaviest
  // work of the first second; the CSS background shows until then and the satin fades in over it
  const boot = () => {
    try {
      setup();
    } catch (error) {
      console.warn('Satin background disabled:', error);
      canvas.remove();
      return;
    }
    resize();
    measureAnchors();
    form = targetForm(); // a reload halfway down the page starts on that section's form
    start();
  };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(boot, { timeout: 600 }) : setTimeout(boot, 50));
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
})();
