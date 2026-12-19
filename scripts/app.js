// Navigation, lead explorer, order preview, estimate and hero lifts.
const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)],
  visible = (s) => $(s) && !$(s).hidden;
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const menu = (state) => {
  $('.mainnav').classList.toggle('open', state);
  $('.hamb').setAttribute('aria-expanded', state);
};
$('.hamb').onclick = () => menu(!$('.mainnav').classList.contains('open'));
document.addEventListener('click', (e) => {
  if (!e.target.closest('.hamb')) menu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') menu(false);
});
const checked = () =>
  all('[data-pick]')
    .filter((x) => x.checked)
    .map((x) => +x.dataset.pick);
function exportData(ids) {
  const encode = (row) => row.map((v) => '"' + v.replaceAll('"', '""') + '"').join(',');
  const output = [sample[0], ...ids.map((i) => sample[i + 1])].map(encode).join('\r\n') + '\r\n';
  return 'data:text/csv;charset=utf-8,' + encodeURIComponent(output);
}
function update() {
  const ids = checked(),
    n = ids.length,
    nn = n + ' lead' + (n === 1 ? '' : 's'),
    box = $('.all');
  box.checked = n === people.length;
  box.indeterminate = !!n && n < people.length;
  $('.total-picked').textContent = n + ' of ' + people.length + ' selected';
  const exp = $('[data-export]');
  exp.setAttribute('aria-disabled', !n);
  if (n) {
    exp.href = exportData(ids);
    exp.setAttribute('aria-label', 'Download ' + nn + ' as a sample CSV');
  } else {
    exp.removeAttribute('href');
    exp.setAttribute('aria-label', 'Choose at least one lead to download');
  }
  if ($('.builder')) {
    $('.review span').textContent = n ? 'Review ' + nn : 'Select a follower';
    $('.review').disabled = !n;
    $('.buildnav [data-step="2"]').disabled = !n;
    $('.summary').textContent = nn + ' · 11 columns · CSV';
    $('.selected').innerHTML = ids
      .map(
        (id) =>
          '<div><b>' + people[id].name + '</b><span>' + (people[id].email || 'No email') + '</span></div>',
      )
      .join('');
  }
}
function listFilter() {
  if (!$('.list-app')) {
    update();
    return;
  }
  const query = $('.find input').value.trim().toLowerCase(),
    needs = $('.filters').getAttribute('aria-pressed') === 'true';
  let n = 0;
  people.forEach((p) => {
    const el = $('[data-row="' + p.i + '"]');
    el.hidden = (needs && !p.email) || !sample[p.i + 1].join(' ').toLowerCase().includes(query);
    el.querySelector('input').checked = !el.hidden;
    if (!el.hidden) n++;
  });
  $('.total').textContent = n;
  $('.empty').hidden = n > 0;
  update();
  const items = all('.lead:not([hidden]) input');
  $('.all').checked = items.length > 0;
  $('.all').indeterminate = false;
  $('.all').disabled = !n;
}
function syncList() {
  update();
  if (!$('.list-app')) return;
  const shown = all('.lead:not([hidden]) input');
  $('.all').checked = shown.every((q) => q.checked) && shown.length > 0;
  $('.all').indeterminate = shown.some((q) => q.checked) && !$('.all').checked;
}
$('.all').onchange = (e) => {
  for (let q of all('[data-pick]')) q.checked = e.target.checked && !q.closest('[hidden]');
  syncList();
};
all('[data-pick]').forEach((el) => (el.onchange = syncList));
function clearState() {
  if ($('.list-app')) {
    $('.find input').value = '';
    $('.filters').setAttribute('aria-pressed', false);
    listFilter();
    $('[data-view="0"]').click();
  } else {
    all('[data-pick]').forEach((q) => (q.checked = true));
    update();
  }
}
if ($('.list-app')) {
  $('.find input').oninput = listFilter;
  $('.clear').onclick = clearState;
  $('.filters').onclick = (e) => {
    const el = e.currentTarget;
    el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true');
    listFilter();
  };
  const cols = [
    [2, 7, 10, 3],
    [3, 4, 5, 10],
    [7, 8, 2, 10],
  ];
  all('[data-view]').forEach(
    (el) =>
      (el.onclick = () => {
        all('[data-view]').forEach((b) => b.setAttribute('aria-pressed', el === b));
        const view = +el.dataset.view;
        $('.list-app').dataset.mode = view;
        const first = $('.gridhead'),
          headers = cols[view].map(
            (h) =>
              [
                'First',
                'Last',
                'Job title',
                'Email',
                'Second email',
                'Phone',
                'Profile',
                'Company',
                'Domain',
                'ID',
                'Location',
              ][h],
          );
        all('.gridhead .cell').forEach((c, i) => (c.textContent = headers[i]));
        for (let p of people) {
          const row = $('[data-row="' + p.i + '"]'),
            texts = cols[view].map((h) => (h === 10 ? p.city : sample[p.i + 1][h]));
          [...row.querySelectorAll('.cell')].forEach((c, index) => {
            c.textContent = texts[index] || 'Unavailable';
            c.classList.toggle('missing', !texts[index]);
            if (cols[view][index] === 3 && p.email) c.innerHTML = '<span class="has">' + p.email + '</span>';
          });
          row.querySelector('small').textContent = [
            p.title + ' · ' + p.org,
            p.email || 'Email unavailable',
            p.org + ' · ' + p.city,
          ][view];
        }
      }),
  );
  $('[data-view="0"]').click();
}
let current = 0;
function detail(id) {
  current = id;
  const r = sample[id + 1],
    d = $('.detail');
  $('#who').textContent = people[id].name;
  const dl = d.querySelector('dl');
  dl.replaceChildren();
  for (let j = 0; j < 11; j++) {
    const dt = document.createElement('dt'),
      dd = document.createElement('dd');
    dt.textContent = sample[0][j];
    dd.textContent = r[j] || 'Unavailable';
    if (!r[j]) dd.className = 'missing';
    dl.append(dt, dd);
  }
  $('.onecsv').href = exportData([id]);
  $('.onecsv').download = 'Followingg-' + people[id].name.replace(' ', '-') + '.csv';
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
all('[data-person]').forEach((b) => (b.onclick = () => detail(+b.dataset.person)));
all('[data-row]').forEach((row) =>
  row.addEventListener('click', (e) => {
    if (!e.target.closest('input,button')) detail(+row.dataset.row);
  }),
);
$('.change').onclick = () => detail((current + 1) % people.length);
for (let d of all('dialog')) {
  d.querySelector('.close').onclick = () => d.close();
  d.onclick = (e) => {
    if (e.target !== d) return;
    const b = d.getBoundingClientRect();
    if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) d.close();
  };
}
function step(n) {
  if (!$('.builder')) {
    choosePerson(n);
    return;
  }
  all('[data-stage]').forEach((s) => (s.hidden = +s.dataset.stage !== n));
  all('.buildnav [data-step]').forEach((s) => {
    if (+s.dataset.step === n) s.setAttribute('aria-current', 'step');
    else s.removeAttribute('aria-current');
  });
  if (n === 0) {
    const q = $('.builder .source input');
    q.focus({ preventScroll: true });
    q.select();
  }
}
all('[data-step]').forEach((b) => (b.onclick = () => step(+b.dataset.step)));
function reveal() {
  const target = $('.builder') || $('.list-app');
  target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  if (!reduce.matches)
    target.animate(
      [{ transform: 'translateY(4px)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }],
      { duration: 520, easing: 'ease-out' },
    );
  $('#demo').scrollIntoView({ block: 'center', behavior: reduce.matches ? 'instant' : 'smooth' });
}
function validate(value) {
  const s = value.trim();
  if (!s || /\s|\\/.test(s)) return null;
  let u;
  try {
    u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s);
  } catch {
    return null;
  }
  if (!/^(?:(?:www|[a-z]{2})\.)?linkedin\.com$/i.test(u.hostname) || u.username || u.password || u.port)
    return null;
  const m = u.pathname.match(/^\/company\/([a-z0-9][a-z0-9_-]*)(?:\/.*)?$/i);
  return m ? 'linkedin.com/company/' + m[1] : null;
}
all('.source').forEach((f) => {
  const input = f.querySelector('input'),
    msg = f.querySelector('.error');
  input.oninput = () => {
    msg.hidden = true;
    input.removeAttribute('aria-invalid');
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    const link = validate(input.value);
    if (!link) {
      msg.textContent = 'Use a company link like linkedin.com/company/northstar-labs.';
      msg.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    all('[data-url]').forEach((n) => (n.textContent = link));
    all('[data-company]').forEach((n) => {
      n.textContent =
        link === example
          ? 'Northstar Labs'
          : link
              .split('/')
              .pop()
              .replace(/[-_]/g, ' ')
              .replace(/\b\w/g, (c) => c.toUpperCase()) + ' · Sample';
    });
    all('.source input').forEach((q) => {
      q.value = link;
      q.oninput();
    });
    if ($('.start').open) $('.start').close();
    clearState();
    step(1);
    reveal();
  };
});
$('.try').onclick = () => {
  const q = $('.start input');
  q.value = example;
  q.oninput();
  $('.start form').requestSubmit();
};
all('.open-start').forEach(
  (b) =>
    (b.onclick = () => {
      $('.start .error').hidden = true;
      $('.start').showModal();
      $('.start input').focus();
      $('.start input').select();
    }),
);
all('a[href="#demo"]').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault();
      step(a.classList.contains('preview') ? 0 : 1);
      reveal();
    }),
);
all('details[data-task]').forEach(
  (d) =>
    (d.ontoggle = () => {
      if (d.open) all('.task').forEach((t) => (t.hidden = t.dataset.state !== d.dataset.task));
    }),
);
function calc() {
  const n = +$('#qty').value,
    base = n * 0.004,
    charge = Math.max(30, base);
  $('#size').textContent = n.toLocaleString('en-US') + ' leads';
  $('#amount').textContent = '$' + charge;
  $('#estimate').textContent =
    charge > base
      ? '$' + base + ' for the list and $' + (charge - base) + ' in credits.'
      : 'Standard rate before any account credits.';
}
$('#qty').oninput = calc;
calc();
update();

