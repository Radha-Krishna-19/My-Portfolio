// Command menu: Ctrl+K (or Cmd+K, or "/") from anywhere. Jump to a section, open a project,
// copy the email, download the resume, switch theme. Built on <dialog>, so the browser
// handles focus trapping, Escape and the backdrop.
(() => {
  const home = !!document.getElementById('work');
  const at = (hash) => (home ? hash : `index.html${hash}`);
  const email = 'pradhakrishna594@gmail.com';

  const ITEMS = [
    ['Go to', 'About', () => go(at('#about'))],
    ['Go to', 'Experience', () => go(at('#experience'))],
    ['Go to', 'Projects', () => go(at('#work'))],
    ['Go to', 'Skills', () => go(at('#skills'))],
    ['Go to', 'Contact', () => go(at('#contact'))],
    ['Projects', 'Interval: case study', () => go('interval.html'), 'canteen payments queue'],
    ['Projects', 'Interval on GitHub', () => open('https://github.com/Radha-Krishna-19/interval')],
    ['Projects', 'Campus Resource Manager on GitHub', () => open('https://github.com/Radha-Krishna-19/campus-resource-management')],
    ['Actions', 'Download resume', () => download(), 'cv pdf'],
    ['Actions', 'Copy email address', () => copy(email), 'mail contact'],
    ['Actions', 'Switch light / dark', () => theme(), 'theme mode'],
    ['Elsewhere', 'GitHub profile', () => open('https://github.com/Radha-Krishna-19')],
    ['Elsewhere', 'LinkedIn', () => open('https://linkedin.com/in/pasupuleti-radhakrishna-65386734b')],
  ].map(([group, label, run, words = '']) => ({ group, label, run, words }));

  function go(href) {
    close();
    if (href.startsWith('#')) {
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        history.replaceState(null, '', href);
        return;
      }
    }
    location.href = href;
  }
  function open(url) {
    close();
    window.open(url, '_blank', 'noopener');
  }
  function download() {
    close();
    const a = document.createElement('a');
    a.href = 'RESUME.pdf';
    a.download = 'P.M._Radha_Krishna_Resume.pdf';
    a.click();
  }
  function copy(text) {
    navigator.clipboard?.writeText(text).then(
      () => note('Email copied'),
      () => note(text),
    );
  }
  function theme() {
    close();
    const btn = document.getElementById('themeToggle');
    if (btn) return btn.click(); // the home page animates its own switch
    const light = document.documentElement.dataset.theme !== 'light';
    if (light) document.documentElement.dataset.theme = 'light';
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem('rk-theme', light ? 'light' : 'dark');
    } catch {
      /* private mode: fine */
    }
  }

  // ---- the dialog ----
  const dlg = document.createElement('dialog');
  dlg.className = 'cmdk';
  dlg.setAttribute('aria-label', 'Command menu');
  dlg.innerHTML =
    '<form method="dialog"><input type="text" role="combobox" aria-expanded="true" aria-controls="cmdk-list" aria-autocomplete="list" placeholder="Type a command or search" autocomplete="off" spellcheck="false" />' +
    '<ul id="cmdk-list" role="listbox"></ul><p class="cmdk-foot">↑ ↓ to move · Enter to open · Esc to close</p></form>';
  document.body.append(dlg);
  const input = dlg.querySelector('input');
  const list = dlg.querySelector('ul');
  let shown = [];
  let at_ = 0;

  function render() {
    const q = input.value.trim().toLowerCase();
    shown = ITEMS.filter((i) => !q || `${i.group} ${i.label} ${i.words}`.toLowerCase().includes(q));
    at_ = Math.min(at_, Math.max(0, shown.length - 1));
    list.innerHTML = '';
    if (!shown.length) {
      list.innerHTML = '<li class="cmdk-empty">Nothing matches.</li>';
      input.removeAttribute('aria-activedescendant');
      return;
    }
    let group = '';
    shown.forEach((item, n) => {
      if (item.group !== group) {
        group = item.group;
        const g = document.createElement('li');
        g.className = 'cmdk-group';
        g.setAttribute('role', 'presentation');
        g.textContent = group;
        list.append(g);
      }
      const li = document.createElement('li');
      li.id = `cmdk-${n}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(n === at_));
      li.textContent = item.label;
      li.addEventListener('pointermove', () => select(n));
      li.addEventListener('click', () => item.run());
      list.append(li);
    });
    input.setAttribute('aria-activedescendant', `cmdk-${at_}`);
  }
  function select(n) {
    at_ = n;
    list.querySelectorAll('[role="option"]').forEach((li) => li.setAttribute('aria-selected', String(li.id === `cmdk-${n}`)));
    input.setAttribute('aria-activedescendant', `cmdk-${n}`);
    document.getElementById(`cmdk-${n}`)?.scrollIntoView({ block: 'nearest' });
  }
  function note(text) {
    const p = dlg.querySelector('.cmdk-foot');
    const old = p.textContent;
    p.textContent = text;
    setTimeout(() => (p.textContent = old), 1600);
  }
  function show() {
    if (dlg.open) return;
    input.value = '';
    at_ = 0;
    render();
    dlg.showModal();
    input.focus();
  }
  function close() {
    if (dlg.open) dlg.close();
  }

  input.addEventListener('input', () => {
    at_ = 0;
    render();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (shown.length) select((at_ + (e.key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      shown[at_]?.run();
    }
  });
  dlg.addEventListener('click', (e) => e.target === dlg && close());

  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '') || document.activeElement?.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      dlg.open ? close() : show();
    } else if (e.key === '/' && !typing && !dlg.open) {
      e.preventDefault();
      show();
    }
  });
  document.querySelectorAll('[data-cmdk]').forEach((b) => b.addEventListener('click', show));
})();
