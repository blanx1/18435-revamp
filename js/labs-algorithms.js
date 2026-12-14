/* labs-algorithms.js — Shor/number theory, phase estimation & QFT, Grover, DJ/Simon, discrete log, Trotter */
(function () {
  'use strict';
  const { h, esc, tex, math, $, $$ } = App;

  // phase-estimation probability of outcome m (t qubits) given phase phi in [0,1)
  function pePr(m, t, phi) {
    const T = 2 ** t; let d = phi - m / T; d -= Math.round(d);
    if (Math.abs(d) < 1e-12) return 1;
    return (Math.sin(Math.PI * T * d) ** 2) / (T * T * Math.sin(Math.PI * d) ** 2);
  }
  function euclidTable(a, b) { const rows = []; while (b) { rows.push([a, b, Math.floor(a / b), a % b]); [a, b] = [b, a % b]; } return { rows, g: a }; }
  function egcd(a, b) { if (!b) return [a, 1, 0]; const [g, x, y] = egcd(b, a % b); return [g, y, x - Math.floor(a / b) * y]; }
  const modinv = (a, m) => { const [g, x] = egcd(((a % m) + m) % m, m); return g === 1 ? ((x % m) + m) % m : null; };
  const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  function perfectPower(N) { for (let k = 2; k <= Math.log2(N); k++) { const b = Math.round(N ** (1 / k)); for (const c of [b - 1, b, b + 1]) if (c > 1 && c ** k === N) return [c, k]; } return null; }

  // ======================================================================
  // Shor lab
  // ======================================================================
  App.registerLab({
    id: 'shor', icon: '🔢', title: "Shor's Algorithm & Number Theory", topic: 'shor',
    desc: 'Choose N and a, see the orbit and the period r, look at the eigenvectors of U_a, simulate phase estimation, and recover r with continued fractions. Also: Euclid, modular inverses and the CRT. Practice Final #3.',
    render(box, params) {
      box.appendChild(h(`<div>
        <div class="btn-row"><button class="btn on" data-tab="shor">Order finding & factoring</button><button class="btn" data-tab="nt">Number-theory toolkit</button><button class="btn" data-tab="dlog">Discrete log</button></div>
        <div id="tab"></div></div>`));
      const tabs = { shor: shorTab, nt: ntTab, dlog: dlogTab };
      const show = n => { $$('[data-tab]', box).forEach(b => b.classList.toggle('on', b.dataset.tab === n)); const t = $('#tab', box); t.innerHTML = ''; tabs[n](t, params); math(t); };
      $$('[data-tab]', box).forEach(b => b.onclick = () => show(b.dataset.tab));
      show(params.tab && tabs[params.tab] ? params.tab : 'shor');
    }
  });

  function shorTab(t, params) {
    t.appendChild(h(`<div>
      <div class="card"><div class="btn-row">N = <input type="number" id="N" value="${params.N || 21}" min="6" max="2000" style="width:90px"> a = <input type="number" id="a" value="${params.a || 2}" min="2" style="width:80px">
        <button class="btn primary" id="go">Analyze</button><button class="btn small" id="rnda">random a</button>
        <span class="small muted">Try 15/7, 21/2 (Practice Exam), 33/5 (Lecture 21), 35/2, 77/39, 77/30, 77/6</span></div></div>
      <div class="grid grid-2"><div class="card" id="cls"></div><div class="card" id="eig"></div></div>
      <div class="card"><h3>Quantum step: phase estimation on |1⟩</h3>
        <div class="btn-row">t (counting qubits) = <input type="range" id="t" min="3" max="16" style="width:160px"> <b id="tv"></b> <span class="small muted" id="tadv"></span></div>
        <div id="hist"></div>
        <div class="btn-row"><button class="btn primary" id="sample">▶ Run once (sample m)</button><span id="sres"></span></div>
        <div id="cf"></div></div></div>`));
    let N, a, r, L;
    const run = () => {
      N = +$('#N', t).value; a = +$('#a', t).value % N;
      const cls = $('#cls', t), eig = $('#eig', t);
      let html = `<h3>Classical pre-processing</h3>`;
      if (N % 2 === 0) html += `<p class="callout warn">N is even, so 2 is a factor. No quantum computer needed.</p>`;
      if (isPrime(N)) html += `<p class="callout warn">N is prime.</p>`;
      const pp = perfectPower(N); if (pp) html += `<p class="callout warn">N = ${pp[0]}<sup>${pp[1]}</sup> is a perfect power, so detect it classically. (Shor's algorithm fails on prime powers: $a^{r/2}\\pm1$ can't both be multiples of p, since they differ by 2.)</p>`;
      const g = Q.gcd(a, N);
      if (g > 1) { html += `<p>gcd(a, N) = gcd(${a}, ${N}) = <b>${g}</b> > 1, so you got lucky: that is a factor. (If you ran the quantum part anyway, $a^r \\bmod N$ would never be 1 and $U_a$ wouldn't be a permutation.)</p>`; cls.innerHTML = html; eig.innerHTML = ''; math(cls); r = null; return; }
      html += `<p>gcd(${a}, ${N}) = 1 ✓</p>`;
      const orbit = [1]; while (true) { const nx = (orbit[orbit.length - 1] * a) % N; if (nx === 1) break; orbit.push(nx); if (orbit.length > N) break; }
      r = orbit.length; L = Math.ceil(Math.log2(N));
      html += `<p><b>Orbit</b> of 1 under $x\\mapsto ax \\bmod N$: <span class="mono">${orbit.slice(0, 40).join(' → ')}${orbit.length > 40 ? ' → …' : ''} → 1</span></p><p>Order <b>r = ${r}</b> (smallest r with ${a}<sup>r</sup> ≡ 1 mod ${N}).</p>`;
      if (r % 2) html += `<p class="no">r is odd → this a fails. Pick another a.</p>`;
      else {
        const half = Q.modpow(a, r / 2, N);
        html += `<p>$a^{r/2} = ${a}^{${r / 2}} \\equiv ${half} \\pmod{${N}}$.</p>`;
        if (half === N - 1) html += `<p class="no">$a^{r/2}\\equiv -1$, so the gcds are trivial. Unlucky a; retry.</p>`;
        else { const f1 = Q.gcd(half - 1, N), f2 = Q.gcd(half + 1, N); html += `<p class="ok">gcd(${half} − 1, ${N}) = ${f1}, gcd(${half} + 1, ${N}) = ${f2} ⇒ ${N} = ${f1} × ${N / f1}</p><p class="small muted">Why: $(a^{r/2}-1)(a^{r/2}+1) = a^r - 1 \\equiv 0$, and neither factor is $\\equiv 0$, so N shares a nontrivial factor with each.</p>`; }
      }
      cls.innerHTML = html; math(cls);
      eig.innerHTML = `<h3>Eigenvectors of $U_a\\ket{x} = \\ket{ax \\bmod N}$</h3>
        <p>$U_a$ cyclically shifts the orbit $\\ket1\\to\\ket a\\to\\ket{a^2}\\to\\cdots$, so its eigenvectors on this cycle are the "Fourier modes"</p>
        $$\\ket{u_s} = \\frac{1}{\\sqrt{r}}\\sum_{k=0}^{r-1} e^{-2\\pi i sk/r}\\ket{a^k \\bmod N},\\qquad U_a\\ket{u_s} = e^{2\\pi i s/r}\\ket{u_s},\\quad s = 0,\\dots,r-1.$$
        <p class="small muted">(Shor's notes use $e^{+2\\pi i sk/r}$, which gives eigenvalue $e^{-2\\pi i s/r}$. Either convention is fine; just be consistent.)</p>
        <p>Here r = ${r}: eigenvalue phases $s/r \\in \\{${Array.from({ length: Math.min(r, 16) }, (_, s) => Q.niceReal(s / r)).join(', ')}${r > 16 ? ',\\dots' : ''}\\}$.</p>
        <p>Key fact: $\\ket{1} = \\frac{1}{\\sqrt r}\\sum_s \\ket{u_s}$, so phase estimation on $\\ket1$ returns $s/r$ for a <b>uniformly random</b> s, without ever needing an eigenvector.</p>
        ${r <= 6 ? `<details class="reveal"><summary>Write them all out (r = ${r})</summary>${Array.from({ length: r }, (_, s) => tex(`\\ket{u_{${s}}} = \\tfrac{1}{\\sqrt{${r}}}\\left(${orbit.map((x, k) => `${k ? '+' : ''}${(s * k) % r === 0 ? '' : `e^{-2\\pi i\\cdot ${(s * k) % r}/${r}}`}\\ket{${x}}`).join('')}\\right)`, true)).join('')}</details>` : ''}
        <p>Other basis states form their own cycles of $U_a$, but they have zero overlap with $\\ket1$, so they never show up.</p>`;
      math(eig);
      $('#t', t).value = Math.min(16, 2 * L + 1); hist();
    };
    function dist(tq) { const T = 2 ** tq, P = new Float64Array(T); for (let m = 0; m < T; m++) { let s = 0; for (let k = 0; k < r; k++) s += pePr(m, tq, k / r); P[m] = s / r; } return P; }
    let P = null;
    function hist() {
      if (!r) return; const tq = +$('#t', t).value; $('#tv', t).textContent = tq;
      $('#tadv', t).innerHTML = `2L+1 = ${2 * L + 1} recommended (L = ${L} bits). Accuracy needed: within $\\tfrac{1}{2r^2}$ of s/r, so $2^t \\gtrsim N^2$.`; math($('#tadv', t));
      P = dist(tq); const T = P.length, bins = Math.min(T, 128), per = T / bins; const vals = [], labels = [];
      for (let b = 0; b < bins; b++) { let s = 0; for (let m = b * per; m < (b + 1) * per; m++) s += P[m]; vals.push(s); labels.push(b % Math.max(1, Math.floor(bins / 8)) === 0 ? (b * per / T).toFixed(2) : ''); }
      $('#hist', t).innerHTML = `<div class="small muted">Distribution of the measured value m/2^t (${bins < T ? `binned into ${bins} bars` : `${T} outcomes`}). Peaks sit at multiples of 1/r = 1/${r}.</div>` + App.bars(vals, labels, { height: 120 });
    }
    function sample() {
      if (!r) return; const tq = +$('#t', t).value, T = 2 ** tq; let u = Math.random(), m = 0; for (; m < T - 1; m++) { u -= P[m]; if (u <= 0) break; }
      const terms = Q.contFrac(m, T); const conv = Q.convergents(terms);
      let best = null; for (const [p, q] of conv) if (q < N) best = [p, q];
      let html = `<p>Measured <b>m = ${m}</b>, so ${tex(`\\frac{m}{2^t} = \\frac{${m}}{${T}} \\approx ${(m / T).toFixed(6)}`)}</p>`;
      html += `<p>Continued fraction: ${tex(`[${terms[0]};${terms.slice(1).join(',')}]`)}. Convergents: ${conv.map(([p, q]) => tex(`\\tfrac{${p}}{${q}}`)).join(', ')}</p>`;
      if (!best || m === 0) { html += `<p class="no">m = 0 (s = 0) gives no information. Run again.</p>`; }
      else {
        const q = best[1]; const ok = Q.modpow(a, q, N) === 1;
        html += `<p>Last convergent with denominator &lt; N: ${tex(`\\tfrac{${best[0]}}{${q}}`)} → candidate r = ${q}. Check ${a}<sup>${q}</sup> mod ${N} = ${Q.modpow(a, q, N)} ${ok ? '<span class="ok">= 1 ✓ found r</span>' : '<span class="no">≠ 1</span>'}</p>`;
        if (!ok) { const mult = [2, 3, 4, 5, 6].find(k => Q.modpow(a, q * k, N) === 1); html += `<p class="small">This happens when gcd(s, r) > 1, because the fraction reduces and we only see a divisor of r. ${mult ? `Trying multiples: ${q}×${mult} = ${q * mult} works.` : 'Repeat and take the lcm of the denominators.'}</p>`; }
      }
      $('#sres', t).textContent = ''; $('#cf', t).innerHTML = html; math($('#cf', t));
    }
    $('#go', t).onclick = run; $('#t', t).oninput = hist; $('#sample', t).onclick = sample;
    $('#rnda', t).onclick = () => { const N = +$('#N', t).value; $('#a', t).value = 2 + App.rand(N - 3); run(); };
    run();
  }

  function ntTab(t) {
    t.appendChild(h(`<div class="grid grid-2">
      <div class="card"><h3>Euclid's algorithm & modular inverse</h3><div class="btn-row">a = <input type="number" id="ea" value="5" style="width:80px"> m = <input type="number" id="em" value="33" style="width:80px"><button class="btn primary small" id="eg">Compute</button></div><div id="eo"></div></div>
      <div class="card"><h3>Chinese remainder theorem & orders</h3><div class="btn-row">P = <input type="number" id="cp" value="7" style="width:70px"> Q = <input type="number" id="cq" value="11" style="width:70px"> a = <input type="number" id="ca" value="39" style="width:70px"><button class="btn primary small" id="cg">Compute</button></div><div id="co"></div></div>
      <div class="card"><h3>Continued fractions</h3><div class="btn-row"><input type="number" id="fp" value="615" style="width:90px"> / <input type="number" id="fq" value="2048" style="width:90px"> max denominator <input type="number" id="fN" value="33" style="width:70px"><button class="btn primary small" id="fg">Expand</button></div><div id="fo"></div></div>
      <div class="card"><h3>Which a work? (success probability)</h3><div class="btn-row">N = <input type="number" id="wN" value="21" style="width:90px"><button class="btn primary small" id="wg">Scan all a</button></div><div id="wo"></div></div></div>`));
    $('#eg', t).onclick = () => {
      const a = +$('#ea', t).value, m = +$('#em', t).value; const { rows, g } = euclidTable(Math.max(a, m), Math.min(a, m));
      let html = `<table class="tbl small"><tr><th>x</th><th>y</th><th>x = q·y + r</th></tr>${rows.map(([x, y, q, r]) => `<tr><td>${x}</td><td>${y}</td><td>${x} = ${q}·${y} + ${r}</td></tr>`).join('')}</table><p>gcd = <b>${g}</b></p>`;
      const inv = modinv(a, m); const [, x, y] = egcd(m, a % m);
      html += inv !== null ? `<p>Back-substitution gives ${tex(`${y}\\cdot ${a} + ${x}\\cdot ${m} = 1`)}, so ${tex(`${a}^{-1} \\equiv ${inv} \\pmod{${m}}`)} (check: ${a}·${inv} = ${a * inv} ≡ ${(a * inv) % m}).</p>` : `<p class="no">No inverse, since gcd ≠ 1.</p>`;
      $('#eo', t).innerHTML = html; math($('#eo', t));
    };
    $('#cg', t).onclick = () => {
      const P = +$('#cp', t).value, Qq = +$('#cq', t).value, a = +$('#ca', t).value, N = P * Qq;
      const rp = Q.order(a % P, P), rq = Q.order(a % Qq, Qq), r = Q.order(a % N, N); const v2 = x => { let k = 0; while (x && x % 2 === 0) { x /= 2; k++; } return k; };
      let html = `<p>N = ${N}. ${a} ↔ (${a % P} mod ${P}, ${a % Qq} mod ${Qq})</p><p>$r_P = ${rp}$, $r_Q = ${rq}$, $r = \\mathrm{lcm}(r_P, r_Q) = ${r}$.</p>`;
      if (r && r % 2 === 0) { const hp = Q.modpow(a, r / 2, P), hq = Q.modpow(a, r / 2, Qq); html += `<p>$a^{r/2}$ ≡ ${hp === P - 1 ? '−1' : hp} (mod ${P}), ≡ ${hq === Qq - 1 ? '−1' : hq} (mod ${Qq}).</p><p>2-adic valuations: $v_2(r_P)=${v2(rp)}$, $v_2(r_Q)=${v2(rq)}$ → ${v2(rp) !== v2(rq) ? '<span class="ok">different, so a gives a factor</span>' : '<span class="no">equal, so $a^{r/2}\\equiv-1$ and this a fails</span>'}</p>`; }
      else html += `<p class="no">r is odd, so this a fails.</p>`;
      $('#co', t).innerHTML = html; math($('#co', t));
    };
    $('#fg', t).onclick = () => {
      const p = +$('#fp', t).value, q = +$('#fq', t).value, Nmax = +$('#fN', t).value; const terms = Q.contFrac(p, q), conv = Q.convergents(terms);
      $('#fo', t).innerHTML = `<p>${tex(`\\frac{${p}}{${q}} = [${terms[0]};${terms.slice(1).join(',')}]`)}</p><table class="tbl small"><tr><th>Convergent</th><th>Value</th><th>Denominator &lt; ${Nmax}?</th></tr>${conv.map(([a, b]) => `<tr><td>${tex(`\\tfrac{${a}}{${b}}`)}</td><td>${(a / b).toFixed(6)}</td><td>${b < Nmax ? '✓' : '✗'}</td></tr>`).join('')}</table><p class="small muted">Theorem: if $|x - p/q| < 1/(2q^2)$ then $p/q$ is a convergent of $x$. That is why 2L bits of precision guarantee s/r appears.</p>`;
      math($('#fo', t));
    };
    $('#wg', t).onclick = () => {
      const N = +$('#wN', t).value; let good = 0, tot = 0, lucky = 0; const cells = [];
      for (let a = 2; a < N; a++) { const g = Q.gcd(a, N); if (g > 1) { lucky++; cells.push(`<span class="tag warn" title="gcd=${g}">${a}</span>`); continue; } tot++; const r = Q.order(a, N); const ok = r % 2 === 0 && Q.modpow(a, r / 2, N) !== N - 1; if (ok) good++; cells.push(`<span class="tag ${ok ? 'good' : 'bad'}" title="r=${r}">${a}</span>`); }
      $('#wo', t).innerHTML = `<p>${good}/${tot} coprime a succeed (${(100 * good / Math.max(1, tot)).toFixed(0)}%). ${lucky} values share a factor with N (yellow). Hover for r.</p><div>${cells.join(' ')}</div><p class="small muted">Theorem: if N is odd and not a prime power, at least half of the a values work.</p>`;
    };
    ['#eg', '#cg', '#fg', '#wg'].forEach(s => $(s, t).click());
  }

  function dlogTab(t) {
    t.appendChild(h(`<div class="card">
      <p>Problem: given a prime P, a generator g, and $h = g^x \\bmod P$, find x. Shor's approach (Lecture 23): phase-estimate $U_g\\ket y=\\ket{gy}$ on $\\ket1$ to collapse onto a random eigenvector $\\ket{v_k}$ and learn $k/(P-1)$. Then phase-estimate $U_h$ <b>on the same eigenvector</b> to learn $kx/(P-1)$. If gcd(k, P−1) = 1, then $x = k^{-1}(kx) \\bmod (P-1)$.</p>
      <div class="btn-row">P = <input type="number" id="P" value="31" style="width:80px"> g = <input type="number" id="g" value="3" style="width:70px"> h = <input type="number" id="hh" value="16" style="width:70px"><button class="btn primary" id="go">Run once</button></div>
      <div id="out"></div></div>`));
    $('#go', t).onclick = () => {
      const P = +$('#P', t).value, g = +$('#g', t).value, hv = +$('#hh', t).value, out = $('#out', t);
      if (!isPrime(P)) { out.innerHTML = '<p class="no">P must be prime.</p>'; return; }
      const og = Q.order(g, P); if (og !== P - 1) { out.innerHTML = `<p class="no">g = ${g} has order ${og} ≠ P−1, so it is not a generator. (E.g., 3 is not a generator mod 11, since 3⁵ ≡ 1.)</p>`; return; }
      let x = 0, y = 1; while (y !== hv % P) { y = (y * g) % P; x++; if (x > P) break; }
      const k = App.rand(P - 1), kx = (k * x) % (P - 1), gg = Q.gcd(k, P - 1);
      let html = `<p>Eigenvectors: $\\ket{v_k} = \\tfrac{1}{\\sqrt{P-1}}\\sum_{\\ell=0}^{P-2} e^{2\\pi i k\\ell/(P-1)}\\ket{g^\\ell}$, with $U_g\\ket{v_k} = e^{-2\\pi i k/(P-1)}\\ket{v_k}$ and $U_h\\ket{v_k} = e^{-2\\pi i kx/(P-1)}\\ket{v_k}$.</p>
        <p>Run 1 (U_g on |1⟩): random <b>k = ${k}</b>. Run 2 (U_h on the same |v_k⟩): <b>kx mod ${P - 1} = ${kx}</b>.</p>`;
      if (gg === 1) { const ki = modinv(k, P - 1); html += `<p class="ok">gcd(${k}, ${P - 1}) = 1 → $k^{-1} = ${ki}$, so $x = ${ki}\\cdot${kx} \\bmod ${P - 1} = ${(ki * kx) % (P - 1)}$. Check: ${g}<sup>${(ki * kx) % (P - 1)}</sup> mod ${P} = ${Q.modpow(g, (ki * kx) % (P - 1), P)} ✓</p>`; }
      else html += `<p class="no">gcd(${k}, ${P - 1}) = ${gg} ≠ 1: x is only determined mod ${(P - 1) / gg}. Run again.</p>`;
      out.innerHTML = html; math(out);
    };
    $('#go', t).click();
  }

  // ======================================================================
  // QFT & phase estimation lab
  // ======================================================================
  App.registerLab({
    id: 'qft', icon: '〰', title: 'QFT & Phase Estimation', topic: 'qft',
    desc: 'See the QFT of basis and periodic states and its product form. Watch phase estimation sharpen as t grows, and see what happens when the phase is not a multiple of 1/2^t.',
    render(box) {
      box.appendChild(h(`<div class="grid grid-2">
        <div class="card"><h3>QFT on n qubits</h3>
          <div class="btn-row">n = <select id="n">${[1, 2, 3, 4, 5].map(n => `<option ${n === 3 ? 'selected' : ''}>${n}</option>`).join('')}</select>
            input: <select id="inp"><option value="basis">basis state |j⟩</option><option value="periodic">periodic: Σ|x₀ + kr⟩</option></select></div>
          <div class="btn-row">j / x₀ = <input type="number" id="j" value="1" min="0" style="width:70px"> period r = <input type="number" id="r" value="2" min="1" style="width:70px"></div>
          <div id="qout"></div></div>
        <div class="card"><h3>Phase estimation</h3>
          <p>Eigenvalue $e^{2\\pi i\\varphi}$; $t$ counting qubits.</p>
          <div class="field"><span>φ = <b id="phv"></b></span><input type="range" id="ph" min="0" max="1" step="0.001" value="0.3"></div>
          <div class="field"><span>t = <b id="tv"></b></span><input type="range" id="t" min="1" max="9" value="4"></div>
          <div class="btn-row"><button class="btn small" data-ph="0.25">φ = 1/4</button><button class="btn small" data-ph="0.3125">φ = 5/16</button><button class="btn small" data-ph="0.333333">φ = 1/3</button></div>
          <div id="pout"></div></div></div>`));
      function qft() {
        const n = +$('#n', box).value, N = 2 ** n, j = Math.min(+$('#j', box).value, N - 1), r = Math.max(1, +$('#r', box).value);
        let v; if ($('#inp', box).value === 'basis') v = Q.basis(N, j); else { v = Q.zeros(N); for (let x = j % r; x < N; x += r) v[x] = Q.c(1); v = Q.normalize(v); }
        const F = Array.from({ length: N }, (_, a) => Array.from({ length: N }, (_, b) => Q.scale(Q.expi(2 * Math.PI * a * b / N), 1 / Math.sqrt(N))));
        const out = Q.apply(F, v); const lbl = Array.from({ length: N }, (_, i) => String(i));
        let html = `<p>${tex('\\ket{\\text{in}} = ' + Q.texKet(v, Array(n).fill(2)))}</p><p>${tex('\\text{QFT}\\ket{\\text{in}} = ' + Q.texKet(out, Array(n).fill(2)))}</p><div class="small muted">|amplitude|² of the output:</div>${App.bars(out.map(Q.abs2), lbl, { height: 90 })}`;
        if ($('#inp', box).value === 'basis') {
          const bits = j.toString(2).padStart(n, '0');
          const factors = Array.from({ length: n }, (_, l) => `\\left(\\ket0 + e^{2\\pi i\\,0.${bits.slice(n - 1 - l)}}\\ket1\\right)`);
          html += `<p>Product form ($j = ${bits}_2$):</p>${tex(`\\tfrac{1}{\\sqrt{${N}}}` + factors.join(''), true)}<p class="small muted">QFT: $\\ket j \\mapsto \\tfrac1{\\sqrt N}\\sum_k e^{2\\pi i jk/N}\\ket k$. The $\\ell$-th output qubit's phase depends only on the last $\\ell$ bits of j. The circuit is H plus controlled-$R_k$ gates, $O(n^2)$ gates, with the outputs in reversed order.</p>`;
        } else html += `<p class="small muted">A periodic input with period r (r | N) is transformed into peaks at multiples of N/r. That is the heart of period finding.</p>`;
        $('#qout', box).innerHTML = html; math($('#qout', box));
      }
      function pe() {
        const phi = +$('#ph', box).value, tq = +$('#t', box).value, T = 2 ** tq; $('#phv', box).textContent = phi.toFixed(4); $('#tv', box).textContent = tq;
        const P = Array.from({ length: T }, (_, m) => pePr(m, tq, phi)); const best = P.indexOf(Math.max(...P));
        const exact = Math.abs(phi * T - Math.round(phi * T)) < 1e-9;
        $('#pout', box).innerHTML = App.bars(P, P.map((_, m) => T <= 32 ? String(m) : (m % (T / 8) === 0 ? String(m) : '')), { max: 1, height: 110, hl: [best] }) +
          `<p>Most likely m = <b>${best}</b>, estimate $m/2^t = ${(best / T).toFixed(4)}$ with probability <b>${P[best].toFixed(3)}</b>. ${exact ? '<span class="tag good">φ·2^t is an integer, so the answer is exact</span>' : `<span class="tag warn">not exact</span> The nearest outcome still has probability ≥ 4/π² ≈ 0.405.`}</p>
           <p class="small muted">Circuit: $t$ qubits in $\\ket{+}$, controlled-$U^{2^k}$ from qubit k gives $\\tfrac{1}{\\sqrt{2^t}}\\sum_x e^{2\\pi i\\varphi x}\\ket x\\ket u$, then QFT$^{-1}$ and measure. $P(m) = \\left|\\tfrac{1}{2^t}\\sum_x e^{2\\pi i x(\\varphi - m/2^t)}\\right|^2$.</p>`;
        math($('#pout', box));
      }
      ['#n', '#inp', '#j', '#r'].forEach(s => { $(s, box).oninput = qft; $(s, box).onchange = qft; });
      $('#ph', box).oninput = pe; $('#t', box).oninput = pe;
      $$('[data-ph]', box).forEach(b => b.onclick = () => { $('#ph', box).value = b.dataset.ph; pe(); });
      qft(); pe();
    }
  });

  // ======================================================================
  // Grover lab
  // ======================================================================
  App.registerLab({
    id: 'grover', icon: '🔍', title: "Grover's Search", topic: 'grover',
    desc: 'Apply the oracle and the diffusion step one at a time. Watch "inversion about the mean" in the amplitude bars and the rotation by θ in the 2D picture, and see what overshooting does.',
    render(box) {
      box.appendChild(h(`<div><div class="card"><div class="btn-row">n qubits <select id="n">${[2, 3, 4, 5, 6, 7, 8, 10].map(n => `<option ${n === 4 ? 'selected' : ''}>${n}</option>`).join('')}</select>
        marked items M <input type="number" id="M" value="1" min="1" style="width:60px"> <button class="btn small" id="reset">Reset to H^⊗n|0⟩</button></div>
        <div class="btn-row"><button class="btn" id="orc">Oracle O (flip marked)</button><button class="btn" id="dif">Diffusion 2|φ⟩⟨φ| − I</button><button class="btn primary" id="it">Full iteration G</button><button class="btn" id="auto">▶ Auto</button></div>
        <div id="stat"></div></div>
        <div class="grid grid-2"><div class="card"><h3>Amplitudes</h3><div id="amp"></div></div>
        <div class="card"><h3>Geometry: rotation in the plane span{|α⟩, |β⟩}</h3><canvas id="geo" width="320" height="320" style="width:100%;max-width:320px;display:block;margin:auto"></canvas><div id="curve"></div></div></div></div>`));
      let N, M, marked, v, k = 0, half = false, timer = null;
      function reset() { const n = +$('#n', box).value; N = 2 ** n; M = Math.max(1, Math.min(N - 1, +$('#M', box).value)); marked = new Set(App.shuffle([...Array(N).keys()]).slice(0, M)); v = Array(N).fill(1 / Math.sqrt(N)); k = 0; half = false; draw(); }
      const oracle = () => { v = v.map((x, i) => (marked.has(i) ? -x : x)); half = !half; };
      const diffuse = () => { const mean = v.reduce((a, b) => a + b, 0) / N; v = v.map(x => 2 * mean - x); if (half) { half = false; k++; } };
      function draw() {
        const theta = 2 * Math.asin(Math.sqrt(M / N)); const kopt = Math.max(0, Math.round(Math.PI / (2 * theta) - 0.5));
        const ps = [...marked].reduce((s, i) => s + v[i] * v[i], 0);
        $('#stat', box).innerHTML = `<p>N = ${N}, M = ${M}. $\\sin(\\theta/2)=\\sqrt{M/N}$ → θ = ${(theta * 180 / Math.PI).toFixed(2)}°. Iterations done: <b>${k}${half ? ' + oracle' : ''}</b>. Optimal ≈ $\\frac{\\pi}{2\\theta}-\\frac12 \\approx \\frac{\\pi}{4}\\sqrt{N/M}$ = <b>${kopt}</b>. P(success) = <b>${ps.toFixed(4)}</b>${!half ? ` (theory: $\\sin^2\\frac{(2k+1)\\theta}{2}$ = ${(Math.sin((2 * k + 1) * theta / 2) ** 2).toFixed(4)})` : ''}</p>`;
        math($('#stat', box));
        if (N <= 64) $('#amp', box).innerHTML = App.bars(v, v.map((_, i) => N <= 16 ? i.toString(2).padStart(Math.log2(N), '0') : ''), { max: 1, height: 160, hl: [...marked] }) + `<p class="small muted">Green = marked. The dashed mean line is implicit: diffusion reflects every amplitude about the mean ($a\\mapsto 2\\bar a - a$).</p>`;
        else { const mk = v[[...marked][0]], um = v[[...Array(N).keys()].find(i => !marked.has(i))]; $('#amp', box).innerHTML = `<p>Each marked amplitude: <b>${mk.toFixed(4)}</b>; each unmarked: <b>${um.toFixed(5)}</b>.</p>`; }
        math($('#amp', box));
        // geometry
        const cv = $('#geo', box), ctx = cv.getContext('2d'), c = 160, R = 130; ctx.clearRect(0, 0, 320, 320);
        const css = getComputedStyle(document.documentElement); const mu = css.getPropertyValue('--muted'), ac = css.getPropertyValue('--accent'), gd = css.getPropertyValue('--good');
        ctx.strokeStyle = mu; ctx.beginPath(); ctx.arc(c, c, R, 0, 2 * Math.PI); ctx.stroke(); ctx.beginPath(); ctx.moveTo(c - R - 10, c); ctx.lineTo(c + R + 10, c); ctx.moveTo(c, c + R + 10); ctx.lineTo(c, c - R - 10); ctx.stroke();
        ctx.fillStyle = css.getPropertyValue('--text'); ctx.font = '13px sans-serif'; ctx.fillText('|α⟩ unmarked', c + R - 70, c + 16); ctx.fillText('|β⟩ marked', c + 6, c - R - 2);
        const bAmp = Math.sqrt(ps) * Math.sign([...marked].reduce((s, i) => s + v[i], 0) || 1), aAmp = Math.sqrt(Math.max(0, 1 - ps)) * Math.sign(v.reduce((s, x, i) => s + (marked.has(i) ? 0 : x), 0) || 1);
        const arrow = (x, y, col) => { ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + R * x, c - R * y); ctx.stroke(); ctx.lineWidth = 1; };
        arrow(Math.cos(theta / 2), Math.sin(theta / 2), mu); arrow(aAmp, bAmp, ac);
        ctx.fillStyle = mu; ctx.fillText('|φ⟩ start', c + R * Math.cos(theta / 2) + 4, c - R * Math.sin(theta / 2));
        // curve
        const ks = Array.from({ length: Math.min(3 * kopt + 3, 60) }, (_, i) => i);
        $('#curve', box).innerHTML = `<div class="small muted">P(success) after k iterations (current k highlighted):</div>` + App.bars(ks.map(i => Math.sin((2 * i + 1) * theta / 2) ** 2), ks.map(i => (i % Math.max(1, Math.ceil(ks.length / 12)) === 0 ? String(i) : '')), { max: 1, height: 80, hl: [k] });
      }
      $('#reset', box).onclick = reset; $('#n', box).onchange = reset; $('#M', box).onchange = reset;
      $('#orc', box).onclick = () => { if (!half) oracle(); draw(); };
      $('#dif', box).onclick = () => { diffuse(); draw(); };
      $('#it', box).onclick = () => { if (!half) oracle(); diffuse(); draw(); };
      $('#auto', box).onclick = () => { if (timer) { clearInterval(timer); timer = null; $('#auto', box).textContent = '▶ Auto'; return; } $('#auto', box).textContent = '⏸ Stop'; timer = setInterval(() => { if (!half) oracle(); diffuse(); draw(); }, 600); };
      reset();
      return () => timer && clearInterval(timer);
    }
  });

  // ======================================================================
  // Deutsch–Jozsa / Bernstein–Vazirani / Simon
  // ======================================================================
  App.registerLab({
    id: 'oracle', icon: '🔮', title: 'Deutsch–Jozsa & Simon', topic: 'oracle',
    desc: 'Click a truth table to define f and see the exact output distribution of H^⊗n · O_f · H^⊗n. Then run Simon\'s algorithm and solve for the hidden string with Gaussian elimination.',
    render(box) {
      box.appendChild(h(`<div class="grid grid-2">
        <div class="card"><h3>Deutsch–Jozsa (phase oracle)</h3>
          <div class="btn-row">n = <select id="n"><option>2</option><option selected>3</option><option>4</option></select>
            <button class="btn small" data-f="const">constant</button><button class="btn small" data-f="bal">random balanced</button><button class="btn small" data-f="bv">s·x (BV)</button><button class="btn small" data-f="rand">random f</button></div>
          <p class="small muted">Click bits to toggle f(x).</p><div id="tt"></div><div id="djout"></div></div>
        <div class="card"><h3>Simon's algorithm</h3>
          <div class="btn-row">n = <select id="sn"><option>3</option><option selected>4</option><option>5</option></select> hidden c = <input type="text" id="sc" value="0110" style="width:80px"><button class="btn small" id="snew">New f</button></div>
          <div class="btn-row"><button class="btn primary" id="srun">Run quantum part once</button><button class="btn small" id="sreset">Clear samples</button></div>
          <div id="sout"></div></div></div>`));
      let n, f;
      const dot = (a, b) => { let x = a & b, c = 0; while (x) { c ^= x & 1; x >>= 1; } return c; };
      function setF(kind) { n = +$('#n', box).value; const N = 2 ** n; if (kind === 'const') f = Array(N).fill(App.rand(2)); else if (kind === 'bal') { const ones = new Set(App.shuffle([...Array(N).keys()]).slice(0, N / 2)); f = [...Array(N).keys()].map(i => +ones.has(i)); } else if (kind === 'bv') { const s = 1 + App.rand(N - 1); f = [...Array(N).keys()].map(x => dot(s, x)); } else f = Array.from({ length: N }, () => App.rand(2)); dj(); }
      function dj() {
        const N = f.length; $('#tt', box).innerHTML = `<table class="tbl small"><tr><th>x</th>${f.map((_, x) => `<td class="c mono">${x.toString(2).padStart(n, '0')}</td>`).join('')}</tr><tr><th>f(x)</th>${f.map((b, x) => `<td class="c"><span class="bitbox ${b ? 'one' : ''}" data-x="${x}">${b}</span></td>`).join('')}</tr></table>`;
        $$('[data-x]', box).forEach(el => el.onclick = () => { f[+el.dataset.x] ^= 1; dj(); });
        const amp = Array.from({ length: N }, (_, y) => f.reduce((s, fx, x) => s + (-1) ** (fx + dot(x, y)), 0) / N);
        const ones = f.reduce((a, b) => a + b, 0), zeros = N - ones; const kind = ones === 0 || zeros === 0 ? 'constant' : ones === zeros ? 'balanced' : 'neither';
        $('#djout', box).innerHTML = `<p>f is <b>${kind}</b> (r = ${zeros} zeros, s = ${ones} ones).</p>${App.bars(amp.map(a => a * a), amp.map((_, y) => y.toString(2).padStart(n, '0')), { max: 1, height: 100, hl: [0] })}
          <p>$P(0^n) = \\left(\\tfrac{1}{2^n}\\sum_x(-1)^{f(x)}\\right)^2 = \\left(\\tfrac{r-s}{2^n}\\right)^2 = ${Q.niceReal(amp[0] ** 2)}$</p>
          <p class="small muted">Amplitude of $\\ket y$ is $\\tfrac1{2^n}\\sum_x (-1)^{f(x)+x\\cdot y}$. Constant gives $P(0^n)=1$ and balanced gives $P(0^n)=0$. For $f(x)=s\\cdot x$ the output is exactly s (Bernstein–Vazirani). Deterministic classical algorithms need $2^{n-1}+1$ queries.</p>`;
        math($('#djout', box));
      }
      $$('[data-f]', box).forEach(b => b.onclick = () => setF(b.dataset.f)); $('#n', box).onchange = () => setF('bal');
      setF('bal');
      // Simon
      let sn, c, samples = [], sf;
      function newSimon() {
        sn = +$('#sn', box).value; let cs = $('#sc', box).value.replace(/[^01]/g, '').padStart(sn, '0').slice(-sn); if (!/1/.test(cs)) cs = '0'.repeat(sn - 1) + '1'; $('#sc', box).value = cs; c = parseInt(cs, 2);
        const N = 2 ** sn, labels = App.shuffle([...Array(N).keys()]); sf = Array(N).fill(-1); let li = 0; for (let x = 0; x < N; x++) if (sf[x] < 0) { sf[x] = sf[x ^ c] = labels[li++]; }
        samples = []; simon();
      }
      function simon() {
        const B = v => v.toString(2).padStart(sn, '0');
        const rows = samples.map(y => B(y).split('').map(Number)); const { rank } = rows.length ? Q.rankGF2(rows) : { rank: 0 };
        let html = `<p>f is 2-to-1 with $f(x) = f(x\\oplus c)$. Each run outputs a uniformly random y with $y\\cdot c = 0 \\pmod 2$.</p><p>Samples: ${samples.map(y => `<span class="tag">${B(y)}</span>`).join(' ') || '—'}</p><p>Rank over GF(2): <b>${rank}</b> / ${sn - 1} needed.</p>`;
        if (rank >= sn - 1) { const { all } = Q.dualGF2(rows); const sol = all.filter(v => v.some(x => x)).map(v => v.join('')); html += `<p class="ok">Solve $y_i\\cdot c = 0$: the nonzero solution is c = <b>${sol.join(', ')}</b> ${sol.length === 1 && parseInt(sol[0], 2) === c ? '✓' : ''}</p><p class="small muted">Expected samples < n + 2, so O(n) queries, versus Θ(2^{n/2}) classically (birthday bound).</p>`; }
        $('#sout', box).innerHTML = html; math($('#sout', box));
      }
      $('#snew', box).onclick = newSimon; $('#sn', box).onchange = () => { $('#sc', box).value = ''; newSimon(); };
      $('#sreset', box).onclick = () => { samples = []; simon(); };
      $('#srun', box).onclick = () => { const good = [...Array(2 ** sn).keys()].filter(y => dot(y, c) === 0); samples.push(App.pick(good)); simon(); };
      newSimon();
    }
  });

  // ======================================================================
  // Trotter / Hamiltonian simulation lab
  // ======================================================================
  function expmH(Hm, t) { const { values, vectors } = Q.eigh(Hm); const n = Hm.length; let U = Q.zerosM(n); values.forEach((lam, i) => { U = Q.madd(U, Q.mscale(Q.outer(vectors[i], vectors[i]), Q.expi(-lam * t))); }); return U; }
  function opnorm(D) { const { values } = Q.eigh(Q.mmul(Q.dagger(D), D)); return Math.sqrt(Math.max(0, values[0])); }
  App.registerLab({
    id: 'trotter', icon: '⏱', title: 'Hamiltonian Simulation (Trotter)', topic: 'hamsim',
    desc: 'Simulate e^{-i(A+B)t} with products of e^{-iAt/L} and e^{-iBt/L}. Compare first-order and symmetric second-order Trotter errors as L grows.',
    render(box) {
      box.appendChild(h(`<div class="split"><div class="card">
        <p>$H = A + B$ on one qubit, with $A = a\\,\\sigma_x$ and $B = b\\,\\sigma_z$ (they don't commute).</p>
        <div class="btn-row">a = <input type="number" id="a" value="1" step="0.1" style="width:70px"> b = <input type="number" id="b" value="1" step="0.1" style="width:70px"> t = <input type="number" id="t" value="2" step="0.5" style="width:70px"></div>
        <div class="btn-row">2-qubit option: <label><input type="checkbox" id="two"> use transverse Ising $A = -Z\\otimes Z$, $B = -g(X\\otimes I + I\\otimes X)$ with g = a</label></div>
        <button class="btn primary" id="go">Compute</button>
        <div class="callout small">First order: $(e^{-iAt/L}e^{-iBt/L})^L$, error $O(t^2/L)$, so $L = O(t^2/\\varepsilon)$.<br>Second order: $(e^{-iAt/2L}e^{-iBt/L}e^{-iAt/2L})^L$, error $O(t^3/L^2)$.<br>Per-step error $\\approx\\tfrac12\\|[A,B]\\|(t/L)^2$. Errors add at most linearly: $\\|\\prod R_j - \\prod S_j\\| \\le \\sum\\|R_j - S_j\\|$.</div></div>
        <div class="card"><div id="out"></div></div></div>`));
      $('#go', box).onclick = () => {
        const a = +$('#a', box).value, b = +$('#b', box).value, t = +$('#t', box).value, two = $('#two', box).checked;
        let A, B; if (two) { A = Q.mscale(Q.kron(Q.G.Z, Q.G.Z), -1); B = Q.mscale(Q.madd(Q.kron(Q.G.X, Q.G.I), Q.kron(Q.G.I, Q.G.X)), -a); } else { A = Q.mscale(Q.G.X, a); B = Q.mscale(Q.G.Z, b); }
        const exact = expmH(Q.madd(A, B), t); const rows = [];
        for (const L of [1, 2, 4, 8, 16, 32, 64, 128]) {
          const s1 = Q.mmul(expmH(A, t / L), expmH(B, t / L)); const s2 = Q.mprod(expmH(A, t / (2 * L)), expmH(B, t / L), expmH(A, t / (2 * L)));
          const e1 = opnorm(Q.msub(Q.mpow(s1, L), exact)), e2 = opnorm(Q.msub(Q.mpow(s2, L), exact)); rows.push([L, e1, e2]);
        }
        const comm = Q.msub(Q.mmul(A, B), Q.mmul(B, A));
        $('#out', box).innerHTML = `<p>$\\|[A,B]\\| = ${opnorm(comm).toFixed(3)}$</p><table class="tbl"><tr><th>L</th><th>1st-order error</th><th>ratio</th><th>2nd-order error</th><th>ratio</th></tr>${rows.map((r, i) => `<tr><td>${r[0]}</td><td>${r[1].toExponential(2)}</td><td>${i ? (rows[i - 1][1] / r[1]).toFixed(2) : ''}</td><td>${r[2].toExponential(2)}</td><td>${i ? (rows[i - 1][2] / r[2]).toFixed(2) : ''}</td></tr>`).join('')}</table>
          <p class="small muted">Doubling L should halve the first-order error (ratio ≈ 2) and quarter the second-order error (ratio ≈ 4), once L is large enough.</p>
          <h4>Circuit for a Pauli-product term</h4><p>$e^{-i\\theta Z\\otimes Z\\otimes Z}$: CNOT the parity of qubits 1, 2, 3 into qubit 3, apply $R_z(2\\theta)$ there, then undo the CNOTs. For an X or Y factor, conjugate that qubit by H (or by $SH$-type basis changes) first. The cost is O(weight of the term).</p>`;
        math($('#out', box));
      };
      $('#go', box).click();
    }
  });
})();