let initiated = false;
const ease = 'cubic-bezier(.18,.74,.18,1)',
  motion = (elem, frames, ms, delay = 0, easing = ease, rule = 'backwards') => {
    if (!elem || (!initiated && reduce.matches)) return;
    return elem.animate(frames, { duration: ms, delay, easing, fill: rule });
  };
function playType(whole = false, freeze = false) {
  const hero = $('.hero'),
    fx = [];
  if (reduce.matches) return fx;
  hero.getAnimations({ subtree: true }).forEach((f) => {
    if (f.animationName === 'flourish') {
      f.currentTime = 0;
      if (!userPaused) f.play();
    } else f.cancel();
  });
  all('h1 .unit').forEach((el, k) => {
    const anim = motion(
      el,
      [{ transform: 'translateY(.105em)' }, { transform: 'translateY(0)' }],
      580,
      20 + k * 54,
    );
    if (anim) {
      if (freeze) anim.pause();
      fx.push(anim);
    }
  });
  return fx;
}
function replay() {
  if (document.querySelector('dialog[open]')) document.querySelector('dialog[open]').close();
  menu(false);
  scrollTo({ top: 0, behavior: 'instant' });
  initiated = true;
  playType(false);
  initiated = false;
}

let userPaused = false,
  selected = 1,
  visibleScene = false,
  seconds = 0,
  prevTick = 0,
  raf = 0,
  animValue = 1,
  goal = 1;
