import test from 'node:test'; import assert from 'node:assert/strict'; import { LL } from './load.mjs';
const { S, solve, defaults, show } = LL, P = (x, y) => ({ x: BigInt(x), y: BigInt(y) });
const run = (id, o = {}) => { const v = { ...defaults(S[id]), ...Object.fromEntries(Object.entries(o).map(([k, x]) => [k, typeof x === 'number' ? BigInt(x) : x])) }; S[id].check(v); return solve(S[id], v); };
const want = (r, o) => { for (const [k, x] of Object.entries(o)) assert.equal(show(r[k]), typeof x === 'object' ? show(x) : String(x), k); };
test('solved number theory examples', () => {
  want(run('gcd'), { d: 21 }); want(run('gcd', { a: 973, b: 301 }), { d: 7 }); want(run('gcd', { a: 280, b: 168 }), { d: 56 });
  want(run('inverse'), { d: 1783 }); want(run('inverse', { a: 101, n: 733 }), { d: 479 }); want(run('inverse', { a: 211, n: 101 }), { d: 45 }); want(run('inverse', { a: 5, n: 11 }), { d: 9 });
  want(run('shrink'), { phi: 6, r: 4, ans: 4 }); want(run('shrink', { a: 3, x: 50, n: 8 }), { phi: 4, ans: 1 }); want(run('shrink', { a: 2, x: 6, n: 9 }), { phi: 6, ans: 1 });
  want(run('congruence'), { x: 2 }); want(run('crt'), { N: 105, x: 23 }); want(run('generator'), { yes: 'yes' }); want(run('generator', { g: 2 }), { yes: 'no' });
});
test('solved RSA, DH and ElGamal examples', () => {
  want(run('rsa'), { n: 91, phi: 72, d: 29, C: 82, M2: 10 }); want(run('rsa', { p: 5, q: 11, e: 3, M: 7 }), { d: 27, C: 13, M2: 7 }); want(run('rsa', { p: 61, q: 53, e: 7, M: 2 }), { n: 3233, phi: 3120, d: 1783 });
  want(run('rsacrt'), { mp: 3, mq: 10, M: 10 }); want(run('blind'), { mb: 24, sb: 29, ri: 37, s: 28, V: 7 }); want(run('blind', { r: 2 }), { mb: 1, sb: 1, ri: 28, s: 28 });
  want(run('dh'), { ya: 8, yb: 19, ka: 2, kb: 2 }); want(run('dh', { p: 1019, g: 2, xa: 187, xb: 569 }), { ya: 986, yb: 679, ka: 919, kb: 919 }); want(run('dh', { p: 11, g: 2, xa: 3, xb: 4 }), { ka: 4 });
  want(run('elgamal'), { Y: 4, C1: 10, C2: 6, K2: 18, Ki: 9, M2: 8 }); want(run('elgamal', { X: 6, M: 10, k: 3 }), { Y: 8, C1: 10, C2: 14 }); want(run('elgamal', { p: 11, g: 2, X: 6, M: 10, k: 8 }), { Y: 9, C1: 3, C2: 8, M2: 10 }); want(run('elgdec'), { K: 6, Ki: 4, M: 13 });
  want(run('sign'), { Y: 8, S1: 17, ki: 19, S2: 12, lhs: 9, rhs: 9, ok: 'yes' }); want(run('sign', { X: 4, M: 8, k: 5 }), { S1: 20, S2: 12, lhs: 16 }); want(run('verify'), { lhs: 16, rhs: 21, ok: 'no' }); want(run('verify', { S2: 12 }), { ok: 'yes' }); want(run('leak'), { X: 6 });
});
test('solved curve examples', () => {
  want(run('ecadd'), { l: 11, R: P(3, 13) }); const t = { a: 2, b: 3, p: 5 }; want(run('ecadd', { ...t, P: P(1, 1), Q: P(3, 1) }), { R: P(1, 4) }); want(run('ecadd', { ...t, P: P(1, 1), Q: P(1, 1) }), { R: P(3, 4) }); want(run('ecmul', { ...t, G: P(1, 1), k: 3 }), { R: P(2, 0) });
  want(run('ecadd', { a: 0, b: -2, p: 7, P: P(3, 2), Q: P(5, 5) }), { R: P(3, 5) }); want(run('ecadd', { a: 0, b: -2, p: 7, P: P(3, 2), Q: P(3, 2) }), { R: P(5, 2) });
  want(run('ecmul', { a: 4, b: 3, G: P(7, 11), k: 44 }), { R: P(1, 13) }); want(run('ecmul', { a: 9, b: 17, G: P(16, 5), k: 9 }), { R: P(4, 5) }); for (const [k, x] of [[2, P(7, 12)], [3, P(19, 5)], [5, P(9, 16)], [8, P(13, 16)], [28, 'O']]) want(run('ecmul', { k }), { R: x });
  want(run('ecdh'), { Pa: P(7, 2), Pb: P(3, 6), ka: P(10, 9), kb: P(10, 9) }); want(run('ecdh', { ...t, G: P(3, 1), na: 2, nb: 4 }), { Pa: P(3, 4), Pb: P(3, 1), ka: P(3, 4) });
  // One handout prints the answers of another curve here. Checked with a separate program.
  want(run('ecdh', { a: 4, b: 20, p: 29, G: P(1, 5) }), { Pa: P(24, 22), Pb: P(6, 12), ka: P(4, 10) });
  want(run('ecelg'), { Pb: P(7, 12), C1: P(7, 12), kP: P(17, 3), C2: P(3, 13), M: P(9, 7) }); want(run('ecelg', { a: 1, b: 6, p: 11, G: P(2, 7), nb: 7, Pm: P(10, 9), k: 3 }), { C1: P(8, 3), C2: P(10, 2), M: P(10, 9) });
  want(run('ecdsa'), { Q: P(3, 6), r: 8, ki: 9, s: 7, w: 2, u1: 1, u2: 3, V: P(8, 3), ok: 'yes' }); want(run('ecpoints', { a: 4, b: 1, p: 7 }), { D: 3, c: 5 });
});
test('solved zero-knowledge examples', () => {
  want(run('schnorr'), { y: 8, t: 16, s: 3, lhs: 8, rhs: 8 }); want(run('schnorr', { x: 6, r: 3, c: 4 }), { y: 18, t: 8, s: 5, lhs: 9, rhs: 9 }); want(run('reuse'), { x: 3, r: 4 }); want(run('gq'), { y: 13, x: 9, z: 28, lhs: 7, rhs: 7 }); want(run('gq', { N: 143, e: 2, s: 7, r: 10 }), { y: 49, x: 100, z: 70, lhs: 38, rhs: 38 });
  want(run('pedersen'), { h: 13, c: 4 }); want(run('pok'), { c: 4, d: 6, u: 8, w: 1, lhs: 16, rhs: 16 }); want(run('range'), { bits: '1, 1, 0, 0', r: 44, Cs: '18, 7, 3, 34', C: 17, Pr: 27, ga: 32, T: 27 }); want(run('range', { m: 7, a: 0 }), { Cs: '18, 7, 6, 34', C: 9, Pr: 9 }); want(run('range', { m: 20, r0: 1, r1: 2, r2: 3, r3: 1 }), { Cs: '3, 18, 27, 3', r: 25, C: 7, Pr: 36 });
  want(run('bitcommit'), { qr: '1, 4, 16', c: 20, bad: 'no' }); want(run('ecschnorr'), { Y: P(10, 6), C: P(9, 16), s: 11, lhs: P(13, 10), rhs: P(13, 10), ok: 'yes' });
});
test('every station: examples work, random numbers work, and protocols always close', () => {
  const ends = { rsa: ['M', 'M2'], blind: ['m', 'V'], dh: ['ka', 'kb'], elgamal: ['M', 'M2'], ecdh: ['ka', 'kb'], ecelg: ['Pm', 'M'] };
  for (const s of Object.values(S)) for (let i = 0; i < 60; i++) {
    const v = i ? s.make() : defaults(s); s.check(v); const r = solve(s, v);
    if (ends[s.id]) assert.equal(show(r[ends[s.id][0]]), show(r[ends[s.id][1]]), s.id); if (r.ok !== undefined && s.id !== 'verify') assert.equal(r.ok, true, s.id);
    for (const st of s.steps) { const o = st.run(r); assert.ok(o.w && !/undefined|NaN|\[object|null/.test(o.w), `${s.id}.${st.k}: ${o.w}`); if (st.slips) st.slips(r); }
    const g = LL.grade(s, v, s.steps.map((st) => LL.parse(show(r[st.k]).replace('−', '-'), st.type))); assert.ok(g.every((x) => x.state === 'right'), `${s.id} ${JSON.stringify(g)}`);
    if (s.loop) { const l = s.loop(r); if (l) for (const x of l.rides) { assert.ok(!/undefined|NaN/.test(x.text)); } }
  }
});
test('loop rides end where the text says', () => {
  for (const [id, last, key] of [['dh', 3, 'kb'], ['elgamal', 3, 'M2'], ['sign', 2, 'rhs'], ['ecdsa', 2, 'V'], ['schnorr', 1, 'rhs'], ['pedersen', 1, 'c'], ['ecelg', 3, 'M'], ['rsa', 1, 'M'], ['ecschnorr', 1, 'rhs']]) { const r = solve(S[id], defaults(S[id])), l = S[id].loop(r), x = l.rides[last], n = BigInt(l.names.length); assert.equal(l.names[Number(LL.mod(BigInt(x.from) + x.hop * x.times, n))], show(r[key]), id); }
});
test('marking: a carried mistake costs one step, and known slips are named', () => {
  const s = S.rsa, v = defaults(s); // wrong d, then decrypt correctly with the wrong d
  const g = LL.grade(s, v, [91n, 72n, 43n, 82n, LL.pow(82n, 43n, 91n)]); assert.deepEqual(g.map((x) => x.state), ['right', 'right', 'wrong', 'right', 'carried']); assert.match(g[2].msg, /minus/);
  assert.match(LL.grade(s, v, [91n, 72n, -43n, null, null])[2].msg, /same mod 72/);
  assert.match(LL.grade(S.sign, defaults(S.sign), [8n, 17n, LL.inv(7n, 23n), null, null, null, null])[2].msg, /p − 1/);
  assert.match(LL.grade(S.ecadd, defaults(S.ecadd), [true, 11n, P(3, 10)])[2].msg, /mirrored/);
});
test('bad input gives a clear message', () => { assert.throws(() => run('rsa', { e: 6 }), /gcd/); assert.throws(() => run('sign', { k: 4 }), /gcd/); assert.throws(() => run('ecadd', { P: P(1, 1) }), /not on this curve/); assert.throws(() => run('dh', { p: 21 }), /not prime/); });
