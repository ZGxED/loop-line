// The free sandbox: one line of maths per line, written as on paper. Every later line can use earlier names.
(function (root) {
  const LL = root.LL, { mod, L, O, show, same, need, par, divide, gcdW, inv, invW, pow, powW, phiW, neg, addW, mulW, onCurve } = LL;
  const isP = (x) => typeof x === 'object', words = ['gcd', 'phi', 'inv', 'curve'];
  function lex(s) {
    s = s.replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/⁻¹/g, '^-1').replace(/φ|ϕ/g, 'phi').replace(/≡|==|\?=/g, '==').replace(/\s+/g, ' ');
    const out = [], re = /\s*(?:(\d+)|([A-Za-zα-ωλΑ-Ω][\wα-ω]*'*)|(==|[-+*/^(),=]))/gy; let m, at = 0;
    while (at < s.length) { if (!s.slice(at).trim()) break; re.lastIndex = at; m = re.exec(s); need(m, `I cannot read “${s.slice(at).trim()[0]}”.`); at = re.lastIndex; out.push(m[1] ? { t: 'n', v: BigInt(m[1]) } : m[2] ? { t: m[2] === 'mod' || (words.includes(m[2]) && /^\s*\(/.test(s.slice(at)) && !/^\s*=/.test(s.slice(at))) ? m[2] : 'id', v: m[2] } : { t: m[3], v: m[3] }); }
    return out;
  }
  function parse(tokens) {
    let i = 0; const peek = () => tokens[i]?.t, eat = (t) => { need(peek() === t, tokens[i] ? `Expected “${t}” before “${tokens[i].v}”.` : `Something is missing at the end. Expected “${t}”.`); return tokens[i++]; };
    const sum = () => { let a = prod(); while (peek() === '+' || peek() === '-') { const o = tokens[i++].t; a = { o, a, b: prod() }; } return a; };
    const prod = () => { let a = unary(); for (;;) { const t = peek(); if (t === '*' || t === '/') { i++; a = { o: t, a, b: unary() }; } else if (t === 'id' || t === '(' || t === 'gcd' || t === 'phi' || t === 'inv') a = { o: '*', a, b: power() }; else return a; } };
    const unary = () => { if (peek() === '-') { i++; return { o: 'neg', a: unary() }; } return power(); };
    const power = () => { const a = atom(); if (peek() === '^') { i++; return { o: '^', a, b: peek() === '-' ? unary() : power() }; } return a; };
    const args = () => { eat('('); const l = [sum()]; while (peek() === ',') { i++; l.push(sum()); } eat(')'); return l; };
    const atom = () => { const t = peek(); if (t === 'n') return { o: 'n', v: tokens[i++].v }; if (t === 'id') return { o: 'id', v: tokens[i++].v }; if (['gcd', 'phi', 'inv', 'curve'].includes(t)) { i++; return { o: t, l: args() }; } if (t === '(') { const l = args(); return l.length === 1 ? l[0] : { o: 'pt', l }; } throw new Error(tokens[i] ? `I did not expect “${tokens[i].v}” here.` : 'The line stops too early.'); };
    const r = { e: sum() }; if (peek() === '==') { i++; r.eq = sum(); } if (peek() === 'mod') { i++; r.m = sum(); } need(i === tokens.length, `I did not expect “${tokens[i]?.v}” here.`); return r;
  }
  function run(line, env) {
    const T = lex(line); let name = null, tk = T;
    if (T[1]?.t === '=' && T[0].t === 'id') { name = T[0].v; tk = T.slice(2); } need(tk.length, 'Write something after the equals sign.');
    const tree = parse(tk); let w = ''; const E = () => { need(env.curve, 'First tell me the curve, for example: curve(1, 1, 23)'); return env.curve; };
    const op = (title, r) => { w += `<div class="op">${L(`<b>${title} = ${show(r.v)}</b>`)}${r.w}</div>`; return r.v; };
    const whole = (x, what) => { need(!isP(x), `${what} must be a number, not a point.`); return x; };
    const red = (x, m) => (m && !isP(x) ? mod(x, m) : x);
    function ev(n, m) {
      if (n.o === 'n') return n.v;
      if (n.o === 'id') { if (n.v in env.v) return env.v[n.v]; if (n.v === 'O') return O; throw new Error(`I do not know “${n.v}” yet. Give it a value on a line above.`); }
      if (n.o === 'pt') { need(n.l.length === 2, 'A point has two coordinates, for example (3, 10).'); const c = E(), P = { x: whole(ev(n.l[0]), 'x'), y: whole(ev(n.l[1]), 'y') }; need(onCurve(P, c), `${show(P)} is not on the curve.`); return { x: mod(P.x, c.p), y: mod(P.y, c.p) }; }
      if (n.o === 'curve') { need(n.l.length === 3, 'Write curve(a, b, p).'); const [a, b, p] = n.l.map((x) => whole(ev(x), 'This')); need(LL.isPrime(p) && p > 3n, `${p} is not a prime above 3.`); env.curve = { a, b, p }; w += L(`y^{2} ≡ x^{3} + ${par(a)}x + ${par(b)} (mod ${p})`); return { curve: true }; }
      if (n.o === 'gcd') { need(n.l.length === 2, 'Write gcd(a, b).'); const [a, b] = n.l.map((x) => whole(ev(x), 'This')); return op(`gcd(${a}, ${b})`, gcdW(a, b)); }
      if (n.o === 'phi') { need(n.l.length === 1, 'Write phi(n).'); const a = whole(ev(n.l[0]), 'n'); return op(`φ(${a})`, phiW(a)); }
      if (n.o === 'inv') { need(n.l.length === 2, 'Write inv(a, n).'); const [a, b] = n.l.map((x) => whole(ev(x), 'This')); return op(`${par(a)}^{-1} mod ${b}`, invW(a, b)); }
      if (n.o === 'neg') { const a = ev(n.a, m); if (!isP(a)) return red(-a, m); const r = neg(a, E()); w += L(`-${show(a)} = ${show(r)}`); return r; }
      if (n.o === '^') {
        const a = whole(ev(n.a, m), 'The base'), e = whole(ev(n.b), 'The exponent');
        if (!m) { need(e >= 0n, 'A negative power needs a modulus. Add “mod n” at the end of the line.'); need(e < 5000n, 'This gets huge. Add “mod n” at the end of the line.'); return a ** e; }
        if (e < 0n) { const i = op(`${par(a)}^{-1} mod ${m}`, invW(a, m)); return e === -1n ? i : op(`${i}^{${-e}} mod ${m}`, powW(i, -e, m)); }
        return op(`${par(a)}^{${e}} mod ${m}`, powW(a, e, m));
      }
      const a = ev(n.a, m), b = ev(n.b, m), pa = isP(a), pb = isP(b);
      if (n.o === '*') { if (pa || pb) { need(!(pa && pb), 'Two points cannot be multiplied. Only number × point.'); const [k, P] = pa ? [b, a] : [a, b]; return op(`${k} * ${show(P)}`, mulW(k, P, E(), 'P')); } if (m && a * b >= m) w += L(`${a} * ${b} = ${divide(a * b, m)}`); return red(a * b, m); }
      if (n.o === '/') { need(!pa && !pb, 'Points cannot be divided.'); if (m) { const i = op(`${par(b)}^{-1} mod ${m}`, invW(b, m)); w += L(`${a} * ${i} = ${divide(a * i, m)}`); return mod(a * i, m); } need(b !== 0n, 'You cannot divide by 0.'); need(a % b === 0n, `${a} / ${b} is not a whole number. Add “mod n” to use an inverse.`); return a / b; }
      if (pa !== pb) throw new Error('A point and a number cannot be added.');
      if (pa) { const c = E(); if (n.o === '-') { const N = neg(b, c); w += L(`-${show(b)} = ${show(N)}`); return op(`${show(a)} + ${show(N)}`, addW(a, N, c)); } return op(`${show(a)} + ${show(b)}`, addW(a, b, c)); }
      const s = n.o === '+' ? a + b : a - b; if (m && (s < 0n || s >= m)) w += L(`${a} ${n.o} ${b} = ${s} ≡ ${mod(s, m)} (mod ${m})`); return red(s, m);
    }
    const m = tree.m ? whole(ev(tree.m), 'The modulus') : null; if (m !== null) need(m > 1n, 'The modulus must be at least 2.');
    let v = ev(tree.e, m); if (!isP(v) && m) { const r = mod(v, m); if (r !== v) w += L(divide(v, m)); v = r; }
    if (tree.eq) { let b = ev(tree.eq, m); if (!isP(b) && m) b = mod(b, m); w += L(`Left: ${show(v)} &nbsp; Right: ${show(b)}`); return { name: null, v: same(v, b), w }; }
    if (v.curve) return { name: null, v: null, w };
    if (name) env.v[name] = v; return { name, v, w };
  }
  LL.notebook = (text) => { const env = { v: {}, curve: null }; return text.split('\n').map((line) => { const s = line.trim(); if (!s) return { blank: true }; if (s.startsWith('#')) return { note: s.slice(1).trim() }; try { return { line: s, ...run(s, env) }; } catch (e) { return { line: s, error: e.message }; } }); };
})(globalThis);
