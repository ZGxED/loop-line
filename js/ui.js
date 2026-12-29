// Page helpers, the stepper, the loop and the message exchange.
(function (root) {
  const LL = root.LL, { fm, show, mod } = LL;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const load = (k, d) => { try { const v = localStorage.getItem('loop:' + k); return v === null ? d : JSON.parse(v); } catch { return d; } }, save = (k, v) => { try { localStorage.setItem('loop:' + k, JSON.stringify(v)); } catch { /* private mode */ } };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pill = (sym, v, secret) => `<span class="pill ${secret ? 'secret' : ''}">${fm(sym)}${v === undefined ? '' : ` = <b>${show(v)}</b>`}${secret ? '<span class="sr"> (secret)</span>' : ''}</span>`;

  function steps(el, n, draw, label = 'Step') {
    let i = 0, timer = null;
    el.innerHTML = `<div class="view" aria-live="polite"></div><div class="row controls"><button class="btn" type="button" data-s="back">Back</button><button class="btn main" type="button" data-s="next">Next</button>${n > 2 ? '<button class="btn" type="button" data-s="play">Play</button>' : ''}<span class="count"></span></div>`;
    const play = $('[data-s=play]', el), stop = () => { clearInterval(timer); timer = null; if (play) play.textContent = 'Play'; };
    const paint = () => { draw($('.view', el), i); $('.count', el).textContent = `${label} ${i + 1} of ${n}`; $('[data-s=back]', el).disabled = i === 0; $('[data-s=next]', el).disabled = i === n - 1; if (i === n - 1) stop(); };
    const go = (d) => { i = Math.max(0, Math.min(n - 1, i + d)); paint(); };
    $$('[data-s]', el).forEach((b) => { b.onclick = () => { if (b.dataset.s === 'play') { if (timer) return stop(); if (i === n - 1) i = -1; go(1); timer = setInterval(() => { if (!el.isConnected) return stop(); go(1); }, 3600); b.textContent = 'Pause'; return; } stop(); go(b.dataset.s === 'next' ? 1 : -1); }; });
    paint(); return stop;
  }

  // The loop: names[i] is station i. ride() moves a train by hop stations, times times.
  function loop(el, names) {
    const n = names.length, C = 230, R = 158, long = Math.max(...names.map((x) => x.length)) > 4, size = n <= 24 ? (long ? 13 : 16) : n <= 40 ? (long ? 11.5 : 12.5) : 10;
    const xy = (i, r = R) => { const a = (i / n) * 2 * Math.PI - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
    const small = el.clientWidth && el.clientWidth < 400 && n > 24;
    el.innerHTML = `<svg class="loop" viewBox="0 0 460 460" role="img" aria-label="A loop with ${n} stations"><circle class="track" cx="${C}" cy="${C}" r="${R}"/><g class="trails"></g>${names.map((x, i) => { const [a, b] = xy(i), [c, d] = xy(i, R + (long ? 34 : 24)); return `<g class="st ${i ? '' : 'home'}" data-i="${i}"><circle cx="${a}" cy="${b}" r="${n > 40 ? 4 : 6.5}"/><text x="${c}" y="${d}" style="font-size:${size}px" ${small && i ? 'hidden' : ''}>${esc(x)}</text></g>`; }).join('')}<circle class="train" r="11" cx="${xy(0)[0]}" cy="${xy(0)[1]}"/><text class="mid" x="${C}" y="${C - 4}"></text><text class="mid2" x="${C}" y="${C + 24}"></text></svg>`;
    const train = $('.train', el), trails = $('.trails', el), mid = $('.mid', el), mid2 = $('.mid2', el); let raf = 0;
    const at = (from, hop, t) => { if (hop === 1 || hop === -1) return xy(from + hop * t); const k = Math.floor(t), [a, b] = xy(from + hop * k), [c, d] = xy(from + hop * (k + 1)); return [a + (c - a) * (t - k), b + (d - b) * (t - k)]; };
    const trail = (from, hop, t) => { const pts = []; const st = hop === 1 || hop === -1 ? Math.max(0.1, n / 90) : 1; const max = Math.min(t, hop === 1 || hop === -1 ? n : 400); for (let k = 0; k < max; k += st) pts.push(at(from, hop, k)); pts.push(at(from, hop, max)); return pts.map((p) => p.map((x) => x.toFixed(1)).join(',')).join(' '); };
    const mark = (i, who) => { const g = $(`.st[data-i="${i}"]`, el); g.classList.add('mark', who); const t = $('text', g); t.removeAttribute('hidden'); if (long) { const [x, y] = xy(i, R - 48); t.setAttribute('x', x); t.setAttribute('y', y); } };
    return {
      ride(r, animate = true, done) {
        cancelAnimationFrame(raf); const N = BigInt(n); let hop = Number(mod(r.hop, N)); if (hop > n / 2 && r.hop < 0n) hop -= n; if (r.hop === 1n) hop = 1; const times = Number(r.times > 100000n ? r.times % N + N * 50n : r.times), end = Number(mod(BigInt(r.from) + r.hop * r.times, N));
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline'); line.setAttribute('class', `trail ${r.who}`); $$('.trail', el).forEach((t) => t.classList.add('old')); trails.append(line); train.setAttribute('class', `train ${r.who}`);
        const total = Number(r.hop < 0n ? -r.hop : r.hop) * Number(r.times), fin = () => { line.setAttribute('points', trail(r.from, hop, times)); const [x, y] = xy(end); train.setAttribute('cx', x); train.setAttribute('cy', y); mark(end, r.who); mid.textContent = `${total} ${total === 1 ? 'stop' : 'stops'}`; mid2.textContent = total >= n ? `${Math.floor(total / n)} ${total < 2 * n ? 'lap' : 'laps'} + ${total % n}` : r.hop === 1n ? '' : `${r.times} × ${String(r.hop).replace('-', '−')}`; done?.(); };
        if (!animate || calm() || document.hidden) return fin();
        const T = Math.min(2600, 500 + times * 110), t0 = performance.now();
        const f = (now) => { if (!el.isConnected) return; const k = Math.min(1, (now - t0) / T), t = times * k, [x, y] = at(r.from, hop, t); if (k >= 1) return fin(); train.setAttribute('cx', x); train.setAttribute('cy', y); line.setAttribute('points', trail(r.from, hop, t)); mid.textContent = `${Math.floor(t) * Math.abs(Number(r.hop))}`; mid2.textContent = ''; raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
      },
    };
  }
  // A loop with a list of rides, one per step.
  function rides(el, data, start = 0) {
    el.classList.add('rides'); el.innerHTML = '<div class="ring"></div><div class="side"></div>'; const side = $('.side', el);
    return steps(side, data.rides.length, (v, i) => { const l = loop($('.ring', el), data.names); data.rides.slice(0, i).forEach((r) => l.ride(r, false)); l.ride(data.rides[i], true); v.innerHTML = `<p class="cap ${data.rides[i].who}">${data.rides[i].text}</p>${data.note ? `<p class="dim">${data.note}</p>` : ''}`; }, 'Ride');
  }

  // Who computes what, and what crosses the wire.
  function flowRows(s, v) {
    const rows = [], own = s.inputs.filter((x) => x.who), pub = s.inputs.filter((x) => !x.who); const late = new Set(s.steps.filter((t) => t.after).map((t) => t.after));
    if (pub.length) rows.push({ all: pub.map((x) => pill(x.label.split(' (')[0], v[x.k])).join(' '), note: 'Everybody knows' });
    for (const w of ['A', 'B']) { const l = own.filter((x) => x.who === w && !late.has(x.k)); const open = l.filter((x) => !x.secret); if (l.length) rows.push({ who: w, send: open.map((x) => pill(x.label.split(' (')[0], v[x.k])).join(' ') || null, body: `Chooses ${l.map((x) => pill(x.label.split(' (')[0], v[x.k], x.secret)).join(' ')}` }); }
    for (const t of s.steps) { if (t.after) { const x = s.inputs.find((y) => y.k === t.after); rows.push({ who: x.who, body: `Picks a random ${pill(x.label.split(' (')[0], v[x.k])}`, send: pill(x.label.split(' (')[0], v[x.k]) }); } const p = pill(t.sym, v[t.k], t.secret); rows.push({ who: t.who, body: `<span class="fx">${fm(t.f)}</span>${p}`, send: t.send ? p : null }); }
    return rows;
  }
  function flow(el, s, v) {
    const rows = flowRows(s, v), names = { A: s.actors[0], B: s.actors[1] };
    el.classList.add('flow');
    return steps(el, rows.length, (view, i) => {
      if (!view.dataset.on) { view.dataset.on = 1; view.innerHTML = `<div class="lanes"><b class="A">${names.A}</b><b class="B">${names.B}</b></div>${rows.map((r) => (r.all ? `<div class="msg all"><span>${r.note}</span> ${r.all}</div>` : `<div class="msg ${r.who} ${r.send ? 'send' : ''}"><div class="card ${r.who}">${r.body}</div>${r.send ? `<div class="wire" aria-label="sent to ${names[r.who === 'A' ? 'B' : 'A']}"><i></i><span>${r.send}</span></div>` : ''}</div>`)).join('')}<p class="eve"></p>`; }
      $$('.msg', view).forEach((m, k) => { m.classList.toggle('later', k > i); m.classList.toggle('now', k === i); });
      $('.eve', view).innerHTML = `Eve has seen: ${rows.slice(0, i + 1).map((r) => r.all || r.send).filter(Boolean).join(' ')}`;
    });
  }
  Object.assign(LL, { $, $$, esc, load, save, pill, stepper: steps, loop, rides, flow, calm });
})(globalThis);
