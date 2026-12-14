/* qmath.js — tiny complex linear-algebra + quantum simulation library (no dependencies) */
(function (global) {
  'use strict';
  const EPS = 1e-9;

  // ---------- complex numbers ----------
  class C {
    constructor(re = 0, im = 0) { this.re = re; this.im = im; }
    toString() { return `${this.re}${this.im >= 0 ? '+' : ''}${this.im}i`; }
  }
  const c = (re, im = 0) => (re instanceof C ? re : new C(re, im));
  const add = (a, b) => new C(a.re + b.re, a.im + b.im);
  const sub = (a, b) => new C(a.re - b.re, a.im - b.im);
  const mul = (a, b) => new C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
  const div = (a, b) => { const d = b.re * b.re + b.im * b.im; return new C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
  const conj = a => new C(a.re, -a.im);
  const neg = a => new C(-a.re, -a.im);
  const scale = (a, s) => new C(a.re * s, a.im * s);
  const abs2 = a => a.re * a.re + a.im * a.im;
  const abs = a => Math.sqrt(abs2(a));
  const arg = a => Math.atan2(a.im, a.re);
  const expi = t => new C(Math.cos(t), Math.sin(t));
  const cexp = a => scale(expi(a.im), Math.exp(a.re));
  const clog = a => new C(Math.log(abs(a)), arg(a));
  const csqrt = a => { if (Math.abs(a.im) < EPS && a.re >= 0) return new C(Math.sqrt(a.re)); const r = Math.sqrt(abs(a)); const t = arg(a) / 2; return new C(r * Math.cos(t), r * Math.sin(t)); };
  const cpow = (a, b) => {
    if (Math.abs(b.im) < EPS && Number.isInteger(Math.round(b.re)) && Math.abs(b.re - Math.round(b.re)) < EPS) {
      let n = Math.round(b.re), r = new C(1), base = a;
      if (n < 0) { base = div(new C(1), a); n = -n; }
      while (n > 0) { if (n & 1) r = mul(r, base); base = mul(base, base); n >>= 1; }
      return r;
    }
    if (abs2(a) < EPS) return new C(0);
    return cexp(mul(b, clog(a)));
  };
  const isZero = (a, eps = 1e-7) => abs2(a) < eps * eps;
  const near = (a, b, eps = 1e-7) => abs2(sub(a, b)) < eps * eps;
  const ZERO = new C(0), ONE = new C(1), I = new C(0, 1);
  const OMEGA = expi(2 * Math.PI / 3);

  // ---------- vectors & matrices ----------
  const toC = x => (x instanceof C ? x : new C(x, 0));
  const vec = arr => arr.map(toC);
  const mat = rows => rows.map(r => r.map(toC));
  const zeros = n => Array.from({ length: n }, () => new C(0));
  const zerosM = (r, cc = r) => Array.from({ length: r }, () => zeros(cc));
  const eye = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => new C(i === j ? 1 : 0)));
  const basis = (n, k) => { const v = zeros(n); v[k] = new C(1); return v; };
  const mmul = (A, B) => {
    const n = A.length, m = B[0].length, k = B.length, out = zerosM(n, m);
    for (let i = 0; i < n; i++) for (let l = 0; l < k; l++) { const a = A[i][l]; if (a.re === 0 && a.im === 0) continue; for (let j = 0; j < m; j++) { const b = B[l][j]; out[i][j].re += a.re * b.re - a.im * b.im; out[i][j].im += a.re * b.im + a.im * b.re; } }
    return out;
  };
  const mprod = (...Ms) => Ms.reduce((A, B) => mmul(A, B));
  const madd = (A, B) => A.map((r, i) => r.map((x, j) => add(x, B[i][j])));
  const msub = (A, B) => A.map((r, i) => r.map((x, j) => sub(x, B[i][j])));
  const mscale = (A, s) => A.map(r => r.map(x => (s instanceof C ? mul(x, s) : scale(x, s))));
  const dagger = A => A[0].map((_, j) => A.map(r => conj(r[j])));
  const transpose = A => A[0].map((_, j) => A.map(r => r[j]));
  const apply = (A, v) => A.map(r => r.reduce((s, x, j) => add(s, mul(x, v[j])), new C(0)));
  const inner = (u, v) => u.reduce((s, x, i) => add(s, mul(conj(x), v[i])), new C(0)); // <u|v>
  const outer = (u, v) => u.map(x => v.map(y => mul(x, conj(y)))); // |u><v|
  const trace = A => A.reduce((s, r, i) => add(s, r[i]), new C(0));
  const norm = v => Math.sqrt(v.reduce((s, x) => s + abs2(x), 0));
  const normalize = v => { const n = norm(v); return n < EPS ? v : v.map(x => scale(x, 1 / n)); };
  const vadd = (u, v) => u.map((x, i) => add(x, v[i]));
  const vscale = (v, s) => v.map(x => (s instanceof C ? mul(x, s) : scale(x, s)));
  const kron = (A, B) => {
    const out = zerosM(A.length * B.length, A[0].length * B[0].length);
    for (let i = 0; i < A.length; i++) for (let j = 0; j < A[0].length; j++) for (let k = 0; k < B.length; k++) for (let l = 0; l < B[0].length; l++) out[i * B.length + k][j * B[0].length + l] = mul(A[i][j], B[k][l]);
    return out;
  };
  const kronAll = (...Ms) => Ms.reduce((A, B) => kron(A, B));
  const vkron = (u, v) => { const out = []; for (const a of u) for (const b of v) out.push(mul(a, b)); return out; };
  const vkronAll = (...vs) => vs.reduce((a, b) => vkron(a, b));
  const mclose = (A, B, eps = 1e-7) => A.every((r, i) => r.every((x, j) => near(x, B[i][j], eps)));
  const vclose = (u, v, eps = 1e-7) => u.every((x, i) => near(x, v[i], eps));
  const mpow = (A, n) => { let R = eye(A.length); for (let i = 0; i < n; i++) R = mmul(R, A); return R; };
  const isUnitary = A => mclose(mmul(dagger(A), A), eye(A.length));
  const isHermitian = A => mclose(A, dagger(A));
  /** returns scalar s with A = s B if exists, else null */
  const scalarMultiple = (A, B, eps = 1e-7) => {
    let s = null;
    for (let i = 0; i < A.length; i++) for (let j = 0; j < A[0].length; j++) {
      const a = A[i][j], b = B[i][j];
      if (isZero(b, eps)) { if (!isZero(a, eps)) return null; continue; }
      const r = div(a, b);
      if (s === null) s = r; else if (!near(s, r, 1e-6)) return null;
    }
    return s;
  };
  /** global-phase–insensitive equality of states */
  const fidelity = (u, v) => abs(inner(normalize(u), normalize(v)));

  // Hermitian eigen-decomposition via complex Jacobi (fine for n <= 16)
  function eigh(Ain) {
    const n = Ain.length;
    let A = Ain.map(r => r.map(x => new C(x.re, x.im)));
    let V = eye(n);
    for (let sweep = 0; sweep < 100; sweep++) {
      let off = 0;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += abs2(A[p][q]);
      if (off < 1e-22) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
        const apq = A[p][q];
        if (abs(apq) < 1e-14) continue;
        const app = A[p][p].re, aqq = A[q][q].re;
        const phi = arg(apq);
        const theta = 0.5 * Math.atan2(2 * abs(apq), aqq - app);
        const cs = Math.cos(theta), sn = Math.sin(theta);
        const e = expi(phi);
        // Rotation G acting on columns p,q: G = [[c, s e],[ -s e*, c]] chosen to zero A[p][q]
        const gpp = new C(cs), gpq = scale(e, sn), gqp = scale(conj(e), -sn), gqq = new C(cs);
        // A <- G^† A G ; V <- V G
        for (let k = 0; k < n; k++) { // A G (columns)
          const akp = A[k][p], akq = A[k][q];
          A[k][p] = add(mul(akp, gpp), mul(akq, gqp));
          A[k][q] = add(mul(akp, gpq), mul(akq, gqq));
          const vkp = V[k][p], vkq = V[k][q];
          V[k][p] = add(mul(vkp, gpp), mul(vkq, gqp));
          V[k][q] = add(mul(vkp, gpq), mul(vkq, gqq));
        }
        for (let k = 0; k < n; k++) { // G^† (rows)
          const apk = A[p][k], aqk = A[q][k];
          A[p][k] = add(mul(conj(gpp), apk), mul(conj(gqp), aqk));
          A[q][k] = add(mul(conj(gpq), apk), mul(conj(gqq), aqk));
        }
      }
    }
    const vals = A.map((r, i) => r[i].re);
    const vecs = vals.map((_, j) => V.map(r => r[j]));
    const idx = vals.map((_, i) => i).sort((a, b) => vals[b] - vals[a]);
    return { values: idx.map(i => vals[i]), vectors: idx.map(i => vecs[i]) };
  }

  // ---------- multi-qudit simulation ----------
  const prod = a => a.reduce((x, y) => x * y, 1);
  function strides(dims) { const s = new Array(dims.length); let acc = 1; for (let i = dims.length - 1; i >= 0; i--) { s[i] = acc; acc *= dims[i]; } return s; }
  function digits(idx, dims) { const d = new Array(dims.length); for (let i = dims.length - 1; i >= 0; i--) { d[i] = idx % dims[i]; idx = Math.floor(idx / dims[i]); } return d; }
  function undigits(d, dims) { let idx = 0; for (let i = 0; i < dims.length; i++) idx = idx * dims[i] + d[i]; return idx; }
  /** apply U (acting on the ordered list of subsystems `targets`) to state */
  function applyOp(state, dims, targets, U) {
    const out = zeros(state.length);
    const tdims = targets.map(t => dims[t]);
    const D = prod(tdims);
    for (let idx = 0; idx < state.length; idx++) {
      const amp = state[idx]; if (amp.re === 0 && amp.im === 0) continue;
      const d = digits(idx, dims);
      const col = undigits(targets.map(t => d[t]), tdims);
      for (let row = 0; row < D; row++) {
        const u = U[row][col]; if (u.re === 0 && u.im === 0) continue;
        const rd = digits(row, tdims); const nd = d.slice(); targets.forEach((t, k) => { nd[t] = rd[k]; });
        const j = undigits(nd, dims);
        out[j].re += u.re * amp.re - u.im * amp.im; out[j].im += u.re * amp.im + u.im * amp.re;
      }
    }
    return out;
  }
  /** build a controlled-U where control is a qudit with value `cval` (default: last value 1) */
  function controlled(U, cdim = 2, cval = 1) {
    const n = U.length, M = zerosM(cdim * n);
    for (let a = 0; a < cdim; a++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) M[a * n + i][a * n + j] = a === cval ? U[i][j] : new C(i === j ? 1 : 0);
    return M;
  }
  /** full unitary on all subsystems, built by applying to basis vectors */
  function fullOp(dims, targets, U) {
    const N = prod(dims), M = zerosM(N);
    for (let j = 0; j < N; j++) { const col = applyOp(basis(N, j), dims, targets, U); for (let i = 0; i < N; i++) M[i][j] = col[i]; }
    return M;
  }
  /** measure subsystems `targets` of a pure state; returns list of {outcome:[..], prob, post} */
  function measure(state, dims, targets) {
    const tdims = targets.map(t => dims[t]); const groups = new Map();
    state.forEach((amp, idx) => {
      if (abs2(amp) < 1e-15) return;
      const d = digits(idx, dims); const key = undigits(targets.map(t => d[t]), tdims);
      if (!groups.has(key)) groups.set(key, zeros(state.length));
      groups.get(key)[idx] = amp;
    });
    return [...groups.entries()].sort((a, b) => a[0] - b[0]).map(([key, v]) => {
      const p = v.reduce((s, x) => s + abs2(x), 0);
      return { outcome: digits(key, tdims), prob: p, post: v.map(x => scale(x, 1 / Math.sqrt(p))) };
    });
  }
  /** reduced state of `keep` subsystems after measuring/ignoring: returns vector of the kept subsystems assuming product with the rest (for post-measurement states). */
  function extract(state, dims, keep) {
    // assumes the other subsystems are in a fixed basis state (true after measurement)
    const kd = keep.map(k => dims[k]); const out = zeros(prod(kd));
    state.forEach((amp, idx) => { if (abs2(amp) < 1e-15) return; const d = digits(idx, dims); const j = undigits(keep.map(k => d[k]), kd); out[j] = add(out[j], amp); });
    return out;
  }
  function densityOf(state) { return outer(state, state); }
  /** partial trace keeping subsystems `keep` */
  function ptrace(rho, dims, keep) {
    const kd = keep.map(k => dims[k]); const n = prod(kd); const out = zerosM(n);
    const N = rho.length; const others = dims.map((_, i) => i).filter(i => !keep.includes(i));
    for (let i = 0; i < N; i++) {
      const di = digits(i, dims);
      for (let j = 0; j < N; j++) {
        const x = rho[i][j]; if (x.re === 0 && x.im === 0) continue;
        const dj = digits(j, dims);
        if (others.some(o => di[o] !== dj[o])) continue;
        const a = undigits(keep.map(k => di[k]), kd), b = undigits(keep.map(k => dj[k]), kd);
        out[a][b] = add(out[a][b], x);
      }
    }
    return out;
  }

  // ---------- standard gates ----------
  const s2 = Math.SQRT1_2;
  const G = {
    I: mat([[1, 0], [0, 1]]),
    X: mat([[0, 1], [1, 0]]),
    Y: [[c(0), c(0, -1)], [c(0, 1), c(0)]],
    Z: mat([[1, 0], [0, -1]]),
    H: mat([[s2, s2], [s2, -s2]]),
    S: [[c(1), c(0)], [c(0), c(0, 1)]],
    Sdg: [[c(1), c(0)], [c(0), c(0, -1)]],
    T: [[c(1), c(0)], [c(0), expi(Math.PI / 4)]],
    Tdg: [[c(1), c(0)], [c(0), expi(-Math.PI / 4)]],
    Rx: t => [[c(Math.cos(t / 2)), c(0, -Math.sin(t / 2))], [c(0, -Math.sin(t / 2)), c(Math.cos(t / 2))]],
    Ry: t => mat([[Math.cos(t / 2), -Math.sin(t / 2)], [Math.sin(t / 2), Math.cos(t / 2)]]),
    Rz: t => [[expi(-t / 2), c(0)], [c(0), expi(t / 2)]],
    CNOT: mat([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1], [0, 0, 1, 0]]),
    CZ: mat([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, -1]]),
    SWAP: mat([[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0], [0, 0, 0, 1]]),
  };
  // qutrit gates (course notation): T|j>=|j+1>, R|j>=w^j|j>, F|j>=1/sqrt3 sum w^{jk}|k>
  const w = OMEGA, w2 = mul(OMEGA, OMEGA), r3 = 1 / Math.sqrt(3);
  const G3 = {
    I: eye(3),
    T: mat([[0, 0, 1], [1, 0, 0], [0, 1, 0]]),
    R: [[c(1), c(0), c(0)], [c(0), w, c(0)], [c(0), c(0), w2]],
    F: [[c(r3), c(r3), c(r3)], [c(r3), scale(w, r3), scale(w2, r3)], [c(r3), scale(w2, r3), scale(w, r3)]],
  };
  G3.Tinv = dagger(G3.T); G3.Rinv = dagger(G3.R); G3.Finv = dagger(G3.F); G3.P = mmul(G3.F, G3.F);
  G3.SUM = (() => { const M = zerosM(9); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[a * 3 + ((a + b) % 3)][a * 3 + b] = new C(1); return M; })();
  G3.SUMinv = dagger(G3.SUM);

  // single-qubit Bloch vector from state, and back
  function blochOf(v) { const [a, b] = v; const ab = mul(conj(a), b); return [2 * ab.re, 2 * ab.im, abs2(a) - abs2(b)]; }
  function stateOfBloch(x, y, z) {
    const r = Math.hypot(x, y, z) || 1; x /= r; y /= r; z /= r;
    const th = Math.acos(Math.max(-1, Math.min(1, z))); const ph = Math.atan2(y, x);
    return [c(Math.cos(th / 2)), scale(expi(ph), Math.sin(th / 2))];
  }
  function blochOfRho(rho) { return [2 * rho[0][1].re, -2 * rho[0][1].im, rho[0][0].re - rho[1][1].re]; }

  // ---------- number theory ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const modpow = (b, e, m) => { let r = 1n, B = BigInt(b) % BigInt(m), E = BigInt(e), M = BigInt(m); while (E > 0n) { if (E & 1n) r = (r * B) % M; B = (B * B) % M; E >>= 1n; } return Number(r); };
  const order = (a, N) => { if (gcd(a, N) !== 1) return null; let x = a % N, r = 1; while (x !== 1) { x = (x * a) % N; r++; if (r > N) return null; } return r; };
  function contFrac(p, q, maxTerms = 40) { const terms = []; while (q !== 0 && terms.length < maxTerms) { const a = Math.floor(p / q); terms.push(a); [p, q] = [q, p - a * q]; } return terms; }
  function convergents(terms) { const out = []; let h1 = 1, h2 = 0, k1 = 0, k2 = 1; for (const a of terms) { const h = a * h1 + h2, k = a * k1 + k2; out.push([h, k]); h2 = h1; h1 = h; k2 = k1; k1 = k; } return out; }

  // ---------- binary linear codes ----------
  const dotb = (u, v) => u.reduce((s, x, i) => s ^ (x & v[i]), 0);
  function spanGF2(G) { const out = new Map(); const k = G.length, n = G[0].length; for (let m = 0; m < (1 << k); m++) { const v = new Array(n).fill(0); for (let i = 0; i < k; i++) if (m >> (k - 1 - i) & 1) for (let j = 0; j < n; j++) v[j] ^= G[i][j]; out.set(v.join(''), v); } return [...out.values()]; }
  function rankGF2(rows) { const M = rows.map(r => r.slice()); let rank = 0; const n = M[0] ? M[0].length : 0; for (let col = 0; col < n && rank < M.length; col++) { let piv = M.findIndex((r, i) => i >= rank && r[col]); if (piv < 0) continue; [M[rank], M[piv]] = [M[piv], M[rank]]; for (let i = 0; i < M.length; i++) if (i !== rank && M[i][col]) M[i] = M[i].map((x, j) => x ^ M[rank][j]); rank++; } return { rank, rref: M.slice(0, rank) }; }
  function dualGF2(G) { const n = G[0].length; const all = []; for (let m = 0; m < (1 << n); m++) { const v = Array.from({ length: n }, (_, j) => (m >> (n - 1 - j)) & 1); if (G.every(g => dotb(g, v) === 0)) all.push(v); } // basis via greedy
    const basisV = []; for (const v of all) { if (v.every(x => !x)) continue; if (rankGF2([...basisV, v]).rank > basisV.length) basisV.push(v); } return { all, basis: basisV }; }
  const weight = v => v.reduce((s, x) => s + x, 0);
  const minDist = vs => Math.min(...vs.filter(v => weight(v) > 0).map(weight));

  // ---------- expression parser (complex) ----------
  function parseExpr(src) {
    const s = String(src).replace(/√/g, 'sqrt').replace(/ω/g, 'w').replace(/π/g, 'pi').replace(/\s+/g, '');
    let i = 0;
    const peek = () => s[i];
    const err = m => { throw new Error(m + ' at "' + s.slice(i) + '"'); };
    function expr() { let v = term(); while (peek() === '+' || peek() === '-') { const op = s[i++]; const r = term(); v = op === '+' ? add(v, r) : sub(v, r); } return v; }
    function term() { let v = unary(); for (;;) { const ch = peek(); if (ch === '*' || ch === '/') { i++; const r = unary(); v = ch === '*' ? mul(v, r) : div(v, r); } else if (ch && (/[0-9.a-z(]/i.test(ch))) { v = mul(v, power()); } else break; } return v; }
    function unary() { if (peek() === '-') { i++; return neg(unary()); } if (peek() === '+') { i++; return unary(); } return power(); }
    function power() { let b = atom(); if (peek() === '^') { i++; const e = unary(); b = cpow(b, e); } return b; }
    function atom() {
      const ch = peek(); if (ch === undefined) err('unexpected end');
      if (ch === '(') { i++; const v = expr(); if (s[i++] !== ')') err('missing )'); return v; }
      if (/[0-9.]/.test(ch)) { const m = /^[0-9]*\.?[0-9]+(e-?[0-9]+)?/i.exec(s.slice(i)) || /^[0-9]+\.?/.exec(s.slice(i)); i += m[0].length; return new C(parseFloat(m[0])); }
      const m = /^[a-z]+/i.exec(s.slice(i)); if (!m) err('unexpected "' + ch + '"');
      const name = m[0].toLowerCase(); i += m[0].length;
      const fns = { sqrt: csqrt, exp: cexp, conj, abs: z => new C(abs(z)), cos: z => new C(Math.cos(z.re)), sin: z => new C(Math.sin(z.re)), ln: clog, log: clog };
      if (fns[name]) { if (s[i] !== '(') { const a = power(); return fns[name](a); } i++; const a = expr(); if (s[i++] !== ')') err('missing )'); return fns[name](a); }
      const consts = { i: I, j: I, w: OMEGA, omega: OMEGA, pi: new C(Math.PI), e: new C(Math.E) };
      if (consts[name]) return consts[name];
      // allow things like "iw" or "wi"
      if (/^[iw]+$/.test(name)) return name.split('').map(x => consts[x]).reduce(mul);
      err('unknown symbol "' + name + '"');
    }
    const v = expr(); if (i < s.length) err('unexpected input'); return v;
  }
  function splitTop(s, sep) { const out = []; let depth = 0, cur = ''; for (const ch of s) { if (ch === '(') depth++; if (ch === ')') depth--; if (sep.includes(ch) && depth === 0) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.map(x => x.trim()).filter(x => x.length); }
  const parseVec = s => splitTop(s.replace(/[[\]]/g, ''), ',').map(parseExpr);
  const parseMat = s => splitTop(s.replace(/[[\]]/g, ''), ';\n').map(r => splitTop(r, ', \t').map(parseExpr));

  // ---------- pretty printing (LaTeX) ----------
  const gcdI = (a, b) => (b ? gcdI(b, a % b) : a);
  function fracTex(p, q, k) { const g = gcdI(p, q); p /= g; q /= g; if (k === 1) return q === 1 ? `${p}` : `\\tfrac{${p}}{${q}}`; const den = (q === 1 ? '' : q) + `\\sqrt{${k}}`; return `\\tfrac{${p}}{${den}}`; }
  function niceReal(x) {
    if (Math.abs(x) < 1e-9) return '0';
    const sgn = x < 0 ? '-' : ''; const a = Math.abs(x);
    for (const k of [1, 2, 3, 6, 5, 10, 7, 14, 15]) for (let q = 1; q <= 16; q++) { const p = a * q * Math.sqrt(k); const pr = Math.round(p); if (pr >= 1 && pr <= 64 && Math.abs(p - pr) < 1e-7) return sgn + fracTex(pr, q, k); }
    return sgn + (+a.toFixed(4)).toString();
  }
  function niceC(z, opts = {}) {
    const re = z.re, im = z.im;
    if (Math.abs(im) < 1e-9) return niceReal(re);
    if (Math.abs(re) < 1e-9) { if (Math.abs(im - 1) < 1e-9) return 'i'; if (Math.abs(im + 1) < 1e-9) return '-i'; return niceReal(im) + 'i'; }
    if (opts.omega !== false) {
      for (const [w, tex] of [[OMEGA, '\\omega'], [mul(OMEGA, OMEGA), '\\omega^2']]) { const r = div(z, w); if (Math.abs(r.im) < 1e-9) { const n = niceReal(r.re); return n === '1' ? tex : n === '-1' ? '-' + tex : n + tex; } }
    }
    const t = arg(z) / Math.PI * 12; // multiples of pi/12
    if (Math.abs(t - Math.round(t)) < 1e-6) { const k = Math.round(t); const g = gcdI(Math.abs(k), 12); const num = k / g, den = 12 / g; const r = niceReal(abs(z)); const ang = `${num === 1 ? '' : num === -1 ? '-' : num}\\pi${den === 1 ? '' : '/' + den}`; if (Math.abs(re) > 1e-9 && Math.abs(im) > 1e-9 && /^-?\\?t?frac|^-?\d+$/.test(niceReal(re)) && niceReal(re).length < 14 && niceReal(im).length < 14 && !/\./.test(niceReal(re) + niceReal(im))) return `(${niceReal(re)}${im < 0 ? '-' : '+'}${niceReal(Math.abs(im))}i)`; return (r === '1' ? '' : r) + `e^{i${ang}}`; }
    return `(${niceReal(re)}${im < 0 ? '-' : '+'}${niceReal(Math.abs(im))}i)`;
  }
  /** find common factor f such that all entries / f are "simple" (small ints, possibly times i/ω). */
  function commonFactor(entries) {
    const nz = entries.filter(x => !isZero(x)); if (!nz.length) return null;
    const mags = nz.map(abs); const m = Math.min(...mags);
    if (Math.abs(m - 1) < 1e-9) return null;
    const simple = r => { for (const u of [ONE, I, OMEGA, mul(OMEGA, OMEGA), neg(I)]) { const q = div(r, u); if (Math.abs(q.im) < 1e-7 && Math.abs(q.re - Math.round(q.re)) < 1e-7 && Math.abs(q.re) <= 12) return true; } return false; };
    if (nz.every(x => simple(scale(x, 1 / m)))) return m;
    return null;
  }
  function ketLabel(idx, dims, labels) { const d = digits(idx, dims); if (labels) return d.map((x, i) => (labels[i] || labels[0])[x]).join(''); return d.join(''); }
  function texKet(v, dims, opts = {}) {
    dims = dims || [v.length];
    const terms = []; const f = opts.noFactor ? null : commonFactor(v);
    v.forEach((amp, idx) => {
      if (isZero(amp, 1e-7)) return;
      const a = f ? scale(amp, 1 / f) : amp; let co = niceC(a, opts);
      const lbl = `\\ket{${ketLabel(idx, dims, opts.labels)}}`;
      let sign = '+';
      if (co.startsWith('-') && !co.includes('+') && !co.slice(1).includes('-')) { sign = '-'; co = co.slice(1); }
      if (co === '1') co = '';
      terms.push({ sign, body: co + lbl });
    });
    if (!terms.length) return '0';
    let s = terms.map((t, k) => (k === 0 ? (t.sign === '-' ? '-' : '') : ` ${t.sign} `) + t.body).join('');
    if (f) s = `${niceReal(f)}\\left(${s}\\right)`;
    return s;
  }
  function texMat(M, opts = {}) {
    const f = opts.noFactor ? null : commonFactor(M.flat());
    const body = M.map(r => r.map(x => niceC(f ? scale(x, 1 / f) : x, opts)).join(' & ')).join(' \\\\ ');
    return (f ? niceReal(f) : '') + `\\begin{pmatrix} ${body} \\end{pmatrix}`;
  }
  const texNum = x => niceReal(x);

  global.Q = {
    C, c, add, sub, mul, div, conj, neg, scale, abs, abs2, arg, expi, cexp, csqrt, cpow, isZero, near, ZERO, ONE, I, OMEGA, EPS,
    vec, mat, zeros, zerosM, eye, basis, mmul, mprod, madd, msub, mscale, dagger, transpose, apply, inner, outer, trace, norm, normalize, vadd, vscale,
    kron, kronAll, vkron, vkronAll, mclose, vclose, mpow, isUnitary, isHermitian, scalarMultiple, fidelity, eigh,
    prod, strides, digits, undigits, applyOp, controlled, fullOp, measure, extract, densityOf, ptrace,
    G, G3, blochOf, stateOfBloch, blochOfRho,
    gcd, modpow, order, contFrac, convergents,
    dotb, spanGF2, rankGF2, dualGF2, weight, minDist,
    parseExpr, parseVec, parseMat, splitTop,
    niceReal, niceC, texKet, texMat, texNum, ketLabel, commonFactor,
  };
})(window);