const lower = $('.lower'),
  entry = $('.entry'),
  design = entry.classList[1];
const mtn = $('.mountain'),
  canMove = () => !reduce.matches && !userPaused;
const paint = typeof planet === 'function' ? planet(ATLAS) : null;
function move(
  el,
  dur = 520,
  wait = 0,
  frames = [
    { opacity: 0.13, transform: 'translateY(16px)' },
    { opacity: 1, transform: 'none' },
  ],
) {
  if (el && canMove())
    return el.animate(frames, {
      duration: dur,
      delay: wait,
      easing: 'cubic-bezier(.17,.81,.2,1)',
      fill: 'backwards',
    });
}
function clip(t, a = 0, b = 1) {
  return Math.min(b, Math.max(a, t));
}
function cable(id, t, x1, y1, x2, y2, x3, y3, s, lean) {
  const q = 1 - t,
    v = (a, b, c) => q * q * a + 2 * t * q * b + t * t * c;
  const A = (Math.atan2(q * (y2 - y1) + t * (y3 - y2), q * (x2 - x1) + t * (x3 - x2)) * 180) / Math.PI;
  const car = $(id);
  car.setAttribute(
    'transform',
    'translate(' + v(x1, x2, x3).toFixed(2) + ' ' + v(y1, y2, y3).toFixed(2) + ') scale(' + s + ')',
  );
  car.children[0].setAttribute('transform', 'rotate(' + A + ')');
  car.children[1].setAttribute('transform', 'rotate(' + lean.toFixed(2) + ')');
}
let turnX = 0,
  turnY = 0,
  mouseX = 0,
  mouseY = 0,
  wireKey = '',
  nearCurve,
  farCurve;
