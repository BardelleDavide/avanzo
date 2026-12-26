/* Avanzo – motore di calcolo. Nessuna dipendenza, nessun accesso alla pagina.
   Date: 'AAAA-MM-GG'. Mesi: 'AAAA-MM'. */
(function (root) {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const parts = ym => ym.split('-').map(Number);
  const toYm = d => d.getFullYear() + '-' + pad(d.getMonth() + 1);
  const toDate = d => toYm(d) + '-' + pad(d.getDate());
  const ymOf = date => date.slice(0, 7);
  const diff = (a, b) => { const [ya, ma] = parts(a), [yb, mb] = parts(b); return (yb - ya) * 12 + mb - ma; };
  const add = (ym, n) => { const [y, m] = parts(ym); const t = y * 12 + m - 1 + n; return String(Math.floor(t / 12)).padStart(4, '0') + '-' + pad(t % 12 + 1); };
  const range = (a, b) => { const out = [], n = diff(a, b); for (let i = 0; i <= n; i++) out.push(add(a, i)); return out; };
  const dim = ym => { const [y, m] = parts(ym); return new Date(Date.UTC(y, m, 0)).getUTCDate(); };
  const lastDay = ym => ym + '-' + dim(ym);
  const dayNo = date => { const [y, m, d] = parts(date); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const fromNo = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const addMonths = (date, n) => { const ym = add(ymOf(date), n); return ym + '-' + pad(Math.min(parts(date)[2], dim(ym))); };
  const isDate = s => typeof s === 'string' && /^(19|2\d)\d\d-(0[1-9]|1[0-2])-\d\d$/.test(s) && s.slice(8) >= '01' && +s.slice(8) <= dim(ymOf(s));
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const sum = a => round(a.reduce((x, y) => x + y, 0));

  /* "1.234,56" | "1234.5" | "1.500" | "€ 20" -> numero; null se non valido */
  function parseAmount(v) {
    if (typeof v === 'number') return isFinite(v) ? round(v) : null;
    let s = String(v == null ? '' : v).replace(/[\s€'\u00a0]/g, '').replace('−', '-');
    if (!s) return null;
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? round(Number(s)) : null;
  }

  /* Tutte le date in cui una voce cade in un mese.
     every 0 = una volta; unit: d giorni, w settimane, m mesi, y anni, x = date scelte a mano */
  function occurrences(it, ym) {
    let out = [];
    const s = ymOf(it.start);
    if (it.unit === 'x') out = (it.dates || []).filter(d => ymOf(d) === ym).sort();
    else if (!it.every) return s === ym ? [it.start] : [];
    else if (it.unit === 'd' || it.unit === 'w') {
      if (ym < s) return [];
      const step = it.every * (it.unit === 'w' ? 7 : 1), a = dayNo(it.start), end = dayNo(lastDay(ym));
      for (let n = a + Math.max(0, Math.ceil((dayNo(ym + '-01') - a) / step)) * step; n <= end; n += step) out.push(fromNo(n));
    } else {
      const step = it.every * (it.unit === 'y' ? 12 : 1), d = diff(s, ym);
      if (d < 0 || d % step) return [];
      out = [ym + '-' + pad(Math.min(parts(it.start)[2], dim(ym)))];
    }
    return it.end ? out.filter(d => d <= it.end) : out;
  }
  /* importi sempre "per ogni volta" */
  function baseAmount(it, ym) {
    let a = it.amount, best = '';
    for (const s of it.steps || []) if (s.from <= ym && s.from > best) { best = s.from; a = s.amount; }
    return a;
  }
  const amountFor = (it, ym) => { const o = (it.overrides || {})[ym]; return o == null ? baseAmount(it, ym) : o; };
  const total = S => sum(S.accounts.map(a => a.balance));

  /* until: le date successive non contano (il traguardo può cadere a metà mese) */
  function monthLines(S, ym, settled, until) {
    const marks = (settled || S.settled)[ym] || {};
    return S.items.map(item => {
      const dates = occurrences(item, ym); if (!dates.length) return null;
      const each = amountFor(item, ym);
      const occ = dates.map((date, i) => {
        const key = dates.length > 1 ? item.id + '@' + i : item.id;
        return { date, key, amount: each, settled: !!(marks[item.id] || marks[key]), after: !!until && date > until };
      });
      return { item, each, occ, amount: round(each * occ.length), open: round(each * occ.filter(o => !o.settled && !o.after).length),
        settled: occ.every(o => o.settled), after: occ.every(o => o.after), changed: (item.overrides || {})[ym] != null };
    }).filter(Boolean);
  }
  const net = lines => sum(lines.map(l => (l.item.kind === 'in' ? l.open : -l.open)));

  /* Traguardo attivo; se manca, fine anno senza cifra */
  function targetOf(S) {
    const live = S.targets.filter(t => ymOf(t.date) >= S.month).sort((a, b) => (a.date < b.date ? -1 : 1));
    return live.find(t => t.id === S.target) || live[0] || { id: null, name: '', date: S.month.slice(0, 4) + '-12-31', amount: null };
  }

  /* Il cuore: saldo di oggi + entrate certe - uscite certe - obiettivo = svago, diviso per i mesi */
  function forecast(S, o) {
    o = o || {};
    const target = targetOf(S), end = o.end || target.date, settled = o.settled || S.settled;
    const now = o.total == null ? total(S) : o.total, goal = o.goal !== undefined ? o.goal : target.amount;
    const months = range(S.month, ymOf(end)).map((ym, i) => {
      const lines = monthLines(S, ym, settled, ym === ymOf(end) ? end : null);
      const side = k => sum(lines.filter(l => l.item.kind === k).map(l => l.open));
      const inc = side('in'), out = side('out'), fix = S.budgetFix[ym];
      // l'ultimo mese, se il traguardo è a metà, vale in proporzione
      const weight = i && ym === ymOf(end) ? parts(end)[2] / dim(ym) : 1;
      return { ym, lines, inc, out, net: round(inc - out), weight, fixed: fix != null, budget: fix != null ? fix : null };
    });
    const income = sum(months.map(m => m.inc)), expense = sum(months.map(m => m.out));
    const projected = round(now + income - expense), residual = goal == null ? null : round(projected - goal);
    const free = months.reduce((a, m) => a + (m.fixed ? 0 : m.weight), 0), fixedSum = sum(months.map(m => (m.fixed ? m.budget : 0)));
    const exact = goal == null ? null : free ? (residual - fixedSum) / free : 0;
    let z = now, b = now;
    months.forEach(m => {
      const v = m.fixed ? m.budget : exact;
      if (!m.fixed) m.budget = exact == null ? null : round(exact * m.weight);
      z = round(z + m.net); b += m.net - (m.fixed ? v : (v || 0) * m.weight);
      m.zeroEnd = z; m.budgetEnd = goal == null ? null : round(b);
    });
    const low = goal == null ? null : months.find(m => m.budgetEnd < 0 && goal >= 0) || null;
    return { target, end, now, income, expense, projected, goal, residual, monthly: exact == null ? null : round(exact), free, fixedSum,
      unassigned: goal == null || free ? 0 : round(residual - fixedSum), months, low };
  }

  /* Nuovi saldi a una certa data. Se il mese è cambiato, chiude i precedenti e ricava lo svago speso */
  function rollover(S, date, balances, keys) {
    const n = JSON.parse(JSON.stringify(S)), newMonth = ymOf(date);
    n.accounts.forEach(a => { if (balances[a.id] != null) a.balance = balances[a.id]; });
    const marks = {}; keys.forEach(k => { marks[k] = true; });
    const T = total(n);
    if (diff(S.month, newMonth) > 0) {
      const last = add(newMonth, -1), closed = range(S.month, last);
      // ciò che appartiene già al mese nuovo non riguarda il mese chiuso
      const early = sum(monthLines(S, newMonth, { [newMonth]: marks }).map(l => (l.item.kind === 'in' ? 1 : -1) * (l.amount - l.open)));
      const closing = round(T - early);
      let spent = null, budget = null;
      if (S.open) {
        const os = { [S.month]: S.open.settled };
        spent = round(S.open.total + sum(closed.map(ym => net(monthLines(S, ym, os)))) - closing);
        const f = forecast(S, { total: S.open.total, settled: os });
        if (f.goal != null && last <= ymOf(f.end)) budget = sum(f.months.filter(m => m.ym <= last).map(m => m.budget));
      }
      const hit = S.targets.find(t => ymOf(t.date) === last && t.amount != null);
      n.history.push({ from: S.month, to: last, total: closing, spent, budget, goal: hit ? hit.amount : null });
      n.targets = n.targets.filter(t => ymOf(t.date) >= newMonth);
      n.month = newMonth; n.settled = { [newMonth]: marks }; n.open = { total: T, settled: marks };
      Object.keys(n.budgetFix).forEach(k => { if (k < newMonth) delete n.budgetFix[k]; });
      n.target = targetOf(n).id;
    } else n.settled[S.month] = marks;
    n.balancesAt = date;
    return n;
  }

  /* Simulazioni: riporta sui dati veri di oggi solo ciò che la simulazione ha cambiato, campo per campo */
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function merge(base, sim, real) {
    const r = JSON.parse(JSON.stringify(real)), s = JSON.parse(JSON.stringify(sim)); delete r.sims;
    for (const k of ['accounts', 'items', 'targets']) {
      const B = new Map(base[k].map(x => [x.id, x])), M = new Map(s[k].map(x => [x.id, x])), ids = new Set(r[k].map(x => x.id));
      r[k] = r[k].filter(x => M.has(x.id) || !B.has(x.id)).map(x => {
        const m = M.get(x.id), b = B.get(x.id); if (!m) return x;
        Object.keys(m).forEach(f => { if (!b || !eq(m[f], b[f])) x[f] = m[f]; }); return x;
      }).concat(s[k].filter(x => !ids.has(x.id) && (!B.has(x.id) || !eq(x, B.get(x.id)))));
    }
    for (const k of ['budgetFix', 'settled']) new Set([...Object.keys(base[k]), ...Object.keys(s[k])]).forEach(ym => {
      if (ym < r.month || eq(s[k][ym], base[k][ym])) return;
      if (s[k][ym] === undefined) delete r[k][ym]; else r[k][ym] = s[k][ym];
    });
    if (s.target !== base.target) r.target = s.target;
    return r;
  }

  /* Accetta solo dati ben formati (backup, sincronizzazione) e converte quelli della prima versione */
  function normalize(d, nested) {
    if (!d || d.app !== 'avanzo' || !Array.isArray(d.accounts) || !Array.isArray(d.items)) return null;
    const YM = /^\d{4}-(0[1-9]|1[0-2])$/, isYm = s => typeof s === 'string' && YM.test(s);
    const numOrNull = v => (typeof v === 'number' && isFinite(v) ? v : null), num = v => numOrNull(v) || 0;
    const map = (o, f) => { const r = {}; Object.entries(o || {}).forEach(([k, v]) => { if (isYm(k)) { const x = f(v); if (x != null) r[k] = x; } }); return r; };
    const marks = o => { const r = {}; Object.keys(o || {}).forEach(k => { if (o[k]) r[k] = true; }); return r; };
    if (!isYm(d.month)) return null;
    let targets = Array.isArray(d.targets) ? d.targets.filter(t => isDate(t.date)).map(t => ({ id: String(t.id), name: String(t.name || '').slice(0, 40), date: t.date, amount: numOrNull(t.amount) })) : [];
    let target = d.target == null ? null : String(d.target);
    if (d.goals) { // prima versione: un obiettivo per anno
      targets = Object.entries(d.goals).filter(([y, v]) => /^\d{4}$/.test(y) && numOrNull(v) != null).map(([y, v]) => ({ id: 'anno' + y, name: '', date: y + '-12-31', amount: v }));
      if (d.horizon && !targets.some(t => t.id === 'anno' + d.horizon) && isDate(d.horizon + '-12-31')) targets.push({ id: 'anno' + d.horizon, name: '', date: d.horizon + '-12-31', amount: null });
      target = 'anno' + d.horizon;
    }
    const it = String(d.balancesAt || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/), at = it ? it[3] + '-' + pad(it[2]) + '-' + pad(it[1]) : d.balancesAt;
    const out = {
      app: 'avanzo', v: 2, month: d.month, target, targets,
      accounts: d.accounts.map(a => ({ id: String(a.id), name: String(a.name || 'Conto'), icon: String(a.icon || '🏦').slice(0, 16), balance: num(a.balance) })),
      items: d.items.map(i => {
        const old = isYm(i.start), start = old ? i.start + '-01' : i.start; if (!isDate(start)) return null;
        const unit = ['d', 'w', 'm', 'y', 'x'].includes(i.unit) ? i.unit : 'm';
        const x = { id: String(i.id), name: String(i.name || 'Voce'), icon: String(i.icon || '✨').slice(0, 16), kind: i.kind === 'in' ? 'in' : 'out', amount: num(i.amount),
          every: Math.min(999, Math.max(0, Math.round(num(i.every)))), unit, start, end: isYm(i.end) ? lastDay(i.end) : isDate(i.end) ? i.end : null,
          dates: unit === 'x' ? (i.dates || []).filter(isDate).sort() : [], noDay: old || !!i.noDay,
          overrides: map(i.overrides, numOrNull), steps: (i.steps || []).filter(s => isYm(s.from)).map(s => ({ from: s.from, amount: num(s.amount) })) };
        return x;
      }).filter(Boolean),
      budgetFix: map(d.budgetFix, numOrNull), settled: map(d.settled, marks),
      open: d.open ? { total: num(d.open.total), settled: marks(d.open.settled) } : null,
      history: (d.history || []).filter(h => isYm(h.from) && isYm(h.to)).map(h => ({ from: h.from, to: h.to, total: num(h.total), spent: numOrNull(h.spent), budget: numOrNull(h.budget), goal: numOrNull(h.goal) })),
      balancesAt: isDate(at) ? at : '', updatedAt: num(d.updatedAt)
    };
    if (!nested) out.sims = (Array.isArray(d.sims) ? d.sims : []).map(s => {
      const base = normalize(s.base, true), data = normalize(s.data, true);
      return base && data ? { id: String(s.id), name: String(s.name || 'Simulazione').slice(0, 40), icon: String(s.icon || '🧪').slice(0, 16), base, data } : null;
    }).filter(Boolean);
    return out;
  }

  const api = { toYm, toDate, ymOf, parts, diff, add, addMonths, range, dim, lastDay, dayNo, fromNo, isDate, round, sum, parseAmount, occurrences, baseAmount, amountFor, total, monthLines, targetOf, forecast, rollover, merge, normalize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Calc = api;
})(typeof window !== 'undefined' ? window : globalThis);
