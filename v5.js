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
        : (p.hand ? `<div class="v5-media v5-media-hand"><figure>${handSvg()}<figcaption>The 21 hand landmarks the model reads · illustration</figcaption></figure></div>` : '');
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

    // play clips only while they are on screen
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting && !REDUCED) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.25 });
    stack.querySelectorAll('video').forEach((v) => io.observe(v));

    // cards laid on a pile: the panel underneath sinks back and darkens as the next one slides over it
    if (window.gsap && window.ScrollTrigger && !REDUCED) {
      const panels = [...stack.querySelectorAll('.v5-panel')];
      panels.forEach((p, i) => {
        const next = panels[i + 1];
        if (!next) return;
        gsap.timeline({ scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } })
          .to(p.querySelector('.v5-panel-in'), { scale: 0.92, ease: 'none' }, 0)
          .to(p.querySelector('.v5-shade'), { opacity: 0.65, ease: 'none' }, 0);
      });
      ScrollTrigger.refresh();
    }
  };
  if (stack) fetch('data/projects.json').then((r) => r.json()).then(renderWork).catch(() => {
    stack.innerHTML = '<p class="v5-sec">Projects are on <a href="https://github.com/Radha-Krishna-19">GitHub</a>.</p>';
  });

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
