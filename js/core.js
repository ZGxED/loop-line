// Pure maths. Every function that ends in W returns { v: value, w: html with the working }.
(function (root) {
  const LL = root.LL = root.LL || {};
  const B = BigInt, mod = (a, m) => ((a % m) + m) % m, abs = (a) => (a < 0n ? -a : a);
  // Small markup for maths: ^{..} _{..} and * for the times sign.
  const fm = (s) => String(s).replace(/\^\{([^}]*)\}/g, '<sup>$1</sup>').replace(/\^\(((?:[^()]|\([^()]*\))*)\)/g, '<sup>$1</sup>').replace(/\^([A-Za-z0-9]+)/g, '<sup>$1</sup>').replace(/([A-Za-z])_([A-Za-z0-9])(?![A-Za-z])/g, '$1<sub>$2</sub>').replace(/_\{([^}]*)\}/g, '<sub>$1</sub>').replace(/\*/g, '×').replace(/(^|[\s(=≡+,×])-(?=[\d(A-Za-z])/g, '$1−').replace(/ - /g, ' − ');
  const L = (s, c = '') => `<div class="ln ${c}">${fm(s)}</div>`;
  const O = { inf: true };
  const show = (v) => (v === undefined || v === null ? '' : v === true ? 'yes' : v === false ? 'no' : Array.isArray(v) ? v.map(show).join(', ') : typeof v === 'object' ? (v.inf ? 'O' : `(${v.x}, ${v.y})`) : String(v).replace('-', '−'));
  const same = (a, b) => (Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((x, i) => same(x, b[i])) : a && b && typeof a === 'object' && typeof b === 'object' ? (a.inf || b.inf ? !!a.inf === !!b.inf : a.x === b.x && a.y === b.y) : a === b);
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };
  const par = (n) => (n < 0n ? `(${n})` : `${n}`);
  const divide = (x, m) => { const r = mod(x, m), q = (x - r) / m; return q === 0n ? `${x}` : `${x} = ${par(q)}*${m} + ${r}`; };
  const reduce = (x, m) => (x >= 0n && x < m ? '' : `, and ${divide(x, m)}`);

  function gcd(a, b) { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; }
  function gcdW(a, b) {
    a = abs(a); b = abs(b); need(a || b, 'gcd(0, 0) has no answer. Change one number.'); if (a < b) [a, b] = [b, a];
    let w = '', last = a; const rows = [];
    while (b) { const q = a / b, r = a % b; rows.push([a, q, b, r]); w += L(`${a} = ${q}*${b} + ${r}`); last = b; [a, b] = [b, r]; }
    return { v: last, w: w + L(`Last remainder before 0: <b>${last}</b>`), rows };
  }
  function inv(a, m) { let [r0, r1, t0, t1] = [m, mod(a, m), 0n, 1n]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [t0, t1] = [t1, t0 - q * t1]; } return r0 === 1n ? mod(t0, m) : null; }
  function invW(a, m) {
    need(m > 1n, 'The modulus must be at least 2.');
    const a0 = a; a = mod(a, m); const g = gcd(a, m);
    need(g === 1n, `${a0} has no inverse mod ${m}, because gcd(${a}, ${m}) = ${g}, not 1.`);
    let w = a0 !== a ? L(`${a0} ≡ ${a} (mod ${m})`) : '';
    if (a === 1n) return { v: 1n, w: w + L('1 is its own inverse.'), rows: [] };
    let [r0, r1, t0, t1] = [m, a, 0n, 1n]; const rows = [];
    while (r1) { const q = r0 / r1, r2 = r0 - q * r1, t2 = t0 - q * t1; rows.push({ r0, r1, q, r2, t0, t1, t2 }); [r0, r1, t0, t1] = [r1, r2, t1, t2]; }
    const v = mod(t0, m), use = rows.slice(0, -1);
    w += use.map((r) => L(`${r.r0} = ${r.q}*${r.r1} + ${r.r2}`)).join('');
    w += `<table class="eea"><thead><tr><th>q</th><th>r</th><th>t</th></tr></thead><tbody><tr><td></td><td>${m}</td><td>0</td></tr><tr><td></td><td>${a}</td><td>1</td></tr>${use.map((r) => `<tr><td>${r.q}</td><td>${r.r2}</td><td>${show(r.t2)} <small>= ${show(r.t0)} − ${r.q}×${r.t1 < 0n ? `(${show(r.t1)})` : r.t1}</small></td></tr>`).join('')}</tbody></table>`;
    w += L(`r reached 1, so the inverse is t = ${t0}${t0 !== v ? ` ≡ ${t0} + ${m} = <b>${v}</b>` : ''}`);
    // Back-substitution: 1 = x×(bigger) + y×(smaller), climbing up the lines.
    let k = use.length - 1, x = 1n, y = -use[k].q, back = L(`1 = ${use[k].r0} - ${use[k].q}*${use[k].r1}`);
    while (k > 0) { k--; const q = use[k].q; [x, y] = [y, x - q * y]; back += L(`1 = ${par(x)}*${use[k].r0} + ${par(y)}*${use[k].r1}`); }
    w += `<details class="alt"><summary>Same thing with back-substitution</summary>${back}${L(`The number in front of ${a} is ${y}${y < 0n ? `, and ${y} + ${m} = ${mod(y, m)}` : ''}`)}</details>`;
    w += L(`Check: ${a}*${v} = ${divide(a * v, m)}`);
    return { v, w, rows: use };
  }
  function pow(b, e, m) { let r = 1n; b = mod(b, m); while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return mod(r, m); }
  function powW(b, e, m) {
    need(m > 1n, 'The modulus must be at least 2.'); need(e >= 0n, 'Use an exponent of 0 or more here. For a negative power, find the inverse first.');
    let w = ''; const b0 = b; b = mod(b, m); if (b !== b0) w += L(`${b0} ≡ ${b} (mod ${m})`);
    const v = pow(b, e, m), end = (x) => ({ v, w: w + x, squares: [], used: [] });
    if (e === 0n) return end(L(`${b}^{0} = 1`)); if (e === 1n) return end(L(`${b}^{1} = ${b}`)); if (b <= 1n) return end(L(`${b}^{${e}} = ${b}`));
    if (e <= 3n && b ** e < 100000n) return end(L(`${b}^{${e}} = ${divide(b ** e, m)}${b ** e >= m ? ` → <b>${v}</b>` : ''}`));
    const squares = [[1n, b]]; for (let k = 2n; k <= e; k *= 2n) { const s = squares[squares.length - 1][1]; squares.push([k, s * s % m]); }
    const used = squares.filter(([k]) => (e / k) & 1n).reverse();
    w += L(`Split the exponent: ${e} = ${used.map((u) => u[0]).join(' + ')}`);
    w += '<div class="sq">' + squares.map(([k, s], i) => { const on = used.some((u) => u[0] === k); const p = i && squares[i - 1][1]; return `<div class="${on ? 'on' : ''}">${fm(i ? `${b}^{${k}} ≡ ${p}^{2} = ${p * p}` : `${b}^{1}`)}${i && p * p < m ? '' : ` ≡ <b>${s}</b>`}</div>`; }).join('') + '</div>';
    if (used.length > 1) { w += L(`${b}^{${e}} ≡ ${used.map((u) => u[1]).join(' * ')}`); let acc = used[0][1]; for (const [, s] of used.slice(1)) { const t = acc * s; w += L(`${acc} * ${s} = ${divide(t, m)}`); acc = t % m; } }
    return { v, w: w + L(`${b}^{${e}} mod ${m} = <b>${v}</b>`), squares, used };
  }
  function isPrime(n) {
    if (n < 2n) return false; for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) { if (n === p) return true; if (n % p === 0n) return false; }
    let d = n - 1n, s = 0; while (!(d & 1n)) { d >>= 1n; s++; }
    next: for (const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) { let x = pow(a, d, n); if (x === 1n || x === n - 1n) continue; for (let i = 1; i < s; i++) { x = x * x % n; if (x === n - 1n) continue next; } return false; }
    return true;
  }
  function factor(n) { // [[prime, power]]
    const out = []; let p = 2n, tries = 0;
    while (p * p <= n) { if (isPrime(n)) break; let k = 0; while (n % p === 0n) { n /= p; k++; } if (k) out.push([p, k]); p += p === 2n ? 1n : 2n; need(++tries < 300000, 'This number is too large to factor here. That is exactly what keeps RSA safe.'); }
    if (n > 1n) out.push([n, 1]); return out;
  }
  function phiW(n) {
    need(n >= 1n, 'n must be 1 or more.'); if (n === 1n) return { v: 1n, w: L('φ(1) = 1') };
    const f = factor(n); let v = n; f.forEach(([p]) => { v = v / p * (p - 1n); });
    if (f.length === 1 && f[0][1] === 1) return { v, w: L(`${n} is prime, so φ(${n}) = ${n} - 1 = <b>${v}</b>`), f };
    const fs = f.map(([p, k]) => (k > 1 ? `${p}^{${k}}` : `${p}`)).join(' * ');
    return { v, w: L(`${n} = ${fs}`) + (f.every(([, k]) => k === 1) ? L(`φ(${n}) = ${f.map(([p]) => `(${p} - 1)`).join('')} = ${f.map(([p]) => p - 1n).join('*')} = <b>${v}</b>`) : L(`φ(${n}) = ${n} * ${f.map(([p]) => `(1 - 1/${p})`).join(' * ')} = <b>${v}</b>`) + L('A repeated prime is used once in this formula.')), f };
  }
  const phi = (n) => phiW(n).v;
  // Elliptic curves: E = { a, b, p }
  const onCurve = (P, E) => P.inf || mod(P.y * P.y - (P.x ** 3n + E.a * P.x + E.b), E.p) === 0n;
  const neg = (P, E) => (P.inf ? O : { x: mod(P.x, E.p), y: mod(-P.y, E.p) });
  function addW(P, Q, E) {
    const p = E.p; if (P.inf) return { v: Q, w: L(`O + ${show(Q)} = ${show(Q)}`) }; if (Q.inf) return { v: P, w: L(`${show(P)} + O = ${show(P)}`) };
    P = { x: mod(P.x, p), y: mod(P.y, p) }; Q = { x: mod(Q.x, p), y: mod(Q.y, p) };
    if (P.x === Q.x && mod(P.y + Q.y, p) === 0n) return { v: O, w: L(P.y === 0n ? `y = 0, so the tangent is vertical: ${show(P)} + ${show(P)} = <b>O</b>` : `Same x, opposite y: ${show(P)} + ${show(Q)} = <b>O</b>`) };
    const dbl = same(P, Q); let top, bot, w;
    if (dbl) { top = 3n * P.x * P.x + E.a; bot = 2n * P.y; w = L(`Same point, so use the doubling slope: λ = (3*${P.x}^{2} + ${par(E.a)}) / (2*${P.y}) = ${top} / ${bot}`); }
    else { top = Q.y - P.y; bot = Q.x - P.x; w = L(`λ = (${Q.y} - ${P.y}) / (${Q.x} - ${P.x}) = ${par(top)} / ${par(bot)}`); }
    const t = mod(top, p), d = mod(bot, p), i = inv(d, p); need(i !== null, 'This slope has no inverse, so p is not prime.');
    if (t !== top || d !== bot) w += L(`Reduce mod ${p}: ${t} / ${d}`);
    if (d !== 1n) w += L(`${d}^{-1} ≡ ${i} (check: ${d}*${i} = ${divide(d * i, p)})`);
    const l = t * i % p, x = mod(l * l - P.x - Q.x, p), y = mod(l * (P.x - x) - P.y, p), rx = l * l - P.x - Q.x, ry = l * (P.x - x) - P.y;
    w += L(`λ = ${t}*${i} = ${divide(t * i, p)}${t * i >= p ? ` → <b>${l}</b>` : ''}`);
    w += L(`x_{3} = ${l}^{2} - ${P.x} - ${Q.x} = ${rx}${rx !== x ? ` ≡ <b>${x}</b>` : ''}`) + L(`y_{3} = ${l}*(${P.x} - ${x}) - ${P.y} = ${ry}${ry !== y ? ` ≡ <b>${y}</b>` : ''}`);
    return { v: { x, y }, w, l };
  }
  const add = (P, Q, E) => addW(P, Q, E).v;
  function mul(k, P, E) { if (k < 0n) { k = -k; P = neg(P, E); } let R = O; while (k > 0n) { if (k & 1n) R = add(R, P, E); P = add(P, P, E); k >>= 1n; } return R; }
  function mulW(k, P, E, nm = 'P') {
    const sub = (t, r) => `<div class="op"><div class="ln"><b>${fm(t)} = ${show(r.v)}</b></div>${r.w}</div>`;
    if (k === 0n || P.inf) return { v: O, w: L(`0 * ${nm} = O`) }; if (k < 0n) { const r = mulW(-k, neg(P, E), E, `(-${nm})`); return r; }
    if (k === 1n) return { v: P, w: L(`1 * ${nm} = ${nm} = ${show(P)}`) };
    const bits = []; for (let b = 1n; b <= k; b *= 2n) if ((k / b) & 1n) bits.push(b);
    const n = (c) => (c === 1n ? nm : `${c}${nm}`); let w = bits.length > 1 ? L(`${k} = ${[...bits].reverse().join(' + ')}, so ${k}${nm} = ${[...bits].reverse().map(n).join(' + ')}`) : '', D = P; const have = new Map([[1n, P]]);
    for (let b = 2n; b <= k; b *= 2n) { const r = addW(D, D, E); w += sub(`${n(b)} = ${n(b / 2n)} + ${n(b / 2n)}`, r); D = r.v; have.set(b, D); }
    let s = bits[bits.length - 1], R = have.get(s);
    for (const b of bits.slice(0, -1).reverse()) { const r = addW(R, have.get(b), E); w += sub(`${n(s + b)} = ${n(s)} + ${n(b)}`, r); R = r.v; s += b; }
    return { v: R, w };
  }
  const smooth = (E) => mod(4n * E.a ** 3n + 27n * E.b ** 2n, E.p);
  function points(E) { const sq = new Map(), out = []; for (let y = 0n; y < E.p; y++) { const s = y * y % E.p; sq.set(s, [...(sq.get(s) || []), y]); } for (let x = 0n; x < E.p; x++) for (const y of sq.get(mod(x ** 3n + E.a * x + E.b, E.p)) || []) out.push({ x, y }); return out; }
  function multiples(P, E, max = 200) { const out = [O]; let R = P; while (!R.inf) { out.push(R); if (out.length > max) return null; R = add(R, P, E); } return out; }
  function powers(g, p, max = 200) { g = mod(g, p); if (gcd(g, p) !== 1n) return null; const out = [1n]; let r = g; while (r !== 1n) { out.push(r); if (out.length > max) return null; r = r * g % p; } return out; }
  function isGen(g, p) { return gcd(g, p) === 1n && factor(p - 1n).every(([q]) => pow(g, (p - 1n) / q, p) !== 1n); }
  Object.assign(LL, { B, mod, fm, L, O, show, same, need, par, divide, gcd, gcdW, inv, invW, pow, powW, isPrime, factor, phi, phiW, onCurve, neg, add, addW, mul, mulW, smooth, points, multiples, powers, isGen });
})(globalThis);