// A single pair of quadratic spans drives the drawn cables, roller bearings and car position.
function drawTime(t, focus = animValue, scroll = 0) {
  const phone = innerWidth <= 740,
    old = document.documentElement.dataset.gondola === 'old';
  const view = $('.aerial'),
    key = (phone ? 'handset' : 'wide') + (old ? '0' : '1');
  if (key !== wireKey) {
    wireKey = key;
    view.setAttribute('viewBox', phone ? '0 0 440 160' : '0 0 1600 540');
    if (old) {
      nearCurve = phone ? [-15, 9, 149, 144, 220, 144] : [-30, 33, 463, 302, 800, 302];
      farCurve = phone ? [220, 144, 301, 144, 459, 6] : [800, 302, 1137, 302, 1630, 34];
    } else {
      nearCurve = phone ? [23, 10, 131, 126, 220, 145] : [86, -7, 429, 287, 800, 287];
      farCurve = phone ? [220, 145, 316, 126, 419, 16] : [800, 287, 1171, 287, 1518, 14];
      const place = (q, point, h, dir, factor) => {
        const [x, y, xx, yy] = point,
          angle = (Math.atan2(yy - y, dir * (xx - x)) * 180) / Math.PI;
        const u = h / 123;
        $(q + '-top').setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + dir + ' 1)');
        $(q + '-mast').setAttribute('transform', 'scale(' + factor + ' ' + u + ')');
        $(q + '-saddle').setAttribute('transform', 'rotate(' + angle + ') scale(' + factor + ')');
        $(q + '-scarp').setAttribute(
          'transform',
          'translate(' + x + ' ' + (y + h) + ') scale(' + dir * factor + ' ' + factor + ')',
        );
        $(q + '-shoe').setAttribute(
          'transform',
          'translate(' + x + ' ' + (y + h) + ') scale(' + dir * factor + ' ' + factor + ')',
        );
      };
      place('#hp-l', nearCurve, phone ? 49 : 128, 1, phone ? 0.331 : 1);
      place(
        '#hp-r',
        [farCurve[4], farCurve[5], farCurve[2], farCurve[3]],
        phone ? 40 : 104,
        -1,
        phone ? 0.309 : 0.89,
      );
    }
    const path =
      'M' +
      nearCurve.slice(0, 2).join(' ') +
      ' Q' +
      nearCurve.slice(2).join(' ') +
      ' Q' +
      farCurve.slice(2).join(' ');
    for (const strand of view.querySelectorAll(old ? '.lift-cable path' : '.hp-line path'))
      strand.setAttribute('d', path);
    view.dataset.drawn = '';
  }
  const live = canMove(),
    beat = live ? Math.sin(t * 0.28) : 0;
  const shift = live ? Math.sin(0.335 * t) * 0.66 + Math.sin(0.18 * t) * 0.34 : 0;
  if (old) {
    cable(
      '#was-near',
      phone ? 0.248 + shift * 0.019 : 0.179 + shift * 0.037,
      ...nearCurve,
      phone ? 0.404 : 0.787,
      live ? Math.sin(1.25 * t) * 1.25 + beat * 0.49 : 0,
    );
    cable(
      '#was-far',
      phone ? 0.752 - shift * 0.02 : 0.81 - shift * 0.035,
      ...farCurve,
      phone ? 0.329 : 0.618,
      live ? -Math.sin(1.16 * t + 0.4) * 1.35 : 0,
    );
    return;
  }
  const drift = live ? Math.sin(0.306 * t + 0.28) * 0.65 + Math.sin(0.16 * t) * 0.35 : 0;
  cable(
    '#near',
    phone ? 0.269 + shift * 0.048 : 0.218 + shift * 0.054,
    ...nearCurve,
    phone ? 0.395 : 0.816,
    live ? Math.sin(1.2 * t) * 1.02 + beat * 0.47 : 0,
  );
  cable(
    '#far',
    phone ? 0.714 + drift * 0.039 : 0.774 + drift * 0.066,
    ...farCurve,
    phone ? 0.347 : 0.671,
    live ? -Math.sin(1.03 * t + 0.4) * 1.07 : 0,
  );
}
window.mountHero = (version) => {
  document.documentElement.dataset.gondola = version;
  drawTime(seconds);
};

