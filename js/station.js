// One station: the idea, your own numbers, practice.
(function (root) {
  const LL = root.LL, { S, V, $, $$, esc, fm, show, load, save, pill, solve, defaults, makeInput, grade, parse } = LL;
  const TABS = [['idea', 'The idea'], ['calc', 'Your numbers'], ['practise', 'Practise']];
  const raw = (v) => show(v).replace(/−/g, '-');
  const place = (t) => (t === 'point' ? '(x, y) or O' : t === 'list' ? '1, 2, 3' : '');
  LL.answerField = (st, i, val = '') => (st.type === 'bool' ? `<select data-i="${i}" aria-label="${esc(st.ask)}"><option value="">Choose</option><option ${val === 'yes' ? 'selected' : ''}>yes</option><option ${val === 'no' ? 'selected' : ''}>no</option></select>` : `<input data-i="${i}" type="text" autocomplete="off" ${st.type ? '' : 'inputmode="text"'} placeholder="${place(st.type)}" value="${esc(val)}" aria-label="${esc(st.ask)}">`);
  LL.givens = (s, v) => `<p class="given">${s.inputs.map((x) => pill(x.label.split(' (')[0], v[x.k], x.secret)).join(' ')}</p>${s.inputs.some((x) => x.k === 'b') && s.inputs.some((x) => x.k === 'a') && s.steps.some((t) => /curve|λ|\* G/.test(t.f)) ? `<p class="dim">Curve: ${fm(`y^{2} ≡ x^{3} + ax + b (mod p)`)}</p>` : ''}`;
  LL.stepCard = (st, i, v, open = true) => { let r; try { r = st.run(v); } catch (e) { return { html: `<li class="calc"><h3>${fm(st.ask)}</h3><p class="err">${esc(e.message)}</p></li>`, stop: true }; } return { v: r.v, html: `<li class="calc ${st.who || ''}"><h3>${fm(st.ask)}</h3><p class="fx">${fm(st.f)}</p><details class="work" ${open ? 'open' : ''}><summary>Working</summary>${r.w}</details><p class="res">${pill(st.sym, r.v, st.secret)}</p></li>` }; };

  LL.station = (main, id, tab, query) => {
    const s = S[id], ln = LL.lineOf(id), k = ln.stops.indexOf(id); tab = TABS.some((t) => t[0] === tab) ? tab : 'idea'; const ends = []; const next = ln.stops[k + 1], done = load('done', []);
    main.innerHTML = `<div class="wrap station ${ln.color}"><nav class="strip-h" aria-label="${ln.name} line"><b>${ln.name}</b><ol>${ln.stops.map((x) => `<li class="${done.includes(x) ? 'done' : ''}"><a href="#/${x}/${tab}" ${x === id ? 'aria-current="page"' : ''}><i></i>${S[x].name}</a></li>`).join('')}</ol></nav>
      <h1>${s.name}</h1><p class="lead">${fm(s.q)}</p><nav class="tabs" aria-label="Parts of this station">${TABS.map(([t, n]) => `<a href="#/${id}/${t}" ${t === tab ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav><div class="body"></div>
      <p class="row onward">${tab === 'idea' ? `<a class="btn main" href="#/${id}/calc">Try your own numbers</a><a class="btn" href="#/${id}/practise">Practise</a>` : tab === 'calc' ? `<a class="btn main" href="#/${id}/practise">Practise with new numbers</a>` : next ? `<a class="btn" href="#/${next}">Next station: ${S[next].name}</a>` : '<a class="btn" href="#/">Back to the map</a>'}</p></div>`;
    const cur = $('.strip-h [aria-current]', main).closest('li'), bar = $('.strip-h ol', main); bar.scrollLeft = cur.offsetLeft - bar.offsetLeft - bar.clientWidth / 2 + cur.offsetWidth / 2;
    const body = $('.body', main); ({ idea, calc, practise })[tab](); return () => ends.forEach((f) => f?.());

    function idea() {
      const v = solve(s, defaults(s)), lp = s.loop?.(v);
      body.innerHTML = `<div class="why">${s.why.map((x) => `<p>${fm(x)}</p>`).join('')}</div>${s.visual ? '<section class="vis"></section>' : ''}${lp ? '<section><h3>Ride it</h3><div class="ridebox"></div></section>' : ''}${id === 'mitm' ? '<section class="mid-vis"></section>' : ''}${!s.noflow && s.steps.some((t) => t.send) ? '<section><h3>Who sends what</h3><p class="legend"><span class="pill secret">filled = secret</span> <span class="pill">outlined = everybody can see it</span></p><div class="flowbox"></div></section>' : ''}
        <section><h3>The recipe</h3><ol class="recipe">${s.steps.map((t) => `<li><span class="fx">${fm(t.f)}</span><small>${fm(t.ask)}</small>${t.sheet ? '<em>on the sheet</em>' : ''}</li>`).join('')}</ol>${s.steps.every((t) => t.sheet) ? '' : '<p class="dim">Formulas without the “on the sheet” mark are not on the course formula sheet. Learn those.</p>'}</section>
        <section><h3>Where marks get lost</h3><dl class="traps">${s.traps.map(([a, b]) => `<dt>${fm(a)}</dt><dd>${fm(b)}</dd>`).join('')}</dl></section>${s.eve ? '<section class="evebox"></section>' : ''}`;
      if (s.visual) ends.push(V[s.visual]($('.vis', body))); if (lp) ends.push(LL.rides($('.ridebox', body), lp)); if (id === 'mitm') V.middle($('.mid-vis', body), s, v); if ($('.flowbox', body)) ends.push(LL.flow($('.flowbox', body), s, v)); if (s.eve) V.eve($('.evebox', body));
    }

    function calc() {
      const start = defaults(s); if (query) new URLSearchParams(query).forEach((x, key) => { const inp = s.inputs.find((y) => y.k === key), p = inp && parse(x, inp.type); if (p !== null && p !== undefined) start[key] = p; });
      body.innerHTML = `<form class="inputs">${s.inputs.map((x) => `<label class="${x.type || ''}"><span>${fm(x.label)}</span><input name="${x.k}" type="text" autocomplete="off" value="${esc(raw(start[x.k]))}">${x.hint ? `<small>${x.hint}</small>` : ''}</label>`).join('')}</form><div class="row"><button class="btn" type="button" data-a="rnd">Random numbers</button><button class="btn" type="button" data-a="ex">Back to the example</button><button class="btn" type="button" data-a="link">Copy link to these numbers</button><button class="btn" type="button" data-a="hide" aria-pressed="false">Hide the working</button></div><p class="err" role="alert"></p><p class="warn"></p><div class="out"></div>`;
      const form = $('.inputs', body), out = $('.out', body); let hide = false, stop, t;
      const read = () => { const v = {}; for (const x of s.inputs) { const p = parse(form.elements[x.k].value, x.type); if (p === null) throw new Error(`Fill in ${x.label}.`); if (p === undefined) throw new Error(x.type === 'point' ? `${x.label} must be a point like (3, 10).` : `${x.label} must be a whole number.`); v[x.k] = p; } return v; };
      const fill = (v) => { s.inputs.forEach((x) => { form.elements[x.k].value = raw(v[x.k]); }); go(); };
      const go = () => {
        stop?.(); stop = null; $('.err', body).innerHTML = $('.warn', body).innerHTML = ''; let v; try { v = read(); s.check(v); } catch (e) { $('.err', body).innerHTML = esc(e.message); out.classList.add('stale'); return; }
        out.classList.remove('stale'); $('.warn', body).textContent = LL.warn(s, v); let html = '', ok = true; for (const [i, st] of s.steps.entries()) { const c = LL.stepCard(st, i, v, !hide); html += c.html; if (c.stop) { ok = false; break; } v[st.k] = c.v; }
        out.innerHTML = `<ol class="chain">${html}</ol><div class="picture"></div>`; let lp = null; if (ok && s.loop) try { lp = s.loop(v); } catch { lp = null; } if (lp && lp.rides.length) { $('.picture', out).innerHTML = '<h3>The same thing on the loop</h3><div class="ridebox"></div>'; stop = LL.rides($('.ridebox', out), lp); } else $('.picture', out).innerHTML = s.loop && ok ? '<p class="dim">This loop has too many stations to draw. Smaller numbers bring the picture back.</p>' : '';
      };
      form.oninput = () => { clearTimeout(t); t = setTimeout(go, 250); }; form.onsubmit = (e) => { e.preventDefault(); go(); };
      $$('[data-a]', body).forEach((b) => { b.onclick = async () => { if (b.dataset.a === 'rnd') fill(makeInput(s)); if (b.dataset.a === 'ex') fill(defaults(s)); if (b.dataset.a === 'hide') { hide = !hide; b.setAttribute('aria-pressed', hide); b.textContent = hide ? 'Show the working' : 'Hide the working'; go(); } if (b.dataset.a === 'link') { const u = `${location.href.split('#')[0]}#/${id}/calc?${new URLSearchParams(s.inputs.map((x) => [x.k, form.elements[x.k].value]))}`; try { await navigator.clipboard.writeText(u); b.textContent = 'Copied'; } catch { prompt('Copy this link:', u); } setTimeout(() => { b.textContent = 'Copy link to these numbers'; }, 1500); } }; });
      ends.push(() => { clearTimeout(t); stop?.(); }); go();
    }

    function practise() {
      let v;
      const fresh = () => {
        v = makeInput(s);
        body.innerHTML = `<p>Work on paper. Each answer goes into the next step, as in the exam. If one number is wrong, the later steps are still marked by your method.</p>${LL.givens(s, v)}<form class="answers"><ol>${s.steps.map((st, i) => `<li><label>${fm(st.ask)}</label><div class="row"><span class="sym">${fm(st.sym)} =</span>${LL.answerField(st, i)}<button class="link" type="button" data-hint="${i}">Formula</button><button class="link" type="button" data-show="${i}">Show working</button></div><p class="fb" role="status"></p><div class="hint"></div></li>`).join('')}</ol><div class="row"><button class="btn main" type="submit">Check</button><button class="btn" type="button" data-new>New numbers</button></div><p class="total" role="status"></p></form>`;
        const li = $$('.answers > ol > li', body), seen = new Set();
        $$('[data-hint]', body).forEach((b) => { b.onclick = () => { $('.hint', li[b.dataset.hint]).innerHTML = `<p class="fx">${fm(s.steps[b.dataset.hint].f)}</p>`; }; });
        $$('[data-show]', body).forEach((b) => { b.onclick = () => { const i = +b.dataset.show, st = s.steps[i]; seen.add(i); const r = st.run(solve(s, v)); $('.hint', li[i]).innerHTML = `<p class="fx">${fm(st.f)}</p><div class="work">${r.w}</div><p class="res">${pill(st.sym, r.v)}</p>`; }; });
        $('[data-new]', body).onclick = fresh;
        $('form', body).onsubmit = (e) => {
          e.preventDefault(); const ans = s.steps.map((st, i) => parse($(`[data-i="${i}"]`, body).value, st.type)), g = grade(s, v, ans.map((a) => (a === undefined ? null : a)));
          g.forEach((r, i) => { if (ans[i] === undefined) { r.state = 'wrong'; r.msg = s.steps[i].type === 'point' ? 'Write a point like (3, 10), or O.' : s.steps[i].type === 'list' ? 'Write numbers with commas between them.' : 'Write one whole number.'; } li[i].className = r.state; $('.fb', li[i]).innerHTML = r.state === 'right' ? 'Right.' : r.state === 'empty' ? '' : fm(r.msg) || 'Not this. Open the formula, or look at the working.'; });
          const ok = g.filter((r) => r.state === 'right').length, car = g.filter((r) => r.state === 'carried').length, n = g.length;
          $('.total', body).textContent = ok === n ? (seen.size ? 'All right. Now try new numbers without opening the working.' : 'All right. This station is ticked off on your map.') : `${ok} of ${n} right${car ? `, and ${car} with the right method` : ''}.`;
          if (ok === n && !seen.size) save('done', [...new Set([...load('done', []), id])]);
        };
      };
      fresh();
    }
  };
})(globalThis);
