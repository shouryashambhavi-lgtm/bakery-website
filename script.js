const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

const inr = (n) => '₹' + n.toLocaleString('en-IN');
const IMG = 'images/';

const card = (p) => {
  if (!p) return '';
  return `
    <article class="card rv">
      <div class="im">
        ${p.img ? `<img src="${IMG}${p.img}.webp" alt="${p.name}" loading="lazy">` : '<div class="ph" role="img" aria-label="Photo not supplied">♜</div>'}
      </div>
      <div class="b">
        <span class="tag">
          ${p.cat}
          ${p.diet ? `<span class="dt ${p.diet}">${p.diet === 'veg' ? 'Veg' : 'Egg'}</span>` : ''}
        </span>
        <h3>${p.name}</h3>
        ${p.desc ? `<p>${p.desc}</p>` : '<p class="sm">No description listed.</p>'}
        <div class="pr">
          ${inr(p.price)}
          ${p.was ? `<s>${inr(p.was)}</s>` : ''}
        </div>
        ${p.was || p.note ? `<span class="sm">${p.was ? 'Promotional price' : ''}${p.was && p.note ? '; ' : ''}${p.note || ''}</span>` : ''}
      </div>
    </article>
  `;
};

function chips(box, items, on) {
  box.innerHTML = ['All', ...items]
    .map((c) => `<button class="chip" aria-pressed="${c === 'All'}" data-c="${c}">${c}</button>`)
    .join('');

  box.addEventListener('click', (e) => {
    const c = e.target.dataset.c;
    if (!c) return;
    $$('#' + box.id + ' .chip').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === c));
    on(c);
  });
}

// Menu filtering & search
const M = $('#menu');
if (M) {
  const scope = M.dataset.scope;
  const base = PRODUCTS.filter((p) => (p.cat === 'Cakes') === (scope === 'cakes'));
  const cats = [...new Set(base.map((p) => p.cat))];

  let cat = 'All';
  let q = '';

  const draw = () => {
    const l = base.filter(
      (p) => (q || cat === 'All' || p.cat === cat) && (p.name + p.desc).toLowerCase().includes(q)
    );
    $('#grid').innerHTML = l.length ? l.map(card).join('') : '<p>No items match your search.</p>';
    reveal();
  };

  if (cats.length > 1) {
    chips($('#chips'), cats, (c) => {
      cat = c;
      draw();
    });

    const u = new URLSearchParams(location.search).get('cat');
    if (cats.includes(u)) {
      cat = u;
      $$('#chips .chip').forEach((b) => b.setAttribute('aria-pressed', b.dataset.c === u));
    }
  }

  $('#q').addEventListener('input', (e) => {
    q = e.target.value.trim().toLowerCase();
    draw();
  });

  draw();
}

// Highlighted products
const HL = $('#hl');
if (HL) {
  HL.innerHTML = HL.dataset.ids
    .split(',')
    .map((i) => card(PRODUCTS.find((p) => p.img === i.trim())))
    .join('');
}

// Custom cake gallery & lightbox
const G = $('#gal');
if (G) {
  const lb = $('#lb');
  let c = 'All';

  const draw = () => {
    G.innerHTML = CUSTOM.filter((x) => c === 'All' || x.cat === c)
      .map(
        (x) => `
          <button class="rv" data-i="${x.img}" aria-label="Enlarge: ${x.label}">
            <img src="${IMG}${x.img}.webp" alt="${x.label}" loading="lazy">
            <em>${x.label}</em>
          </button>
        `
      )
      .join('');
    reveal();
  };

  chips($('#gchips'), [...new Set(CUSTOM.map((x) => x.cat))], (v) => {
    c = v;
    draw();
  });

  draw();

  G.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const x = CUSTOM.find((y) => y.img === b.dataset.i);
    $('#lbi').src = IMG + x.img + '.webp';
    $('#lbi').alt = x.label;
    $('#lbc').textContent = x.label + ' · ' + x.cat;
    lb.showModal();
  });

  $('#lbx').onclick = () => lb.close();
  lb.addEventListener('click', (e) => {
    if (e.target === lb) lb.close();
  });
}

// Custom enquiry form validation
const F = $('#enq');
if (F) {
  F.date.min = new Date().toISOString().slice(0, 10);

  F.file.addEventListener('change', () => {
    $('#fn').textContent = F.file.files[0] ? F.file.files[0].name + ' (demo only, not uploaded)' : '';
  });

  F.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (n) => F[n].value.trim();
    const ph = v('phone').replace(/\D/g, '');
    const sv = parseInt(v('serv'), 10);
    const er = [];

    if (v('cname').length < 2) er.push('Enter your name.');
    if (ph.length !== 10) er.push('Enter a 10-digit contact number.');
    if (!v('occ')) er.push('Choose an occasion.');
    if (!v('date')) er.push('Pick a preferred date.');
    if (!(sv > 0)) er.push('Enter approximate servings.');
    if (!v('design')) er.push('Describe the theme or design.');

    $('#err').innerHTML = er.join('<br>');
    if (er.length) return;

    F.reset();
    $('#fn').textContent = '';
    const d = $('#done');
    d.hidden = false;
    d.focus();
  });
}

