// Coordinates are measured in each original photograph, independent of the layout.
// A wheel is described by its projected ellipse, hub offset and axle tilt.
// Each contact patch is [horizontal centre, floor level, tyre width].
window.makeArrivalScene = function (lineup) {
  const specs = {
    truck: {
      size: [1308, 1079],
      aim: 0.57,
      approach: 0.74,
      turns: 9,
      at: 0,
      duration: 2.52,
      rims: [
        [765, 950, 19, 78, 6, 0.025],
        [919, 943, 11, 63, 0, 0],
        [974, 939, 10, 59, 0, 0],
        [1182, 930, 7, 45, 0, 0],
        [1216, 929, 7, 43, 0, 0],
        [1248, 926, 6, 40, 0, 0],
      ],
      patches: [
        [161, 1071, 81],
        [713, 1077, 85],
      ],
      rubber: [
        [113, 1024, 208, 1019, 191, 1065, 132, 1065],
        [667, 1016, 730, 1017, 746, 1070, 683, 1070],
      ],
    },
    chery: {
      size: [960, 627],
      aim: 1.11,
      approach: 0.76,
      turns: 7.8,
      at: 0.16,
      duration: 2.67,
      rims: [
        [741, 482, 24.7, 103.4, -5, 0.018],
        [934, 462, 15.2, 87, -4, 0.016],
      ],
      patches: [
        [95, 620, 91],
        [695, 625, 92],
        [897, 582, 71],
        [399, 580, 64],
      ],
      rubber: [
        [23, 536, 103, 536, 124, 614, 59, 614],
        [635, 526, 705, 520, 724, 617, 658, 617],
        [849, 512, 902, 499, 917, 578, 871, 578],
      ],
    },
    taxi: {
      size: [909, 653],
      aim: -0.1,
      approach: 0.76,
      turns: -8.1,
      at: 0.26,
      duration: 2.64,
      rims: [
        [172, 524, 19.4, 93.6, 4, 0.003],
        [19, 502, 11.2, 78, 2, 0.01],
      ],
      patches: [
        [211, 651, 81],
        [831, 645, 85],
        [55, 609, 63],
        [572, 605, 64],
      ],
      rubber: [
        [203, 564, 276, 575, 249, 642, 190, 642],
        [828, 565, 895, 561, 868, 635, 801, 635],
        [39, 539, 97, 553, 82, 603, 26, 603],
      ],
    },
  };
  const tau = 2 * Math.PI;
  const canvas = (width, height) => {
    const el = document.createElement('canvas');
    el.width = Math.ceil(width);
    el.height = Math.ceil(height);
    return el;
  };
  const floor = document.createElement('div');
  floor.className = 'tyre-floor';
  lineup.prepend(floor);

  // Dry ridges leave an uneven print on the polished floor. Grooves stay clear.
  // Generate once, then expose only the section already crossed by the wheel.
  const treadCache = new Map();
  function tread(seed, heavy) {
    if (treadCache.has(heavy)) return treadCache.get(heavy);
    const tile = canvas(160, 640),
      ctx = tile.getContext('2d');
    let state = seed;
    const rand = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
    const pixels = ctx.createImageData(tile.width, tile.height);
    const clamp = (n) => Math.min(1, Math.max(0, n));
    const stripes = Array.from({ length: 160 }, () => 0.68 + rand() * 0.54);
    const grooves = stripes.map((_, x) => {
      const u = x / 159;
      return Math.min(Math.abs(u - 0.18), Math.abs(u - 0.39), Math.abs(u - 0.61), Math.abs(u - 0.82));
    });
    for (let y = 0; y < 640; y++) {
      const z = y / 639;
      const v = (34 * z) / (1 + 0.65 * z);
      const fade = clamp((1 - z) * 3.5) * (0.92 - 0.34 * z);
      for (let x = 0; x < 160; x++) {
        const u = x / 159,
          edge = Math.min(u, 1 - u),
          noise = rand();
        const groove = grooves[x];
        const rib = Math.min(4, Math.floor(u * 5));
        const phase = v + (rib % 2) * 0.39 + Math.abs(u - 0.5) * (heavy ? 2.1 : 1.6);
        const gap = Math.abs(phase - Math.round(phase));
        const sipe = Math.abs(((phase + 0.34) % 1) - 0.5);
        const block =
          clamp((groove - 0.011 + noise * 0.009) * 85) *
          clamp((gap - (edge < 0.18 ? 0.056 : 0.029) + noise * 0.026) * 26);
        const wear =
          0.73 +
          0.15 * Math.sin(43 * u + 13 * z) +
          0.12 * Math.sin(71 * z - 27 * u) +
          0.17 * Math.sin(18 * z + seed + 3 * u) +
          0.08 * Math.cos(54 * z + seed * 0.73);
        const alpha =
          fade *
          clamp((edge - 0.012 + noise * 0.036) * 20) *
          wear *
          stripes[x] *
          (0.11 + 0.89 * block) *
          (sipe < 0.016 ? 0.42 : 1) *
          (noise < 0.17 ? 0.11 : 0.47 + 0.65 * rand());
        const i = (y * 160 + x) * 4;
        pixels.data[i] = 18;
        pixels.data[i + 1] = 28;
        pixels.data[i + 2] = 32;
        pixels.data[i + 3] = Math.round(255 * clamp(alpha));
      }
    }
    ctx.putImageData(pixels, 0, 0);
    treadCache.set(heavy, tile);
    return tile;
  }

  const horizon = () => lineup.clientHeight * (matchMedia('(max-width:580px)').matches ? 0.632 : 0.723);
  function makeTrack(car, spec, patch, index) {
    const [W, H] = spec.size,
      [cx, cy, width] = patch;
    const length = spec.approach,
      dx = (spec.aim * W - cx) * length;
    const farWidth = width * (1 - length);
    const left = Math.min(-width / 2, dx - farWidth / 2) - 3;
    const right = Math.max(width / 2, dx + farWidth / 2) + 3;
    const mark = canvas(right - left, 420),
      ctx = mark.getContext('2d');
    const print = tread(73 + index * 313 + W, W === 1308);
    for (let y = 0; y < mark.height; y++) {
      const t = y / (mark.height - 1),
        w = farWidth + (width - farWidth) * t;
      const depth = ((1 - t) * (1 - length)) / (1 - length + t * length);
      ctx.drawImage(print, 0, depth * 638, 160, 2, dx * (1 - t) - left - w / 2, y, w, 1);
    }
    mark.className = 'tyre-print';
    if (W === 1308) mark.style.opacity = '.36';
    else if (index >= 2) mark.style.opacity = '.62';
    floor.append(mark);
    const shadow = document.createElement('i');
    shadow.className = 'tyre-contact';
    Object.assign(shadow.style, {
      left: (cx / W) * 100 + '%',
      top: (cy / H) * 100 + '%',
      width: (width / W) * 158 + '%',
    });
    car.append(shadow);
    function layout() {
      const sx = car.offsetWidth / W,
        sy = car.offsetHeight / H;
      const end = car.offsetTop + cy * sy;
      const start = end + (horizon() - end) * length;
      Object.assign(mark.style, {
        left: car.offsetLeft + (cx + left) * sx + 'px',
        top: start + 'px',
        width: mark.width * sx + 'px',
        height: Math.max(1, end - start) + 'px',
      });
    }
    layout();
    return { layout, roll: (q) => (mark.style.clipPath = 'inset(0 0 ' + (q / length) * 100 + '% 0)') };
  }

  // A projective map of the unit disc keeps both the offset hub and the
  // elliptical boundary fixed while the photographed spokes rotate.
  function makeRim(photo, spec, [cx, cy, rx, ry, hub, tilt], surface) {
    const [W, H] = spec.size,
      N = Math.max(72, Math.min(240, 2 * Math.ceil(ry * surface.canvas.width / W * 1.25))),
      R = N / 2;
    const face = canvas(N, N),
      fc = face.getContext('2d', { willReadFrequently: true }),
      spin = canvas(N, N),
      sc = spin.getContext('2d', { willReadFrequently: true });
    const original = canvas(N, N),
      oc = original.getContext('2d', { willReadFrequently: true });
    oc.setTransform(
      R / rx,
      0,
      (-tilt * R) / rx,
      R / ry,
      R + ((-cx + tilt * cy) * R) / rx,
      R - (cy * R) / ry,
    );
    oc.drawImage(photo, 0, 0, W, H);
    const offset = hub / rx;
    function columns(count, k) {
      const factor = Math.sqrt(1 - k * k);
      return Array.from({ length: count }, (_, i) => {
        const x = (2 * (i + 0.5)) / count - 1,
          den = 1 + k * x;
        const center = R * (1 + (x + k) / den),
          half = (R * factor) / den;
        const width = ((N / count) * (1 - k * k)) / (den * den);
        return [center - width / 2, R - half, width, 2 * half, i, 0, 1, N];
      });
    }
    const projected = canvas(Math.max(16, Math.ceil(2 * rx * N / ry)), N),
      pc = projected.getContext('2d', { willReadFrequently: true });
    const inverse = columns(projected.width, -offset);
    for (const strip of columns(N, offset)) fc.drawImage(original, ...strip);
    const light = sc.createLinearGradient(0, 0, 0, N);
    light.addColorStop(0, 'rgba(6,12,18,.26)');
    light.addColorStop(0.42, 'rgba(255,255,255,.03)');
    light.addColorStop(0.66, 'rgba(227,239,247,.12)');
    light.addColorStop(1, 'rgba(7,10,13,.15)');
    function draw(ctx) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.transform(1, 0, tilt, 1, 0, 0);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, tau);
      ctx.clip();
      ctx.globalAlpha = Math.min(1, Math.abs(currentAngle) * 9);
      ctx.drawImage(projected, -rx, -ry, 2 * rx, 2 * ry);
      // The truck's projecting hub has a fixed silhouette and specular highlight.
      if (W === 1308 && hub) {
        ctx.beginPath();
        ctx.ellipse(hub, 0, rx * 0.45, ry * 0.57, 0, 0, tau);
        ctx.clip();
        ctx.drawImage(original, -rx, -ry, 2 * rx, 2 * ry);
      }
      ctx.restore();
    }
    let currentAngle = 0;
    return (angle, blur) => {
      currentAngle = angle;
      sc.clearRect(0, 0, N, N);
      const samples = blur > 0.015 ? 3 : 1;
      for (let k = 0; k < samples; k++) {
        sc.save();
        sc.translate(R, R);
        sc.rotate(angle + blur * ((k + 0.5) / samples - 0.5));
        sc.globalAlpha = 1 / (k + 1);
        sc.drawImage(face, -R, -R);
        sc.restore();
      }
      sc.globalAlpha = Math.min(1, Math.abs(angle) * 2);
      sc.fillStyle = light;
      sc.fillRect(0, 0, N, N);
      sc.globalAlpha = 1;
      pc.clearRect(0, 0, projected.width, N);
      if (offset) for (const strip of inverse) pc.drawImage(spin, ...strip);
      else pc.drawImage(spin, 0, 0, projected.width, N);
      draw(surface);
    };
  }

  function wheelLayers(car, spec) {
    const [W, H] = spec.size,
      photo = car.querySelector('.car-photo');
    if (!photo.naturalWidth) return null;
    const top = Math.floor(H * 0.49);
    // Match the display resolution on small screens while keeping the original
    // coordinate system for the wheel centres, tread and reflected highlights.
    const scale = matchMedia('(max-width: 780px)').matches
      ? Math.min(1, Math.max(0.45, car.offsetWidth * devicePixelRatio / W))
      : 1;
    const contexts = ['.bodywork', '.reflection'].map((target, i) => {
      const layer = canvas(W * scale, (H - top) * scale);
      layer.className = 'rolling-wheels';
      layer.style[i ? 'bottom' : 'top'] = (100 * top) / H + '%';
      car.querySelector(target).append(layer);
      const ctx = layer.getContext('2d');
      ctx.scale(layer.width / W, layer.height / (H - top));
      ctx.translate(0, -top);
      return ctx;
    });
    const rims = spec.rims.map((r) => makeRim(photo, spec, r, contexts[0]));
    function rubber(ctx, angle) {
      for (const [a, b, c, d, e, f, g, h] of spec.rubber) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.lineTo(c, d);
        ctx.lineTo(e, f);
        ctx.lineTo(g, h);
        ctx.closePath();
        ctx.clip();
        const pitch = H * 0.021,
          shift = ((((angle / Math.PI) * H * 0.45) % pitch) + pitch) % pitch;
        ctx.lineWidth = pitch * 0.14;
        for (let y = Math.min(b, d) - pitch + shift; y < Math.max(f, h) + pitch; y += pitch) {
          const t = (y - b) / (h - b),
            x = a + t * (g - a),
            w = c - a + (e - g - c + a) * t;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + w * 0.48, y + pitch * 0.36);
          ctx.lineTo(x + w, y);
          ctx.strokeStyle = 'rgba(145,154,157,.15)';
          ctx.stroke();
          ctx.translate(0, pitch * 0.15);
          ctx.strokeStyle = 'rgba(0,0,0,.46)';
          ctx.stroke();
          ctx.translate(0, -pitch * 0.15);
        }
        ctx.restore();
      }
    }
    return (angle, blur) => {
      for (const ctx of contexts) ctx.clearRect(0, top, W, H - top);
      if (Math.abs(angle) < 0.001) return;
      rims.forEach((paint) => paint(angle, blur));
      rubber(contexts[0], -Math.abs(angle));
      contexts[1].drawImage(contexts[0].canvas, 0, top, W, H - top);
    };
  }

  const vehicles = Object.entries(specs).map(([name, spec]) => {
    const car = lineup.querySelector('.' + name);
    const tracks = spec.patches.map((p, i) => makeTrack(car, spec, p, i));
    let wheels,
      current = 0,
      vertical = 0;
    function position(q) {
      car.style.transform = q
        ? 'translate(' + (spec.aim - 0.5) * 100 * q + '%,' + vertical * q + 'px) scale(' + (1 - q) + ')'
        : '';
    }
    function layout() {
      vertical = horizon() - car.offsetTop - car.offsetHeight;
      tracks.forEach((t) => t.layout());
      position(current);
    }
    function render(q, speed = 0) {
      current = q;
      position(q);
      tracks.forEach((track) => track.roll(q));
      // Distance is proportional to inverse image scale. Opposite visible sides
      // of the two passenger cars rotate in opposite screen directions.
      if (q && !wheels) wheels = wheelLayers(car, spec);
      wheels?.(
        (spec.turns * q) / (1 - q),
        Math.min(0.32, Math.abs(spec.turns * speed) / (145 * (1 - q) ** 2)),
      );
    }
    layout();
    render(0);
    return { car, spec, render, layout };
  });
  const layout = () => vehicles.forEach((v) => v.layout());
  if (window.ResizeObserver) new ResizeObserver(layout).observe(lineup);
  else window.addEventListener('resize', layout);
  return vehicles;
};
