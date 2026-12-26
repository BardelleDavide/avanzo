/* Avanzo – interfaccia. © 2026 Bardelle Davide. Tutti i diritti riservati. */
(function () {
  'use strict';
  const C = window.Calc, KEY = 'avanzo.dati', PREF = 'avanzo.pref';
  const FIRMA = '<p class="nota firma">Avanzo · © 2026 Bardelle Davide</p>';
  const MESI = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  const FREQ = { '0m': 'Una volta sola', '1w': 'Ogni settimana', '2w': 'Ogni 2 settimane', '1m': 'Ogni mese', '2m': 'Ogni 2 mesi', '3m': 'Ogni 3 mesi', '4m': 'Ogni 4 mesi', '6m': 'Ogni 6 mesi', '1y': 'Ogni anno', x: 'Solo nelle date che scelgo', c: 'Personalizzata…' };
  const UNITS = { d: ['giorno', 'giorni'], w: ['settimana', 'settimane'], m: ['mese', 'mesi'], y: ['anno', 'anni'] };
  const EMOJI = ['💼', '💶', '🎁', '🎂', '🎄', '🏖️', '📈', '🏦', '👛', '🐷', '💳', '🏠', '⛽', '🚗', '🛵', '🚆', '🅿️', '🛡️', '🛒', '🍽️', '☕', '🍎', '🥗', '💊', '🩺', '🦷', '🏋️', '⚽', '🎾', '🏊', '💇', '👕', '📱', '💻', '🌐', '🎬', '🎵', '🎮', '📚', '🎓', '💡', '💧', '🔥', '🐶', '🐱', '👶', '✈️', '🧾', '🏛️', '🔧', '❤️', '✨'];
  const TEMI = [['cobalto', 'Cobalto'], ['bosco', 'Bosco'], ['prugna', 'Prugna'], ['terra', 'Terracotta']];
  const I = (p, c) => `<svg class="ic ${c || ''}" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IC = {
    home: I('<path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><path d="M9.5 20.500v-6h5v6"/>'),
    mesi: I('<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'),
    voci: I('<path d="M8 4v15M8 19l-4-4M8 19l4-4M16 20V5M16 5l-4 4M16 5l4 4"/>'),
    storico: I('<path d="M4 20h16M7 16v-5M12 16V5M17 16v-8"/>'),
    imp: I('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    sim: I('<path d="M10 3h4M10.500 3v6L5 18.500A1.700 1.700 0 0 0 6.500 21h11a1.700 1.700 0 0 0 1.500-2.500L13.500 9V3M7.500 15h9"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'), x: I('<path d="M6 6l12 12M18 6L6 18"/>'), next: I('<path d="M9 5l7 7-7 7"/>'),
    eye: I('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>'),
    off: I('<path d="M4 4l16 16M9.500 5.800A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a16 16 0 0 1-3 3.700M6 7.500A16 16 0 0 0 2.500 12S6 18.500 12 18.500a9 9 0 0 0 4-.9"/>'),
    check: I('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), pin: I('<path d="M12 21v-7M7 14h10l-2-4V4H9v6z"/>'), cloud: I('<path d="M7 18.500a4.500 4.500 0 0 1-.5-9 6 6 0 0 1 11.500 1.500 3.800 3.800 0 0 1-.5 7.500z"/>')
  };

  /* ---------- stato ---------- */
  // D = dati veri; S = quello che si sta guardando (D oppure una simulazione)
  let D = null, S = null, simId = null, undo = null, view = 'home', filter = 'all', past = false, shown = 24, sheets = [];
  let pref = { tema: 'cobalto', modo: 'auto', nascondi: false };
  try { pref = Object.assign(pref, JSON.parse(localStorage.getItem(PREF))); } catch (e) { /* prima apertura */ }
  try {
    const raw = localStorage.getItem(KEY); D = C.normalize(JSON.parse(raw));
    if (D && JSON.parse(raw).v === 1 && !localStorage.getItem(KEY + '.v1')) localStorage.setItem(KEY + '.v1', raw);
  } catch (e) { D = null; }
  const resolve = () => { const s = D && simId && D.sims.find(x => x.id === simId); if (!s) simId = null; S = s ? s.data : D; };
  resolve();

  const $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => [...(r || document).querySelectorAll(q)];
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const nowYm = () => C.toYm(new Date()), today = () => C.toDate(new Date());
  const mName = ym => MESI[C.parts(ym)[1] - 1], mShort = ym => mName(ym).slice(0, 3).toLowerCase();
  const dLong = d => C.parts(d)[2] + ' ' + mName(d).toLowerCase() + ' ' + C.parts(d)[0], dShort = d => C.parts(d)[2] + ' ' + mShort(d) + ' ' + C.parts(d)[0];
  const freq = it => { if (it.unit === 'x') return it.dates.length === 1 ? '1 data scelta' : it.dates.length + ' date scelte'; const k = it.unit === 'm' && it.every === 12 ? '1y' : it.every ? it.every + it.unit : '0m'; return FREQ[k] || `Ogni ${it.every} ${UNITS[it.unit][it.every === 1 ? 0 : 1]}`; };
  const tName = t => t.name || dShort(t.date);
  const mFull = ym => mName(ym) + ' ' + C.parts(ym)[0];
  const f0 = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 0, useGrouping: 'always' });
  const f2 = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' });
  const plain = n => (Number.isInteger(n) ? f0 : f2).format(n);
  const HID = '••••';
  const eur = (n, o) => { // importo con simbolo; o.sign mostra il +, o.r arrotonda all'euro
    if (pref.nascondi) return HID;
    const v = o && o.r ? Math.round(n) : n, s = v < 0 ? '−' : o && o.sign && v > 0 ? '+' : '';
    return s + plain(Math.abs(v)) + '\u00a0€';
  };
  const R = { r: true }, inField = n => (n == null ? '' : plain(n).replace('−', '-'));

  function store() { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch (e) { toast('⚠️ Memoria del browser non disponibile: dati non salvati'); return false; } }
  function commit(fn, msg) {
    undo = JSON.stringify(D);
    fn(); D.updatedAt = Date.now();
    const ok = store(); render(); sheets.forEach(s => s.refresh && s.refresh());
    if (ok && msg) toast(msg, true); else if (ok) $('#toast').className = '';
    Sync.touch();
  }
  let tt;
  function toast(msg, canUndo) {
    const t = $('#toast'), host = sheets.length ? sheets[sheets.length - 1].el : document.body; host.appendChild(t);
    t.innerHTML = `<span>${esc(msg)}</span>${canUndo && undo && undo !== 'null' ? '<button data-act="undo">Annulla</button>' : ''}`;
    t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => { t.className = ''; }, 5000);
  }
  function applyPref() {
    localStorage.setItem(PREF, JSON.stringify(pref));
    const d = document.documentElement; d.dataset.tema = pref.tema;
    const dark = pref.modo === 'scuro' || (pref.modo === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches);
    d.dataset.modo = dark ? 'scuro' : 'chiaro';
    $('meta[name=theme-color]').content = dark ? '#10152a' : '#eef1f8';
  }

  /* ---------- pannelli ---------- */
  function sheet(title, body, bind, opt) {
    const el = document.createElement('dialog'); el.className = 'sheet ' + ((opt && opt.cls) || '');
    const h = document.createElement('div'); h.className = 'sheet-in'; el.appendChild(h);
    const s = { el, close() { if (!el.isConnected) return; const t = $('#toast'); if (el.contains(t)) document.body.appendChild(t); sheets = sheets.filter(x => x !== s); el.close(); el.remove(); if (opt && opt.onClose) opt.onClose(); } };
    const draw = () => {
      const c = typeof body === 'function' ? body() : body; if (c == null) return s.close();
      h.innerHTML = `<header class="sheet-h"><h2>${typeof title === 'function' ? title() : title}</h2><button class="tondo" data-x aria-label="Chiudi">${IC.x}</button></header>${c}`;
      $('[data-x]', h).onclick = s.close; if (bind) bind(h, s);
    };
    if (opt && opt.live) s.refresh = draw;
    document.body.appendChild(el); sheets.push(s); draw();
    el.addEventListener('cancel', e => { e.preventDefault(); s.close(); });
    el.addEventListener('mousedown', e => { if (e.target === el) s.close(); });
    el.showModal(); return s;
  }
  const field = (label, html, hint) => `<label class="campo"><span>${label}</span>${html}${hint ? `<small>${hint}</small>` : ''}</label>`;
  const money = (attr, v, ph) => `<span class="euro"><input ${attr} type="text" inputmode="decimal" autocomplete="off" value="${inField(v)}" placeholder="${ph || '0'}"><i>€</i></span>`;
  const bad = (inp, msg) => { inp.closest('.euro,.campo').classList.add('err'); inp.focus(); toast(msg); };
  // legge un importo: undefined = errore già segnalato
  function readMoney(inp, o) {
    const v = C.parseAmount(inp.value);
    if (v == null && inp.value.trim() === '' && o && o.empty !== undefined) return o.empty;
    if (v == null || (o && o.min != null && v < o.min)) { bad(inp, 'Scrivi un importo valido, per esempio 1.250,50'); return undefined; }
    return v;
  }
  const dateIn = (name, v, attr) => `<input type="date" name="${name}" value="${v || ''}" min="1990-01-01" max="2099-12-31" ${attr || ''}>`;
  const readDate = (inp, o) => { if (!inp.value && !inp.validity.badInput && o && o.empty !== undefined) return o.empty; if (!C.isDate(inp.value)) { bad(inp, 'Scegli una data valida'); return undefined; } return inp.value; };
  const chip = (it, cls) => `<span class="emo ${cls || ''}">${esc(it.icon)}</span>`;

  /* ---------- struttura ---------- */
  const NAV = [['home', 'Home', IC.home], ['mesi', 'Mesi', IC.mesi], ['voci', 'Voci', IC.voci], ['simula', 'Simula', IC.sim]];
  function render() {
    if (!S) return onboarding();
    const app = $('#app'), y = scrollY, nav = ([k, l, i]) => `<button data-act="nav" data-v="${k}" ${view === k ? 'aria-current="page"' : ''}>${i}<span>${l}</span></button>`;
    const st = Sync.status.state;
    app.className = 'shell';
    app.innerHTML = `<aside class="lato"><div class="marchio"><img src="icone/icona.svg" alt="" width="38" height="38"><b>Avanzo</b></div>
      <nav aria-label="Principale">${NAV.map(nav).join('')}${nav(['imp', 'Impostazioni', IC.imp])}</nav>
      <button class="btn pieno" data-act="add">${IC.plus} Nuova voce</button></aside>
      <main><header class="testa"><div><h1>${{ home: 'Ciao!', mesi: 'Mese per mese', voci: 'Entrate e uscite', simula: 'E se…?', imp: 'Impostazioni' }[view]}</h1><p>${sub()}</p></div>
      <div class="testa-b">${Sync.on ? `<button class="tondo sync-${st}" data-act="sync-now" aria-label="Sincronizza adesso">${IC.cloud}</button>` : ''}
      <button class="tondo" data-act="hide" aria-label="${pref.nascondi ? 'Mostra' : 'Nascondi'} gli importi">${pref.nascondi ? IC.off : IC.eye}</button>
      <button class="tondo solo-tel" data-act="nav" data-v="imp" aria-label="Impostazioni">${IC.imp}</button></div></header>
      <div id="vista">${simBar()}${{ home: vHome, mesi: vMesi, voci: vVoci, simula: vSimula, imp: vImp }[view]()}</div></main>
      <nav class="barra" aria-label="Principale">${NAV.slice(0, 2).map(nav).join('')}<button class="fab" data-act="add" aria-label="Nuova voce">${IC.plus}</button>${NAV.slice(2).map(nav).join('')}</nav>`;
    charts(); scrollTo(0, y);
  }
  function sub() {
    if (view === 'home') return `Mese in corso: ${mFull(S.month).toLowerCase()}`;
    if (view === 'mesi') return past ? 'Lo svago speso, ricavato dai saldi: niente scontrini' : 'Tocca un mese per cambiarlo';
    if (view === 'voci') return 'Tutto ciò che sai già di incassare e di pagare';
    if (view === 'simula') return 'Prova qualsiasi idea: i tuoi dati veri non cambiano';
    return 'Aspetto, conti, dispositivi e copie di sicurezza';
  }

  /* ---------- home ---------- */
  const picks = () => { const f = C.targetOf(S), L = S.targets.filter(t => C.ymOf(t.date) >= S.month).sort((x, y) => (x.date < y.date ? -1 : 1)); if (!L.length) L.push(f);
    return `<div class="seg scorre" role="group" aria-label="Traguardo">${L.map(t => `<button data-act="target" data-id="${esc(t.id || '')}" aria-pressed="${t.id === f.id}">${esc(tName(t))}</button>`).join('')}<button data-act="new-target" aria-label="Nuovo traguardo">${IC.plus}</button></div>`; };
  function vHome() {
    const f = C.forecast(S), m = C.parts(S.month)[1], late = !simId && C.diff(S.month, nowYm()) > 0, fine = dLong(f.end);
    const cur = f.months[0], hasGoal = f.goal != null, neg = hasGoal && f.monthly < 0;
    const days = Math.max(1, C.dayNo(f.end) - C.dayNo(today()) + 1);
    const pct = hasGoal && f.projected > 0 ? Math.max(0, Math.min(1, f.goal / f.projected)) : 0;
    const hero = !hasGoal
      ? `<p class="h-l">Il ${fine}, senza spese di svago, avresti</p><p class="h-n">${eur(f.projected, R)}</p><button class="btn chiaro" data-act="goal">🎯 Scegli quanto vuoi avere</button>`
      : neg
        ? `<p class="h-l">Per arrivare al tuo obiettivo mancano</p><p class="h-n">${eur(-f.monthly, R)}<small>al mese</small></p><p class="h-s">Abbassa l'obiettivo o rivedi qualche uscita.</p>`
        : `<p class="h-l">Per lo svago puoi spendere</p><p class="h-n" data-count="${f.monthly}">${eur(f.monthly, R)}<small>al mese</small></p><p class="h-s">${days >= 14 ? `circa ${eur(f.residual / days * 7, R)} a settimana, ` : ''}fino al ${fine}</p>`;
    const next = f.months.flatMap(x => x.lines.filter(l => !(l.item.unit === 'm' && l.item.every === 1)).flatMap(l => l.occ.filter(o => !o.settled && !o.after).map(o => ({ ...o, item: l.item, ym: x.ym })))).sort((x, y) => (x.date < y.date ? -1 : 1)).filter((x, i, L) => L.findIndex(y => y.item === x.item) === i).slice(0, 5);
    const led = (ic, l, v, act, cls) => `<${act ? `button data-act="${act}"` : 'div'} class="riga ${cls || ''}"><span class="emo">${ic}</span><span class="cresci">${l}</span><b class="num">${v}</b>${act ? IC.next : ''}</${act ? 'button' : 'div'}>`;
    return `${late ? `<section class="avviso"><span class="emo grande">🗓️</span><div class="cresci"><b>È iniziato ${mName(nowYm()).toLowerCase()}!</b><p>Aggiorna i saldi per far scorrere il mese e ricalcolare il budget.</p></div><button class="btn pieno" data-act="balances">Aggiorna i saldi</button></section>` : ''}
    <div class="griglia"><div class="col">
      <section class="eroe" style="--cielo:${Scenari.sky(m)}">${Scenari.scene(m)}<div class="eroe-t">${picks()}${hero}</div></section>
      <section class="carta conto-tuo"><div class="carta-h"><h2>Da dove viene il numero</h2></div><div class="lista">
        ${led('💰', 'Quello che hai oggi', eur(f.now, R))}
        ${led('📥', 'Entrate certe in arrivo', eur(f.income, { r: 1, sign: 1 }), 'go-in')}
        ${led('📤', 'Uscite certe', eur(-f.expense, R), 'go-out')}
        ${led('🏁', `Previsto al ${dShort(f.end)} <small>senza svago</small>`, eur(f.projected, R), '', 'somma')}
        ${hasGoal ? led('🎯', f.target.name ? `Per «${esc(f.target.name)}»` : 'Quanto vuoi avere', eur(-f.goal, R), 'goal') + led('🎉', `Per lo svago <small>${f.months.length === 1 ? 'questo mese' : 'in ' + f.months.length + ' mesi'}</small>`, eur(f.residual, R), '', 'somma') : led('🎯', 'Il tuo traguardo', 'da scegliere', 'goal')}
        </div>${hasGoal && !neg ? `<div class="metro" role="img" aria-label="${Math.round(pct * 100)}% va all'obiettivo, il resto allo svago"><i style="width:${pct * 100}%"></i><i></i></div><div class="metro-l"><span>🎯 Obiettivo ${Math.round(pct * 100)}%</span><span>Svago ${100 - Math.round(pct * 100)}% 🎉</span></div>` : ''}
        ${f.unassigned ? `<p class="nota">Tutti i mesi hanno un budget fisso: ${f.unassigned > 0 ? 'restano da assegnare' : 'hai assegnato in più'} ${eur(Math.abs(f.unassigned))}.</p>` : ''}</section></div>
      <div class="col">
      <section class="carta conti"><div class="carta-h"><h2>Oggi hai</h2><b class="tot num">${eur(f.now)}</b></div>
        <div class="lista">${S.accounts.map(a => `<button class="riga" data-act="account" data-id="${esc(a.id)}">${chip(a)}<span class="cresci">${esc(a.name)}</span><b class="num">${eur(a.balance)}</b></button>`).join('') || '<p class="vuoto">Aggiungi il primo conto dalle impostazioni.</p>'}</div>
        ${simId ? '' : '<button class="btn tenue" data-act="balances">Aggiorna i saldi</button>'}<p class="nota">Saldi al ${S.balancesAt ? dLong(S.balancesAt) : '–'}</p></section>
      <section class="carta"><div class="carta-h"><h2>In arrivo</h2></div><div class="lista">${next.map(l => `<button class="riga" data-act="line" data-id="${esc(l.item.id)}" data-ym="${l.ym}">${chip(l.item, l.item.kind)}<span class="cresci">${esc(l.item.name)}<small>${l.item.noDay ? mFull(l.ym) : dLong(l.date)}</small></span><b class="num ${l.item.kind}">${eur(l.item.kind === 'in' ? l.amount : -l.amount, { sign: 1 })}</b></button>`).join('') || '<p class="vuoto">📭 Niente di particolare: solo le voci di ogni mese. Regali, visite e abbonamenti annuali compariranno qui.</p>'}</div>
        <button class="btn tenue" data-act="month" data-ym="${cur.ym}">Apri ${mName(cur.ym).toLowerCase()}</button></section>
      </div><section class="carta larga"><div class="carta-h"><h2>La strada fino al ${fine}</h2>${hasGoal ? '<div class="legenda"><span><i class="s1"></i>Senza svago</span><span><i class="s2"></i>Usando il budget</span></div>' : ''}</div>
        ${f.low ? `<p class="allerta">⚠️ Usando tutto il budget, a ${mName(f.low.ym).toLowerCase()} ${C.parts(f.low.ym)[0]} andresti sotto zero di ${eur(-f.low.budgetEnd, R)}: meglio spendere un po' meno prima.</p>` : ''}
        <div class="grafico" data-chart="road"></div></section>
    </div>`;
  }

  /* ---------- mesi ---------- */
  function vMesi() {
    const f = C.forecast(S), rest = f.months.length - shown, tab = `<div class="seg" role="group" aria-label="Periodo"><button data-act="past" data-p="" aria-pressed="${!past}">In arrivo</button><button data-act="past" data-p="1" aria-pressed="${past}">Passati</button></div>`;
    if (past) return `<div class="sopra">${tab}</div>` + vStorico();
    return `<div class="sopra fila">${tab}${picks()}</div><div class="mesi">${f.months.slice(0, shown).map((m, i) => `<button class="mese" data-act="month" data-ym="${m.ym}"><span class="mese-s" style="--cielo:${Scenari.sky(C.parts(m.ym)[1])}">${Scenari.scene(C.parts(m.ym)[1])}<b>${mName(m.ym)}<small>${m.ym === C.ymOf(f.end) && f.end !== C.lastDay(m.ym) ? 'fino al ' + dShort(f.end) : C.parts(m.ym)[0]}${i ? '' : ' · in corso'}</small></b></span>
      <span class="mese-c"><span class="mese-b"><small>${m.fixed ? 'Svago, fissato da te' : 'Budget svago'}</small><strong class="${m.budget < 0 ? 'out' : ''}">${m.budget == null ? '–' : eur(m.budget, R)}</strong>${m.fixed ? IC.pin : ''}</span>
      <span class="mini"><span>Entrate<b class="num in">${eur(m.inc, { r: 1, sign: 1 })}</b></span><span>Uscite<b class="num out">${eur(-m.out, R)}</b></span><span>A fine mese<b class="num">${eur(m.budgetEnd == null ? m.zeroEnd : m.budgetEnd, R)}</b></span></span></span></button>`).join('')}</div>${rest > 0 ? `<button class="btn tenue largo" data-act="more">Mostra altri mesi (${rest})</button>` : ''}`;
  }
  function sMonth(ym) {
    sheet(() => mFull(ym), () => {
      const f = C.forecast(S), m = f.months.find(x => x.ym === ym); if (!m) return null;
      const cur = ym === S.month;
      const grp = (k, t) => { const L = m.lines.filter(l => l.item.kind === k).flatMap(l => (cur ? l.occ.map(o => ({ ...l, ...o })) : [l])).sort((x, y) => (x.occ[0].date < y.occ[0].date ? -1 : 1)); return `<h3>${t}</h3><div class="lista">${L.map(l => `<div class="riga ${l.settled || l.after ? 'fatta' : ''}">${cur ? `<label class="spunta"><input type="checkbox" data-done="${esc(l.key)}" ${l.settled ? 'checked' : ''} aria-label="${esc(l.item.name)}: già nel saldo">${IC.check}</label>` : chip(l.item, k)}<button class="cresci" data-act="line" data-id="${esc(l.item.id)}" data-ym="${ym}"><span class="cresci">${esc(l.item.name)}<small>${[l.item.noDay ? '' : cur ? dShort(l.date) : l.occ.length > 1 ? l.occ.length + ' volte: ' + l.occ.map(o => C.parts(o.date)[2]).join(', ') + ' ' + mShort(ym) : dShort(l.occ[0].date), l.changed ? (l.each === 0 ? 'saltata' : 'modificata') : '', l.after ? 'dopo il traguardo' : ''].filter(Boolean).join(' · ')}</small></span><b class="num ${k}">${eur(k === 'in' ? l.amount : -l.amount, { sign: 1 })}</b>${IC.next}</button></div>`).join('') || '<p class="vuoto">Nessuna voce.</p>'}</div>`; };
      return `<div class="testata" style="--cielo:${Scenari.sky(C.parts(ym)[1])}">${Scenari.scene(C.parts(ym)[1])}<div><small>Budget svago</small><b>${m.budget == null ? '–' : eur(m.budget, R)}</b></div></div>
      ${cur ? '<p class="nota forte">✅ Spunta ciò che è già passato dal conto: non verrà contato una seconda volta.</p>' : ''}
      ${grp('in', 'Entrate')}${grp('out', 'Uscite')}
      <div class="due"><button class="btn tenue" data-extra="in">${IC.plus} Entrata extra</button><button class="btn tenue" data-extra="out">${IC.plus} Uscita extra</button></div>
      ${f.goal != null ? `<h3>Budget svago di questo mese</h3><form class="inriga" data-fix>${money('name="fix" aria-label="Budget fisso"', S.budgetFix[ym], 'Automatico')}<button class="btn pieno">Fissa</button>${m.fixed ? '<button type="button" class="btn tenue" data-auto>Torna automatico</button>' : ''}</form><p class="nota">Vacanze ad agosto? Fissa qui una cifra: il resto si ridivide da solo sugli altri mesi.</p>` : ''}
      <div class="saldo-f"><span>Saldo previsto a fine mese</span><b class="num">${eur(m.budgetEnd == null ? m.zeroEnd : m.budgetEnd)}</b></div>`;
    }, h => {
      $$('[data-done]', h).forEach(c => { c.onchange = () => commit(() => { const d = S.settled[ym] = S.settled[ym] || {}; const k = c.dataset.done, base = k.replace(/@\d+$/, ''); if (k !== base && d[base]) { delete d[base]; $$('[data-done]', h).forEach(x => { if (x !== c && x.dataset.done.startsWith(base + '@')) d[x.dataset.done] = true; }); } if (c.checked) d[k] = true; else delete d[k]; }); });
      $$('[data-extra]', h).forEach(b => { b.onclick = () => sItem(null, { kind: b.dataset.extra, every: 0, start: ym === nowYm() ? today() : ym + '-01' }); });
      const fx = $('[data-fix]', h);
      if (fx) fx.onsubmit = e => { e.preventDefault(); const v = readMoney(fx.fix, { min: 0 }); if (v !== undefined) commit(() => { S.budgetFix[ym] = v; }, `Budget di ${mName(ym).toLowerCase()} fissato`); };
      const au = $('[data-auto]', h); if (au) au.onclick = () => commit(() => { delete S.budgetFix[ym]; }, 'Budget di nuovo automatico');
    }, { live: true });
  }
  /* modifica di una voce in un singolo mese o da lì in avanti */
  function sLine(id, ym) {
    const it = S.items.find(i => i.id === id); if (!it) return;
    if (!it.every) return sItem(it);
    const n = C.occurrences(it, ym).length, has = it.overrides[ym] != null;
    sheet(`${esc(it.icon)} ${esc(it.name)}`, `<form><p class="nota">Di solito: <b>${eur(C.baseAmount(it, ym))}</b> · ${freq(it).toLowerCase()}</p>
      ${field(n > 1 ? `Importo per ognuna delle ${n} volte` : 'Importo di ' + mFull(ym).toLowerCase(), money('name="amt"', C.amountFor(it, ym)))}
      <div class="scelte"><label><input type="radio" name="how" value="one" checked><span><b>Solo questo mese</b><small>Un extra o un'eccezione</small></span></label><label><input type="radio" name="how" value="on"><span><b>Da questo mese in poi</b><small>Aumento di stipendio, nuovo prezzo…</small></span></label></div>
      <button class="btn pieno largo">Salva</button>
      <div class="due">${has ? '<button type="button" class="btn tenue" data-reset>Ripristina</button>' : '<button type="button" class="btn tenue" data-skip>Salta questo mese</button>'}<button type="button" class="btn tenue" data-edit>Modifica la voce</button></div>${n === 1 ? `<h3>Cade in un altro giorno?</h3><div class="inriga">${dateIn('move', C.occurrences(it, ym)[0], 'aria-label="Nuova data" class="elastico"')}<button type="button" class="btn tenue" data-move>Sposta</button></div><p class="nota">Solo questa volta: le altre date non cambiano.</p>` : ''}</form>`, (h, s) => {
      const fm = $('form', h); fm.amt.select && setTimeout(() => fm.amt.select(), 60);
      fm.onsubmit = e => {
        e.preventDefault(); const v = readMoney(fm.amt, { min: 0 }); if (v === undefined) return;
        commit(() => {
          if (fm.how.value === 'one') { if (v === C.baseAmount(it, ym)) delete it.overrides[ym]; else it.overrides[ym] = v; }
          else { it.steps = it.steps.filter(x => x.from !== ym); it.steps.push({ from: ym, amount: v }); delete it.overrides[ym]; }
        }, 'Importo aggiornato'); s.close();
      };
      const sk = $('[data-skip]', h), rs = $('[data-reset]', h);
      if (sk) sk.onclick = () => { commit(() => { it.overrides[ym] = 0; }, `Saltata a ${mName(ym).toLowerCase()}`); s.close(); };
      if (rs) rs.onclick = () => { commit(() => { delete it.overrides[ym]; }, 'Importo ripristinato'); s.close(); };
      const mv = $('[data-move]', h); if (mv) mv.onclick = () => { const d = readDate(fm.move); if (!d) return; commit(() => { S.items.push(Object.assign(blank(), { id: uid(), name: it.name, icon: it.icon, kind: it.kind, amount: C.amountFor(it, ym), every: 0, start: d })); it.overrides[ym] = 0; }, `${it.name}: spostata al ${dShort(d)}`); s.close(); };
      $('[data-edit]', h).onclick = () => { s.close(); sItem(it); };
    });
  }

  /* ---------- voci ---------- */
  function vVoci() {
    const f = C.forecast(S), when = 'fino al ' + dShort(f.end);
    const info = it => { const L = f.months.flatMap(m => m.lines.filter(l => l.item === it)), o = L.flatMap(l => l.occ).find(x => !x.settled && !x.after); return { next: o && o.date, tot: C.sum(L.map(l => l.open)) }; };
    const items = S.items.filter(i => filter === 'all' || i.kind === filter);
    const G = [['Ogni mese', i => i.every === 1 && i.unit === 'm'], ['Altre ricorrenze', i => i.every && !(i.every === 1 && i.unit === 'm')], ['Una volta sola', i => !i.every]];
    return `<div class="tessere"><div class="tessera in"><span class="emo">📥</span><small>Entrate ${when}</small><b>${eur(f.income, R)}</b></div><div class="tessera out"><span class="emo">📤</span><small>Uscite certe ${when}</small><b>${eur(f.expense, R)}</b></div></div>
    <div class="sopra"><div class="seg" role="group" aria-label="Filtro">${[['all', 'Tutte'], ['in', 'Entrate'], ['out', 'Uscite']].map(([k, l]) => `<button data-act="filter" data-f="${k}" aria-pressed="${filter === k}">${l}</button>`).join('')}</div></div>
    ${items.length ? G.map(([t, fn]) => { const L = items.filter(fn).sort((a, b) => (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : b.amount - a.amount)); return L.length ? `<section class="carta"><div class="carta-h"><h2>${t}</h2></div><div class="lista">${L.map(it => { const x = info(it), ref = x.next ? C.ymOf(x.next) : S.month; return `<button class="riga" data-act="item" data-id="${esc(it.id)}">${chip(it, it.kind)}<span class="cresci">${esc(it.name)}<small>${it.every === 1 && it.unit === 'm' && x.next && !it.noDay ? ['il ' + C.parts(it.start)[2] + ' di ogni mese', it.end ? 'termina il ' + dShort(it.end) : ''].filter(Boolean).join(' · ') : [it.every ? freq(it).toLowerCase() : '', x.next ? (it.every ? (it.noDay ? '' : 'prossima ') : '') + (it.noDay ? (it.every === 1 && it.unit === 'm' ? '' : mFull(x.next).toLowerCase()) : dShort(x.next)) : 'niente ' + when, it.end ? 'termina il ' + dShort(it.end) : ''].filter(Boolean).join(' · ')}</small></span><span class="destra"><b class="num ${it.kind}">${eur((it.kind === 'in' ? 1 : -1) * (it.every ? C.baseAmount(it, ref) : it.amount), { sign: 1 })}</b>${it.every ? `<small class="num">${eur(x.tot, R)} in tutto</small>` : ''}</span></button>`; }).join('')}</div></section>` : ''; }).join('') : `<section class="carta vuoto-g"><span>🌱</span><h2>Ancora nessuna voce</h2><p>Comincia dallo stipendio, poi benzina, abbonamenti, regali di Natale…</p><button class="btn pieno" data-act="add">${IC.plus} Aggiungi la prima</button></section>`}`;
  }
  const blank = () => ({ name: '', icon: '', kind: 'out', every: 1, unit: 'm', start: today(), end: null, dates: [], noDay: false, amount: null, overrides: {}, steps: [] });
  function sItem(it, preset) {
    const n = it || Object.assign(blank(), preset), sm = C.ymOf(n.start), ref = sm > S.month ? sm : S.month;
    const shown = it && it.every ? C.baseAmount(it, ref) : n.amount;
    let k0 = n.unit === 'x' ? 'x' : !n.every ? '0m' : n.unit === 'm' && n.every === 12 ? '1y' : n.every + n.unit; if (!FREQ[k0]) k0 = 'c';
    const dRow = v => `<div class="inriga riga-d">${dateIn('dx', v, 'aria-label="Data" class="elastico"')}<button type="button" class="tondo" data-dx aria-label="Togli la data">${IC.x}</button></div>`;
    const changes = it ? [...Object.entries(it.overrides).filter(([m]) => m >= S.month).map(([m, a]) => ['o', m, a, `Solo ${mFull(m).toLowerCase()}`]), ...it.steps.filter(s => s.from > ref).map(s => ['s', s.from, s.amount, `Da ${mFull(s.from).toLowerCase()}`])].sort((a, b) => (a[1] < b[1] ? -1 : 1)) : [];
    sheet(it ? 'Modifica voce' : 'Nuova voce', `<form>
      <div class="tipo"><label class="in"><input type="radio" name="kind" value="in" ${n.kind === 'in' ? 'checked' : ''}><span>📥 Entrata</span></label><label class="out"><input type="radio" name="kind" value="out" ${n.kind === 'out' ? 'checked' : ''}><span>📤 Uscita</span></label></div>
      <div class="nome"><button type="button" class="emo grande" data-emo aria-label="Scegli il simbolo">${esc(n.icon || '✨')}</button>${field('Nome', `<input name="name" maxlength="40" autocomplete="off" value="${esc(n.name)}" placeholder="Es. nutrizionista">`)}</div>
      <div class="emos" hidden>${EMOJI.map(e => `<button type="button">${e}</button>`).join('')}</div>
      ${field('Importo ogni volta', money('name="amt"', shown))}
      ${field('Ogni quanto', `<select name="every">${Object.entries(FREQ).sort((x, y) => (x[0] === '1m' ? -1 : y[0] === '1m' ? 1 : 0)).map(([k, l]) => `<option value="${k}" ${k0 === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
      <div class="due" data-cu>${field('Ogni', `<input name="num" type="number" min="1" max="999" inputmode="numeric" value="${n.every || 1}">`)}${field('&nbsp;', `<select name="unit" aria-label="Unità">${Object.entries(UNITS).map(([k, l]) => `<option value="${k}" ${n.unit === k ? 'selected' : ''}>${l[1]}</option>`).join('')}</select>`)}</div>
      <div data-list><span class="et-c">Le date</span><div data-rows>${(n.dates.length ? n.dates : [n.start]).map(dRow).join('')}</div><button type="button" class="btn tenue largo" data-add>${IC.plus} Aggiungi una data</button></div>
      <div class="due" data-se>${field('<span data-sl></span>', dateIn('start', n.start))}<div data-end>${field('Fino al <small class="in-l">(facoltativo)</small>', dateIn('end', n.end))}</div></div>
      ${changes.length ? `<h3>Eccezioni già inserite</h3><div class="lista">${changes.map(c => `<div class="riga"><span class="cresci">${c[3]}</span><b class="num">${eur(c[2])}</b><button type="button" class="tondo" data-rm="${c[0]}|${c[1]}" aria-label="Togli">${IC.x}</button></div>`).join('')}</div>` : ''}
      <button class="btn pieno largo">${it ? 'Salva' : 'Aggiungi'}</button>${it ? '<button type="button" class="btn pericolo largo" data-del>Elimina la voce</button><button type="button" class="btn tenue largo" data-dup>Duplica</button>' : ''}</form>`, (h, s) => {
      const fm = $('form', h), em = $('[data-emo]', h), box = $('.emos', h); let icon = n.icon;
      const upd = () => { const k = fm.every.value; $('[data-sl]', h).textContent = k === '0m' ? 'Quando' : 'Prima volta'; $('[data-end]', h).hidden = k === '0m'; $('[data-cu]', h).hidden = k !== 'c'; $('[data-list]', h).hidden = k !== 'x'; $('[data-se]', h).hidden = k === 'x'; };
      upd(); fm.every.onchange = upd;
      const rows = $('[data-rows]', h), wire = () => $$('[data-dx]', rows).forEach(b => { b.onclick = () => b.closest('.riga-d').remove(); }); wire();
      $('[data-add]', h).onclick = () => { const L = $$('[name=dx]', rows), last = L.length && L[L.length - 1].value; rows.insertAdjacentHTML('beforeend', dRow(C.isDate(last) ? C.addMonths(last, 1) : today())); wire(); };
      const dup = $('[data-dup]', h); if (dup) dup.onclick = () => { s.close(); sItem(null, { ...JSON.parse(JSON.stringify(it)), id: undefined, name: it.name + ' (copia)', amount: shown, overrides: {}, steps: [] }); };
      em.onclick = () => { box.hidden = !box.hidden; };
      $$('button', box).forEach(b => { b.onclick = () => { icon = em.textContent = b.textContent; box.hidden = true; }; });
      fm.name.oninput = () => { if (!icon) em.textContent = guess(fm.name.value) || '✨'; };
      $$('[data-rm]', h).forEach(b => { b.onclick = () => { const [t, m] = b.dataset.rm.split('|'); commit(() => { if (t === 'o') delete it.overrides[m]; else it.steps = it.steps.filter(x => x.from !== m); }, 'Eccezione tolta'); b.closest('.riga').remove(); }; });
      const del = $('[data-del]', h); if (del) del.onclick = () => { commit(() => { S.items = S.items.filter(i => i.id !== it.id); }, `${it.name} eliminata`); s.close(); };
      fm.onsubmit = e => {
        e.preventDefault(); const name = fm.name.value.trim(); if (!name) return bad(fm.name, 'Dai un nome alla voce');
        const v = readMoney(fm.amt, { min: 0 }); if (v === undefined) return;
        const k = fm.every.value; let every, unit, start, end = null, dates = [];
        if (k === 'x') {
          for (const i of $$('[name=dx]', rows)) { const d = readDate(i); if (!d) return; dates.push(d); }
          dates = [...new Set(dates)].sort(); if (!dates.length) return toast('Aggiungi almeno una data'); every = 1; unit = 'x'; start = dates[0];
        } else {
          start = readDate(fm.start); if (!start) return;
          if (k === 'c') { every = +fm.num.value; unit = fm.unit.value; if (!(every >= 1 && every <= 999 && every % 1 === 0)) return bad(fm.num, 'Scrivi un numero intero da 1 a 999'); } else { every = parseInt(k, 10); unit = k.slice(-1); }
          if (every) { end = readDate(fm.end, { empty: null }); if (end === undefined) return; if (end && end < start) return bad(fm.end, 'La fine viene prima dell\'inizio'); }
        }
        commit(() => {
          const t = it || { id: uid(), overrides: {}, steps: [] };
          if (it && (it.every !== every || it.unit !== unit || it.start !== start)) t.noDay = false;
          Object.assign(t, { name, icon: icon || em.textContent, kind: fm.kind.value, every, unit, start, end, dates, noDay: !!t.noDay });
          if (!it || v !== shown) { t.amount = v; t.steps = t.steps.filter(x => x.from > ref); }
          if (!every) { t.amount = v; t.steps = []; t.overrides = {}; }
          if (!it) S.items.push(t);
        }, it ? 'Voce salvata' : `${name} aggiunta`); s.close();
      };
    });
  }
  const HINT = [[/stipend|busta|lavor/, '💼'], [/tredic|premio|bonus/, '💶'], [/natal/, '🎄'], [/complean/, '🎂'], [/regal/, '🎁'], [/benz|diesel|carbur/, '⛽'], [/affitt|mutuo|casa|condom/, '🏠'], [/spesa|super/, '🛒'], [/nutriz|diet/, '🥗'], [/palest|gym/, '🏋️'], [/netfl|film|cinema|disney|prime/, '🎬'], [/spotif|music/, '🎵'], [/telef|cellul|sim/, '📱'], [/assic/, '🛡️'], [/bollo|tasse|f24|imu|tari/, '🏛️'], [/luce|elettr/, '💡'], [/gas|riscald/, '🔥'], [/acqua/, '💧'], [/internet|fibra|wifi/, '🌐'], [/dentis/, '🦷'], [/medic|visita/, '🩺'], [/auto|macchin|tagliando/, '🚗'], [/treno|abbonamento mezzi/, '🚆'], [/capell|barb|parruc/, '💇'], [/viagg|vacanz/, '✈️'], [/cane/, '🐶'], [/gatto/, '🐱'], [/abbonam/, '💳']];
  const guess = n => { const x = HINT.find(([r]) => r.test(n.toLowerCase())); return x && x[1]; };

  /* ---------- saldi e cambio mese ---------- */
  function sBalances() {
    const real = nowYm(), max = C.lastDay(C.add(S.month > real ? S.month : real, 1)), min = S.month + '-01';
    let day = today() < min ? min : today(), ym = C.ymOf(day);
    sheet('Aggiorna i saldi', `<form>${field('Saldi al giorno', dateIn('day', day), 'Se la data è in un mese nuovo, l\'app passa a quel mese.')}
      <div class="lista saldi">${S.accounts.map(a => `<label class="riga">${chip(a)}<span class="cresci">${esc(a.name)}</span>${money(`data-acc="${esc(a.id)}"`, a.balance)}</label>`).join('')}</div>
      <div class="saldo-f"><span>Totale</span><b class="num" data-tot></b></div><div data-check></div>
      <button class="btn pieno largo" data-save></button></form>`, (h, s) => {
      const fm = $('form', h), tot = () => { $('[data-tot]', h).textContent = eur(C.sum($$('[data-acc]', h).map(i => C.parseAmount(i.value) || 0))); };
      const draw = () => {
        const L = C.monthLines(S, ym).flatMap(l => l.occ.map(o => ({ ...o, item: l.item, on: o.settled || (!l.item.noDay && o.date <= day && (ym > S.month || o.date > (S.balancesAt || ''))) }))).sort((x, y) => (x.date < y.date ? -1 : 1));
        $('[data-check]', h).innerHTML = L.length ? `<h3>Cosa è già passato a ${mName(ym).toLowerCase()}?</h3><p class="nota">Controlla le spunte: segna ciò che questi saldi comprendono già.</p><div class="lista">${L.map(l => `<label class="riga"><span class="spunta"><input type="checkbox" value="${esc(l.key)}" ${l.on ? 'checked' : ''}>${IC.check}</span><span class="cresci">${esc(l.item.icon)} ${esc(l.item.name)}${l.item.noDay ? '' : `<small>${dShort(l.date)}</small>`}</span><b class="num ${l.item.kind}">${eur(l.item.kind === 'in' ? l.amount : -l.amount, { sign: 1 })}</b></label>`).join('')}</div>` : '';
        $('[data-save]', h).textContent = ym > S.month ? `Passa a ${mFull(ym).toLowerCase()}` : 'Salva i saldi';
      };
      fm.day.onchange = () => { if (C.isDate(fm.day.value) && fm.day.value >= min) { day = fm.day.value; ym = C.ymOf(day); draw(); } };
      fm.oninput = tot; $$('[data-acc]', h).forEach(i => { i.onfocus = () => i.select(); }); tot(); draw();
      fm.onsubmit = e => {
        e.preventDefault(); const bal = {}, dd = readDate(fm.day); if (!dd) return;
        if (dd < min || dd > max) return bad(fm.day, `Scegli una data tra il ${dShort(min)} e il ${dShort(max)}`);
        for (const i of $$('[data-acc]', h)) { const v = readMoney(i, { empty: 0 }); if (v === undefined) return; bal[i.dataset.acc] = v; }
        const moved = ym > S.month, ids = $$('[data-check] input:checked', h).map(c => c.value);
        commit(() => { D = S = C.rollover(D, dd, bal, ids); }, moved ? null : 'Saldi aggiornati');
        s.close(); if (moved) sClosed();
      };
    });
  }
  function sClosed() {
    const x = S.history[S.history.length - 1], ok = x.spent != null && x.budget != null && x.spent <= x.budget;
    const name = x.from === x.to ? mName(x.to) : `${mName(x.from)} – ${mName(x.to).toLowerCase()}`;
    sheet(`${name}: fatto!`, `<div class="festa">${Scenari.scene(C.parts(S.month)[1])}<span>${x.goal != null ? (x.total >= x.goal ? '🏆' : '📌') : ok ? '🎉' : '👋'}</span></div><div class="centro">
      ${x.spent != null ? `<p>Per lo svago hai speso</p><p class="grosso">${eur(x.spent, R)}</p>${x.budget != null ? `<p>${ok ? `${eur(x.budget - x.spent, R)} in meno del budget: restano a te.` : `${eur(x.spent - x.budget, R)} oltre il budget: li ho già ridistribuiti sui prossimi mesi.`}</p>` : ''}` : '<p>Da questo mese in poi ti dirò anche quanto hai speso per lo svago, senza segnare nulla.</p>'}
      ${x.goal != null ? `<p class="nota forte">${x.total >= x.goal ? `Obiettivo ${C.parts(x.to)[0]} raggiunto: ${eur(x.total, R)} su ${eur(x.goal, R)}.` : `Anno chiuso con ${eur(x.total, R)} su ${eur(x.goal, R)} previsti.`}</p>` : ''}</div>
      <button class="btn pieno largo" data-ok>${C.targetOf(S).amount == null ? '🎯 Scegli il prossimo traguardo' : `Vai a ${mName(S.month).toLowerCase()}`}</button><button class="btn tenue largo" data-act="export">💾 Salva una copia dei dati</button>`, (h, s) => { $('[data-ok]', h).onclick = () => { s.close(); if (C.targetOf(S).amount == null) sGoal(); }; });
  }

  /* ---------- obiettivo ---------- */
  function quick() { const t = today(), y = C.parts(t)[0]; return [['Fine anno', y + '-12-31'], ['Fine ' + (y + 1), (y + 1) + '-12-31'], ['Tra 6 mesi', C.addMonths(t, 6)], ['Tra un anno', C.addMonths(t, 12)]]; }
  const quickRow = () => `<div class="rapide">${quick().map(([l, d]) => `<button type="button" data-q="${d}">${l}</button>`).join('')}</div>`;
  function sGoal(isNew) {
    const cur = C.targetOf(S), t = isNew ? { id: null, name: '', date: C.addMonths(today(), 6), amount: null } : cur;
    let f = C.forecast(S, { end: t.date }); const start = t.amount != null ? t.amount : Math.max(0, Math.round(f.projected * .7 / 100) * 100);
    sheet(isNew ? 'Nuovo traguardo' : 'Il tuo traguardo', `<form>${field('Entro quando', dateIn('date', t.date))}${quickRow()}
      ${field('Quanto vuoi avere quel giorno', money('name="goal"', start))}
      <input type="range" name="sl" min="0" step="10" aria-label="Quanto vuoi avere">
      <div class="scala"><span>0 €</span><span data-max></span></div>
      ${field('Budget svago al mese', money('name="bud"', 0), 'Puoi partire anche da qui: scrivi quanto vorresti spendere e calcolo la cifra finale.')}
      <p class="nota forte" data-msg></p>${field('Nome <small class="in-l">(facoltativo)</small>', `<input name="name" maxlength="40" autocomplete="off" value="${esc(t.name)}" placeholder="Es. vacanze, auto nuova">`)}
      <button class="btn pieno largo">Salva</button>${t.id ? '<button type="button" class="btn pericolo largo" data-del>Elimina il traguardo</button>' : ''}</form>`, (h, s) => {
      const fm = $('form', h); let g = start;
      const msg = () => { const b = C.forecast(S, { goal: g, end: f.end }).monthly; $('[data-msg]', h).textContent = b < 0 ? `😬 Così mancano ${eur(-b, R)} al mese.` : `🎉 Ti restano ${eur(b, R)} al mese per lo svago.`; return b; };
      const slide = () => { fm.sl.max = Math.max(100, Math.ceil(f.projected / 10) * 10, g); fm.sl.value = g; $('[data-max]', h).textContent = 'senza svago: ' + eur(f.projected, R); };
      const fromGoal = () => { slide(); fm.bud.value = inField(Math.round(msg())); };
      const setDate = () => { const d = fm.date.value; $$('[data-q]', h).forEach(b => b.setAttribute('aria-pressed', b.dataset.q === d)); if (C.isDate(d) && C.ymOf(d) >= S.month && d <= limit()) { f = C.forecast(S, { end: d }); fromGoal(); } };
      fm.date.onchange = setDate; $$('[data-q]', h).forEach(b => { b.onclick = () => { fm.date.value = b.dataset.q; setDate(); }; });
      fm.sl.oninput = () => { g = +fm.sl.value; fm.goal.value = inField(g); fm.bud.value = inField(Math.round(msg())); };
      fm.goal.oninput = () => { const v = C.parseAmount(fm.goal.value); if (v != null) { g = v; fromGoal(); } };
      fm.bud.oninput = () => { const b = C.parseAmount(fm.bud.value); if (b != null) { g = C.round(f.projected - f.fixedSum - b * f.free); fm.goal.value = inField(g); slide(); msg(); } };
      setDate();
      const del = $('[data-del]', h); if (del) del.onclick = () => { commit(() => { S.targets = S.targets.filter(x => x.id !== t.id); S.target = C.targetOf(S).id; }, 'Traguardo eliminato'); s.close(); };
      fm.onsubmit = e => {
        e.preventDefault(); const d = readDate(fm.date), v = d && readMoney(fm.goal); if (v === undefined) return;
        if (C.ymOf(d) < S.month) return bad(fm.date, 'Scegli una data futura'); if (d > limit()) return bad(fm.date, 'Al massimo 40 anni da oggi');
        commit(() => { let x = S.targets.find(y => y.id === t.id); if (!x) { x = { id: uid() }; S.targets.push(x); } Object.assign(x, { name: fm.name.value.trim(), date: d, amount: v }); S.target = x.id; }, 'Traguardo salvato'); s.close();
      };
    });
  }
  const limit = () => C.addMonths(today(), 480);

  /* ---------- simulazioni ---------- */
  const strip = d => { const x = JSON.parse(JSON.stringify(d)); delete x.sims; return C.normalize(x, true); };
  const live = s => C.normalize(C.merge(s.base, s.data, D), true);
  const delta = (n, m) => { const d = Math.round(n) - Math.round(m); return d ? `${eur(Math.abs(d), R)} ${d > 0 ? 'in più' : 'in meno'} al mese` : 'nessuna differenza al mese'; };
  function simBar() {
    if (!simId) return ''; const s = D.sims.find(x => x.id === simId), n = C.forecast(S).monthly, m = C.forecast(D).monthly;
    return `<section class="simb"><span class="emo">${esc(s.icon)}</span><div class="cresci"><b>Stai simulando: ${esc(s.name)}</b><p>${n == null || m == null ? 'Scegli un traguardo per confrontare il budget.' : `Svago ${eur(n, R)} al mese, ${delta(n, m)} rispetto a ora.`} Modifica pure tutto.</p></div><div class="simb-b"><button class="btn tenue" data-act="sim-exit">Esci</button><button class="btn pieno" data-act="sim-apply">Applica davvero</button></div></section>`;
  }
  const TPL = [['spesa', '🛍️', 'Una spesa grossa', 'Auto, viaggio, computer…'], ['rate', '🧾', 'Comprare a rate', 'Importo diviso in più mesi'], ['mese', '🔁', 'Qualcosa che cambia ogni mese', 'Aumento, affitto, abbonamento'], ['meta', '🎯', 'Un altro traguardo', 'Più soldi o un\'altra data'], ['libera', '🧪', 'Simulazione libera', 'Cambi tutto quello che vuoi']];
  function vSimula() {
    const m = C.forecast(D);
    return `<div class="modelli">${TPL.map(([k, i, t, d]) => `<button data-act="sim-new" data-k="${k}"><span class="emo grande">${i}</span><b>${t}</b><small>${d}</small></button>`).join('')}</div>
      <section class="carta"><div class="carta-h"><h2>Le tue simulazioni</h2></div><div class="lista"><div class="riga"><span class="emo">📍</span><span class="cresci">Situazione vera<small>traguardo ${esc(tName(m.target))}</small></span><b class="num">${m.monthly == null ? '–' : eur(m.monthly, R)}</b><span class="tondo vuotino"></span></div>
      ${D.sims.map(s => { const f = C.forecast(live(s)); return `<div class="riga"><button class="cresci" data-act="sim-open" data-id="${esc(s.id)}"><span class="emo">${esc(s.icon)}</span><span class="cresci">${esc(s.name)}<small>${f.monthly != null && m.monthly != null ? delta(f.monthly, m.monthly) : ''}${f.end !== m.end ? ' · fino al ' + dShort(f.end) : ''}</small></span><b class="num">${f.monthly == null ? '–' : eur(f.monthly, R)}</b></button><button class="tondo" data-act="sim-del" data-id="${esc(s.id)}" aria-label="Elimina ${esc(s.name)}">${IC.x}</button></div>`; }).join('') || '<p class="vuoto">Scegli un\'idea qui sopra: vedrai subito quanto ti resta al mese.</p>'}</div>
      <p class="nota">Il numero è il budget svago al mese. Le simulazioni seguono da sole i saldi e le voci vere quando li aggiorni.</p></section>`;
  }
  function newSim(name, icon, fn) {
    commit(() => { const base = strip(D), data = strip(D), s = { id: uid(), name, icon, base, data }; fn(data); D.sims.push(s); simId = s.id; S = data; view = 'home'; });
    scrollTo(0, 0);
  }
  function openSim(id) { const s = D.sims.find(x => x.id === id); s.data = live(s); s.base = strip(D); simId = id; resolve(); store(); view = 'home'; render(); scrollTo(0, 0); }
  function sSim(k) {
    if (simId) { simId = null; resolve(); render(); }
    const [, icon, title] = TPL.find(x => x[0] === k), name = p => field('Nome', `<input name="name" maxlength="40" autocomplete="off" placeholder="${p}">`);
    const body = { spesa: name('Es. viaggio in Giappone') + field('Quanto costa', money('name="amt"')) + field('Quando', dateIn('date', today())),
      rate: name('Es. divano') + field('Prezzo totale', money('name="amt"')) + `<div class="due">${field('Numero di rate', '<input name="num" type="number" inputmode="numeric" min="2" max="480" value="12">')}${field('Prima rata', dateIn('date', C.addMonths(today(), 1)))}</div>`,
      mese: `<div class="tipo"><label class="in"><input type="radio" name="kind" value="in"><span>📥 Entrata</span></label><label class="out"><input type="radio" name="kind" value="out" checked><span>📤 Uscita</span></label></div>` + name('Es. aumento di stipendio') + field('Quanto ogni mese', money('name="amt"')) + field('Dal', dateIn('date', C.add(S.month, 1) + '-01')),
      meta: name('Es. comprare casa'), libera: name('Es. cambio lavoro') + '<p class="nota forte">Ti porto in una copia dei tuoi dati: modifica voci, saldi, mesi e traguardi quanto vuoi. Quelli veri non cambiano finché non tocchi «Applica davvero».</p>' }[k];
    sheet(`${icon} ${title}`, `<form>${body}<button class="btn pieno largo">Vedi cosa succede</button></form>`, (h, s) => {
      const fm = $('form', h);
      fm.onsubmit = e => {
        e.preventDefault(); const nm = fm.name.value.trim() || title;
        if (k === 'libera') { s.close(); return newSim(nm, icon, () => {}); }
        if (k === 'meta') { s.close(); newSim(nm, icon, () => {}); return sGoal(); }
        const v = readMoney(fm.amt, { min: 0 }); if (v === undefined) return; const d = readDate(fm.date); if (!d) return;
        const it = Object.assign(blank(), { id: uid(), name: nm, icon: guess(nm) || icon, amount: v, start: d });
        if (k === 'spesa') it.every = 0; if (k === 'mese') it.kind = fm.kind.value;
        if (k === 'rate') { const n = +fm.num.value; if (!(n >= 2 && n <= 480 && n % 1 === 0)) return bad(fm.num, 'Scrivi quante rate, da 2 a 480'); it.amount = C.round(v / n); it.end = C.addMonths(d, n - 1); }
        s.close(); newSim(nm, it.icon, x => { x.items.push(it); });
        if (d > C.forecast(S).end) toast('La data è dopo il traguardo: per vederne l\'effetto sposta il traguardo più avanti');
      };
    });
  }

  /* ---------- storico ---------- */
  function vStorico() {
    const H = S.history;
    if (!H.length) return `<section class="carta vuoto-g"><div class="festa">${Scenari.scene(C.parts(S.month)[1])}<span>🌄</span></div><h2>Il primo capitolo si scrive a fine mese</h2><p>Quando aggiornerai i saldi di ${mFull(C.add(S.month, 1)).toLowerCase()}, qui vedrai come cambia il tuo totale. Dal mese dopo comparirà anche quanto hai speso per lo svago, calcolato per differenza.</p></section>`;
    const sp = H.filter(x => x.spent != null), n = C.sum(sp.map(x => C.diff(x.from, x.to) + 1));
    const nm = x => (x.from === x.to ? mFull(x.to) : `${mShort(x.from)}–${mShort(x.to)} ${C.parts(x.to)[0]}`);
    return `<div class="tessere"><div class="tessera"><span class="emo">🎉</span><small>Svago medio al mese</small><b>${n ? eur(C.sum(sp.map(x => x.spent)) / n, R) : '–'}</b></div><div class="tessera"><span class="emo">📈</span><small>Dal primo saldo salvato</small><b>${eur(C.total(S) - H[0].total, { r: 1, sign: 1 })}</b></div></div>
      ${sp.length ? '<section class="carta"><div class="carta-h"><h2>Svago speso</h2><div class="legenda"><span><i class="s2"></i>Speso</span><span><i class="tacca"></i>Budget</span></div></div><div class="grafico" data-chart="spent"></div></section>' : ''}
      ${H.length > 1 ? '<section class="carta"><div class="carta-h"><h2>Il tuo totale a fine mese</h2></div><div class="grafico" data-chart="total"></div></section>' : ''}
      <section class="carta"><div class="carta-h"><h2>Mesi chiusi</h2></div><div class="scorri"><table><thead><tr><th>Mese</th><th>Totale</th><th>Svago</th><th>Budget</th></tr></thead><tbody>${H.map((x, i) => [x, i]).reverse().map(([x, i]) => `<tr><td><button class="link" data-act="hist" data-i="${i}">${nm(x)}</button>${x.goal != null ? (x.total >= x.goal ? ' 🏆' : ' 📌') : ''}</td><td class="num">${eur(x.total, R)}</td><td class="num">${x.spent == null ? '–' : eur(x.spent, R)}</td><td class="num">${x.budget == null ? '–' : eur(x.budget, R)}</td></tr>`).join('')}</tbody></table></div><p class="nota">Tocca un mese per correggerlo.</p></section>`;
  }
  function sHist(i) {
    if (simId) return toast('Esci dalla simulazione per correggere i mesi passati');
    const x = S.history[i];
    sheet(mFull(x.to), `<form>${field('Totale a fine mese', money('name="total"', x.total))}${field('Speso in svago', money('name="spent"', x.spent, 'Non calcolato'))}${field('Budget che avevi', money('name="budget"', x.budget, 'Nessuno'))}<button class="btn pieno largo">Salva</button><button type="button" class="btn pericolo largo" data-del>Elimina dallo storico</button></form>`, (h, s) => {
      const fm = $('form', h); $('[data-del]', h).onclick = () => { commit(() => { S.history.splice(i, 1); }, 'Mese eliminato'); s.close(); };
      fm.onsubmit = e => { e.preventDefault(); const t = readMoney(fm.total), sp = t === undefined ? t : readMoney(fm.spent, { empty: null }), b = sp === undefined ? sp : readMoney(fm.budget, { empty: null }); if (b === undefined) return; commit(() => { Object.assign(x, { total: t, spent: sp, budget: b }); }, 'Mese corretto'); s.close(); };
    });
  }

  /* ---------- grafici ---------- */
  function charts() { $$('[data-chart]').forEach(el => { const k = el.dataset.chart; if (k === 'road') lineChart(el, road()); else if (k === 'total') lineChart(el, { pts: S.history.map(h => ({ l: h.to, a: h.total })), names: ['Totale'] }); else barChart(el); }); }
  function road() {
    const f = C.forecast(S);
    return { pts: [{ l: 'oggi', a: f.now, b: f.goal == null ? null : f.now }, ...f.months.map((m, i) => ({ l: m.ym, d: i === f.months.length - 1 ? f.end : '', a: m.zeroEnd, b: m.budgetEnd }))], names: ['Senza svago', 'Usando il budget'], goal: f.goal };
  }
  function ticks(lo, hi) {
    const raw = (hi - lo || 100) / 4, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map(x => x * p).find(x => x >= raw);
    const a = []; for (let v = Math.floor(lo / st) * st; a.length < 9; v += st) { a.push(C.round(v)); if (v >= hi) break; } return a;
  }
  const axis = v => (pref.nascondi ? '' : f0.format(v));
  const lab = (l, y) => (l === 'oggi' ? 'oggi' : mShort(l) + (y ? ' ' + l.slice(2, 4) : ''));
  function lineChart(el, d) {
    const W = el.clientWidth || 600, H = 250, Rr = 16, T = 18, B = 28, P = d.pts, vals = P.flatMap(p => [p.a, p.b]).concat(d.goal).filter(v => v != null);
    const tk = ticks(Math.min(0, ...vals), Math.max(...vals, 1)), lo = tk[0], hi = tk[tk.length - 1], L = pref.nascondi ? 12 : 14 + 7 * Math.max(...tk.map(v => axis(v).length));
    const X = i => L + (W - L - Rr) * (P.length > 1 ? i / (P.length - 1) : .5), Y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
    const path = k => P.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p[k]).toFixed(1)).join(''), two = P[0].b != null;
    const every = Math.ceil(P.length / Math.max(2, Math.floor((W - L) / (P.length > 14 ? 78 : 46)))), last = P.length - 1;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" tabindex="0" aria-label="${esc(d.names.join(' e '))}, da ${lab(P[0].l)} a ${lab(P[last].l)}">
      ${tk.map(v => `<path class="gr" d="M${L} ${Y(v)}H${W - Rr}"/><text class="ax" x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${axis(v)}</text>`).join('')}
      ${P.map((p, i) => ((last - i) % every === 0 ? `<text class="ax" x="${X(i)}" y="${H - 8}" text-anchor="${i === last ? 'end' : i ? 'middle' : 'start'}">${lab(p.l, P.length > 14)}</text>` : '')).join('')}
      ${two ? '' : `<path class="a1" d="${path('a')}L${X(last)} ${Y(lo)}L${X(0)} ${Y(lo)}z"/>`}
      ${d.goal != null ? `<path class="rif" d="M${L} ${Y(d.goal)}H${W - Rr}"/>` : ''}
      <path class="l1" d="${path('a')}"/>${two ? `<path class="l2" d="${path('b')}"/>` : ''}
      ${d.goal != null ? `<text class="et" x="${L + 6}" y="${Y(d.goal) - 7}">Obiettivo ${eur(d.goal, R)}</text>` : ''}<g class="cur" hidden><path class="croce"/><circle class="p1" r="5"/>${two ? '<circle class="p2" r="5"/>' : ''}</g>
      <circle class="p1" cx="${X(last)}" cy="${Y(P[last].a)}" r="5"/>${two ? `<circle class="p2" cx="${X(last)}" cy="${Y(P[last].b)}" r="5"/>` : ''}</svg><div class="tip" hidden></div>`;
    const sv = $('svg', el), cur = $('.cur', el), tip = $('.tip', el); let at = last;
    const show = i => {
      at = i; const p = P[i]; cur.removeAttribute('hidden'); $('.croce', cur).setAttribute('d', `M${X(i)} ${T}V${H - B}`);
      const c = $$('circle', cur); c[0].setAttribute('cx', X(i)); c[0].setAttribute('cy', Y(p.a)); if (c[1]) { c[1].setAttribute('cx', X(i)); c[1].setAttribute('cy', Y(p.b)); }
      tip.hidden = false; tip.innerHTML = `<b>${p.l === 'oggi' ? 'Oggi' : p.d ? dLong(p.d) : 'Fine ' + mFull(p.l).toLowerCase()}</b><span><i class="s1"></i>${d.names[0]}<em class="num">${eur(p.a, R)}</em></span>${two ? `<span><i class="s2"></i>${d.names[1]}<em class="num">${eur(p.b, R)}</em></span>` : ''}${d.goal != null ? `<span><i class="tratto"></i>Obiettivo<em class="num">${eur(d.goal, R)}</em></span>` : ''}`;
      tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, X(i) + (X(i) > W / 2 ? -tip.offsetWidth - 12 : 12))) + 'px';
    };
    const hide = () => { cur.setAttribute('hidden', ''); tip.hidden = true; };
    sv.onpointermove = sv.onpointerdown = e => { const x = e.clientX - sv.getBoundingClientRect().left; show(Math.max(0, Math.min(last, Math.round((x - L) / (W - L - Rr) * last)))); };
    sv.onpointerleave = sv.onblur = hide;
    sv.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); show(Math.max(0, Math.min(last, at + k))); } };
  }
  function barChart(el) {
    const D = S.history.filter(h => h.spent != null).slice(-12), W = el.clientWidth || 600, H = 220, L = pref.nascondi ? 12 : 54, T = 16, B = 28;
    const v = D.flatMap(d => [d.spent, d.budget || 0]), tk = ticks(Math.min(0, ...v), Math.max(...v, 1)), lo = tk[0], hi = tk[tk.length - 1], st = (W - L - 8) / D.length, bw = Math.min(24, st * .55);
    const Y = n => T + (H - T - B) * (1 - (n - lo) / (hi - lo));
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Svago speso per mese; i valori sono nella tabella sotto">${tk.map(n => `<path class="gr" d="M${L} ${Y(n)}H${W - 8}"/><text class="ax" x="${L - 8}" y="${Y(n) + 4}" text-anchor="end">${axis(n)}</text>`).join('')}
      ${D.map((d, i) => { const cx = L + st * (i + .5), y0 = Y(0), y = Y(d.spent), s = d.spent < 0 ? -1 : 1, r = Math.min(4, Math.abs(y0 - y)); return `<g data-i="${i}"><rect x="${cx - st / 2}" y="${T}" width="${st}" height="${H - T - B}" fill="transparent"/><path class="b2" d="M${cx - bw / 2} ${y0}V${y + s * r}q0 ${-s * r} ${r} ${-s * r}h${bw - 2 * r}q${r} 0 ${r} ${s * r}V${y0}z"/>${d.budget != null ? `<path class="tk" d="M${cx - bw / 2 - 5} ${Y(d.budget)}h${bw + 10}"/>` : ''}<text class="ax" x="${cx}" y="${H - 8}" text-anchor="middle">${mShort(d.to)}</text></g>`; }).join('')}</svg><div class="tip" hidden></div>`;
    const tip = $('.tip', el);
    $$('g', el).forEach(g => { g.onpointerenter = g.onpointerdown = () => { const d = D[+g.dataset.i], cx = L + st * (+g.dataset.i + .5); tip.hidden = false; tip.innerHTML = `<b>${mFull(d.to)}</b><span><i class="s2"></i>Speso<em class="num">${eur(d.spent, R)}</em></span>${d.budget != null ? `<span><i class="tacca"></i>Budget<em class="num">${eur(d.budget, R)}</em></span>` : ''}`; tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, cx - tip.offsetWidth / 2)) + 'px'; }; });
    $('svg', el).onpointerleave = () => { tip.hidden = true; };
  }

  /* ---------- impostazioni ---------- */
  const syncText = () => { const s = Sync.status; return { off: 'Non attiva', idle: 'Attiva', busy: 'Sincronizzo…', ok: 'Tutto aggiornato', error: s.msg }[s.state]; };
  function vImp() {
    const row = (ic, t, d, act) => `<button class="riga" data-act="${act}"><span class="emo">${ic}</span><span class="cresci">${t}<small>${d}</small></span>${IC.next}</button>`;
    return `<div class="griglia due-c"><section class="carta"><div class="carta-h"><h2>Aspetto</h2></div>
      <div class="temi">${TEMI.map(([k, l]) => `<button data-act="tema" data-k="${k}" data-tema="${k}" aria-pressed="${pref.tema === k}"><i></i>${l}</button>`).join('')}</div>
      <div class="seg pieno-l" role="group" aria-label="Luminosità">${[['auto', 'Automatico'], ['chiaro', 'Chiaro'], ['scuro', 'Scuro']].map(([k, l]) => `<button data-act="modo" data-k="${k}" aria-pressed="${pref.modo === k}">${l}</button>`).join('')}</div></section>
      <section class="carta"><div class="carta-h"><h2>Conti e contanti</h2></div><div class="lista">${S.accounts.map(a => `<button class="riga" data-act="account" data-id="${esc(a.id)}">${chip(a)}<span class="cresci">${esc(a.name)}</span><b class="num">${eur(a.balance)}</b>${IC.next}</button>`).join('')}</div><button class="btn tenue" data-act="account">${IC.plus} Aggiungi un conto</button></section>
      <section class="carta"><div class="carta-h"><h2>Telefono e computer</h2></div><div class="lista">${row('🔄', 'Sincronizza i dispositivi', `<span data-sync>${esc(syncText())}</span>`, 'sync')}</div><p class="nota">Gli stessi dati ovunque, cifrati con una password che conosci solo tu.</p></section>
      <section class="carta"><div class="carta-h"><h2>I tuoi dati</h2></div><div class="lista">${row('💾', 'Salva una copia', 'Scarica un file da tenere al sicuro', 'export')}${row('📂', 'Ripristina una copia', 'Sostituisce i dati di questo dispositivo', 'import')}${row('📊', 'Esporta per Excel', 'Tutte le voci, mese per mese', 'csv')}${location.protocol.startsWith('http') ? row('⬇️', 'Scarica l\'app', 'Un solo file, si apre con un doppio clic', 'app-file') : ''}${row('🗑️', 'Ricomincia da zero', 'Cancella tutto da questo dispositivo', 'reset')}</div></section></div>${FIRMA}`;
  }
  function sAccount(id) {
    const a = S.accounts.find(x => x.id === id);
    sheet(a ? 'Modifica conto' : 'Nuovo conto', `<form><div class="nome"><button type="button" class="emo grande" data-emo aria-label="Scegli il simbolo">${esc(a ? a.icon : '🏦')}</button>${field('Nome', `<input name="name" maxlength="40" autocomplete="off" value="${a ? esc(a.name) : ''}" placeholder="Es. conto risparmio">`)}</div><div class="emos" hidden>${EMOJI.map(e => `<button type="button">${e}</button>`).join('')}</div>${field('Saldo', money('name="bal"', a ? a.balance : null))}<button class="btn pieno largo">Salva</button>${a ? '<button type="button" class="btn pericolo largo" data-del>Elimina il conto</button>' : ''}</form>`, (h, s) => {
      const fm = $('form', h), em = $('[data-emo]', h), box = $('.emos', h); em.onclick = () => { box.hidden = !box.hidden; };
      $$('button', box).forEach(b => { b.onclick = () => { em.textContent = b.textContent; box.hidden = true; }; });
      if (a) $('[data-del]', h).onclick = () => { commit(() => { S.accounts = S.accounts.filter(x => x.id !== id); }, `${a.name} eliminato`); s.close(); };
      fm.onsubmit = e => {
        e.preventDefault(); const name = fm.name.value.trim(); if (!name) return bad(fm.name, 'Dai un nome al conto'); const v = readMoney(fm.bal, { empty: 0 }); if (v === undefined) return;
        commit(() => { const t = a || { id: uid() }; if (!a || t.balance !== v) S.balancesAt = today(); Object.assign(t, { name, icon: em.textContent, balance: v }); if (!a) S.accounts.push(t); }, 'Conto salvato'); s.close();
      };
    });
  }
  function sSync() {
    if (!Sync.available) return toast('Serve l\'app aperta da un indirizzo https per sincronizzare');
    sheet('Sincronizza', Sync.on ? `<div class="centro"><p class="grosso">☁️</p><p data-sync>${esc(syncText())}</p></div><button class="btn pieno largo" data-now>Sincronizza adesso</button><button class="btn pericolo largo" data-stop>Scollega questo dispositivo</button><p class="nota">Scollegando, i dati restano qui e nel tuo GitHub.</p>`
      : `<form><ol class="passi"><li>Crea un account gratuito su <a href="https://github.com/signup" target="_blank" rel="noopener">github.com</a>, se non ce l'hai.</li><li>Apri <a href="https://github.com/settings/tokens/new?scopes=gist&description=Avanzo" target="_blank" rel="noopener">questa pagina</a>: il permesso <b>gist</b> è già spuntato. Scegli la scadenza e premi «Generate token».</li><li>Incolla qui il token e inventa una password. Sull'altro dispositivo usa <b>gli stessi due valori</b>.</li></ol>
        ${field('Token GitHub', '<input name="tok" type="password" autocomplete="off" placeholder="ghp_…">')}${field('Password di cifratura', '<input name="pw" type="password" autocomplete="new-password">', 'Almeno 8 caratteri. Se la dimentichi, i dati nel cloud non si possono più leggere.')}<button class="btn pieno largo">Collega</button></form>`, (h, s) => {
      const fm = $('form', h);
      if (fm) fm.onsubmit = async e => { e.preventDefault(); const t = fm.tok.value.trim(), p = fm.pw.value; if (!t) return bad(fm.tok, 'Incolla il token'); if (p.length < 8) return bad(fm.pw, 'La password deve avere almeno 8 caratteri'); const b = $('.btn', fm); b.disabled = true; b.textContent = 'Collego…'; await Sync.connect(t, p); if (Sync.status.state === 'error') { const m = Sync.status.msg; Sync.disconnect(); b.disabled = false; b.textContent = 'Collega'; toast(m); } else { s.close(); if (S) render(); toast(S ? 'Dispositivo collegato' : 'Collegato, ma non ci sono ancora dati: comincia da qui'); } };
      else { $('[data-now]', h).onclick = () => Sync.run(); $('[data-stop]', h).onclick = () => { Sync.disconnect(); s.close(); render(); }; }
    });
  }
  function confirmSheet(title, text, yes, fn, danger) { sheet(title, `<p>${text}</p><button class="btn ${danger ? 'pericolo' : 'pieno'} largo" data-y>${yes}</button>`, (h, s) => { $('[data-y]', h).onclick = () => { s.close(); fn(); }; }); }
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  function csv() {
    const f = C.forecast(S), n = v => (v == null ? '' : String(C.round(v)).replace('.', ',')), q = s => '"' + String(s).replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""') + '"', ms = f.months;
    const rows = [['Voce', ...ms.map(m => mFull(m.ym))].map(q)];
    ['in', 'out'].forEach(k => S.items.filter(i => i.kind === k).forEach(i => rows.push([q(i.name), ...ms.map(m => { const l = m.lines.find(x => x.item === i); return l && l.open ? n(k === 'in' ? l.open : -l.open) : ''; })])));
    rows.push([q('Budget svago'), ...ms.map(m => n(m.budget == null ? null : -m.budget))], [q('Saldo senza svago'), ...ms.map(m => n(m.zeroEnd))], [q('Saldo usando il budget'), ...ms.map(m => n(m.budgetEnd))], [q('Totale di oggi'), n(f.now)], [q('Traguardo ' + dShort(f.end)), n(f.goal)]);
    download('avanzo-' + S.month + '.csv', '\ufeff' + rows.map(r => r.join(';')).join('\r\n'), 'text/csv');
  }
  function importFile() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = async () => {
      let d = null; try { d = C.normalize(JSON.parse(await i.files[0].text())); } catch (e) { /* gestito sotto */ }
      if (!d) return toast('Questo file non è una copia di Avanzo');
      const go = () => { onb = null; commit(() => { simId = null; D = S = d; view = 'home'; }, 'Copia ripristinata'); };
      if (S) confirmSheet('Ripristinare la copia?', `Contiene ${d.accounts.length} conti e ${d.items.length} voci, ferma a ${mFull(d.month).toLowerCase()}. Sostituirà i dati attuali.`, 'Ripristina', go); else go();
    }; i.click();
  }

  /* ---------- primo avvio ---------- */
  let onb = null;
  const fresh = ym => { const y = C.parts(ym)[0] + (C.parts(ym)[1] >= 11 ? 1 : 0); return { app: 'avanzo', v: 2, month: ym, target: 't1', targets: [{ id: 't1', name: '', date: y + '-12-31', amount: null }], accounts: [], items: [], budgetFix: {}, settled: {}, open: null, history: [], balancesAt: today(), updatedAt: 0, sims: [] }; };
  function demo() {
    const m = nowYm(), y = C.parts(m)[0], d = fresh(m), it = (name, icon, kind, amount, every, unit, start) => ({ ...blank(), id: uid(), name, icon, kind, amount, every, unit, start });
    const on = md => (y + '-' + md >= m ? y : y + 1) + '-' + md;
    d.accounts = [['Conto principale', '🏦', 3240.5], ['Conto risparmio', '🐷', 5100], ['Cassa', '👛', 180]].map(([name, icon, balance]) => ({ id: uid(), name, icon, balance }));
    d.items = [it('Stipendio', '💼', 'in', 1750, 1, 'm', m + '-27'), it('Affitto', '🏠', 'out', 520, 1, 'm', m + '-05'), it('Spesa', '🛒', 'out', 60, 1, 'w', m + '-05'), it('Benzina', '⛽', 'out', 140, 1, 'm', m + '-15'), it('Nutrizionista', '🥗', 'out', 60, 3, 'm', C.add(m, 1) + '-18'), it('Palestra', '🏋️', 'out', 45, 1, 'm', m + '-01'), it('Assicurazione auto', '🛡️', 'out', 480, 1, 'y', on('03-12')), it('Regali di compleanno', '🎂', 'in', 250, 1, 'y', on('05-20')), it('Regali di Natale', '🎄', 'in', 300, 1, 'y', on('12-25'))];
    const t = d.targets[0]; t.amount = 9000 + (C.parts(t.date)[0] > y ? 6000 : 0); d.targets.push({ id: 't2', name: 'Vacanze', date: C.addMonths(today(), 7), amount: 10500 }); return d;
  }
  const ROWS = {
    3: [['Stipendio', '💼', 'in'], ['Altra entrata', '💶', 'in'], ['Affitto o mutuo', '🏠', 'out'], ['Spesa', '🛒', 'out'], ['Benzina', '⛽', 'out'], ['Bollette', '💡', 'out'], ['Telefono', '📱', 'out'], ['Abbonamenti', '🎬', 'out'], ['Palestra', '🏋️', 'out']],
    4: [['Regali di Natale', '🎄', 'in', '12-25'], ['Regali di compleanno', '🎂', 'in', '06-01'], ['Tredicesima', '💶', 'in', '12-15'], ['Nutrizionista', '🥗', 'out', '03-01'], ['Assicurazione auto', '🛡️', 'out', '03-01'], ['Bollo auto', '🚗', 'out', '05-31'], ['Abbonamento annuale', '💳', 'out', '01-15']]
  };
  const nextOn = md => { const t = today(), y = C.parts(t)[0]; return (y + '-' + md >= t.slice(0, 8) + '01' ? y : y + 1) + '-' + md; };
  function onboarding() {
    if (!onb) onb = { step: 1, d: fresh(nowYm()), v: {} };
    const o = onb, d = o.d, app = $('#app'); app.className = 'avvio';
    const steps = 6, m = C.parts(d.month)[1];
    const head = (t, p) => `<div class="tappe" aria-label="Passo ${o.step - 1} di ${steps - 1}">${Array.from({ length: steps - 1 }, (_, i) => `<i class="${i < o.step - 1 ? 'on' : ''}"></i>`).join('')}</div><h1>${t}</h1><p>${p}</p>`;
    const foot = l => `<div class="piede"><button type="button" class="btn tenue" data-back>Indietro</button><button class="btn pieno">${l || 'Avanti'}</button></div>`;
    const v = k => esc(o.v[k] || '');
    const inp = (k, ph) => `<span class="euro"><input name="${k}" type="text" inputmode="decimal" autocomplete="off" value="${v(k)}" placeholder="${ph || '0'}" aria-label="Importo"><i>€</i></span>`;
    const nome = (k, n) => `<input class="cresci nudo" name="${k}" data-nome maxlength="40" autocomplete="off" value="${v(k) || esc(n)}" aria-label="Nome della voce">`;
    const icona = (k, r) => { const n = (o.v[k] || '').trim(); return n && n !== r[0] ? guess(n) || r[1] : r[1]; };
    let body;
    if (o.step === 1) body = `<img src="icone/icona.svg" width="72" height="72" alt=""><h1>Quanto ti avanza per goderti la vita?</h1><p>Inserisci saldi, entrate e uscite certe. Avanzo ti dice quanto puoi spendere ogni mese per lo svago, arrivando a fine anno con la cifra che vuoi tu.</p><button class="btn pieno largo">Comincia</button><button type="button" class="btn tenue largo" data-demo>Guarda con dati di esempio</button><p class="nota">Usi già Avanzo? <button type="button" class="link" data-imp>Ripristina una copia</button> o <button type="button" class="link" data-syn>collega la sincronizzazione</button></p>${FIRMA}`;
    else if (o.step === 2) body = head('Quanto hai oggi?', 'I tuoi conti correnti e i contanti. Puoi cambiare i nomi.') + `<div class="lista">${[['Conto 1', '🏦'], ['Conto 2', '💳'], ['Cassa', '👛']].map(([n, e], i) => `<div class="riga"><span class="emo">${e}</span><input class="cresci nudo" name="n${i}" maxlength="40" value="${v('n' + i) || n}" aria-label="Nome del conto">${inp('b' + i)}</div>`).join('')}</div>` + foot();
    else if (o.step === 3) body = head('E ogni mese?', 'Compila solo ciò che ti riguarda. Tocca un nome per cambiarlo.') + `<div class="lista">${ROWS[3].map(([n, e, k], i) => `<div class="riga"><span class="emo ${k}">${icona('t' + i, [n, e])}</span><span class="cresci">${nome('t' + i, n)}<small>${k === 'in' ? 'entrata' : 'uscita'}</small></span>${inp('m' + i)}</div>`).join('')}</div>` + foot();
    else if (o.step === 4) body = head('Una volta l\'anno?', 'Regali, visite, rinnovi: importo e data. Tocca un nome per cambiarlo. Altre frequenze le trovi poi in «Voci».') + `<div class="lista">${ROWS[4].map(([n, e, k, mm], i) => `<div class="riga"><span class="emo ${k}">${icona('u' + i, [n, e])}</span><span class="cresci">${nome('u' + i, n)}${dateIn('w' + i, o.v['w' + i] || nextOn(mm), 'class="nudo" aria-label="Data"')}</span>${inp('y' + i)}</div>`).join('')}</div>` + foot();
    else if (o.step === 5) { const L = C.monthLines(d, d.month, {}); body = head(`Cosa è già passato a ${mName(d.month).toLowerCase()}?`, 'Spunta ciò che è già nei saldi, così non viene contato due volte.') + `<div class="lista">${L.map(l => `<label class="riga"><span class="spunta"><input type="checkbox" name="done" value="${esc(l.item.id)}" ${o.v['d-' + l.item.id] ? 'checked' : ''}>${IC.check}</span><span class="cresci">${l.item.icon} ${esc(l.item.name)}</span><b class="num ${l.item.kind}">${eur(l.item.kind === 'in' ? l.amount : -l.amount, { sign: 1 })}</b></label>`).join('') || '<p class="vuoto">Niente da spuntare: vai pure avanti.</p>'}</div>` + foot(); }
    else { const f = C.forecast(d); body = head('Dove vuoi arrivare?', `Scegli una data qualsiasi e quanto vuoi avere quel giorno. Potrai aggiungere altri traguardi.`) + field('Entro quando', dateIn('date', f.end)) + quickRow() + field('Quanto voglio avere', inp('goal', 'Es. 10.000')) + '<p class="nota forte" data-msg></p>' + foot('Scopri il tuo budget'); }
    app.innerHTML = `<div class="avvio-s" style="--cielo:${Scenari.sky(m)}">${Scenari.scene(m)}</div><form class="avvio-c passo-${o.step}">${body}</form>`; scrollTo(0, 0);
    const fm = $('form', app), keep = () => $$('input[type=text],input[type=date],input.nudo', fm).forEach(i => { o.v[i.name] = i.value; });
    const on = (q, fn) => { const b = $(q, fm); if (b) b.onclick = fn; };
    $$('[data-nome]', fm).forEach(i => { const r = ROWS[o.step][+i.name.slice(1)]; i.oninput = () => { o.v[i.name] = i.value; $('.emo', i.closest('.riga')).textContent = icona(i.name, r); }; });
    on('[data-back]', () => { keep(); o.step--; onboarding(); });
    on('[data-demo]', () => { D = S = demo(); S.updatedAt = Date.now(); store(); onb = null; render(); toast('Dati di esempio: per usare i tuoi, Impostazioni → Ricomincia'); });
    on('[data-imp]', importFile); on('[data-syn]', sSync);
    if (o.step === 6) {
      const show = () => {
        const v = fm.date.value, g = C.parseAmount(fm.goal.value); $$('[data-q]', fm).forEach(b => b.setAttribute('aria-pressed', b.dataset.q === v)); if (!C.isDate(v) || C.ymOf(v) < d.month || v > limit()) return;
        d.targets[0].date = v; const f = C.forecast(d, { goal: g }); $('[data-msg]', fm).textContent = g == null ? `Senza spese di svago avresti ${eur(f.projected, R)}.` : f.monthly < 0 ? `😬 Mancherebbero ${eur(-f.monthly, R)} al mese.` : `🎉 ${eur(f.monthly, R)} al mese per lo svago.`;
      };
      fm.goal.oninput = fm.date.onchange = show; $$('[data-q]', fm).forEach(b => { b.onclick = () => { fm.date.value = b.dataset.q; show(); }; }); show();
    }
    fm.onsubmit = e => {
      e.preventDefault(); keep();
      for (const i of $$('.euro input', fm)) if (i.value.trim() && (C.parseAmount(i.value) == null || (o.step > 2 && C.parseAmount(i.value) < 0))) return bad(i, 'Scrivi un importo valido, per esempio 1.250,50');
      const num = k => C.parseAmount(o.v[k] || '');
      if (o.step === 2) d.accounts = [0, 1, 2].map(i => ({ id: 'c' + i, name: (o.v['n' + i] || '').trim() || 'Conto ' + (i + 1), icon: ['🏦', '💳', '👛'][i], balance: num('b' + i) || 0 }));
      if (o.step === 4) {
        for (let i = 0; i < ROWS[4].length; i++) if (num('y' + i) && !readDate(fm['w' + i])) return;
        const mk = (id, r, amount, every, unit, start, noDay) => { const k = (id[0] === 'm' ? 't' : 'u') + id.slice(1); return { ...blank(), id, name: (o.v[k] || '').trim() || r[0], icon: icona(k, r), kind: r[2], amount, every, unit, start, noDay }; };
        d.items = [...ROWS[3].map((r, i) => num('m' + i) && mk('m' + i, r, num('m' + i), 1, 'm', d.month + '-01', true)), ...ROWS[4].map((r, i) => num('y' + i) && mk('y' + i, r, num('y' + i), 1, 'y', o.v['w' + i], false))].filter(Boolean);
      }
      if (o.step === 5) { const mk = {}; $$('[name=done]', fm).forEach(c => { o.v['d-' + c.value] = c.checked; if (c.checked) mk[c.value] = true; }); d.settled = { [d.month]: mk }; }
      if (o.step === 6) { const v = readDate(fm.date); if (!v) return; if (C.ymOf(v) < d.month || v > limit()) return bad(fm.date, 'Scegli una data futura, al massimo tra 40 anni'); Object.assign(d.targets[0], { date: v, amount: num('goal') }); D = S = d; S.updatedAt = Date.now(); store(); onb = null; view = 'home'; render(); Sync.touch(); return; }
      o.step++; onboarding();
    };
  }

  /* ---------- azioni ---------- */
  const go = v => { view = v; render(); scrollTo(0, 0); };
  const ACT = {
    nav: b => go(b.dataset.v), add: () => sItem(), item: b => sItem(S.items.find(i => i.id === b.dataset.id)), line: b => sLine(b.dataset.id, b.dataset.ym),
    month: b => sMonth(b.dataset.ym), balances: () => (simId ? toast('Esci dalla simulazione per aggiornare i saldi veri') : sBalances()), goal: () => sGoal(), 'new-target': () => sGoal(true),
    target: b => { if (b.getAttribute('aria-pressed') === 'true') sGoal(); else commit(() => { S.target = b.dataset.id; }); },
    past: b => { past = !!b.dataset.p; render(); }, more: () => { shown += 24; render(); }, hist: b => sHist(+b.dataset.i),
    'sim-new': b => sSim(b.dataset.k), 'sim-open': b => openSim(b.dataset.id), 'sim-exit': () => { simId = null; resolve(); go('simula'); toast('La simulazione resta salvata qui'); },
    'sim-del': b => commit(() => { D.sims = D.sims.filter(x => x.id !== b.dataset.id); resolve(); }, 'Simulazione eliminata'),
    'sim-apply': () => { const s = D.sims.find(x => x.id === simId); commit(() => { const n = live(s); n.sims = D.sims.filter(x => x.id !== s.id); D = n; simId = null; S = D; view = 'home'; }, `${s.name}: ora fa parte dei tuoi dati`); }, account: b => sAccount(b.dataset.id), sync: sSync, 'sync-now': () => { Sync.run().then(() => toast(syncText())); },
    filter: b => { filter = b.dataset.f; render(); },
    'go-in': () => { filter = 'in'; go('voci'); }, 'go-out': () => { filter = 'out'; go('voci'); },
    hide: () => { pref.nascondi = !pref.nascondi; applyPref(); render(); }, tema: b => { pref.tema = b.dataset.k; applyPref(); render(); }, modo: b => { pref.modo = b.dataset.k; applyPref(); render(); },
    export: () => download('avanzo-copia-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(D, null, 1), 'application/json'), import: importFile, csv,
    'app-file': () => { const l = document.createElement('a'); l.href = 'Avanzo-portatile.html'; l.download = 'Avanzo.html'; l.click(); toast('L\'app non contiene i tuoi dati: per quelli usa «Salva una copia»'); },
    reset: () => confirmSheet('Ricominciare da zero?', `Cancella conti, voci e storico da questo dispositivo${Sync.on ? ' e lo scollega dalla sincronizzazione; la copia nel tuo GitHub resta' : ''}. Se ti servono, salva prima una copia.`, 'Cancella tutto', () => { if (Sync.on) Sync.disconnect(); localStorage.removeItem(KEY); simId = null; D = S = null; onb = null; view = 'home'; render(); }, true),
    undo: () => { if (!undo) return; D = JSON.parse(undo); undo = null; resolve(); if (D) { D.updatedAt = Date.now(); store(); } $('#toast').className = ''; render(); sheets.slice().forEach(s => (s.refresh ? s.refresh() : s.close())); Sync.touch(); }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && ACT[b.dataset.act]) ACT[b.dataset.act](b); });
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; if (S) charts(); } });
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change', applyPref);
  // stessa app aperta in due schede: segue l'ultima modifica
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) { const d = C.normalize(JSON.parse(e.newValue)); if (d) { D = d; resolve(); undo = null; render(); } } });

  applyPref();
  Sync.init({
    get: () => D,
    set: d => { const n = C.normalize(d); if (!n) return false; D = n; resolve(); onb = null; undo = null; store(); sheets.slice().forEach(s => { if (!s.keep) s.close(); }); render(); return true; },
    onStatus: () => { $$('[data-sync]').forEach(x => { x.textContent = syncText(); }); const b = $('[data-act=sync-now]'); if (b) b.className = 'tondo sync-' + Sync.status.state; else if (S && Sync.on && !$('dialog')) render(); },
    conflict: (l, r) => new Promise(ok => {
      let res = null; const when = x => new Date(x.updatedAt).toLocaleString('it-IT', { dateStyle: 'medium', timeStyle: 'short' });
      sheet('Quale versione tieni?', `<p>I dati sono stati cambiati sia qui sia sull'altro dispositivo.</p><button class="btn pieno largo" data-c="push">Questo dispositivo · ${when(l)}</button><button class="btn tenue largo" data-c="pull">L'altro dispositivo · ${when(r)}</button>`, (h, s) => { s.keep = true; $$('[data-c]', h).forEach(b => { b.onclick = () => { res = b.dataset.c; s.close(); }; }); }, { onClose: () => ok(res || 'none') });
    })
  });
  render();
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
})();