// Help Me Choose quiz
const H = $('#help');
if (H) {
  const Q = [
    ['What are you shopping for?', ['Birthday', 'Anniversary', 'Celebration', 'Gifting', 'Just a dessert treat']],
    ['What would you prefer?', ['Cake', 'Pastry', 'Cheesecake', 'Brownie or roll', 'Any dessert']],
    ['How many people is it for?', ['1–2', '3–5', '6–10', 'More than 10']]
  ];

  const MAP = {
    Cake: ['Cakes'],
    Pastry: ['Pastries'],
    Cheesecake: ['Cheesecakes'],
    'Brownie or roll': ['Brownies & rolls'],
    'Any dessert': ['Pastries', 'Cheesecakes', 'Brownies & rolls', 'Pies & desserts']
  };

  let a = [];

  const draw = () => {
    const s = a.length;
    if (s < 3) {
      H.innerHTML = `
        <p class="tag">Step ${s + 1} of 3</p>
        <h2>${Q[s][0]}</h2>
        <div class="opts">
          ${Q[s][1].map((o) => `<button class="chip" data-o="${o}">${o}</button>`).join('')}
        </div>
      `;
      return;
    }

    const [o, t, n] = a;
    let cats = MAP[t];
    if (t === 'Any dessert' && n !== '1–2') {
      cats = ['Cakes', ...cats];
    }

    const l = PRODUCTS.filter((p) => cats.includes(p.cat))
      .sort((x, y) => !!y.img - !!x.img)
      .slice(0, 6);

    const cu = ['Birthday', 'Anniversary', 'Celebration'].includes(o);

    H.innerHTML = `
      <p class="tag">Your picks</p>
      <h2>${o} · ${t} · ${n} people</h2>
      ${n !== '1–2' ? '<p class="sm">Servings per item are not listed on the menu, so please confirm the right size with the bakery.</p>' : ''}
      <div class="grid" style="margin:22px 0">${l.map(card).join('')}</div>
      ${cu ? '<p>Want something designed around your occasion? <a href="custom-cakes.html"><strong>Browse the Custom Cake Studio</strong></a>.</p>' : ''}
      <div class="opts"><button class="btn" data-r="1">Start again</button></div>
    `;
    reveal();
  };

  H.addEventListener('click', (e) => {
    if (e.target.dataset.o) {
      a.push(e.target.dataset.o);
      draw();
    }
    if (e.target.dataset.r) {
      a = [];
      draw();
    }
  });

  draw();
}

// Typewriter text effect
const T = $('#tw');
if (T) {
  const W = ['Cakes', 'Cheesecakes', 'Pastries', 'Custom cakes'];
  let w = 0;
  let c = 0;
  let d = false;

  const tick = () => {
    const s = W[w];
    T.textContent = s.slice(0, c);

    if (!d && c < s.length) {
      c++;
      setTimeout(tick, 110);
    } else if (!d) {
      d = true;
      setTimeout(tick, 1600);
    } else if (c > 0) {
      c--;
      setTimeout(tick, 45);
    } else {
      d = false;
      w = (w + 1) % W.length;
      setTimeout(tick, 200);
    }
  };

  tick();
}

// Mobile menu toggle
const mb = $('#mb');
if (mb) {
  mb.onclick = () => {
    const o = $('nav').classList.toggle('open');
    mb.setAttribute('aria-expanded', o);
  };
}

// Scroll reveal animation
function reveal() {
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((x) => {
        if (x.isIntersecting) {
          x.target.classList.add('in');
          io.unobserve(x.target);
        }
      }),
    { rootMargin: '0px 0px -6%' }
  );

  $$('.rv:not(.in)').forEach((el) => io.observe(el));
}
reveal();

// Back-to-top button, shown after scrolling
const up = $('#up');
if (up) {
  addEventListener('scroll', () => up.classList.toggle('show', scrollY > 600));
}

// Price range for the menu section
const R = $('#range');
if (R) {
  let lo = Infinity;
  let hi = 0;

  for (const p of PRODUCTS) {
    if ((p.cat === 'Cakes') === (R.dataset.scope === 'cakes')) {
      lo = Math.min(lo, p.price);
      hi = Math.max(hi, p.price);
    }
  }

  R.textContent = `Listed prices range from ${inr(lo)} to ${inr(hi)}.`;
}
