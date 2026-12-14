(() => {
  const canvas = document.querySelector('#hero-wave');
  const context = canvas.getContext('2d');
  if (!context) return;

  const control = document.querySelector('.motion-toggle');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const strands = 46;
  const samples = 112;
  const curves = [
    { y: .62, spread: .23, pitch: 0, opacity: 1 },
    { y: .77, spread: .15, pitch: .67, opacity: .58 },
    { y: .51, spread: .18, pitch: -.52, opacity: .30 }
  ];

  let seed = 41;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const stars = Array.from({ length: 205 }, () => ({
    x: random(),
    y: random(),
    size: random(),
    brightness: random()
  }));
  const motes = Array.from({ length: 490 }, () => ({
    progress: random(),
    strand: random() * 2 - 1,
    drift: random(),
    size: random()
  }));
  const samplePoints = Array.from({ length: samples + 1 }, () => ({}));
  const motePoint = {};
  let width = 0;
  let height = 0;
  let compact = false;
  let paused = false;
  let inView = true;
  let request = 0;
  let lastTick = null;
  let phase = 0;

  function shape(progress, curve, sample) {
    const t = progress;
    const wave = 7.7 * t + curve.pitch;
    const taper = .47 + .53 * Math.sin(Math.PI * t);
    const twist = Math.sin(t * 7.6 - 1.15 + curve.pitch + .10 * Math.sin(phase));
    const firstCrest = Math.exp(-((t - .59) ** 2) / .029);
    const center = curve.y - .44 * t
      + .145 * Math.sin(wave - .25)
      + .08 * Math.sin(wave * 1.72 + .55)
      - .075 * firstCrest;
    const from = compact ? -.30 : .29;
    const span = compact ? 1.65 : .79;
    sample.x = (from + t * span) * width;
    sample.y = (center + (compact ? .25 : .13)) * height;
    sample.xOffset = .050 * taper * Math.cos(wave - .35) * width;
    sample.yOffset = curve.spread * twist * taper * height;
    sample.bend = .055 * taper * Math.sin(wave + .65) * height;
    sample.ripple = 11 * t + phase;
  }

  function waveHeight(sample, strand) {
    return sample.y + strand * sample.yOffset + strand * strand * sample.bend
      + height * .022 * Math.sin(sample.ripple + .8 * strand);
  }

  function drawStars() {
    for (const star of stars) {
      const x = width * (.27 + star.x * .73);
      const y = height * (.08 + star.y * .89);
      const opacity = (.07 + star.brightness * .41) * (compact ? .68 : 1);
      const size = star.size > .975 ? 1.5 : .45 + star.size * .58;
      context.fillStyle = 'rgba(139, 221, 239, ' + opacity + ')';
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();

      if (star.size < .985 || x < width * .57) continue;
      context.strokeStyle = 'rgba(139, 221, 239, .44)';
      context.lineWidth = .7;
      context.beginPath();
      context.moveTo(x - 4, y);
      context.lineTo(x + 4, y);
      context.moveTo(x, y - 4);
      context.lineTo(x, y + 4);
      context.stroke();
    }
  }

  function drawRibbon(curve) {
    const gradient = context.createLinearGradient(width * (compact ? .02 : .37), height * .8, width * .99, height * .22);
    gradient.addColorStop(0, 'rgba(20, 77, 132, 0)');
    gradient.addColorStop(.27, '#225982');
    gradient.addColorStop(.51, '#368dae');
    gradient.addColorStop(.72, '#8be4ed');
    gradient.addColorStop(.88, '#5ddfe2');
    gradient.addColorStop(1, '#28769f');
    context.strokeStyle = gradient;

    for (let i = 0; i <= samples; i++) shape(i / samples, curve, samplePoints[i]);

    for (let row = 0; row < strands; row++) {
      const strand = (row / (strands - 1)) * 2 - 1;
      const highlight = row % 11 === 0;
      context.lineWidth = highlight ? 1.15 : .65;
      context.globalAlpha = (highlight ? .83 : .45) * curve.opacity;
      context.beginPath();
      const first = samplePoints[0];
      context.moveTo(first.x + strand * first.xOffset, waveHeight(first, strand));
      for (let i = 1; i <= samples; i++) {
        const point = samplePoints[i];
        context.lineTo(point.x + strand * point.xOffset, waveHeight(point, strand));
      }
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  function drawMotes() {
    for (const mote of motes) {
      shape(mote.progress, curves[0], motePoint);
      const x = motePoint.x + mote.strand * motePoint.xOffset;
      const y = waveHeight(motePoint, mote.strand);
      const strength = Math.sin(mote.progress * Math.PI) ** 2;
      const glint = mote.size > .94;
      const radius = glint ? 1.7 : .43 + mote.size * .7;
      const drift = (mote.drift - .5) * height * (glint ? .15 : .063);
      context.globalAlpha = strength * (.27 + mote.size * .64);
      context.fillStyle = glint ? '#d2fbff' : '#69d9ef';
      context.beginPath();
      context.arc(x, y + drift, radius, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function draw() {
    if (!width || !height) return;
    context.clearRect(0, 0, width, height);
    drawStars();
    for (const curve of curves) drawRibbon(curve);
    drawMotes();
  }

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    compact = width <= 680;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    context.setTransform(density, 0, 0, density, 0, 0);
    draw();
  }

  function shouldAnimate() {
    return !paused && !preference.matches && inView && !document.hidden;
  }

  function frame(time) {
    request = 0;
    if (!shouldAnimate()) return;
    if (lastTick === null || time - lastTick >= 1000 / 36) {
      if (lastTick !== null) phase += Math.min(time - lastTick, 70) * .00048;
      lastTick = time;
      draw();
    }
    request = requestAnimationFrame(frame);
  }

  function syncAnimation() {
    if (!shouldAnimate()) {
      cancelAnimationFrame(request);
      request = 0;
      lastTick = null;
    } else if (!request) {
      request = requestAnimationFrame(frame);
    }
  }

  function updateControl() {
    const label = paused ? 'Play wave animation' : 'Pause wave animation';
    control.hidden = preference.matches;
    control.classList.toggle('is-paused', paused);
    control.setAttribute('aria-label', label);
    control.title = label;
    syncAnimation();
  }

  control.addEventListener('click', () => {
    paused = !paused;
    updateControl();
  });
  preference.addEventListener('change', updateControl);
  document.addEventListener('visibilitychange', syncAnimation);
  new ResizeObserver(resize).observe(canvas);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncAnimation();
    }).observe(canvas);
  }
  resize();
  updateControl();
})();
