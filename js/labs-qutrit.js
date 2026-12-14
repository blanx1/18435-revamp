/* labs-qutrit.js — qutrit teleportation stepper + qubit teleportation stepper */
(function () {
  'use strict';
  const { h, esc, tex, math, $, $$ } = App;
  const G3 = Q.G3;
  const DIMS = [3, 3, 3];
  const CORR = { T: G3.T, 'T⁻¹': G3.Tinv, R: G3.R, 'R⁻¹': G3.Rinv, F: G3.F, 'F⁻¹': G3.Finv, 'P=F²': G3.P };
  const texG = k => ({ 'T⁻¹': 'T^{-1}', 'R⁻¹': 'R^{-1}', 'F⁻¹': 'F^{-1}', 'P=F²': 'P' }[k] || k);

  function circuitSVG(sumInv, fInv, m, n) {
    const y = [40, 100, 160], W = 640;
    const meter = (x, yy) => `<rect class="gate" x="${x - 18}" y="${yy - 16}" width="36" height="32" rx="5"/><path class="conn" d="M${x - 11} ${yy + 8} a12 12 0 0 1 22 0 M${x} ${yy + 8} l8 -13" fill="none"/>`;
    return `<svg class="circuit" viewBox="0 0 ${W} 200" width="100%" style="max-width:${W}px">
      <text x="6" y="${y[0] + 5}" font-size="13">A₁ |ψ⟩</text><text x="6" y="${y[1] + 5}" font-size="13">A₂</text><text x="6" y="${y[2] + 5}" font-size="13">B</text>
      <path class="conn" d="M28 ${y[1] + 8} q-14 30 0 52" fill="none"/><text x="2" y="${(y[1] + y[2]) / 2 + 22}" font-size="10">|Φ₃⟩</text>
      <line class="wire" x1="70" y1="${y[0]}" x2="330" y2="${y[0]}"/><line class="wire" x1="70" y1="${y[1]}" x2="330" y2="${y[1]}"/><line class="wire" x1="70" y1="${y[2]}" x2="${W - 40}" y2="${y[2]}"/>
      <line class="conn" x1="130" y1="${y[0]}" x2="130" y2="${y[1]}"/><circle class="ctrl" cx="130" cy="${y[0]}" r="5"/>
      <rect class="gate" x="108" y="${y[1] - 16}" width="44" height="32" rx="5"/><text class="gate-txt" x="130" y="${y[1] + 5}" text-anchor="middle" font-size="12">${sumInv ? '−a' : '+a'}</text>
      <rect class="gate" x="200" y="${y[0] - 16}" width="40" height="32" rx="5"/><text class="gate-txt" x="220" y="${y[0] + 5}" text-anchor="middle" font-size="14">${fInv ? 'F⁻¹' : 'F'}</text>
      ${meter(300, y[0])}${meter(300, y[1])}
      <text x="324" y="${y[0] - 18}" font-size="12">m${m !== undefined ? ' = ' + m : ''}</text><text x="324" y="${y[1] - 18}" font-size="12">n${n !== undefined ? ' = ' + n : ''}</text>
      <line x1="318" y1="${y[1] + 2}" x2="430" y2="${y[1] + 2}" class="conn"/><line x1="318" y1="${y[1] - 2}" x2="434" y2="${y[1] - 2}" class="conn"/>
      <line x1="430" y1="${y[1] + 2}" x2="430" y2="${y[2] - 16}" class="conn"/><line x1="434" y1="${y[1] - 2}" x2="434" y2="${y[2] - 16}" class="conn"/>
      <line x1="318" y1="${y[0] + 2}" x2="520" y2="${y[0] + 2}" class="conn"/><line x1="318" y1="${y[0] - 2}" x2="524" y2="${y[0] - 2}" class="conn"/>
      <line x1="520" y1="${y[0] + 2}" x2="520" y2="${y[2] - 16}" class="conn"/><line x1="524" y1="${y[0] - 2}" x2="524" y2="${y[2] - 16}" class="conn"/>
      <rect class="gate" x="400" y="${y[2] - 16}" width="64" height="32" rx="5"/><text class="gate-txt" x="432" y="${y[2] + 5}" text-anchor="middle" font-size="13">T^{−n}</text>
      <rect class="gate" x="490" y="${y[2] - 16}" width="64" height="32" rx="5"/><text class="gate-txt" x="522" y="${y[2] + 5}" text-anchor="middle" font-size="13">${sumInv ? (fInv ? 'R^{+m}' : 'R^{−m}') : (fInv ? 'PR^{+m}' : 'PR^{−m}')}</text>
      <text x="${W - 34}" y="${y[2] + 5}" font-size="13">|ψ⟩</text>
      <text x="130" y="${y[2] + 34}" font-size="11" text-anchor="middle">${sumInv ? 'SUM†: |a⟩|b⟩→|a⟩|b−a⟩ (= SUM applied twice)' : 'SUM: |a⟩|b⟩→|a⟩|b+a⟩'}</text>
    </svg>`;
  }

  App.registerLab({
    id: 'qutrit', icon: '△', title: 'Qutrit Teleportation Lab', topic: 'teleport',
    desc: 'Teleport a qutrit with the shared state (|00⟩+|11⟩+|22⟩)/√3, the gates T, R, F and the qutrit CNOT ("SUM"). Step through the protocol, pick a measurement outcome, then work out Bob\'s correction yourself. Practice Final #5.',
    render(box, params) {
      let sumInv = true, fInv = false, stage = 0, outcome = null, bob = null, bobHist = [], psi = null;
      box.appendChild(h(`<div>
        <div class="card"><h3>Qutrit gates (Practice Final #5a)</h3>
          <p>$T\\ket j = \\ket{j+1}$ (shift), $R\\ket j = \\omega^j\\ket j$ (clock/phase), $F\\ket j = \\tfrac1{\\sqrt3}\\sum_k \\omega^{jk}\\ket k$ (qutrit Hadamard / Fourier), $\\omega = e^{2\\pi i/3}$. Indices are mod 3.</p>
          <div id="rels"></div>
          <a class="btn small" href="#/lab/gates?mode=qutrit">Explore these in the Gate Workbench →</a></div>
        <div class="split">
          <div class="card"><h3>1 · Choose the state to teleport</h3>
            <div class="grid grid-3">${[0, 1, 2].map(j => `<div class="field"><span>α<sub>${j}</sub> (amplitude of |${j}⟩)</span><input type="text" id="a${j}"></div>`).join('')}</div>
            <div class="btn-row"><button class="btn small" id="rnd">🎲 Random state</button><button class="btn small" data-ex="1,1,0">(|0⟩+|1⟩)/√2</button><button class="btn small" data-ex="1,w,0">(|0⟩+ω|1⟩)/√2</button><button class="btn small" data-ex="2,i,-1">(2|0⟩+i|1⟩−|2⟩)/√6</button></div>
            <h3>2 · Alice's gates</h3>
            <div class="btn-row">Two-qutrit gate: <button class="btn small" data-sum="1">SUM† (subtract)</button><button class="btn small" data-sum="0">SUM (add)</button></div>
            <div class="btn-row">Gate on A₁: <button class="btn small" data-f="0">F</button><button class="btn small" data-f="1">F⁻¹</button></div>
            <p class="small muted">Recommended: SUM† then F. Then Bob's correction uses only T and R. With plain SUM, Bob also needs the parity flip $P=F^2:\\ket j\\mapsto\\ket{-j}$. Try both!</p>
            <div id="circ" class="circuit-wrap"></div>
          </div>
          <div class="card"><h3>3 · Run the protocol</h3>
            <div class="btn-row"><button class="btn" id="back">◂ Back</button><button class="btn primary" id="next">Next step ▸</button><button class="btn small" id="restart">Restart</button></div>
            <div id="stage"></div></div>
        </div>
        <div class="card"><h3>The derivation (what to write on the exam)</h3><div id="deriv"></div></div>
      </div>`));
      // relations
      const rel = (lhs, A, B, rhsTex) => { const ok = Q.mclose(A, B); return `<tr><td>${tex(lhs)}</td><td>${ok ? '<span class="ok">✓ verified numerically</span>' : '<span class="no">✗</span>'}</td><td class="small">${rhsTex}</td></tr>`; };
      const W = Q.OMEGA;
      $('#rels', box).innerHTML = `<table class="tbl"><tr><th>Relation</th><th>Check</th><th>Qubit analogue / meaning</th></tr>
        ${rel('RT = \\omega\\, TR', Q.mmul(G3.R, G3.T), Q.mscale(Q.mmul(G3.T, G3.R), W), '$\\sigma_z\\sigma_x = -\\sigma_x\\sigma_z$ (−1 becomes ω)')}
        ${rel('TR = \\omega^2 RT', Q.mmul(G3.T, G3.R), Q.mscale(Q.mmul(G3.R, G3.T), Q.mul(W, W)), 'same relation, solved the other way')}
        ${rel('FT = RF', Q.mmul(G3.F, G3.T), Q.mmul(G3.R, G3.F), '$H\\sigma_x = \\sigma_z H$ (Fourier turns a shift into a phase)')}
        ${rel('FR = T^{-1}F = T^2F', Q.mmul(G3.F, G3.R), Q.mmul(G3.Tinv, G3.F), '$H\\sigma_z = \\sigma_x H$, except it comes back as $T^{-1}$')}
        ${rel('F^2 = P,\\ P\\ket j=\\ket{-j}', Q.mmul(G3.F, G3.F), G3.P, 'For qubits $H^2=I$; for qutrits $F^2$ is the parity flip $0\\to0,1\\leftrightarrow2$')}
        ${rel('F^4 = I', Q.mpow(G3.F, 4), Q.eye(3), '')}
        ${rel('T^3 = R^3 = I', Q.mpow(G3.T, 3), Q.mpow(G3.R, 3), 'like $\\sigma_x^2 = \\sigma_z^2 = I$')}
        ${rel('FTF^{-1} = R,\\ FRF^{-1} = T^{-1}', Q.mprod(G3.F, G3.R, G3.Finv), G3.Tinv, '$HXH = Z,\\ HZH = X$')}</table>`;
      const setPsi = (vals) => { [0, 1, 2].forEach(j => { $('#a' + j, box).value = vals[j]; }); restart(); };
      $('#rnd', box).onclick = () => { const v = [0, 1, 2].map(() => Q.scale(Q.expi(Math.random() * 2 * Math.PI), Math.random() + 0.2)); const n = Q.norm(v); setPsi(v.map(z => { const s = Q.scale(z, 1 / n); return `${s.re.toFixed(3)}${s.im >= 0 ? '+' : ''}${s.im.toFixed(3)}i`; })); };
      $$('[data-ex]', box).forEach(b => b.onclick = () => setPsi(b.dataset.ex.split(',')));
      $$('[data-sum]', box).forEach(b => b.onclick = () => { sumInv = b.dataset.sum === '1'; restart(); });
      $$('[data-f]', box).forEach(b => b.onclick = () => { fInv = b.dataset.f === '1'; restart(); });
      $('#next', box).onclick = () => { if (stage === 3 && !outcome) { outcome = [App.rand(3), App.rand(3)]; } stage = Math.min(4, stage + 1); render(); };
      $('#back', box).onclick = () => { stage = Math.max(0, stage - 1); if (stage < 4) { bob = null; bobHist = []; } if (stage < 3) outcome = null; render(); };
      $('#restart', box).onclick = restart;
      function readPsi() { return Q.normalize([0, 1, 2].map(j => Q.parseExpr($('#a' + j, box).value || '0'))); }
      function restart() { stage = 0; outcome = null; bob = null; bobHist = []; render(); }
      function states() {
        const phi = Q.vscale([0, 1, 2].map(k => Q.basis(9, k * 3 + k)).reduce(Q.vadd), 1 / Math.sqrt(3));
        const s0 = Q.vkron(psi, phi);
        const s1 = Q.applyOp(s0, DIMS, [0, 1], sumInv ? G3.SUMinv : G3.SUM);
        const s2 = Q.applyOp(s1, DIMS, [0], fInv ? G3.Finv : G3.F);
        return [s0, s1, s2];
      }
      const ket = v => tex(Q.texKet(v, DIMS));
      function render() {
        $$('[data-sum]', box).forEach(b => b.classList.toggle('on', (b.dataset.sum === '1') === sumInv));
        $$('[data-f]', box).forEach(b => b.classList.toggle('on', (b.dataset.f === '1') === fInv));
        $('#circ', box).innerHTML = circuitSVG(sumInv, fInv, outcome ? outcome[0] : undefined, outcome ? outcome[1] : undefined);
        const st = $('#stage', box);
        try { psi = readPsi(); } catch (e) { st.innerHTML = `<div class="callout bad">Bad amplitude: ${esc(e.message)}</div>`; return; }
        const [s0, s1, s2] = states();
        const psiTex = tex('\\ket\\psi = ' + Q.texKet(psi, [3]));
        const steps = [
          `<div class="step active"><b>Step 0 · Initial state.</b> ${psiTex}<br>Alice holds A₁ and A₂; Bob holds B. The full state is ${tex('\\ket\\psi_{A_1}\\otimes\\tfrac{1}{\\sqrt3}(\\ket{00}+\\ket{11}+\\ket{22})_{A_2B}')}:<div class="math-out">${ket(s0)}</div></div>`,
          `<div class="step active"><b>Step 1 · Alice applies ${sumInv ? 'SUM†' : 'SUM'} (control A₁, target A₂):</b> ${sumInv ? '$\\ket a\\ket b\\to\\ket a\\ket{b-a}$' : '$\\ket a\\ket b\\to\\ket a\\ket{b+a}$'}<div class="math-out">${ket(s1)}</div></div>`,
          `<div class="step active"><b>Step 2 · Alice applies ${fInv ? 'F⁻¹' : 'F'} to A₁.</b> Grouping by Alice's basis states $\\ket{m}\\ket{n}$, Bob's qutrit is:<div id="tbl"></div></div>`,
          `<div class="step active"><b>Step 3 · Alice measures A₁ → m and A₂ → n</b> and sends the two trits to Bob. Each of the 9 outcomes has probability 1/9, whatever $\\ket\\psi$ is (so the eavesdropper learns nothing). Pick an outcome, or press Next for a random one:
            <div class="btn-row">${[0, 1, 2].map(m => [0, 1, 2].map(n => `<button class="btn small ${outcome && outcome[0] === m && outcome[1] === n ? 'on' : ''}" data-o="${m},${n}">m=${m}, n=${n}</button>`).join('')).join('')}</div></div>`,
          `<div class="step active"><b>Step 4 · Bob corrects.</b> Alice measured <b>m = ${outcome ? outcome[0] : '?'}, n = ${outcome ? outcome[1] : '?'}</b>. Your job: choose gates for Bob until his qutrit equals $\\ket\\psi$ (up to a global phase).
            <div class="palette" id="corr">${Object.keys(CORR).map(k => `<button class="btn" data-c="${k}">${k}</button>`).join('')}<button class="btn" id="cundo">⌫</button></div>
            <div id="bobst"></div>
            <details class="reveal"><summary>Show the correct correction</summary><div id="ans"></div></details></div>`,
        ];
        st.innerHTML = steps.slice(0, stage + 1).map((s, i) => i < stage ? s.replace('step active', 'step done') : s).join('');
        if (stage >= 2) {
          let rows = '<table class="tbl"><tr><th>m n</th><th>Bob\'s (unnormalized) state</th><th>= ? · |ψ⟩</th></tr>';
          for (let m = 0; m < 3; m++) for (let n = 0; n < 3; n++) {
            const v = Array.from({ length: 3 }, (_, b) => s2[m * 9 + n * 3 + b]);
            rows += `<tr><td class="mono">${m} ${n}</td><td>${tex(Q.texKet(v, [3]))}</td><td>${tex('\\tfrac13\\,' + bobOp(m, n) + '\\ket\\psi')}</td></tr>`;
          }
          $('#tbl', st).innerHTML = rows + '</table>';
        }
        $$('[data-o]', st).forEach(b => b.onclick = () => { outcome = b.dataset.o.split(',').map(Number); bob = null; bobHist = []; stage = 4; render(); });
        if (stage === 4 && outcome) {
          if (!bob) { const [m, n] = outcome; bob = Q.normalize(Array.from({ length: 3 }, (_, b) => s2[m * 9 + n * 3 + b])); }
          $$('[data-c]', st).forEach(b => b.onclick = () => { bob = Q.apply(CORR[b.dataset.c], bob); bobHist.push(b.dataset.c); showBob(); });
          $('#cundo', st).onclick = () => { bobHist.pop(); const [m, n] = outcome; bob = Q.normalize(Array.from({ length: 3 }, (_, b) => s2[m * 9 + n * 3 + b])); bobHist.forEach(k => { bob = Q.apply(CORR[k], bob); }); showBob(); };
          const [m, n] = outcome;
          $('#ans', st).innerHTML = `<p>Bob holds ${tex(bobOp(m, n) + '\\ket\\psi')}, so he applies the inverse: ${tex(inverseOp(m, n))}.</p><p class="small muted">The order of the T and R corrections only changes a global phase, because $RT=\\omega TR$.</p>`;
          showBob();
        }
        math(st);
        renderDeriv();
      }
      function bobOp(m, n) { // operator O with Bob's state = O|psi>
        const mm = fInv ? (3 - m) % 3 : m;
        const r = mm === 0 ? '' : mm === 1 ? 'R' : 'R^2';
        const t = n === 0 ? '' : n === 1 ? 'T' : 'T^2';
        const p = sumInv ? '' : 'P';
        const s = `${t}${p}${r}`; return s || 'I';
      }
      function inverseOp(m, n) {
        const mm = fInv ? (3 - m) % 3 : m;
        const rinv = mm === 0 ? '' : mm === 1 ? 'R^{-1}' : 'R^{-2}=R';
        const tinv = n === 0 ? '' : n === 1 ? 'T^{-1}' : 'T^{-2}=T';
        const parts = []; if (tinv) parts.push(`\\text{first }${tinv}`); if (!sumInv) parts.push('\\text{then }P'); if (rinv) parts.push(`\\text{then }${rinv}`);
        return parts.length ? parts.join(',\\ ') : '\\text{nothing (identity)}';
      }
      function showBob() {
        const st = $('#stage', box); const f = Q.abs(Q.inner(psi, bob));
        $('#bobst', st).innerHTML = `<p>Bob's gates so far: <span class="mono">${bobHist.length ? bobHist.join(' then ') : '(none)'}</span></p><p>Bob's qutrit: ${tex(Q.texKet(bob, [3]))}</p><p>Fidelity with $\\ket\\psi$: <b>${f.toFixed(4)}</b> ${f > 0.9999 ? '<span class="tag good">✓ TELEPORTED</span>' : ''}</p>`;
        math($('#bobst', st));
      }
      function renderDeriv() {
        const d = $('#deriv', box);
        d.innerHTML = sumInv ? `
          <p>Let $\\ket\\psi = \\sum_j \\alpha_j\\ket j$ and $\\ket{\\Phi} = \\tfrac1{\\sqrt3}\\sum_k\\ket{k}\\ket{k}$.</p>
          $$\\ket\\psi\\ket\\Phi = \\tfrac{1}{\\sqrt3}\\sum_{j,k}\\alpha_j\\ket{j}_{A_1}\\ket{k}_{A_2}\\ket{k}_B \\xrightarrow{\\ \\SUM^\\dagger_{A_1\\to A_2}\\ } \\tfrac{1}{\\sqrt3}\\sum_{j,k}\\alpha_j\\ket{j}\\ket{k-j}\\ket{k} = \\tfrac{1}{\\sqrt3}\\sum_{j,n}\\alpha_j\\ket{j}\\ket{n}\\ket{n+j}$$
          (substituting $n = k-j$). Now apply ${fInv ? '$F^{-1}$' : '$F$'} to $A_1$, using $F\\ket j = \\tfrac1{\\sqrt3}\\sum_m\\omega^{jm}\\ket m$:
          $$\\tfrac{1}{3}\\sum_{m,n}\\ket{m}\\ket{n}\\otimes\\sum_j \\alpha_j\\,\\omega^{${fInv ? '-' : ''}jm}\\ket{j+n} = \\tfrac13\\sum_{m,n}\\ket m\\ket n\\otimes T^nR^{${fInv ? '-' : ''}m}\\ket\\psi.$$
          <p>So Alice gets each $(m,n)$ with probability $1/9$, and Bob holds $T^nR^{${fInv ? '-' : ''}m}\\ket\\psi$. He applies $T^{-n}$ and then $R^{${fInv ? '' : '-'}m}$. This is the exact analogue of the qubit protocol (CNOT, then H, then measure, then $X^{b}$, then $Z^{a}$).</p>
          <p class="small muted">Using only the allowed gates: $\\SUM^\\dagger = \\SUM^2$ (apply the CNOT analogue twice), $F^{-1} = F^3$, $T^{-1} = T^2$, $R^{-1} = R^2$.</p>`
          : `
          <p>With the plain SUM gate $\\ket a\\ket b\\to\\ket a\\ket{b+a}$:</p>
          $$\\tfrac{1}{\\sqrt3}\\sum_{j,k}\\alpha_j\\ket{j}\\ket{k+j}\\ket{k} = \\tfrac1{\\sqrt3}\\sum_{j,n}\\alpha_j\\ket j\\ket n\\ket{n-j}\\xrightarrow{F_{A_1}}\\tfrac13\\sum_{m,n}\\ket m\\ket n\\otimes\\sum_j\\alpha_j\\omega^{${fInv ? '-' : ''}jm}\\ket{n-j}.$$
          <p>Bob's state is $T^n P R^{${fInv ? '-' : ''}m}\\ket\\psi$, where $P = F^2: \\ket j\\mapsto\\ket{-j}$. So Bob applies $T^{-n}$, then $P$, then $R^{${fInv ? '' : '-'}m}$. This still works using only F, T, R, but it is one gate longer. That is why we use SUM† (equivalently, Bob could have shared $\\sum_k\\ket k\\ket{-k}$).</p>`;
        math(d);
      }
      setPsi(['1', '1', '0']);
    }
  });

  // ======================================================================
  // Qubit teleportation stepper (Lecture 11) — compact
  // ======================================================================
  App.registerLab({
    id: 'teleport', icon: '📡', title: 'Qubit Teleportation & Superdense Coding', topic: 'teleport',
    desc: 'Standard teleportation (Lecture 11): CNOT, H, measure, then Bob applies X^b and Z^a. Also superdense coding, the reverse protocol.',
    render(box) {
      box.appendChild(h(`<div class="split">
        <div class="card"><h3>Teleport α|0⟩+β|1⟩</h3>
          <div class="grid grid-2"><div class="field"><span>α</span><input type="text" id="al" value="3/5"></div><div class="field"><span>β</span><input type="text" id="be" value="4i/5"></div></div>
          <button class="btn primary" id="go">Compute all four branches</button>
          <div id="out"></div></div>
        <div class="card"><h3>Superdense coding</h3>
          <p>Alice and Bob share $\\ket{\\Phi^+}$. Alice encodes two bits $(a,b)$ by applying $Z^aX^b$ to her qubit and sends it to Bob, who does a Bell measurement (CNOT then H).</p>
          <div class="btn-row">${['00', '01', '10', '11'].map(s => `<button class="btn small" data-sd="${s}">Send ${s}</button>`).join('')}</div>
          <div id="sd"></div>
          <div class="callout small"><b>Resource accounting.</b> Teleportation: 1 EPR pair + 2 classical bits → 1 qubit. Superdense coding: 1 EPR pair + 1 qubit → 2 classical bits. Neither can beat this (otherwise you could signal faster than light).</div></div></div>`));
      const D = [2, 2, 2];
      $('#go', box).onclick = () => {
        const out = $('#out', box);
        try {
          const psi = Q.normalize([Q.parseExpr($('#al', box).value), Q.parseExpr($('#be', box).value)]);
          const phi = Q.vec([Math.SQRT1_2, 0, 0, Math.SQRT1_2]);
          let s = Q.vkron(psi, phi); s = Q.applyOp(s, D, [0, 1], Q.G.CNOT); s = Q.applyOp(s, D, [0], Q.G.H);
          let html = `<p>${tex('\\ket\\psi=' + Q.texKet(psi))}. After CNOT$_{A_1\\to A_2}$ and $H_{A_1}$ the state is $\\tfrac12\\sum_{a,b}\\ket{ab}\\otimes X^bZ^a\\ket\\psi$:</p><table class="tbl"><tr><th>a b</th><th>Prob.</th><th>Bob has</th><th>Bob applies</th><th>Result</th></tr>`;
          Q.measure(s, D, [0, 1]).forEach(o => {
            const [a, b] = o.outcome; let v = Q.extract(o.post, D, [2]);
            const bobHas = v; if (b) v = Q.apply(Q.G.X, v); if (a) v = Q.apply(Q.G.Z, v);
            html += `<tr><td class="mono">${a}${b}</td><td>${Q.niceReal(o.prob) === '\\tfrac{1}{4}' ? '1/4' : o.prob.toFixed(3)}</td><td>${tex(Q.texKet(bobHas))}</td><td>${tex((b ? 'X' : '') + (a ? (b ? '\\text{ then }Z' : 'Z') : '') || 'I')}</td><td>${tex(Q.texKet(v))} ${Q.fidelity(v, psi) > 0.9999 ? '✓' : '✗'}</td></tr>`;
          });
          out.innerHTML = html + '</table><p class="small muted">First bit $a$ (from the qubit that had H) → apply Z. Second bit $b$ → apply X. Every outcome has probability 1/4, independent of ψ.</p>';
          math(out);
        } catch (e) { out.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`; }
      };
      $$('[data-sd]', box).forEach(btn => btn.onclick = () => {
        const [a, b] = btn.dataset.sd.split('').map(Number);
        let s = Q.vec([Math.SQRT1_2, 0, 0, Math.SQRT1_2]); const D2 = [2, 2];
        if (b) s = Q.applyOp(s, D2, [0], Q.G.X); if (a) s = Q.applyOp(s, D2, [0], Q.G.Z);
        const enc = s; s = Q.applyOp(s, D2, [0, 1], Q.G.CNOT); s = Q.applyOp(s, D2, [0], Q.G.H);
        $('#sd', box).innerHTML = `<p>After encoding: ${tex(Q.texKet(enc, D2))}</p><p>After Bob's CNOT and H: ${tex(Q.texKet(s, D2))}, so Bob reads <b>${a}${b}</b> ✓</p>`; math($('#sd', box));
      });
      $('#go', box).click();
    }
  });
})();
