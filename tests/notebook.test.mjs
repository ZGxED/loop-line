import test from 'node:test'; import assert from 'node:assert/strict'; import { LL } from './load.mjs';
const last = (t) => { const r = LL.notebook(t).filter((x) => !x.blank); return r[r.length - 1]; }, val = (t) => LL.show(last(t).v);
test('a chain written as on paper', () => {
  assert.equal(val('p = 61\nq = 53\ne = 7\nn = p*q\nphi = (p-1)(q-1)\nd = e^-1 mod phi\nC = 65^e mod n\nM = C^d mod n'), '65'); assert.equal(val('p=61\nq=53\nphi=(p-1)(q-1)\nd=7^-1 mod phi'), '1783');
  assert.equal(val('p=23\nX=6\nM=10\nk=7\nS1=5^k mod p\nki = k^-1 mod (p-1)\nS2 = ki*(M - X*S1) mod (p-1)'), '12'); assert.equal(val('5^10 == 8^17 * 17^12 mod 23'), 'yes'); assert.equal(val('-11 mod 7'), '3'); assert.equal(val('gcd(973,301)'), '7'); assert.equal(val('3/2 mod 5'), '4'); assert.equal(val('phi(33)'), '20'); assert.equal(val('2^3^2'), '512'); assert.equal(val('-2^2'), '−4');
});
test('points', () => { const c = 'curve(1,1,23)\nG = (3,10)\nPm = (9,7)\n'; assert.equal(val(`${c}2G`), '(7, 12)'); assert.equal(val(`${c}C2 = Pm + 2*(2G)`), '(3, 13)'); assert.equal(val(`${c}C2 = Pm + 4G\nC2 - 4G`), '(9, 7)'); assert.equal(val(`${c}G - G`), 'O'); });
test('mistakes give a sentence, not a crash', () => { for (const [t, re] of [['6^-1 mod 8', /no inverse/], ['x + 1', /do not know/], ['2G', /do not know/], ['(3,10)', /curve/], ['5^-1', /modulus/], ['4 +', /too early/], ['3 $ 4', /cannot read/], ['curve(1,1,23)\n(1,1)', /not on the curve/], ['9^99999999', /huge/], ['5 mod 0', /at least 2/]]) assert.match(last(t).error || '', re, t); });
