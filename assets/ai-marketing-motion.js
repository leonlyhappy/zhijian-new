(() => {
  const stage = document.querySelector('.stage');
  const canvas = stage.querySelector('.tracks');
  const ambientCanvas = stage.querySelector('.ambient-tracks');
  const context = canvas.getContext('2d');
  const ambientContext = ambientCanvas.getContext('2d');
  if (!context || !ambientContext) return;

  const brand = stage.querySelector('.brand');
  const orbit = brand.querySelector('.orbit');
  const cards = [...stage.querySelectorAll('.product')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const convergeAt = 1120;
  const firstBranchAt = 1230;
  const branchGap = 375;
  const travelTime = 510;
  const endAt = firstBranchAt + (cards.length - 1) * branchGap + travelTime + 740;
  const pulseInterval = 1820;
  const pulseTravel = 1160;
  const pulseFade = 550;
  const branchColors = ['#168aff', '#05cbba', '#ff9c20', '#9d52f3'];
  const feeds = [
    { delay: 80, color: '#0e8dfb', width: 43, shift: 0 },
    { delay: 170, color: '#28d9fb', width: 18, shift: -10 },
    { delay: 240, color: '#4595fd', width: 23, shift: 25 },
    { delay: 330, color: '#8e67f6', width: 14, shift: -31 },
  ];

  let layout;
  let frame = 0;
  let startedAt;
  let elapsed = reducedMotion.matches ? endAt : 0;
  let emphasized = -1;
  let ambientTime = 0;
  let lastAmbientFrame;
  let pulsingCard = -1;

  const unit = (value) => Math.max(0, Math.min(1, value));

  function sampleCurve(start, controlA, controlB, end) {
    return Array.from({ length: 101 }, (_, index) => {
      const t = index / 100;
      const s = 1 - t;
      return ['x', 'y'].map((axis) =>
        s ** 3 * start[axis] + 3 * s ** 2 * t * controlA[axis]
        + 3 * s * t ** 2 * controlB[axis] + t ** 3 * end[axis],
      );
    });
  }

  function measure() {
    const surface = canvas.getBoundingClientRect();
    const mark = brand.getBoundingClientRect();
    const center = {
      x: mark.left - surface.left + mark.width / 2,
      y: mark.top - surface.top + mark.height / 2,
    };
    const scale = Math.min(devicePixelRatio || 1, 1.75);
    for (const layer of [context, ambientContext]) {
      layer.canvas.width = Math.round(surface.width * scale);
      layer.canvas.height = Math.round(surface.height * scale);
      layer.setTransform(scale, 0, 0, scale, 0, 0);
      layer.lineCap = 'round';
      layer.lineJoin = 'round';
    }

    const cardLeft = cards[0].getBoundingClientRect().left - surface.left;
    const feedStart = Math.max(10, cardLeft - Math.min(42, surface.width * .04));
    const feedSpan = center.x - feedStart;
    const inlet = center.y + mark.height * 1.16;
    const source = { x: center.x, y: center.y + mark.height * .65 };
    function fadeIn(color) {
      const fade = context.createLinearGradient(feedStart, 0, feedStart + Math.min(126, feedSpan * .33), 0);
      fade.addColorStop(0, color + '00');
      fade.addColorStop(1, color);
      return fade;
    }
    layout = {
      width: surface.width,
      height: surface.height,
      center,
      logoSize: mark.width,
      feeds: feeds.map((feed) => ({
        ...feed,
        tint: fadeIn(feed.color),
        highlight: fadeIn('#f3feff'),
        points: sampleCurve(
          { x: feedStart, y: inlet + 8 + feed.shift * 1.18 },
          { x: feedStart + feedSpan * .29, y: inlet - 54 + feed.shift * .65 },
          { x: feedStart + feedSpan * .76, y: inlet + 31 - feed.shift * .68 },
          { x: center.x + 3, y: center.y + feed.shift * .17 },
        ),
      })),
      branches: cards.map((card) => {
        const bounds = card.getBoundingClientRect();
        const target = {
          x: bounds.left - surface.left + bounds.width * .53,
          y: bounds.top - surface.top + 1,
        };
        const drop = target.y - source.y;
        return sampleCurve(
          source,
          { x: source.x + (target.x > source.x ? 12 : -25), y: source.y + drop * .88 },
          { x: target.x, y: source.y + drop * .64 },
          target,
        );
      }),
    };
    paint(elapsed);
    if (stage.dataset.motion === 'looping') paintAmbient();
  }

  function ribbon(context, points, head, tail, layers) {
    const first = Math.floor(tail * (points.length - 1));
    const last = Math.round(head * (points.length - 1));
    if (last <= first) return;
    context.beginPath();
    context.moveTo(...points[first]);
    for (let index = first + 1; index <= last; index++) {
      context.lineTo(...points[index]);
    }
    for (const [color, width, opacity] of layers) {
      context.globalAlpha = opacity;
      context.lineWidth = width;
      context.strokeStyle = color;
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  function flare(context, x, y, radius, color, opacity) {
    const light = context.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, '#fff');
    light.addColorStop(.14, '#fff');
    light.addColorStop(.31, color);
    light.addColorStop(1, color + '00');
    context.globalAlpha = opacity;
    context.fillStyle = light;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    context.globalAlpha = 1;
  }

  function paint(time) {
    if (!layout) return;
    context.clearRect(0, 0, layout.width, layout.height);
    const motionScale = Math.min(1, layout.width / 1020);
    for (const feed of layout.feeds) {
      const progress = unit((time - feed.delay) / (convergeAt - feed.delay));
      if (!progress) continue;
      ribbon(context, feed.points, progress, 0, [
        [feed.tint, feed.width * 1.9 * motionScale, .035],
        [feed.tint, feed.width * 1.2 * motionScale, .105],
        [feed.tint, feed.width * .61 * motionScale, .22],
        [feed.tint, feed.width * .23 * motionScale, .45],
        [feed.highlight, Math.max(1, feed.width * .072 * motionScale), .83],
      ]);
      if (progress < 1) {
        ribbon(context, feed.points, progress, Math.max(0, progress - .25), [
          [feed.color, 16 * motionScale, .28],
          [feed.color, 6 * motionScale, .63],
          ['#fff', 2.2, .94],
        ]);
        flare(context, ...feed.points[Math.round(progress * 100)], 24 * motionScale, feed.color, .92);
      }
    }

    const flash = unit((time - convergeAt) / 510);
    if (flash > 0 && flash < 1) {
      flare(context, layout.center.x, layout.center.y, layout.logoSize * (.85 + flash * .72), '#25aafa', (1 - flash) ** 1.3 * .47);
    }

    for (const [index, points] of layout.branches.entries()) {
      const age = time - firstBranchAt - index * branchGap;
      if (age <= 0) continue;
      const head = unit(age / travelTime);
      const color = branchColors[index];
      const active = emphasized === index;
      ribbon(context, points, head, 0, [
        [color, active ? 22 : 11, active ? .19 : .11],
        [color, active ? 8 : 4.6, .29],
        [color, 2.5, .68],
        ['#f5fcff', 1.05, .86],
      ]);
      if (head < 1) {
        ribbon(context, points, head, Math.max(0, head - .19), [
          [color, 10, .42],
          ['#fff', 2.6, .96],
        ]);
        flare(context, ...points[Math.round(head * 100)], 21, color, .9);
      } else {
        const impact = 1 - unit((age - travelTime) / 630);
        flare(context, ...points.at(-1), 12 + impact * 22 + (active ? 11 : 0), color, .73 + impact * .27);
      }
    }
  }

  function setPulsingCard(index) {
    if (index === pulsingCard) return;
    cards[pulsingCard]?.removeAttribute('data-pulsing');
    cards[index]?.setAttribute('data-pulsing', '');
    pulsingCard = index;
  }

  function drawSignal(points, progress, color, strength) {
    if (strength <= 0) return;
    const density = Math.min(1, layout.width / 780);
    ribbon(ambientContext, points, progress, Math.max(0, progress - .18), [
      [color, 20 * density, strength * .19],
      [color, 8 * density, strength * .52],
      ['#fff', Math.max(1.3, 2.3 * density), strength * .94],
    ]);
    flare(ambientContext, ...points[Math.round(progress * 100)], 21 * density, color, strength * .95);
  }

  function paintAmbient() {
    ambientContext.clearRect(0, 0, layout.width, layout.height);

    const feed = layout.feeds[0];
    const feedProgress = unit((ambientTime % 3020) / 2110);
    drawSignal(feed.points, feedProgress, feed.color, Math.sin(Math.PI * feedProgress) ** .7);

    const index = Math.floor(ambientTime / pulseInterval) % cards.length;
    const timeOnBranch = ambientTime % pulseInterval;
    const points = layout.branches[index];
    const color = branchColors[index];
    const impact = timeOnBranch - pulseTravel;
    if (impact < 0) {
      const progress = timeOnBranch / pulseTravel;
      drawSignal(points, progress, color, unit(progress * 8) * .9);
    } else if (impact < pulseFade) {
      const decay = 1 - impact / pulseFade;
      flare(ambientContext, ...points.at(-1), 13 + decay * 14, color, decay * .86);
    }
    setPulsingCard(impact >= 0 && impact < pulseFade ? index : -1);
  }

  function cycle(now) {
    ambientTime += lastAmbientFrame === undefined ? 0 : Math.min(now - lastAmbientFrame, 50);
    lastAmbientFrame = now;
    paintAmbient();
    frame = requestAnimationFrame(cycle);
  }

  function display(time) {
    elapsed = Math.min(time, endAt);
    brand.toggleAttribute('data-charged', elapsed >= convergeAt);
    cards.forEach((card, index) => {
      card.toggleAttribute('data-lit', elapsed >= firstBranchAt + index * branchGap + travelTime);
    });
    paint(elapsed);
  }

  function tick(now) {
    startedAt ??= now;
    display(now - startedAt);
    if (elapsed < endAt) {
      frame = requestAnimationFrame(tick);
    } else {
      stage.dataset.motion = 'looping';
      frame = requestAnimationFrame(cycle);
    }
  }

  function play() {
    cancelAnimationFrame(frame);
    startedAt = undefined;
    ambientTime = 0;
    lastAmbientFrame = undefined;
    ambientContext.clearRect(0, 0, layout.width, layout.height);
    setPulsingCard(-1);
    const shouldAnimate = !reducedMotion.matches;
    stage.dataset.motion = shouldAnimate ? 'playing' : 'complete';
    display(shouldAnimate ? 0 : endAt);
    if (shouldAnimate) frame = requestAnimationFrame(tick);
  }

  stage.dataset.motion = reducedMotion.matches ? 'complete' : 'playing';
  new ResizeObserver(measure).observe(stage);
  measure();
  for (const card of cards) {
    function updateHighlight() {
      emphasized = cards.findIndex((candidate) => candidate.matches(':hover, :focus-visible'));
      if (stage.dataset.motion !== 'playing') paint(elapsed);
    }
    for (const event of ['pointerenter', 'pointerleave', 'focus', 'blur']) {
      card.addEventListener(event, updateHighlight);
    }
  }
  reducedMotion.addEventListener('change', play);
  orbit.decode().catch(() => {}).then(play);
})();