function render(now) {
  if (!canMove() || !visibleScene || document.hidden) {
    raf = 0;
    return;
  }
  const dt = prevTick ? (now - prevTick) / 1000 : 0.016;
  if (dt >= 0.029 || !prevTick) {
    seconds += Math.min(0.07, dt);
    prevTick = now;
    const speed = Math.min(0.07, dt);
    animValue += (goal - animValue) * (1 - Math.exp(-speed * 3.6));
    turnX += (mouseX - turnX) * 0.12;
    turnY += (mouseY - turnY) * 0.12;
    const r = entry.getBoundingClientRect();
    drawTime(seconds, animValue, clip((innerHeight * 0.52 - r.top - r.height * 0.5) / innerHeight, -0.8, 0.8));
  }
  raf = requestAnimationFrame(render);
}
function activate() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  prevTick = 0;
  if (canMove() && visibleScene && !document.hidden) raf = requestAnimationFrame(render);
}
function pauseScene(value) {
  userPaused = value;
  document.documentElement.classList.toggle('still', userPaused);
  document.getAnimations().forEach((x) => {
    if (x.constructor.name === 'CSSAnimation' && x.playState !== 'finished') {
      if (value) x.pause();
      else if (x.playState === 'paused' && !reduce.matches) x.play();
    }
  });
  activate();
}
function choosePerson(n, quiet = false) {
  n = (n + 3) % 3;
  const prior = selected;
  goal = selected = n;
  if (n === 2) renderFile();
  all('[data-select],[data-geo]').forEach((b) =>
    b.setAttribute('aria-pressed', +(b.dataset.select ?? b.dataset.geo) === n),
  );
  all('[data-reveal]').forEach((el) => {
    el.hidden = +el.dataset.reveal !== n;
    if (el.hidden || quiet) return;
    el.getAnimations().forEach((a) => a.cancel());
    if (design === 'records') {
      const direction = (n - prior + 3) % 3 === 2 ? -1 : 1;
      move(el, 800, 0, [
        { opacity: 0.28, transform: 'translateY(19%) rotateX(-14deg) rotateZ(' + 7 * direction + 'deg)' },
        { offset: 0.57, opacity: 1, transform: 'translateY(-1.5%) rotateX(1deg) rotateZ(-.5deg)' },
        { transform: 'none', opacity: 1 },
      ]);
    } else move(el, 540);
  });
  if ($('.paging')) $('.paging').textContent = '0' + (n + 1) + '   /   03';
  if (!canMove()) {
    animValue = goal;
    drawTime(seconds);
  }
}
all('[data-select],[data-geo]').forEach(
  (b) => (b.onclick = () => choosePerson(+(b.dataset.select ?? b.dataset.geo))),
);
all('[data-by]').forEach((b) => (b.onclick = () => choosePerson(selected + +b.dataset.by)));
if ($('.machine')) {
  const machine = $('.machine');
  machine.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || !canMove()) return;
    const r = machine.getBoundingClientRect();
    mouseX = clip(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    mouseY = clip(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
  });
  machine.onpointerleave = () => {
    mouseX = mouseY = 0;
  };
  let start = null;
  machine.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches[0].clientX;
    },
    { passive: true },
  );
  machine.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - start;
      if (start != null && Math.abs(dx) > 60) choosePerson(selected + (dx < 0 ? 1 : -1));
      start = null;
    },
    { passive: true },
  );
}
all('[data-svc]').forEach(
  (b, k) =>
    (b.onclick = () => {
      all('[data-svc]').forEach((btn, j) => {
        btn.setAttribute('aria-pressed', j === k);
        const text = $('[data-service="' + j + '"]');
        text.hidden = j !== k;
        if (j === k) move(text);
      });
      all('[data-receiver]').forEach((el, n) => el.classList.toggle('dim', k > 0 && n !== (k === 1 ? 0 : 2)));
      all('.fork path').forEach((el, n) => (el.style.opacity = k > 0 && n !== (k === 1 ? 0 : 2) ? 0.15 : 1));
    }),
);
all('[data-expand]').forEach(
  (b, k) =>
    (b.onclick = () => {
      const opening = b.getAttribute('aria-expanded') === 'false';
      all('[data-expand]').forEach((btn, j) => {
        btn.setAttribute('aria-expanded', Boolean(j === k && opening));
        btn.nextElementSibling.hidden = j !== k || !opening;
      });
      if (opening) {
        move(b.nextElementSibling);
        move(b.nextElementSibling.querySelector('.glyph'), 740, 0, [
          { opacity: 0.17, transform: 'rotate(-16deg) scale(.7)' },
          { opacity: 1, transform: 'none' },
        ]);
        if (b.getBoundingClientRect().top < 4)
          b.scrollIntoView({ block: 'center', behavior: canMove() ? 'smooth' : 'instant' });
      }
    }),
);
all('[data-q]').forEach(
  (btn, k) =>
    (btn.onclick = () => {
      all('[data-q]').forEach((b, n) => b.setAttribute('aria-pressed', k === n));
      all('[data-answer]').forEach((el, n) => {
        el.hidden = k !== n;
        if (k === n) move(el);
      });
    }),
);
all('.reader details').forEach((d) =>
  d.addEventListener('toggle', () => {
    if (d.open) move(d.querySelector('p'), 400);
  }),
);
all('[data-rate]').forEach(
  (b, k) =>
    (b.onclick = () => {
      all('[data-rate]').forEach((btn, n) => {
        btn.setAttribute('aria-pressed', k === n);
        const el = $('[data-calc="' + n + '"]');
        el.hidden = n !== k;
        if (n === k) move(el, 390);
      });
    }),
);
function ruler() {
  const value = +$('#qty').value;
  all('.ruler i').forEach((mark, k) => mark.classList.toggle('lit', k <= (value - 1000) / 500));
  $('#qty').setAttribute('aria-valuetext', value.toLocaleString('en-US') + ' leads');
}
$('#qty').addEventListener('input', ruler);
ruler();
if ('IntersectionObserver' in window) {
  new IntersectionObserver(
    ([a]) => {
      visibleScene = a.isIntersecting;
      activate();
    },
    { rootMargin: '70px' },
  ).observe(entry);
  const ob = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        ob.unobserve(e.target);
        if (canMove()) e.target.classList.add('entered');
      }),
    { threshold: 0.12 },
  );
  all(
    '.lower .display,.lower .copy,.lower .meter,.lower .reader,.lower .timetable,.lower .stations,.lower .spread,.lower .brief,.lower .arrows,.lower .network,.lower .big-logo,.lower .readout',
  ).forEach((el) => {
    if (el.closest('.after')) return;
    el.style.setProperty('--wait', el.classList.contains('copy') ? '85ms' : '0ms');
    ob.observe(el);
  });
} else {
  visibleScene = true;
  activate();
}
document.addEventListener('visibilitychange', activate);
reduce.addEventListener('change', () => {
  activate();
  if (!canMove()) drawTime(0, goal);
});
function fitTitle() {
  const h = $('.hero h1');
  h.style.removeProperty('--fit');
  if (mtn.dataset.set && mtn.dataset.set !== '0') {
    const longest = Math.max(...all('.hero h1>span').map((el) => el.scrollWidth));
    h.style.setProperty('--fit', Math.min(1, (innerWidth * 0.929) / longest));
  }
}
function scrollToPart(part) {
  const target = document.getElementById(part);
  if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
}
async function setTypeface(id, global = false, lock = true) {
  const anchor = lock
    ? [...all('#layouts,#how,#pricing,#questions,.epilogue')]
        .filter((el) => el.getBoundingClientRect().top < innerHeight * 0.36)
        .at(-1)
    : null;
  const before = anchor?.getBoundingClientRect().top;
  lower.dataset.set = String(id);
  if (global && id !== 0 && id !== '0') mtn.dataset.set = String(id);
  else delete mtn.dataset.set;
  fitTitle();
  void document.body.offsetHeight;
  await document.fonts.ready;
  fitTitle();
  if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
  if (!canMove()) drawTime(seconds, goal);
}
window.addEventListener('resize', () => {
  fitTitle();
  drawTime(seconds, goal);
});
function replaySection() {
  const top = scrollY < entry.offsetHeight * 0.4 && entry.getBoundingClientRect().top > innerHeight * 0.54;
  if (top) {
    scrollToPart('top');
    replay();
    return;
  }
  scrollToPart('layouts');
  seconds = 0;
  turnX = turnY = 0;
  entry.querySelectorAll('.entered').forEach((e) => {
    e.classList.remove('entered');
    void e.offsetHeight;
    e.classList.add('entered');
  });
  if (design === 'journey') animValue = -0.56;
  if (design === 'records')
    move($('.machine'), 1030, 0, [
      { transform: 'translate(6%,25px) rotate(6deg)', opacity: 0 },
      { transform: 'none', opacity: 1 },
    ]);
  if (design === 'sky') move($('.sphere'), 1130, 0, [{ scale: '.91', opacity: 0 }, { opacity: 1 }]);
  activate();
}
drawTime(0);
if (!reduce.matches) playType(true);

