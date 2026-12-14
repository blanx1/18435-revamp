/* labs-codes.js — CSS code lab, Shor 9-qubit code demo, BB84 */
(function () {
  'use strict';
  const { h, esc, tex, math, $, $$ } = App;
  const B = v => v.join('');
  const parseRows = s => s.split(/[\n;]+/).map(r => r.replace(/[^01]/g, '')).filter(r => r.length).map(r => r.split('').map(Number));

  const CSS_PRESETS = {
    pf7: { name: 'Practice Final #7: [5,1,2] code', C1: '10101\n01110\n10110', C2: '10101\n01110', checks: '11100\n00111', note: 'The bit-flip syndrome circuit in the exam: s₁ = x₁⊕x₂⊕x₃ and s₂ = x₃⊕x₄⊕x₅.' },
    steane: { name: 'Steane [[7,1,3]] = CSS(Hamming : dual)', C1: '0001111\n0110011\n1010101\n1111111', C2: '0001111\n0110011\n1010101', checks: '0001111\n0110011\n1010101', note: 'C₁ = Hamming [7,4,3] and C₂ = C₁⊥ = [7,3,4]. The syndrome, read as a binary number, is the position of the flipped bit.' },
    rep3: { name: 'Bit-flip code CSS(rep : {0})', C1: '111', C2: '000', checks: '110\n011', note: 'C₂ = {000}, so there is no phase protection. Every single Z is an undetectable logical error.' },
    shor9: { name: "Shor's 9-qubit code as CSS", C1: '111000000\n000111000\n000000111', C2: '111111000\n000111111', checks: '110000000\n011000000\n000110000\n000011000\n000000110\n000000011', note: 'Bit-flip checks are pairwise parities inside each block. Phase-flip checks are XXXXXX on blocks (1,2) and (2,3). In this CSS form the coset states are (|0_L⟩ ± |1_L⟩)/√2 of Shor\'s notes, i.e. the same code with the logical basis rotated by H.' },
  };

  App.registerLab({
    id: 'css', icon: '🛡', title: 'CSS Code Lab', topic: 'qec',
    desc: 'Enter generator matrices for C₂ ⊂ C₁. The lab lists the quantum codewords, finds C₁⊥ and C₂⊥, computes distances, and gives a click-to-flip syndrome playground. Practice Final #7.',
    render(box, params) {
      box.appendChild(h(`<div>
        <div class="card"><div class="btn-row"><b>Preset:</b><select id="pre">${Object.entries(CSS_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('')}</select></div>
          <div class="grid grid-3"><div class="field"><span>C₁ generators (rows)</span><textarea id="c1"></textarea></div><div class="field"><span>C₂ generators (rows), C₂ ⊂ C₁</span><textarea id="c2"></textarea></div><div class="field"><span>Bit-flip parity checks (rows of C₁⊥ you measure)</span><textarea id="ck"></textarea></div></div>
          <button class="btn primary" id="go">Analyze</button><div id="note" class="small"></div></div>
        <div class="grid grid-2"><div class="card" id="info"></div><div class="card" id="cw"></div></div>
        <div class="card"><h3>Syndrome playground</h3><p class="small">Click data bits to apply X (bit-flip) errors. The syndrome comes from the parity checks above.</p><div id="bits"></div><div id="syn"></div>
          <div class="grid grid-2"><div id="xtab"></div><div id="ztab"></div></div></div></div>`));
      let err = [];
      const load = k => { const p = CSS_PRESETS[k]; $('#c1', box).value = p.C1; $('#c2', box).value = p.C2; $('#ck', box).value = p.checks; $('#note', box).innerHTML = p.note ? `<div class="callout">${esc(p.note)}</div>` : ''; run(); };
      function run() {
        let C1g = parseRows($('#c1', box).value), C2g = parseRows($('#c2', box).value).filter(r => r.some(x => x)); const checks = parseRows($('#ck', box).value);
        const n = C1g[0].length; const info = $('#info', box), cwEl = $('#cw', box);
        if (!C2g.length) C2g = [Array(n).fill(0)];
        const C1 = Q.spanGF2(C1g), C2 = Q.spanGF2(C2g); const set1 = new Set(C1.map(B)), set2 = new Set(C2.map(B));
        const k1 = Q.rankGF2(C1g).rank, k2 = C2g.some(r => r.some(x => x)) ? Q.rankGF2(C2g).rank : 0;
        const sub = C2.every(v => set1.has(B(v)));
        const d1 = Q.dualGF2(C1g), d2 = Q.dualGF2(C2g);
        const dX = Math.min(...C1.filter(v => !set2.has(B(v))).map(Q.weight)); // logical X weight
        const C1perpSet = new Set(d1.all.map(B)); const dZ = Math.min(...d2.all.filter(v => !C1perpSet.has(B(v))).map(Q.weight));
        info.innerHTML = `<h3>Structure</h3>
          <p>n = ${n}, dim C₁ = ${k1}, dim C₂ = ${k2} → encodes <b>k = ${k1 - k2}</b> qubit(s). ${sub ? '<span class="tag good">C₂ ⊂ C₁ ✓</span>' : '<span class="tag bad">C₂ ⊄ C₁: not a valid CSS pair</span>'}</p>
          <p><b>C₁⊥</b> (dim ${n - k1}) generators: ${d1.basis.map(v => `<span class="tag mono">${B(v)}</span>`).join(' ') || '{0}'}</p>
          <p><b>C₂⊥</b> (dim ${n - k2}) generators: ${d2.basis.map(v => `<span class="tag mono">${B(v)}</span>`).join(' ')}</p>
          <p class="small muted">Rule: $C_2\\subset C_1 \\Rightarrow C_1^\\perp\\subset C_2^\\perp$, and $\\dim C + \\dim C^\\perp = n$. To find $C^\\perp$, solve $Gx^T = 0$ over GF(2).</p>
          <p>Classical distance of C₁: ${Q.minDist(C1)} → corrects ${Math.floor((Q.minDist(C1) - 1) / 2)} bit flip(s). Distance of C₂⊥: ${Q.minDist(d2.all)} → corrects ${Math.floor((Q.minDist(d2.all) - 1) / 2)} phase flip(s).</p>
          <p>Quantum distance: $d = \\min(\\text{wt}(C_1\\setminus C_2),\\ \\text{wt}(C_2^\\perp\\setminus C_1^\\perp)) = \\min(${dX}, ${dZ}) = $ <b>${Math.min(dX, dZ)}</b> → <b>[[${n}, ${k1 - k2}, ${Math.min(dX, dZ)}]]</b>. It detects any ${Math.min(dX, dZ) - 1}-qubit error and corrects ${Math.floor((Math.min(dX, dZ) - 1) / 2)}.</p>`;
        math(info);
        // codewords = cosets of C2 in C1
        const seen = new Set(), cosets = [];
        for (const v of C1.slice().sort((a, b) => Q.weight(a) - Q.weight(b) || B(a).localeCompare(B(b)))) { if (seen.has(B(v))) continue; const cs = C2.map(c => c.map((x, i) => x ^ v[i])); cs.forEach(c => seen.add(B(c))); cosets.push({ rep: v, words: cs.sort((a, b) => B(a).localeCompare(B(b))) }); }
        cwEl.innerHTML = `<h3>Quantum codewords $\\ket{x + C_2} = \\tfrac{1}{\\sqrt{|C_2|}}\\sum_{c\\in C_2}\\ket{x+c}$</h3>` + cosets.slice(0, 8).map((cs, i) => `<p>${tex(`\\ket{${cosets.length === 2 ? i : B(cs.rep)}}_L = \\tfrac{1}{${Math.sqrt(cs.words.length) % 1 ? `\\sqrt{${cs.words.length}}` : Math.sqrt(cs.words.length)}}\\left(${cs.words.map(w => `\\ket{${B(w)}}`).join('+')}\\right)`)}</p>`).join('') + (cosets.length > 8 ? `<p class="muted">…${cosets.length} cosets in total</p>` : '') +
          `<p class="small muted">There are |C₁|/|C₂| = ${C1.length}/${C2.length} = ${cosets.length} cosets. Applying $H^{\\otimes n}$ maps the code to CSS($C_2^\\perp : C_1^\\perp$), which is how phase flips become bit flips.</p>`;
        math(cwEl);
        err = Array(n).fill(0); drawBits(checks, n);
        // single error tables
        const synOf = (e, rows) => rows.map(r => Q.dotb(r, e)).join('');
        const tbl = (rows, title, note) => { const g = new Map(); for (let i = 0; i < n; i++) { const e = Array(n).fill(0); e[i] = 1; const s = synOf(e, rows); if (!g.has(s)) g.set(s, []); g.get(s).push(i + 1); } return `<h4>${title}</h4><table class="tbl small"><tr><th>Syndrome</th><th>Single errors on qubit…</th><th></th></tr>${[...g.entries()].sort().map(([s, qs]) => `<tr><td class="mono">${s}</td><td>${qs.join(', ')}</td><td>${s.includes('1') ? (qs.length > 1 ? '<span class="tag warn">ambiguous: detect only</span>' : '<span class="tag good">correctable</span>') : '<span class="tag bad">undetected!</span>'}</td></tr>`).join('')}</table><p class="small muted">${note}</p>`; };
        $('#xtab', box).innerHTML = tbl(checks, 'Single X (bit-flip) errors', 'Measured with the C₁⊥ parity checks.');
        $('#ztab', box).innerHTML = tbl(C2g, 'Single Z (phase-flip) errors', 'After H on every qubit, a Z error becomes X. Detect it with checks from (C₂⊥)⊥ = C₂, i.e. the rows of C₂ as X-type stabilizers.');
      }
      function drawBits(checks, n) {
        $('#bits', box).innerHTML = err.map((e, i) => `<span class="bitbox ${e ? 'err' : ''}" data-b="${i}" title="qubit ${i + 1}">${e ? 'X' : i + 1}</span>`).join('');
        $$('[data-b]', box).forEach(el => el.onclick = () => { err[+el.dataset.b] ^= 1; drawBits(checks, n); });
        const s = checks.map(r => Q.dotb(r, err));
        $('#syn', box).innerHTML = `<p>Error pattern e = <span class="mono">${err.join('')}</span> → syndrome ${checks.map((r, i) => `s<sub>${i + 1}</sub> = ${s[i]}`).join(', ')} (each $s_i = r_i\\cdot e$)</p>`; math($('#syn', box));
      }
      $('#pre', box).onchange = e => load(e.target.value); $('#go', box).onclick = run;
      const start = params.preset && CSS_PRESETS[params.preset] ? params.preset : 'pf7'; $('#pre', box).value = start; load(start);
    }
  });

  // ======================================================================
  // Shor 9-qubit code: error discretization demo
  // ======================================================================
  App.registerLab({
    id: 'shor9', icon: '9', title: '9-Qubit Code & Error Discretization', topic: 'qec',
    desc: 'Put any single-qubit error, even a small rotation, on any qubit of Shor\'s code. Syndrome measurement collapses it onto a Pauli error, which is then corrected.',
    render(box) {
      box.appendChild(h(`<div class="split"><div class="card">
        <p>$\\ket{0_L} = \\tfrac{1}{2\\sqrt2}(\\ket{000}+\\ket{111})^{\\otimes3}$, $\\ket{1_L} = \\tfrac{1}{2\\sqrt2}(\\ket{000}-\\ket{111})^{\\otimes3}$</p>
        <div class="btn-row">Error on qubit <select id="q">${[...Array(9).keys()].map(i => `<option value="${i}">${i + 1}</option>`).join('')}</select>
          type <select id="ty"><option value="X">X</option><option value="Z">Z</option><option value="Y">Y</option><option value="rz">R_z(θ) (small phase error)</option><option value="rx">R_x(θ)</option><option value="gen">general $e^{-i\\theta\\,\\hat n\\cdot\\vec\\sigma/2}$, n=(1,1,1)/√3</option></select></div>
        <div class="field"><span>θ = <b id="thv"></b></span><input type="range" id="th" min="0" max="3.14" step="0.01" value="0.4"></div>
        <div id="out"></div></div>
        <div class="card"><h3>Syndrome measurements</h3>
          <p><b>Bit flips:</b> in each block measure $Z_1Z_2, Z_2Z_3$ (pair parities), giving 6 bits.</p>
          <p><b>Phase flips:</b> measure $X_1\\cdots X_6$ and $X_4\\cdots X_9$ (compare the signs of blocks 1–2 and 2–3), giving 2 bits.</p>
          <p>A Z on <i>any</i> qubit of a block has the same effect (it flips that block's sign), so Z₁, Z₂, Z₃ share a syndrome. That is fine: they act identically on the code (a <b>degenerate</b> code).</p>
          <div class="callout"><b>Theorem (Lecture 28).</b> If a code corrects X, Y, Z on a qubit, it corrects <i>every</i> error on that qubit, because any operator is $E = aI + bX + cY + dZ$. The syndrome measurement projects onto one term, with probability $\\propto |coeff|^2$. Error correction measures the <i>error</i>, never the data.</div></div></div>`));
      const blk = q => Math.floor(q / 3);
      function syndrome(q, P) {
        const s = Array(8).fill(0);
        if (P === 'X' || P === 'Y') { const b = blk(q), w = q % 3; if (w === 0) s[2 * b] = 1; if (w === 1) { s[2 * b] = 1; s[2 * b + 1] = 1; } if (w === 2) s[2 * b + 1] = 1; }
        if (P === 'Z' || P === 'Y') { const b = blk(q); if (b <= 1) s[6] = 1; if (b >= 1) s[7] = 1; }
        return s;
      }
      function run() {
        const q = +$('#q', box).value, ty = $('#ty', box).value, th = +$('#th', box).value; $('#thv', box).textContent = th.toFixed(2);
        let coeffs; // [I,X,Y,Z] complex
        const c = Math.cos(th / 2), s = Math.sin(th / 2);
        if (ty === 'X') coeffs = [0, 1, 0, 0].map(x => Q.c(x)); else if (ty === 'Y') coeffs = [0, 0, 1, 0].map(x => Q.c(x)); else if (ty === 'Z') coeffs = [0, 0, 0, 1].map(x => Q.c(x));
        else if (ty === 'rz') coeffs = [Q.c(c), Q.c(0), Q.c(0), Q.c(0, -s)]; else if (ty === 'rx') coeffs = [Q.c(c), Q.c(0, -s), Q.c(0), Q.c(0)];
        else { const r = 1 / Math.sqrt(3); coeffs = [Q.c(c), Q.c(0, -s * r), Q.c(0, -s * r), Q.c(0, -s * r)]; }
        const names = ['I', 'X', 'Y', 'Z'];
        let html = `<p>Error on qubit ${q + 1}: ${tex('E = ' + coeffs.map((z, i) => Q.isZero(z) ? null : `${Q.niceC(z) === '1' ? '' : '(' + Q.niceC(z) + ')'}${names[i]}`).filter(Boolean).join(' + '))}</p><table class="tbl"><tr><th>Pauli branch</th><th>Probability</th><th>Bit-flip syndrome</th><th>Phase syndrome</th><th>Correction</th></tr>`;
        coeffs.forEach((z, i) => { if (Q.isZero(z)) return; const sy = syndrome(q, names[i]); html += `<tr><td>${names[i]}<sub>${q + 1}</sub></td><td>${Q.abs2(z).toFixed(4)}</td><td class="mono">${sy.slice(0, 6).join('')}</td><td class="mono">${sy.slice(6).join('')}</td><td>${names[i] === 'I' ? 'none' : `apply ${names[i]}${names[i] === 'Z' ? ' to any qubit of block ' + (blk(q) + 1) : ' to qubit ' + (q + 1)}`}</td></tr>`; });
        html += `</table><p class="ok">Every branch is restored to the original logical state, so the overall fidelity is 1. A small error of size θ gets "caught" as a full Pauli error with probability ≈ (θ/2)².</p>`;
        $('#out', box).innerHTML = html; math($('#out', box));
      }
      ['#q', '#ty', '#th'].forEach(s => { $(s, box).oninput = run; $(s, box).onchange = run; }); run();
    }
  });

  // ======================================================================
  // BB84
  // ======================================================================
  App.registerLab({
    id: 'bb84', icon: '🔑', title: 'BB84 Key Distribution', topic: 'bb84',
    desc: 'Alice sends random bits in random bases, Bob measures in random bases, and they sift and check for errors. Turn on Eve\'s intercept-resend attack and watch the error rate climb to 25%.',
    render(box) {
      box.appendChild(h(`<div><div class="card"><div class="btn-row">Photons <input type="number" id="n" value="24" min="8" max="2000" style="width:80px">
        Eve intercepts fraction <input type="range" id="eve" min="0" max="1" step="0.05" value="0" style="width:120px"> <b id="evev">0%</b>
        Channel noise <input type="range" id="noise" min="0" max="0.2" step="0.01" value="0" style="width:100px"> <b id="nv">0%</b>
        <button class="btn primary" id="go">Run protocol</button></div></div>
        <div class="card"><div id="out"></div></div>
        <div class="card"><h3>Protocol summary</h3><ol>
          <li>Alice picks random bits and random bases (Z: |0⟩,|1⟩ or X: |+⟩,|−⟩) and sends the qubits.</li>
          <li>Bob measures each in a random basis.</li>
          <li><b>Sifting:</b> over the authenticated public channel they announce bases (not bits) and keep the ≈ n/2 positions where the bases match.</li>
          <li><b>Error estimation:</b> they publicly compare a random sample of the sifted bits and abort if the error rate δ is too high.</li>
          <li><b>Information reconciliation:</b> Alice sends $a + c$ for a random codeword c of a code that corrects about δm errors, and Bob decodes $c$.</li>
          <li><b>Privacy amplification:</b> both apply a random linear hash $f(c) = Mc$ to shrink Eve's information.</li></ol>
          <p class="small muted">Security proof idea (Lecture 31): BB84 is equivalent to an EPR-based protocol that uses a CSS code with random bit and phase shifts. C₁ handles reconciliation, and C₂ = ker M handles privacy amplification. Because the shifts are random, Eve sees the maximally mixed state.</p></div></div>`));
      const run = () => {
        const n = +$('#n', box).value, pe = +$('#eve', box).value, pn = +$('#noise', box).value; $('#evev', box).textContent = Math.round(pe * 100) + '%'; $('#nv', box).textContent = Math.round(pn * 100) + '%';
        const R = () => Math.random(); const rows = [];
        for (let i = 0; i < n; i++) {
          const a = R() < .5 ? 0 : 1, ab = R() < .5 ? 'Z' : 'X', bb = R() < .5 ? 'Z' : 'X'; let bit = a, basis = ab, eve = '';
          if (R() < pe) { const eb = R() < .5 ? 'Z' : 'X'; const em = eb === basis ? bit : (R() < .5 ? 0 : 1); bit = em; basis = eb; eve = eb + em; }
          if (R() < pn) bit ^= 1;
          const bres = bb === basis ? bit : (R() < .5 ? 0 : 1);
          rows.push({ a, ab, bb, bres, eve, keep: ab === bb });
        }
        const kept = rows.filter(r => r.keep); const check = kept.filter((_, i) => i % 2 === 0); const errs = check.filter(r => r.a !== r.bres).length; const allErr = kept.filter(r => r.a !== r.bres).length;
        const sym = (b, bs) => bs === 'Z' ? (b ? '|1⟩' : '|0⟩') : (b ? '|−⟩' : '|+⟩');
        const shown = rows.slice(0, 40);
        let html = `<div class="scroll-x"><table class="tbl small"><tr><th>#</th>${shown.map((_, i) => `<th class="c">${i + 1}</th>`).join('')}</tr>
          <tr><th>Alice bit</th>${shown.map(r => `<td class="c">${r.a}</td>`).join('')}</tr>
          <tr><th>Alice basis</th>${shown.map(r => `<td class="c">${r.ab}</td>`).join('')}</tr>
          <tr><th>sent</th>${shown.map(r => `<td class="c">${sym(r.a, r.ab)}</td>`).join('')}</tr>
          <tr><th>Eve</th>${shown.map(r => `<td class="c">${r.eve || '·'}</td>`).join('')}</tr>
          <tr><th>Bob basis</th>${shown.map(r => `<td class="c">${r.bb}</td>`).join('')}</tr>
          <tr><th>Bob result</th>${shown.map(r => `<td class="c" style="${r.keep && r.a !== r.bres ? 'background:var(--bad-soft)' : ''}">${r.bres}</td>`).join('')}</tr>
          <tr><th>sifted?</th>${shown.map(r => `<td class="c">${r.keep ? '✓' : ''}</td>`).join('')}</tr></table></div>${n > 40 ? `<p class="small muted">Showing the first 40 of ${n}.</p>` : ''}`;
        html += `<p>Sifted: <b>${kept.length}</b> of ${n} (≈ 1/2). Check sample: ${check.length} bits, of which <b>${errs}</b> disagree → estimated error rate <b>${check.length ? (100 * errs / check.length).toFixed(1) : 0}%</b> (true error rate on sifted bits: ${(100 * allErr / Math.max(1, kept.length)).toFixed(1)}%).</p>
          <p>Theory: intercept-resend on a fraction f of qubits causes error rate $f/4$ on sifted bits (Eve guesses the wrong basis half the time, and then Bob is wrong half the time) = <b>${(pe * 25).toFixed(1)}%</b>${pn ? ` plus noise ≈ ${(pn * 100).toFixed(0)}%` : ''}.</p>
          <p>${errs === 0 ? '<span class="tag good">No errors seen → proceed to reconciliation and privacy amplification.</span>' : '<span class="tag warn">Errors detected → reconcile and amplify, or abort if δ is too large.</span>'}</p>`;
        $('#out', box).innerHTML = html; math($('#out', box));
      };
      $('#go', box).onclick = run; $('#eve', box).oninput = () => { $('#evev', box).textContent = Math.round($('#eve', box).value * 100) + '%'; }; $('#noise', box).oninput = () => { $('#nv', box).textContent = Math.round($('#noise', box).value * 100) + '%'; };
      run();
    }
  });
})();
