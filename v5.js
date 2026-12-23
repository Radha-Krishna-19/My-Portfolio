// v5 — work stack, skill tiles, GitHub strip, copy email.
// Projects live in data/projects.json: edit that file to update a project panel.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const NAMES = {
    python: 'Python', fastapi: 'FastAPI', mongodb: 'MongoDB', mysql: 'MySQL', c: 'C', java: 'Java',
    pytorch: 'PyTorch', opencv: 'OpenCV', mediapipe: 'MediaPipe', docker: 'Docker', githubactions: 'GitHub Actions',
    git: 'Git', linux: 'Linux', react: 'React', javascript: 'JavaScript', nodejs: 'Node.js', express: 'Express',
    prometheus: 'Prometheus', grafana: 'Grafana', pytest: 'pytest'
  };
  const logo = (k, cls = 'v5-logo') =>
    `<span class="${cls}" title="${esc(NAMES[k] || k)}"><img src="assets/logos/${esc(k)}.svg" alt="${esc(NAMES[k] || k)}" width="40" height="40" loading="lazy" decoding="async"></span>`;

  // ---- logo rows written in the HTML (data-logos="a b c")
  document.querySelectorAll('[data-logos]').forEach((el) => {
    el.innerHTML = el.dataset.logos.split(/\s+/).filter(Boolean).map((k) => logo(k)).join('');
  });

  // ---- skills
  const SKILLS = [
    ['Backend', ['python', 'fastapi', 'nodejs', 'express', 'mongodb', 'mysql', 'c', 'java']],
    ['AI / ML', ['pytorch', 'opencv', 'mediapipe']],
    ['Tools', ['docker', 'githubactions', 'git', 'linux', 'pytest', 'react', 'javascript', 'prometheus', 'grafana']]
  ];
  const sk = $('#v5Skills');
  if (sk) {
    sk.innerHTML = SKILLS.map(([g, list]) => `<div class="v5-sk-row"><h3>${esc(g)}</h3><ul>${list.map((k) =>
      `<li class="v5-tile"><img src="assets/logos/${esc(k)}.svg" alt="" width="44" height="44" loading="lazy" decoding="async"><span>${esc(NAMES[k])}</span></li>`).join('')}</ul></div>`).join('');
  }

  // ---- the hand Silent Voice reads: MediaPipe's 21 landmarks (illustration)
  const HAND = [[50,92],[36,84],[27,72],[21,61],[15,52],[38,55],[35,38],[33,27],[32,17],[49,52],[49,33],[49,21],[49,10],[59,54],[61,36],[62,25],[63,15],[68,59],[73,46],[76,38],[78,30]];
  const BONES = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
  const handSvg = () => `<svg class="v5-hand" viewBox="0 0 100 100" aria-label="The 21 hand landmarks the model reads (illustration)" role="img">
    ${BONES.map(([a, b]) => `<line x1="${HAND[a][0]}" y1="${HAND[a][1]}" x2="${HAND[b][0]}" y2="${HAND[b][1]}"/>`).join('')}
    ${HAND.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 4 === 0 ? 2.2 : 1.6}"/>`).join('')}
  </svg>`;

  // ---- work stack
  const stack = $('#v5Stack');
  const renderWork = (list) => {
    stack.innerHTML = list.map((p, i) => {
      const media = p.media && p.media.length
        ? `<div class="v5-media n${p.media.length}">${p.media.map((m) => `<figure><video src="${esc(m.src)}" poster="${esc(m.poster)}" muted loop playsinline preload="none" aria-label="${esc(m.label)}"></video><figcaption>${esc(m.label)}</figcaption></figure>`).join('')}</div>`
        : (p.hand ? `<div class="v5-media v5-media-hand"><figure class="sv-sign">
            <div class="sv-stage"><canvas aria-hidden="true"></canvas>${handSvg()}</div>
            <p class="sv-word" aria-live="polite"><span class="sv-gloss">ISL</span><em></em></p>
            <div class="sv-chips" role="group" aria-label="Pick a sign to watch"></div>
            <figcaption>Real recordings from the INCLUDE dataset: the same hand and arm landmarks the model reads, frame by frame.</figcaption>
          </figure></div>` : '');
      return `<article class="v5-panel" id="p-${esc(p.id)}" data-tint="${esc(p.tint)}">
        <div class="v5-panel-in">
          <div class="v5-panel-text">
            <p class="v5-status">${esc(p.status)}</p>
            <h3 class="v5-pname">${esc(p.name)}</h3>
            <p class="v5-pline">${esc(p.line)}</p>
            <ul class="v5-built">${p.built.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
            <div class="v5-logos">${p.logos.map((k) => logo(k)).join('')}</div>
            <div class="v5-plinks">${p.links.map((l) => {
              const ext = /^https?:/.test(l.href);
              return `<a href="${esc(l.href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(l.label)} ${ext ? '↗' : '→'}</a>`;
            }).join('')}</div>
          </div>
          ${media}
        </div>
        <div class="v5-shade" aria-hidden="true"></div>
      </article>`;
    }).join('');
    stack.querySelectorAll('.v5-panel').forEach((el) => el.style.setProperty('--tint', el.dataset.tint));

    initStack();
    initSigner();
  };
  if (stack) fetch('data/projects.json').then((r) => r.json()).then(renderWork).catch(() => {
    stack.innerHTML = '<p class="v5-sec">Projects are on <a href="https://github.com/Radha-Krishna-19">GitHub</a>.</p>';
  });

  // ---- one screen at a time: hero, each section and each project fill the screen; the next slides over the last,
  //      which sinks back and darkens. Clips play only in the screen on top.
  // ---- Silent Voice: a figure that signs real recorded words
  function initSigner() {
    const fig = $('.sv-sign');
    if (!fig) return;
    const cv = $('canvas', fig), ctx = cv.getContext('2d'), wordEl = $('.sv-word em', fig), chips = $('.sv-chips', fig);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const BONE = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
    const TIPS = [4, 8, 12, 16, 20];
    // view box in the exported 0-1000 space
    const VX = 330, VY = 80, VW = 330, VH = 640;
    let data = null, si = 0, t = 0, last = 0, raf = 0, visible = false, trail = [];
    const css = (n) => getComputedStyle(fig).getPropertyValue(n).trim();

    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    };
    const lerpPts = (a, b, k) => (a && b ? a.map((v, i) => v + (b[i] - v) * k) : (k < .5 ? a : b));

    function frameAt(sign, ft) {
      const f = sign.f, i = Math.floor(ft) % f.length, j = (i + 1) % f.length, k = ft - Math.floor(ft);
      return { p: lerpPts(f[i].p, f[j].p, k), l: lerpPts(f[i].l || null, f[j].l || null, k), r: lerpPts(f[i].r || null, f[j].r || null, k) };
    }

    function draw(fr) {
      const W = cv.width, H = cv.height, s = Math.min(W / VW, H / VH);
      const ox = (W - VW * s) / 2 - VX * s, oy = (H - VH * s) / 2 - VY * s;
      const X = (v) => ox + v * s, Y = (v) => oy + v * s;
      const tint = css('--tint') || '#8b7bff', accent = css('--accent-fg') || '#c6ef4e', ink = css('--text') || '#fff';
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      // body: head, shoulders, arms
      const p = fr.p, P = (i) => [X(p[i * 2]), Y(p[i * 2 + 1])];
      ctx.strokeStyle = ink; ctx.globalAlpha = .22; ctx.lineWidth = 5 * s;
      ctx.beginPath(); ctx.arc(...P(0), 42 * s, 0, Math.PI * 2); ctx.stroke();
      [[1, 2], [1, 3], [3, 5], [2, 4], [4, 6]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(...P(a)); ctx.lineTo(...P(b)); ctx.stroke(); });
      ctx.globalAlpha = 1;
      // fingertip light trails
      trail.forEach((tips, n) => {
        const a = (n + 1) / trail.length;
        tips.forEach(([x, y]) => { ctx.fillStyle = accent; ctx.globalAlpha = a * .35; ctx.beginPath(); ctx.arc(X(x), Y(y), (1.5 + a * 3) * s, 0, Math.PI * 2); ctx.fill(); });
      });
      ctx.globalAlpha = 1;
      // hands
      for (const h of [fr.l, fr.r]) {
        if (!h) continue;
        const Q = (i) => [X(h[i * 2]), Y(h[i * 2 + 1])];
        ctx.strokeStyle = tint; ctx.lineWidth = 3.2 * s; ctx.shadowColor = tint; ctx.shadowBlur = 14 * s;
        BONE.forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(...Q(a)); ctx.lineTo(...Q(b)); ctx.stroke(); });
        ctx.shadowBlur = 0;
        for (let i = 0; i < 21; i++) {
          ctx.fillStyle = TIPS.includes(i) ? accent : ink; ctx.beginPath(); ctx.arc(...Q(i), (TIPS.includes(i) ? 4.4 : 2.6) * s, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    function show(i) {
      si = i; t = 0; trail = [];
      [...chips.children].forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
      const w = data.signs[i].word;
      wordEl.textContent = '';
      // the word arrives letter by letter while it is being signed
      [...w].forEach((ch, k) => { const s = document.createElement('span'); s.textContent = ch; s.style.animationDelay = `${120 + k * 70}ms`; wordEl.appendChild(s); });
      fig.style.setProperty('--sv-p', 0);
      if (reduce) draw(frameAt(data.signs[i], 30));
    }

    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (!visible) { last = now; return; }
      const dt = Math.min(64, now - last); last = now;
      const sign = data.signs[si];
      t += dt / 45; // 60 recorded frames in about 2.7 s
      if (t >= sign.f.length) { show((si + 1) % data.signs.length); return; }
      const fr = frameAt(sign, t);
      const tips = [];
      for (const h of [fr.l, fr.r]) if (h) TIPS.forEach((i) => tips.push([h[i * 2], h[i * 2 + 1]]));
      trail.push(tips); if (trail.length > 16) trail.shift();
      fig.style.setProperty('--sv-p', (t / sign.f.length).toFixed(3));
      draw(fr);
    }

    fetch('data/signs.json').then((r) => r.json()).then((d) => {
      data = d;
      chips.innerHTML = d.signs.map((s, i) => `<button type="button" aria-pressed="false" data-i="${i}">${esc(s.word)}</button>`).join('');
      chips.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(Number(b.dataset.i)); });
      fig.classList.add('ready');
      size(); show(0);
      addEventListener('resize', () => { size(); if (reduce) draw(frameAt(data.signs[si], 30)); });
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; }, { threshold: .15 }).observe(fig);
      if (!reduce) raf = requestAnimationFrame((n) => { last = n; tick(n); });
    }).catch(() => {}); // the static hand drawing stays if the data can't load
  }

  function initStack() {
    const screens = [...document.querySelectorAll('#home, .v5-screen, .v5-panel')];
    screens.forEach((el) => { if (!el.querySelector(':scope > .v5-shade')) { const d = document.createElement('div'); d.className = 'v5-shade'; el.appendChild(d); } });
    const vids = (el) => [...el.querySelectorAll('video')];
    const playOnly = (el) => screens.forEach((s) => vids(s).forEach((v) => {
      if (s === el && !REDUCED) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }));
    if (!(window.gsap && window.ScrollTrigger)) return;
    screens.forEach((el, i) => {
      const next = screens[i + 1];
      if (next && !REDUCED) {
        gsap.timeline({ scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } })
          .to(el, { scale: 0.94, ease: 'none' }, 0)
          .to(el.querySelector(':scope > .v5-shade'), { opacity: 0.6, ease: 'none' }, 0);
      }
      ScrollTrigger.create({
        trigger: el, start: 'top 55%', endTrigger: next || el, end: next ? 'top 55%' : 'bottom top',
        onToggle: (st) => { if (st.isActive) playOnly(el); },
      });
    });
    ScrollTrigger.refresh();
  }

  // ---- headings rise into place; the statement lights up word by word as it slides in
  if (window.gsap && window.ScrollTrigger && !REDUCED) {
    document.querySelectorAll('.v5-screen .v5-h2').forEach((h) => {
      h.innerHTML = `<span>${h.innerHTML}</span>`;
      gsap.from(h.firstChild, { yPercent: 110, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: h.closest('.v5-screen'), start: 'top 60%' } });
    });
    const big = $('.v5-big');
    if (big) {
      big.innerHTML = '<span class="l">Selected</span><br><span class="l w">work</span>';
      gsap.from(big.querySelectorAll('.l'), { yPercent: 105, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: big.closest('.v5-screen'), start: 'top 60%' } });
    }
    const st = $('.v5-statement');
    if (st) {
      st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(' ');
      gsap.to(st.querySelectorAll('.w'), { opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '#about', start: 'top 85%', end: 'top 5%', scrub: true } });
    }
  } else {
    document.querySelectorAll('.v5-statement .w').forEach((w) => { w.style.opacity = 1; });
  }

  // ---- GitHub activity strip
  const gh = $('#v5Gh');
  if (gh) fetch('data/contributions.json').then((r) => r.json()).then((d) => {
    const lvl = (n) => (n === 0 ? 0 : n === 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4);
    const first = new Date(d.days[0][0] + 'T00:00:00');
    const pad = first.getDay();                       // weeks start on Sunday, like GitHub
    const cells = Array.from({ length: pad }, () => '<i class="pad"></i>');
    d.days.forEach(([day, n]) => {
      const t = `${n} ${d.source === 'commits' ? 'commit' : 'contribution'}${n === 1 ? '' : 's'} on ${new Date(day + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}`;
      cells.push(`<i class="l${lvl(n)}" title="${esc(t)}"></i>`);
    });
    gh.innerHTML = cells.join('');
    const sc = gh.parentElement; sc.scrollLeft = sc.scrollWidth;   // phones see the latest weeks first
    const note = $('#v5GhNote');
    if (note) note.textContent = d.source === 'commits'
      ? `${d.total} commits across my public repositories in the last year.`
      : `${d.total} contributions in the last year.`;
  }).catch(() => { gh.closest('section').hidden = true; });

  // ---- copy email
  const cp = $('#v5Copy');
  if (cp) cp.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(cp.dataset.copy); cp.textContent = 'Copied'; }
    catch (e) {
      const a = $('.v5-mail-a'); const r = document.createRange(); r.selectNodeContents(a);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r); cp.textContent = 'Selected';
    }
    setTimeout(() => { cp.textContent = 'Copy'; }, 1800);
  });
})();
