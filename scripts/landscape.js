// Keep the railway, tower and sign aligned to the terrain as the viewport changes.
const origin = $('.after'),
  track = $('.itinerary'),
  marks = all('.tracklet');
let chart = [],
  frameQueued = 0;
function progressTrack() {
  frameQueued = 0;
  const y = innerHeight * 0.67 - origin.getBoundingClientRect().top;
  for (const { p, c, a, b, len } of chart) {
    const f = reduce.matches ? 0 : clip((y - a) / (b - a));
    const v = p.getPointAtLength(f * len);
    p.style.clipPath = 'inset(-500px -50px ' + Math.max(0, chart.height - v.y) + 'px -50px)';
    p.style.visibility = f > 0 ? 'visible' : 'hidden';
    c.setAttribute('cx', v.x);
    c.setAttribute('cy', v.y);
    c.style.visibility = f > 0.01 && f < 0.995 && !reduce.matches ? 'visible' : 'hidden';
  }
}
function fitTrack() {
  mtn.style.setProperty('--desk-top', $('#demo').offsetTop + 'px');
  const r = origin.getBoundingClientRect(),
    w = r.width,
    h = r.height;
  const pos = (el) => {
    let q = el.getBoundingClientRect();
    return {
      x: q.left - r.left,
      y: q.top - r.top,
      w: q.width,
      h: q.height,
      cx: q.left - r.left + q.width * 0.5,
      cy: q.top - r.top + q.height * 0.5,
      end: q.bottom - r.top,
    };
  };
  const desk = pos($('.example')),
    first = pos($('.stops button i')),
    last = pos($('[data-line="2"] i')),
    rail = pos($('.valley')),
    meter = pos($('.faretools')),
    pole = pos($('.direction-post')),
    end = pos($('.platform-end')),
    flag = pos($('.rail-info'));
  const thin = w <= 740,
    paths = [];
  track.setAttribute('width', w);
  track.setAttribute('height', h);
  if (!thin) {
    paths.push([
      desk.end - 1,
      first.cy,
      'M' +
        (desk.x + desk.w * 0.79) +
        ' ' +
        (desk.end - 1) +
        ' C' +
        (desk.x + desk.w * 0.76) +
        ' ' +
        (flag.y + 56) +
        ' ' +
        first.cx +
        ' ' +
        (first.cy - 94) +
        ' ' +
        first.cx +
        ' ' +
        (first.cy - 13),
    ]);
    const ty = rail.y + rail.h * 0.467;
    paths.push([
      last.cy + 12,
      ty,
      'M' + last.cx + ' ' + (last.cy + 12) + ' Q' + last.cx + ' ' + (ty - 15) + ' ' + w * 0.66 + ' ' + ty,
    ]);
    const ax = document.body.classList.contains('bend') ? w * 0.372 : meter.x * 0.47,
      bx = pole.cx;
    const y = rail.end - rail.h * 0.094,
      by = pole.y + 10;
    paths.push([
      y,
      by,
      'M' +
        ax * 1.42 +
        ' ' +
        y +
        ' C' +
        ax * 0.12 +
        ' ' +
        (meter.y + 43) +
        ' ' +
        ax * 1.44 +
        ' ' +
        (meter.cy + 38) +
        ' ' +
        ax +
        ' ' +
        meter.end +
        ' S' +
        bx * 0.87 +
        ' ' +
        (by - 54) +
        ' ' +
        bx +
        ' ' +
        by,
    ]);
    const baseY = pole.end - 9,
      lat = end.y + end.h * 0.212;
    paths.push([
      baseY,
      lat,
      'M' +
        (bx - 19) +
        ' ' +
        baseY +
        ' C' +
        (bx - 62) +
        ' ' +
        (baseY + 69) +
        ' ' +
        w * 0.16 +
        ' ' +
        (lat - 136) +
        ' ' +
        w * 0.15 +
        ' ' +
        lat,
    ]);
  } else {
    const hy = pos($('.rail-info h2')),
      yh = hy.y + hy.h * 0.4;
    paths.push([
      desk.end,
      yh,
      'M' +
        (desk.x + desk.w * 0.71) +
        ' ' +
        desk.end +
        ' C' +
        w * 0.71 +
        ' ' +
        (desk.end + 34) +
        ' ' +
        w * 0.87 +
        ' ' +
        (desk.end + 13) +
        ' ' +
        w * 0.94 +
        ' ' +
        yh,
    ]);
    const ty = rail.y + rail.h * 0.467;
    paths.push([
      last.cy + 7,
      ty,
      'M' +
        last.cx +
        ' ' +
        (last.cy + 7) +
        ' C' +
        last.cx +
        ' ' +
        (ty - 30) +
        ' ' +
        w * 0.44 +
        ' ' +
        (ty - 52) +
        ' ' +
        w * 0.46 +
        ' ' +
        ty,
    ]);
    paths.push(null);
    const baseY = pole.end - 4;
    paths.push([baseY, baseY + 35, 'M' + pole.cx + ' ' + baseY + ' q-6 23 -41 35']);
  }
  chart = [];
  chart.height = h;
  marks.forEach((g, i) => {
    let data = paths[i];
    g.style.display = data ? '' : 'none';
    if (!data) return;
    const [a, b, d] = data,
      [p1, p, c] = g.children;
    if (b - a < 27) {
      g.style.display = 'none';
      return;
    }
    p1.setAttribute('d', d);
    p.setAttribute('d', d);
    chart.push({ p, c, a, b, len: p.getTotalLength() });
  });
  progressTrack();
}
const watchGeometry = new ResizeObserver(fitTrack);
for (const q of [mtn, origin, $('.example'), $('.rail-info'), $('.faretools'), $('.crossroad')])
  watchGeometry.observe(q);
