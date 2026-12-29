# Loop Line

Cryptography calculations you can ride: RSA, Diffie-Hellman, ElGamal, elliptic curves and zero-knowledge proofs. Open `index.html`, no server or build step needed.

- `js/core.js` maths, `js/schemes.js` all stations, `js/notebook.js` the free sandbox. No page code in these three.
- `js/ui.js`, `visuals.js`, `map.js`, `station.js`, `pages.js`, `app.js` the pages.
- `node --test tests/` runs the checks.

To add a station: add one `def(...)` in `schemes.js` (inputs, steps, a random maker, traps) and its place in `map.js`. The lesson, calculator, practice and exam come from that one definition.