function renderFile() {
  const ids = checked(),
    a = $('.final-export');
  $('.file-caption').textContent = ids.length
    ? ids.length +
      ' selected ' +
      (ids.length === 1 ? 'lead' : 'leads') +
      ' from ' +
      $('[data-company]').textContent +
      ' · 11 fields'
    : 'Select a follower to export a CSV file.';
  a.setAttribute('aria-disabled', !ids.length);
  if (ids.length) a.href = exportData(ids);
  else a.removeAttribute('href');
  $('.picked-people').innerHTML = ids
    .map(
      (id) =>
        '<div><b>' +
        people[id].name +
        '</b><span>' +
        people[id].title +
        ' · ' +
        people[id].org +
        '</span></div>',
    )
    .join('');
}
$('.example-fill').onclick = () => {
  const f = $('.stage-form input');
  f.value = example;
  f.oninput();
  f.select();
};
$('.edit-list').onclick = () => choosePerson(1);
const firstCTA = $('.finish .open-start');
const priceHeader = $('.faretools .lettering'),
  normalHeading = priceHeader.innerHTML;
function carrySelection(k) {
  $('.standard').hidden = k !== 0;
  all('[data-quote]').forEach((e) => (e.hidden = +e.dataset.quote !== k));
  priceHeader.innerHTML = k
    ? '<span class="word">Get</span> <span class="word">a</span> <em><span class="word">quote.</span></em>'
    : normalHeading;
  $('.summit').classList.toggle('by-quote', !!k);
  window.refreshTitles?.();
  fitTrack();
  $('.finish .quote-end')?.remove();
  firstCTA.hidden = k !== 0;
  firstCTA.style.display = k ? 'none' : '';
  if (k) {
    const button = $('[data-quote="' + k + '"] .cta').cloneNode(true);
    button.classList.add('quote-end');
    firstCTA.before(button);
  }
}
all('.show-standard').forEach(
  (b) =>
    (b.onclick = () => {
      storyService(0);
      move($('.standard'));
    }),
);
