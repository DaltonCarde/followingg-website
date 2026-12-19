// Railway, service selection, pricing lift and Trail Guide.
(() => {
  const root = $('.after'),
    scene = $('#how'),
    side = (sel) => root.querySelector(sel),
    get = (sel) => Array.from(root.querySelectorAll(sel));
  const rail = side('#train'),
    bar = side('#qty');
  let sel = 0,
    running = 0,
    last = 0,
    isAround = false,
    time = 0,
    mode = +root.dataset.effect,
    pending = 0,
    plus = 0;
  const rolling = side('#earlierTrain');
  const trainArt = side('.rail-art'),
    leftBank = side('.rr-left'),
    rightBank = side('.rr-right');
  const models = [rail, rolling].filter(Boolean);
  let pitch = 2215,
    travelled = 0,
    previous = 0,
    visibleTrack = false;
  const locate = () => {
    const centre = 492.5,
      edge = centre - pitch * 0.5;
    const x = edge + ((centre - edge + travelled + plus + (window.railTravel || 0)) % pitch);
    for (const el of models) el.setAttribute('transform', 'translate(' + x.toFixed(3) + ' 246)');
  };
  function lineUp() {
    const span = trainArt.getBoundingClientRect(),
      unit = span.width / 1600;
    if (!unit) return;
    const inset = Math.max(0, -span.left / unit),
      width = 1600 - 2 * inset;
    const clearance = side('.rail-info').getBoundingClientRect().left / unit;
    const factor =
      innerWidth <= 740 ? Math.min(1, width / 1370) : Math.max(0.59, Math.min(1.08, clearance / 182));
    const down = 300 * (1 - factor);
    leftBank.setAttribute('transform', 'translate(' + inset + ' ' + down + ')scale(' + factor + ')');
    rightBank.setAttribute(
      'transform',
      'translate(' + (1600 - inset) + ' ' + down + ')scale(' + -factor + ' ' + factor + ')',
    );
    // The trailing cab must clear the far bank before the leading cab returns.
    pitch = width + 615;
    locate();
  }
  const railView = new IntersectionObserver(([e]) => {
    visibleTrack = e.isIntersecting;
  });
  railView.observe(side('.rr-datum'));
  const railFit = new ResizeObserver(lineUp);
  railFit.observe(trainArt);
  railFit.observe(document.documentElement);
  lineUp();
  window.centerTrain = () => {
    travelled = 0;
    plus = pending = 0;
    locate();
  };
  function draw(t) {
    if (rail) {
      if (t === 0) travelled = 0;
      else if (visibleTrack || Math.abs(t - previous) > 0.2) travelled += 94 * (t - previous);
      previous = t;
      locate();
    }
    drawEnds(t, !canMove());
  }

  function loop(now) {
    running = 0;
    if (freezeFrame || !isAround || !canMove() || document.hidden) {
      last = 0;
      return;
    }
    if (!last || now - last >= 24) {
      let dt = last ? Math.min(90, now - last) * 0.001 : 0;
      time += dt;
      last = now;
      let add = pending * (1 - Math.exp(-dt * 3));
      plus += add;
      pending -= add;
      position += (target - position) * (1 - Math.exp(-dt * 4.7));
      draw(time);
    }
    running = requestAnimationFrame(loop);
  }
  function start() {
    if (!running && isAround && canMove() && !document.hidden) running = requestAnimationFrame(loop);
  }
  const originalPause = pauseScene;
  window.pauseScene = (v) => {
    originalPause(v);
    document
      .getAnimations()
      .filter((anim) => anim.effect?.target?.closest?.('.after') && anim.constructor.name === 'Animation')
      .forEach((anim) => {
        if (v) anim.finish();
      });
    if (!v) start();
  };
  const ease = 'cubic-bezier(.18,.76,.17,1)';
  function run(el, frames, duration, delay = 0, easing = ease) {
    if (!el || !canMove()) return;
    const a = el.animate(frames, { duration, delay, easing, fill: 'backwards' });
    a.id = 'story';
    return a;
  }
  function cancel(el) {
    el.getAnimations({ subtree: true }).forEach((a) => {
      if (a.id === 'story') a.cancel();
    });
  }
  function rise(el, delay, d = 24) {
    run(
      el,
      [
        { opacity: 0, transform: 'translateY(' + d + 'px)' },
        { opacity: 1, transform: 'none' },
      ],
      830,
      delay,
    );
  }
  function service(n, animate = true) {
    const k = (n + 3) % 3;
    sel = k;
    root.style.setProperty('--line', sel);
    carrySelection(k);
    get('[data-line]').forEach((b, j) => b.setAttribute('aria-pressed', j === k));
    get('[data-story]').forEach((el, j) => {
      el.hidden = j !== k;
      if (!el.hidden && animate) {
        cancel(el);
        rise(el, 0, 12);
      }
    });
    if (rail && animate && canMove()) pending += 160;
  }
  get('[data-line]').forEach((b) => (b.onclick = () => service(+b.dataset.line)));
  function titleParts(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let set = [];
    while (walker.nextNode()) set.push(walker.currentNode);
    set.forEach((node) => {
      const tx = node.nodeValue;
      if (!tx.trim()) return;
      node.replaceWith(
        ...tx.split(/(\s+)/).map((v) => {
          if (!v.trim()) return v;
          const w = document.createElement('span');
          w.className = 'word';
          w.textContent = v;
          return w;
        }),
      );
    });
  }
  function typography(el) {
    if (!el) return;
    cancel(el);
    if (!canMove() || mode === 5) return;
    const words = [...el.querySelectorAll('.word')];
    words.forEach((w, k) => {
      let d = k * 94;
      if (mode === 0)
        run(
          w,
          [
            { opacity: 0, transform: 'translateY(.72em) rotate(3deg)', clipPath: 'inset(0 -20% 100% -20%)' },
            { opacity: 1, transform: 'none', clipPath: 'inset(-40% -20% -40% -20%)' },
          ],
          880,
          d,
        );
      if (mode === 1)
        run(
          w,
          [
            { opacity: 0.03, filter: 'blur(15px)', transform: 'scale(.92)' },
            { opacity: 1, filter: 'blur(0px)', transform: 'none' },
          ],
          1260,
          d * 1.5,
        );
      if (mode === 2)
        run(
          w,
          [
            { clipPath: 'polygon(-30% -40%, -30% -40%, -60% 150%, -60% 150%)' },
            { clipPath: 'polygon(-30% -40%, 150% -40%, 120% 150%, -60% 150%)' },
          ],
          940,
          k * 210,
          'cubic-bezier(.46,.12,.19,.96)',
        );
      if (mode === 3)
        run(
          w,
          [
            { opacity: 0, transform: 'perspective(340px) rotateX(-102deg)' },
            { opacity: 1, transform: 'perspective(340px) rotateX(9deg)', offset: 0.68 },
            { opacity: 1, transform: 'perspective(340px) rotateX(0deg)' },
          ],
          1020,
          d * 1.4,
          'cubic-bezier(.26,.64,.19,1)',
        );
      if (mode === 4)
        run(
          w,
          [
            { opacity: 0, transform: 'translateX(' + (12 + 5 * k) + '%) scaleX(1.3)', filter: 'blur(5px)' },
            { opacity: 1, transform: 'none', filter: 'none' },
          ],
          1040,
          d,
        );
    });
  }
  const headings = get('.lettering');
  headings.forEach(titleParts);
  const treegroup = side('.pass-pines'),
    woods = side('.pass-woods'),
    poles = side('.pass-posts'),
    boardEl = side('.board'),
    trainEnd = side('.arriving'),
    smoke = get('.steam'),
    ship = side('.vessel'),
    lift = side('#priced-lift');
  const flocks = get('.flock'),
    hours = get('.platformclock,.towerdial'),
    clockStart = new Date();
  const movingSky = side('.passing'),
    packTable = side('.bulk'),
    rates = ['50,000', '100,000', '250,000', '500,000', '1,000,000'],
    totals = ['$175', '$330', '$750', '$1,450', '$2,800'];
  const signDisplay = get('.digit-board'),
    cost = side('#pricing'),
    questions = side('#questions'),
    bottom = side('#end');
  const fireworks = new Set(),
    scope = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) fireworks.add(e.target);
          else fireworks.delete(e.target);
        }),
      { rootMargin: '140px' },
    );
  [cost, questions, bottom].forEach((el) => scope.observe(el));
  let position = 0.183673,
    target = position,
    tableView = false,
    pack = 0,
    choice = 0,
    freezeFrame = false;
  const trans = (el, v) => {
    if (el) el.setAttribute('transform', v);
  };
  const shift = (x, y) => 'translate(' + x + ' ' + y + ')';
  function cabinAt(t, fraction) {
    const oldLift = document.documentElement.dataset.lift === 'old';
    const mount = oldLift ? 0.586 : 0.454;
    const s = 0.176 + fraction * (innerWidth > 740 ? mount : oldLift ? 0.632 : 0.58),
      x = 764 + 892 * s - 16 * s * s,
      y = 269 - 114 * s - 220 * s * s;
    trans(lift, shift(x, y) + ' scale(' + (1.12 - 0.22 * fraction) + ')');
    trans(lift.children[0], 'rotate(' + (Math.atan2(-114 - 440 * s, 892 - 32 * s) * 180) / Math.PI + ')');
    trans(
      lift.children[1],
      'rotate(' + (Math.sin(t * 1.42) * 1.28 + (target - fraction) * 9 + (window.fareTravel || 0) * 1.5) + ')',
    );
  }
  function drawEnds(t, force = false) {
    if (hours.length && (force || fireworks.has(questions) || fireworks.has(bottom))) {
      let sec = clockStart.getHours() * 3600 + clockStart.getMinutes() * 60 + clockStart.getSeconds() + t;
      hours.forEach((el) => {
        for (let [n, v] of [
          ['hour', sec / 120],
          ['minute', sec * 0.1],
          ['second', sec * 6],
        ])
          trans(el.querySelector('.' + n), 'rotate(' + v + ' 128 128)');
      });
    }
    if (force || fireworks.has(cost)) {
      if (lift) cabinAt(t, position);
      if (movingSky) {
        trans(treegroup, shift(-((t * 48 + 230) % 1000), 60));
        trans(poles, shift(-((t * 265 + 312) % 1000), 18));
        trans(woods, shift(-((t * 154 + 582) % 1000), 107));
        movingSky.style.transform = 'translateX(' + -3.7 * Math.sin(t * 0.153) + '%)';
      }
    }
    if (force || fireworks.has(bottom)) {
      if (trainEnd) {
        const loc = (((t - Number(trainEnd.dataset.origin || 0)) * 121 + 1380) % 3400) - 1180;
        trans(trainEnd, shift(loc, 0));
        get('.bogie').forEach((el) => trans(el, 'rotate(' + ((t * 354.7) % 360) + ')'));
        trans(side('.piston'), shift(Math.cos(t * 6.19) * 8, Math.sin(t * 6.19) * 8));
        smoke.forEach((el, j) => {
          let f = (j / 11 + t * 0.59) % 1;
          el.style.opacity = 0.91 * (1 - f);
          trans(
            el,
            shift(1077 - 220 * f + Math.sin(f * 16) * 10, 611 - 139 * f - f * 12 * Math.sin(j * 4)) +
              ' scale(' +
              (0.25 + f * 1.15) +
              ')',
          );
        });
      }
      if (ship) {
        let x = (((t - Number(ship.dataset.origin || 0)) * 47 + 1090) % 2480) - 344;
        trans(
          ship,
          shift(x, 590 + 3.6 * Math.sin(t * 2.2)) +
            ' scale(.774) rotate(' +
            Math.sin(t * 1.7) * 0.89 +
            ' 200 112)',
        );
        trans(side('.paddles'), 'rotate(' + ((-t * 157) % 360) + ' 196 93)');
      }
    }
    if (
      document.documentElement.dataset.hills === 'moving' &&
      (force || fireworks.has(bottom) || fireworks.has(cost))
    )
      flocks.forEach(
        (el, k) =>
          (el.style.transform =
            'translate(' + Math.sin(t * 0.47 + k) * 33 + '%,' + Math.sin(t * 0.91 + k) * 19 + '%)'),
      );
  }
  function splitFlap(row, value, force = false) {
    if (!row) return;
    const v = value.padStart(9, ' ');
    [...row.children].forEach((cell, k) => {
      let next = v[k],
        old = cell.dataset.v;
      if (old === next && !force) return;
      cell.dataset.v = next;
      cell.firstElementChild.textContent = next;
      const ms = force ? 640 : 365;
      cell.querySelectorAll('.half').forEach((el) => el.remove());
      if (!canMove()) return;
      const part = (top, text) => {
        const span = document.createElement('span');
        span.className = 'half ' + (top ? 'upper' : 'downer');
        const inner = document.createElement('span');
        inner.textContent = text;
        span.append(inner);
        cell.append(span);
        return span;
      };
      const front = force ? String((k * 7 + 2) % 10) : old;
      const delay = force ? k * 65 + (row === signDisplay[1] ? 135 : 0) : 0;
      let hold = part(false, front),
        up = part(true, front),
        down = part(false, next);
      const config = { duration: ms, delay, fill: 'both', easing: 'linear' };
      const liftA = up.animate(
        [
          { transform: 'rotateX(0deg)' },
          { transform: 'rotateX(-90deg)', offset: 0.48 },
          { transform: 'rotateX(-90deg)' },
        ],
        config,
      );
      const dropA = down.animate(
        [
          { transform: 'rotateX(90deg)' },
          { transform: 'rotateX(90deg)', offset: 0.48 },
          { transform: 'rotateX(-8deg)', offset: 0.82 },
          { transform: 'rotateX(0deg)' },
        ],
        config,
      );
      liftA.id = dropA.id = 'story';
      dropA.onfinish = () => {
        hold.remove();
        down.remove();
        up.remove();
      };
    });
  }
  function readFare(force = false) {
    const number = +bar.value;
    target = tableView ? pack / 4 : (number - 1000) / 49000;
    if (!canMove()) {
      position = target;
      if (lift) cabinAt(time, position);
    }
    if (boardEl) {
      const n = number.toLocaleString('en-US');
      side('[data-count]').textContent = n + ' leads';
      side('#board-units').textContent = tableView ? 'Credits' : 'Leads';
      side('.enamel span').textContent = tableView ? 'Credit packs' : 'Company Followers';
      splitFlap(signDisplay[0], tableView ? rates[pack] : n, force);
      splitFlap(signDisplay[1], tableView ? totals[pack] : '$' + Math.max(30, number * 0.004), force);
    }
  }
  if (boardEl || lift) {
    packTable.querySelectorAll('tbody tr').forEach((row, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'selectpack';
      b.textContent = row.children[0].textContent;
      b.setAttribute('aria-label', 'Preview ' + rates[k] + ' credits');
      b.setAttribute('aria-pressed', !k);
      row.children[0].replaceChildren(b);
      row.onclick = () => {
        pack = k;
        get('.selectpack').forEach((el, n) => el.setAttribute('aria-pressed', n === k));
        readFare();
      };
    });
  }
  get('[data-rate]').forEach((b, k) =>
    b.addEventListener('click', () => {
      tableView = !!k;
      cost.classList.toggle('buy-bulk', tableView);
      readFare();
    }),
  );
  bar.addEventListener('input', () => readFare());
  readFare();
  const topicBtns = get('[data-topic]'),
    articles = get('[data-info]');
  function pickTopic(k, quiet = false) {
    const n = (k + 5) % 5,
      dir = (n - choice + 5) % 5 <= 2 ? 1 : -1;
    choice = n;
    topicBtns.forEach((el, z) => el.setAttribute('aria-pressed', z === n));
    articles.forEach((a, z) => (a.hidden = z !== n));
    if (!topicBtns.length) return;
    if (side('.small-etching'))
      side('.small-etching').style.backgroundPosition = 'center ' + [50, 70, 58, 82, 65][n] + '%';
    side('.folio').textContent = '0' + (n + 1) + ' / 05';
    if (quiet) return;
    if (side('.leaf')) {
      const leaf = side('.leaf');
      cancel(leaf);
      run(
        leaf,
        [
          { opacity: 0.05, transform: 'perspective(900px) rotateY(' + dir * -85 + 'deg)' },
          { opacity: 1, transform: 'perspective(900px) rotateY(0deg)' },
        ],
        720,
      );
      run(side('.bookmark'), [{ transform: 'translateY(-24px)' }, { transform: 'translateY(0)' }], 820);
    } else {
      cancel(articles[n]);
      rise(articles[n], 45, 10);
      const direction = topicBtns[n].parentElement.classList.contains('leftway') ? -1 : 1;
      run(
        topicBtns[n].parentElement,
        [
          { transform: 'perspective(720px) rotateY(' + direction * 47 + 'deg)' },
          { transform: 'perspective(720px) rotateY(' + direction * -7 + 'deg)', offset: 0.68 },
          { transform: 'none' },
        ],
        700,
        0,
        'cubic-bezier(.26,.84,.32,1)',
      );
    }
  }
  topicBtns.forEach((b, k) => (b.onclick = () => pickTopic(k)));
  get('[data-shift]').forEach((b) => (b.onclick = () => pickTopic(choice + +b.dataset.shift)));
  function punch(d) {
    const slip = d.querySelector('.answer-slip');
    cancel(slip);
    run(
      slip,
      [
        { transform: 'translateY(-100%)' },
        { transform: 'translateY(-44%)', offset: 0.52 },
        { transform: 'translateY(0%)' },
      ],
      600,
      0,
      'cubic-bezier(.13,.81,.22,1)',
    );
    run(
      slip.querySelector('.ticket-back'),
      [
        { opacity: 0.05, transform: 'scale(1.3)' },
        { opacity: 1, transform: 'none' },
      ],
      260,
      392,
    );
  }
  get('.pass-reader details').forEach((d) =>
    d.addEventListener('toggle', () => {
      if (d.open) {
        punch(d);
        if (d.getBoundingClientRect().top < 0)
          d.scrollIntoView({ behavior: canMove() ? 'smooth' : 'instant', block: 'center' });
      }
    }),
  );
  function entrance(el) {
    if (el === scene) {
      get('.stops button').forEach((btn, k) => rise(btn, k * 96 + 100, 18));
      rise(side('[data-story]:not([hidden])'), 140);
    } else if (el === cost) {
      rise(side('.meter'), 170);
      if (boardEl) {
        run(
          side('.board-block'),
          [
            { transform: 'rotate(-2.6deg) translateY(-30px)' },
            { transform: 'rotate(1deg)', offset: 0.56 },
            { transform: 'none' },
          ],
          1280,
        );
        readFare(true);
      }
      if (lift && canMove()) position = -0.058;
      if (movingSky)
        run(
          side('.carriage'),
          [
            { opacity: 0.23, transform: 'scale(.925) translateX(-15px)' },
            { opacity: 1, transform: 'none' },
          ],
          1170,
        );
    } else if (el === questions) {
      if (side('.pass-reader')) {
        get('.pass-reader summary').forEach((e, k) => rise(e, 69 * k, 17));
        const d = side('.pass-reader details[open]');
        if (d) punch(d);
      }
      if (side('.guidebook')) {
        rise(side('.guidebook'), 0, 24);
        pickTopic(choice);
      }
      if (side('.direction-post'))
        get('.way').forEach((e, k) =>
          run(
            e,
            [
              { opacity: 0, transform: 'perspective(660px) rotateY(' + (k % 2 ? -81 : 81) + 'deg)' },
              { transform: 'none', opacity: 1 },
            ],
            870,
            k * 83,
          ),
        );
    } else if (el === bottom) {
      rise(side('.finish'), 210);
      if (trainEnd) trainEnd.dataset.origin = time;
      if (ship) ship.dataset.origin = time;
      if (ship)
        run(
          side('.harbour .ice-moon'),
          [
            { opacity: 0.04, transform: 'translateY(65%)' },
            { opacity: 1, transform: 'none' },
          ],
          1630,
        );
    }
    typography(el.querySelector('.lettering'));
  }
  window.alignCabin = () => cabinAt(time, position);
  window.fareScene = (t, f) => {
    freezeFrame = true;
    cancelAnimationFrame(running);
    running = 0;
    time = t;
    if (f !== undefined) position = f;
    draw(t);
    drawEnds(t, true);
  };
  window.pickTopic = pickTopic;
  window.currentTopic = () =>
    topicBtns.length ? choice : get('.pass-reader details').findIndex((el) => el.open);

  const sections = get('section');
  function nearTop() {
    return [entry, ...sections].filter((el) => el.getBoundingClientRect().top < innerHeight * 0.39).at(-1);
  }
  const titleFit = () => {
    fitTitle();
    headings.forEach((el) => {
      el.style.removeProperty('--shrink');
      const width = el.clientWidth;
      if (!width) return;
      if (el.scrollWidth > width + 2)
        el.style.setProperty('--shrink', Math.min(1, (width - 3) / el.scrollWidth));
    });
  };
  window.pickSet = async (id, whole = false, effect = mode, lock = true) => {
    let anchor = lock ? nearTop() : null,
      offset = anchor?.getBoundingClientRect().top;
    root.dataset.set = String(id);
    root.dataset.effect = String((mode = +effect));
    if (whole && +id) {
      lower.dataset.set = mtn.dataset.set = String(id);
    } else {
      delete lower.dataset.set;
      delete mtn.dataset.set;
    }
    void document.body.offsetHeight;
    await document.fonts.ready;
    titleFit();
    if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - offset, behavior: 'instant' });
    if (lock)
      headings.forEach((h) => {
        if (h.getBoundingClientRect().top < innerHeight && h.getBoundingClientRect().bottom > 0) typography(h);
      });
  };
  window.restartMotion = () => {
    const part = nearTop();
    if (!part || part === entry) {
      replaySection();
      return;
    }
    part.scrollIntoView({ behavior: 'instant', block: 'start' });
    if (part === scene) {
      time = 0;
      plus = pending = 0;
      draw(time);
    }
    if (part === bottom) {
      time = 0;
      draw(0);
    }
    cancel(part);
    entrance(part);
    start();
  };
  window.drawStory = (t) => {
    cancelAnimationFrame(running);
    running = 0;
    time = t;
    draw(t);
  };
  window.revealTitle = typography;
  window.refreshTitles = titleFit;
  window.storyService = service;
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          io.unobserve(e.target);
          entrance(e.target);
        }
      }),
    { threshold: 0.09 },
  );
  sections.forEach((el) => io.observe(el));
  const visible = new IntersectionObserver(
    ([e]) => {
      isAround = e.isIntersecting;
      start();
    },
    { rootMargin: '60px' },
  );
  visible.observe(rail ? root : scene);
  document.addEventListener('visibilitychange', start);
  window.addEventListener('resize', titleFit);
  reduce.addEventListener('change', () => {
    if (!reduce.matches) start();
    else {
      cancel(root);
      draw(time);
    }
  });
  document.fonts.ready.then(titleFit);
  draw(0);
  drawEnds(0, true);
})();
