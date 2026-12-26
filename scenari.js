/* Avanzo – un paesaggio illustrato per ogni mese dell'anno */
(function () {
  'use strict';
  // [cielo alto, cielo medio, orizzonte, astro, monti lontani, colline, primo piano, tipo]
  const P = [
    ['#1c2c5b', '#4a63a5', '#c3cdea', '#fff6dd', '#8fa3d4', '#d5def3', '#f5f8ff', 'neve'],
    ['#33285f', '#7a5a9e', '#f0bcc4', '#ffe3c2', '#9c84c0', '#d9d2ec', '#f7f3ff', 'neve'],
    ['#1f4a72', '#5792b4', '#f3dcc0', '#fff1c9', '#7fa7b8', '#7fae7f', '#4c8a62', 'fiori'],
    ['#255a86', '#66a6c9', '#fbd9d5', '#fff3d1', '#8db7c6', '#8cc084', '#4f9a68', 'fiori'],
    ['#1d5c86', '#5cb0cc', '#fdeab8', '#fff0b0', '#7fb8bd', '#77b765', '#3d8a55', 'fiori'],
    ['#174f86', '#3fa0cf', '#ffdf9e', '#ffe58f', '#6cb3cf', '#2a86b0', '#f1d59b', 'mare'],
    ['#4a2a6b', '#d0607a', '#ffc27a', '#ffe3a1', '#9a5f8f', '#2f6f98', '#f0c88c', 'mare'],
    ['#123f72', '#2f8fc0', '#ffd08a', '#fff0b8', '#5aa3c4', '#1f7ba6', '#f4d9a2', 'mare'],
    ['#3a3565', '#a9647c', '#ffcb8b', '#ffe6b0', '#8c6c90', '#b98246', '#7c5a34', 'foglie'],
    ['#402a50', '#b5564e', '#ffb765', '#ffe0a0', '#8a5872', '#c46a34', '#7a3f2b', 'foglie'],
    ['#28304f', '#66678d', '#dcb79e', '#f7e3c8', '#747699', '#8c6a55', '#54433f', 'foglie'],
    ['#14204a', '#3a4b8c', '#e3a9a0', '#fff4d6', '#6677b3', '#c9d4ee', '#f2f6ff', 'neve']
  ];
  let uid = 0;
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  const pine = (x, y, h, c, snow) => {
    const t = (o, w, k) => `<path d="M${x} ${y - h * o}l${h * w} ${h * k}h${-2 * h * w}z" fill="${c}"/>`;
    return `<rect x="${x - h * .04}" y="${y - h * .1}" width="${h * .08}" height="${h * .12}" fill="#5a4038"/>` + t(.62, .27, .54) + t(.82, .21, .46) + t(1, .15, .36) +
      (snow ? `<path d="M${x} ${y - h}l${h * .075} ${h * .18}q${-h * .04} ${h * .05} ${-h * .075} 0q${-h * .04} ${h * .05} ${-h * .075} 0z" fill="#fff"/>` : '');
  };
  const tree = (x, y, h, c, c2) => `<path d="M${x} ${y}v${-h * .6}" stroke="#5a4038" stroke-width="${h * .07}" stroke-linecap="round"/><circle cx="${x}" cy="${y - h * .72}" r="${h * .3}" fill="${c}"/><circle cx="${x + h * .13}" cy="${y - h * .8}" r="${h * .17}" fill="${c2}"/>`;
  const house = (x, y, roof, snow) => `<g transform="translate(${x} ${y})"><path d="M25-31v-12h6v17z" fill="#6d4a45"/><path d="M28-47q-5-6 0-11t1-11" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/><path d="M0 0v-21h40V0z" fill="#fbead2"/><path d="M-5-20L20-41l25 21z" fill="${roof}"/>${snow ? '<path d="M-5-20L20-41l25 21q-6 3-10-2-5 3-9-1-5 3-10 0-6 4-9 0-6 5-12 2z" fill="#fff"/>' : ''}<rect x="6" y="-15" width="9" height="9" rx="1" fill="#ffc84a"/><rect x="24" y="-15" width="9" height="15" rx="1" fill="#8b5a47"/></g>`;

  function scene(month, cls) {
    const [s1, s2, s3, sun, far, hill, near, kind] = P[month - 1], id = 'sc' + (++uid), r = rnd(month * 7919 + 11);
    let d = '';
    if (kind === 'mare') {
      d += `<path d="M0 142l60-22 48 14 52-26 60 34z" fill="${far}"/><rect y="142" width="480" height="98" fill="${hill}"/>`;
      for (let i = 0; i < 16; i++) d += `<path d="M${r() * 460} ${150 + r() * 42}h${10 + r() * 26}" stroke="#fff" stroke-opacity="${.18 + r() * .3}" stroke-width="2" stroke-linecap="round"/>`;
      d += `<g transform="translate(300 166)"><path d="M-22 0h46l-9 11h-29z" fill="#fff"/><path d="M0-3v-42l22 40z" fill="#ff8a5c"/><path d="M-4-5v-31l-15 31z" fill="#fff" opacity=".92"/></g>`;
      d += `<path d="M0 204q110-20 230 2t250-6v40H0z" fill="${near}"/><path d="M0 201q110-20 230 2t250-6" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4"/>`;
      d += `<g transform="translate(396 226)"><path d="M0 0L-7-56" stroke="#7a5a44" stroke-width="4" stroke-linecap="round"/><path d="M-46-46q34-42 76-10z" fill="#ff6f61"/><path d="M-26-50q14-22 24-22 14 4 14 18z" fill="#fff"/></g><path d="M414 226l34-5" stroke="#3aa6a0" stroke-width="7" stroke-linecap="round"/>`;
    } else {
      d += `<path d="M0 156L58 96l34 32 62-68 52 54 40-30 62 62 46-44 60 50 66-46v134H0z" fill="${far}"/>`;
      if (kind === 'neve') d += `<path d="M154 60l24 25-13 2-10 8-11-9-14 1zM246 84l18 18-11 1-8 6-7-9-8 1zM58 96l13 12-9 1-6 5-6-5-5 1z" fill="#fff" opacity=".9"/>`;
      d += `<path d="M0 178q90-44 190-14t290-20v96H0z" fill="${hill}"/>`;
      const roof = { neve: '#b5483f', fiori: '#c8553d', foglie: '#6f3b36' }[kind];
      const pc = { neve: '#3d5a7d', fiori: '#2f7354', foglie: '#5b4a3f' }[kind];
      [[30, 178, 34], [52, 176, 46], [214, 176, 38], [236, 182, 50], [440, 168, 44], [462, 172, 34]].forEach(([x, y, h]) => { d += pine(x, y, h, pc, kind === 'neve'); });
      d += house(338, 178, roof, kind === 'neve');
      d += `<path d="M0 214q120-34 250-8t230-14v48H0z" fill="${near}"/>`;
      if (kind === 'neve') {
        d += pine(404, 224, 66, '#2b4568', true) + pine(110, 222, 48, '#2b4568', true);
        for (let i = 0; i < 46; i++) d += `<circle cx="${r() * 480}" cy="${r() * 215}" r="${.8 + r() * 1.8}" fill="#fff" opacity="${.45 + r() * .5}"/>`;
      } else if (kind === 'fiori') {
        d += tree(410, 220, 72, '#f6b3c2', '#ffd9e0') + tree(118, 220, 46, '#f6b3c2', '#ffd9e0');
        for (let i = 0; i < 34; i++) d += `<circle cx="${r() * 480}" cy="${218 + r() * 20}" r="${1.4 + r() * 1.6}" fill="${['#fff', '#ffd166', '#ff9fb2'][i % 3]}"/>`;
      } else {
        d += tree(410, 222, 74, '#e8873a', '#f6b04a') + tree(116, 220, 48, '#d4552f', '#ee8a3c');
        for (let i = 0; i < 20; i++) { const x = r() * 480, y = 90 + r() * 135; d += `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.7" transform="rotate(${r() * 180} ${x} ${y})" fill="${['#f6b04a', '#e8673a', '#ffd27a'][i % 3]}"/>`; }
      }
    }
    return `<svg class="scena ${cls || ''}" viewBox="0 0 480 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${s1}"/><stop offset=".42" stop-color="${s2}"/><stop offset=".74" stop-color="${s3}"/></linearGradient></defs><rect y="-900" width="480" height="901" fill="${s1}"/><rect width="480" height="240" fill="url(#${id})"/><circle cx="372" cy="62" r="34" fill="${sun}" opacity=".18"/><circle cx="372" cy="62" r="21" fill="${sun}"/>${d}</svg>`;
  }
  window.Scenari = { scene, sky: m => P[m - 1][0] };
})();
