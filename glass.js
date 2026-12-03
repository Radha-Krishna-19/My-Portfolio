/* Refractive glass: bends the pixels behind small, curved surfaces (nav pill, sliding lens,
   hero cards) with an SVG displacement map. Chromium only; every other browser keeps the
   existing blur glass. Large bands and scrims stay blurred on purpose: bending reads
   as noise on big flat areas. */
(function () {
  var brands = (navigator.userAgentData && navigator.userAgentData.brands) || [];
  var chromium = brands.some(function (b) { return b.brand === 'Chromium'; });
  if (!chromium || matchMedia('(max-width: 900px)').matches) return;
  var NS = 'http://www.w3.org/2000/svg';

  function map(w, h, r, bezel) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'), img = x.createImageData(w, h), d = img.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var px = i + .5 - w / 2, py = j + .5 - h / 2;
      var qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r);
      var ox = Math.max(qx, 0), oy = Math.max(qy, 0);
      var dist = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r; // <0 inside
      var depth = -dist, k = (j * w + i) * 4, s = 0, nx = 0, ny = 0;
      if (depth >= 0 && depth < bezel) {
        s = Math.pow(1 - depth / bezel, 2.2);
        if (ox > 0 || oy > 0) { var l = Math.hypot(ox, oy) || 1; nx = Math.sign(px) * ox / l; ny = Math.sign(py) * oy / l; }
        else if (qx > qy) { nx = Math.sign(px); } else { ny = Math.sign(py); }
      }
      d[k] = 128 - nx * s * 127; d[k + 1] = 128 - ny * s * 127; d[k + 2] = 128; d[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  }

  // Bottom-edge-only map for the full-width nav band: the top and sides sit on the
  // viewport edges, so only the bottom rim should bend what is behind it.
  function bottomMap(w, h, bezel) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d'), img = x.createImageData(w, h), d = img.data;
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      var depth = h - 1 - j, k = (j * w + i) * 4, s = 0;
      if (depth < bezel) s = Math.pow(1 - depth / bezel, 2.2);
      d[k] = 128; d[k + 1] = 128 - s * 127; d[k + 2] = 128; d[k + 3] = 255;
    }
    x.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  }

  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
  svg.style.position = 'absolute';
  var defs = document.createElementNS(NS, 'defs'); svg.appendChild(defs);

  function filter(id, w, h, r, bezel, scale, href) {
    var f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', id); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', '1'); f.setAttribute('height', '1');
    var im = document.createElementNS(NS, 'feImage');
    im.setAttribute('href', href || map(w, h, r, bezel)); im.setAttribute('preserveAspectRatio', 'none');
    im.setAttribute('result', 'm');
    f.appendChild(im);
    // three displacements at slightly different strength = faint colour split at the rim, like real glass
    var mats = {
      r: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',
      g: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',
      b: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'
    }, k = { r: 1.025, g: 1, b: 0.975 };
    ['r', 'g', 'b'].forEach(function (c) {
      var dm = document.createElementNS(NS, 'feDisplacementMap');
      dm.setAttribute('in', 'SourceGraphic'); dm.setAttribute('in2', 'm'); dm.setAttribute('scale', scale * k[c]);
      dm.setAttribute('xChannelSelector', 'R'); dm.setAttribute('yChannelSelector', 'G'); dm.setAttribute('result', 'd' + c);
      var cm = document.createElementNS(NS, 'feColorMatrix');
      cm.setAttribute('in', 'd' + c); cm.setAttribute('values', mats[c]); cm.setAttribute('result', 'c' + c);
      f.appendChild(dm); f.appendChild(cm);
    });
    var b1 = document.createElementNS(NS, 'feBlend'); b1.setAttribute('in', 'cr'); b1.setAttribute('in2', 'cg'); b1.setAttribute('mode', 'screen'); b1.setAttribute('result', 'rg');
    var b2 = document.createElementNS(NS, 'feBlend'); b2.setAttribute('in', 'rg'); b2.setAttribute('in2', 'cb'); b2.setAttribute('mode', 'screen');
    f.appendChild(b1); f.appendChild(b2); defs.appendChild(f);
  }
  // id, map px (w,h), corner radius, bezel width, displacement strength
  filter('lg-pill', 240, 48, 24, 20, 46);
  filter('lg-lens', 120, 36, 18, 16, 40);
  filter('lg-card', 300, 120, 22, 30, 60);
  filter('lg-band', 64, 72, 0, 22, 30, bottomMap(64, 72, 22));
  document.body.appendChild(svg);
  document.documentElement.classList.add('glass-refract');
})();