addEventListener(
  'scroll',
  () => {
    if (!frameQueued && !userPaused) frameQueued = requestAnimationFrame(progressTrack);
  },
  { passive: true },
);
document.fonts.ready.then(fitTrack);
fitTrack();

(() => {
  const ground = $('.scenery'),
    art = $('.topography'),
    screen = $('.pan-window');
  const bridge = $('.after .valley'),
    mast = $('.mount-rig'),
    post = $('.direction-post'),
    landing = $('.platform-end');
  const air = $('.snow-air'),
    shadows = all('.relief .wind'),
    nearTrees = $('.approach'),
    lowTrees = $('.far-edge'),
    foam = $('.overlook');
  nearTrees.src = $('.post-meadow').src;
  $('.incline img').src = $('.engraving').src;
  $('.cliff img').src = $('.engraving').src;
  $('#rr-rock').setAttribute('href', $('.engraving').src);
  $('#spur-ink').setAttribute('href', $('.terrace').src);
  document.querySelector('#bank-print').setAttribute('href', nearTrees.src);
  lowTrees.src = $('.terrace').src;
  document.querySelector('.horizon .side-peaks').src = document.querySelector('.outlying').src;
  document.querySelector('.horizon .pass-wall').src = document.querySelector('.engraving').src;
  const aerial = $('.first-land .lift'),
    mist = $('.lift-haze');
  const ridge = document.createElement('div'),
    cliffs = $('.engraving').cloneNode(false);
  ridge.className = 'forepass';
  cliffs.className = 'ridge-line';
  ridge.append(cliffs);
  art.prepend(ridge);
  const under = cliffs.cloneNode(false);
  under.className = 'lower-print';
  art.append(under);
  let travel = false;
  const anchored = () => !travel || reduce.matches;
  const mq = matchMedia('(max-width:740px)');
  let frame = 0,
    w = 0,
    h = 0,
    V = 0,
    originY = 0,
    extent = 0,
    height = 0,
    narrow = false,
    known = [],
    mapRate = 0.72;
  const unit = (x) => x.toFixed(2) + 'px';
  const local = (y, i) =>
    Math.min(1, Math.max(-1, (y + V * 0.5 - known[i]) / (V * 0.53 + known[i + 1] * 0.55)));
  function place(el, x, y, z = 1) {
    el.style.transform = 'translate3d(' + unit(x) + ',' + unit(y) + ',0) scale(' + z.toFixed(5) + ')';
  }
  function renderView() {
    frame = 0;
    if (anchored() || !w || !extent) return;
    const y = clip(scrollY, 0, extent),
      p = y / extent,
      e = Math.sin(p * Math.PI),
      live = canMove(),
      amplitude = live ? 1 : 0;
    const zoom = 1 + amplitude * (narrow ? 0.086 : 0.115) * e * (1 + 0.16 * Math.sin(p * Math.PI * 2));
    const drift = w * (narrow ? 0.03 : 0.027) * Math.sin(p * Math.PI * 2.15) * e * amplitude;
    const focus = V * (0.52 + 0.025 * e),
      top = originY - y * mapRate;
    place(art, drift, focus + (top - focus) * zoom, zoom);
    const depth = narrow ? 0.53 : 1;
    const flight = clip(y / (V * 1.2)) * amplitude;
    place(ridge, flight * w * 0.009, -V * 0.029 * flight * depth, 1 + 0.127 * flight * depth);
    const behind = local(y, 0),
      gondola = local(y, 2),
      guide = local(y, 4),
      exit = local(y, 6);
    bridge.style.setProperty('--bridge-pan', unit(-behind * 36 * depth * amplitude));
    bridge.style.setProperty('--bridge-drift', unit(behind * 43 * depth * amplitude));
    bridge.style.setProperty('--mist-pan', unit(behind * 32 * depth * amplitude));
    mast.style.setProperty('--lift-pan', unit(-gondola * 35 * depth * amplitude));
    post.style.setProperty('--post-pan', unit(-guide * 27 * depth * amplitude));
    place(mist, gondola * amplitude * 52, gondola * amplitude * 28);
    place(aerial, 0, -clip(y / Math.max(V, 720)) * 35 * depth * amplitude);
    place(
      nearTrees,
      -6 * exit * amplitude,
      Math.max(0, -exit * 119) * depth * amplitude,
      1 + 0.035 * exit * amplitude,
    );
    place(lowTrees, 0, Math.max(0, -exit * 91) * depth * amplitude);
    shadows.forEach((el, i) => {
      const k = i % 2 === 0 ? -1 : 1,
        dir = i % 3 === 0 ? 1 : -1;
      place(
        el,
        k * Math.sin(p * Math.PI * 2.4 + i * 1.8) * 82 * depth * amplitude,
        dir * Math.sin(p * Math.PI * 3.6 + i) * V * 0.31 * amplitude,
      );
    });
    place(air, 12 * amplitude * Math.sin(3 * p), -V * 0.13 * p * amplitude);
    window.railTravel = amplitude * (behind * 248 + 58);
    window.passScroll = amplitude * clip(y / (V * 0.94));
    window.fareTravel = amplitude * gondola;
  }
  function sizeScene() {
    w = ground.clientWidth;
    h = ground.offsetHeight;
    V = screen.clientHeight;
    narrow = mq.matches;
    extent = Math.max(0.1, h - V);
    originY = Math.round($('#demo').offsetTop - (narrow ? w * 0.366 : Math.min(w * 0.204, 437)));
    originY = Math.max(164, originY);
    const still = anchored();
    if (still) {
      art.style.setProperty('--summit-top', unit(originY));
      // Keep the foot on the trail in the 785 by 2003 landscape, even as the page changes height.
      if (w > 740) {
        const panorama = art.querySelector('.engraving').getBoundingClientRect(),
          stem = post.querySelector('.staff').getBoundingClientRect();
        const span = mast.parentElement.getBoundingClientRect();
        const columnX = (785 * (span.left + 0.620625 * span.width - panorama.left)) / panorama.width;
        const ledge = panorama.top + ((1179 - 0.88 * (columnX - 490)) * panorama.height) / 2003;
        const rise = ledge - span.y - (span.height * 456) / 604;
        mast.style.setProperty('--ridge-rise', Math.round(Math.max(-96, Math.min(74, rise))) + 'px');
        const x = (785 * (stem.left + stem.width / 2 - panorama.left)) / panorama.width;
        const trail = panorama.top + ((1558 + 0.42 * (x - 240)) * panorama.height) / 2003;
        const base = stem.top + (stem.height * 490) / 515 - (parseFloat(getComputedStyle(post).top) || 0);
        post.style.setProperty('--ground-y', Math.max(-60, Math.min(105, Math.round(trail - base))) + 'px');
      }
      window.railTravel = window.passScroll = window.fareTravel = 0;
      window.alignCabin?.();
      return;
    }
    height = still
      ? h - originY
      : narrow
        ? Math.max(w * 3.38, V * 1.73, 1190)
        : h - originY - extent * (w > 1670 ? 0.23 : w > 1110 ? 0.305 : 0.334);
    if (height < V * 0.95) height = Math.max(520, h - originY);
    art.style.setProperty('--span-height', unit(height));
    mapRate = (height + originY - V) / extent;
    known = [];
    for (const el of [bridge, $('.peakview'), $('.crossroad'), landing]) {
      const r = el.getBoundingClientRect();
      known.push(r.y + scrollY + r.height / 2, r.height);
    }
    renderView();
  }
  function follow() {
    if (!anchored() && !frame) frame = requestAnimationFrame(renderView);
  }
  const ro = new ResizeObserver(sizeScene);
  for (const el of [ground, mtn, screen, $('.crossroad'), $('.rail-info'), $('.faretools')]) ro.observe(el);
  window.addEventListener('scroll', follow, { passive: true });
  window.addEventListener('resize', sizeScene);
  window.setLandscape = (flag) => {
    travel = !!flag;
    document.documentElement.dataset.hills = anchored() ? 'still' : 'moving';
    sizeScene();
    fitTrack();
    return !anchored();
  };
  reduce.addEventListener('change', () => window.setLandscape(travel));
  document.fonts.ready.then(sizeScene);
  sizeScene();
  window.updateScenery = sizeScene;
  window.updateCamera = renderView;
  const pause = pauseScene;
  window.pauseScene = (flag) => {
    pause(flag);
    for (const anim of mtn.getAnimations({ subtree: true }))
      if (flag && anim.effect.getComputedTiming().endTime !== Infinity) anim.finish();
    renderView();
  };
})();
