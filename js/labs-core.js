/* labs-core.js — Gate algebra workbench, Measurement lab, Density-matrix lab */
(function () {
  'use strict';
  const { h, esc, tex, math, $, $$ } = App;

  // ======================================================================
  // Gate algebra workbench
  // ======================================================================
  const QUBIT_GATES = { I: Q.G.I, X: Q.G.X, Y: Q.G.Y, Z: Q.G.Z, H: Q.G.H, S: Q.G.S, 'S†': Q.G.Sdg, T: Q.G.T, 'T†': Q.G.Tdg };
  const QUTRIT_GATES = { I: Q.G3.I, T: Q.G3.T, 'T⁻¹': Q.G3.Tinv, R: Q.G3.R, 'R⁻¹': Q.G3.Rinv, F: Q.G3.F, 'F⁻¹': Q.G3.Finv };
  const texName = n => ({ 'S†': 'S^\\dagger', 'T†': 'T^\\dagger', 'T⁻¹': 'T^{-1}', 'R⁻¹': 'R^{-1}', 'F⁻¹': 'F^{-1}', X: '\\sigma_x', Y: '\\sigma_y', Z: '\\sigma_z' }[n] || n);

  function axisAngle(U) {
    const det = Q.sub(Q.mul(U[0][0], U[1][1]), Q.mul(U[0][1], U[1][0]));
    const sd = Q.csqrt(det); let V = Q.mscale(U, Q.div(Q.ONE, sd));
    let a0 = Q.scale(Q.trace(V), 0.5).re;
    const comp = P => Q.scale(Q.mul(Q.I, Q.trace(Q.mmul(V, P))), 0.5).re;
    let n = [comp(Q.G.X), comp(Q.G.Y), comp(Q.G.Z)];
    if (a0 < 0) { a0 = -a0; n = n.map(x => -x); }
    const s = Math.hypot(...n); const theta = 2 * Math.atan2(s, a0);
    return { theta, axis: s < 1e-9 ? [0, 0, 1] : n.map(x => x / s) };
  }
  function orderOf(M, maxN = 48) {
    let P = Q.eye(M.length), exact = null, phase = null;
    for (let m = 1; m <= maxN; m++) { P = Q.mmul(P, M); const s = Q.scalarMultiple(P, Q.eye(M.length)); if (s && phase === null) phase = { m, s }; if (Q.mclose(P, Q.eye(M.length))) { exact = m; break; } }
    return { exact, phase };
  }
  function identify(M, set) { for (const [k, G] of Object.entries(set)) { const s = Q.scalarMultiple(M, G); if (s && Math.abs(Q.abs(s) - 1) < 1e-6) return { name: k, s }; } return null; }

  App.registerLab({
    id: 'gates', icon: '✖', title: 'Gate Algebra Workbench', topic: 'gates',
    desc: 'Multiply gates, find orders, test commutation relations, and see each single-qubit gate as a Bloch-sphere rotation. Covers Practice Final #1 and #5(a).',
    render(box, params) {
      let mode = params.mode === 'qutrit' ? 'qutrit' : 'qubit';
      let seq = params.seq ? params.seq.split(',') : ['X', 'H'];
      box.appendChild(h(`<div>
        <div class="card"><div class="btn-row"><b>System:</b><button class="btn small" data-mode="qubit">Qubit gates</button><button class="btn small" data-mode="qutrit">Qutrit gates (T, R, F)</button></div>
          <p class="small muted">Click gates to build a product. The product is written left-to-right as a <b>matrix product</b>, so the <i>rightmost</i> gate acts first on a ket.</p>
          <div class="palette" id="pal"></div>
          <div class="btn-row"><button class="btn small" id="undo">⌫ Undo</button><button class="btn small" id="clr">Clear</button>
          <span class="small muted">Quick presets:</span><span id="presets"></span></div>
          <div class="math-out" id="prod"></div></div>
        <div class="grid grid-2">
          <div class="card"><h3>Result</h3><div id="res"></div></div>
          <div class="card"><h3>Commutation / conjugation tester</h3>
            <div class="btn-row">A = <select id="ga"></select> B = <select id="gb"></select></div>
            <div id="comm"></div></div>
        </div></div>`));
      const pal = $('#pal', box), presets = $('#presets', box);
      function gates() { return mode === 'qubit' ? QUBIT_GATES : QUTRIT_GATES; }
      function draw() {
        $$('[data-mode]', box).forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
        pal.innerHTML = Object.keys(gates()).map(k => `<button class="btn" data-g="${k}">${k}</button>`).join('');
        $$('[data-g]', pal).forEach(b => b.onclick = () => { seq.push(b.dataset.g); update(); });
        const pre = mode === 'qubit' ? [['σxHσxH', 'X,H,X,H'], ['(σxH)', 'X,H'], ['HZH', 'H,Z,H'], ['HXH', 'H,X,H'], ['SXS†', 'S,X,S†'], ['HSH', 'H,S,H'], ['T²', 'T,T']] : [['FTF⁻¹', 'F,T,F⁻¹'], ['FRF⁻¹', 'F,R,F⁻¹'], ['F²', 'F,F'], ['F⁴', 'F,F,F,F'], ['RTR⁻¹T⁻¹', 'R,T,R⁻¹,T⁻¹']];
        presets.innerHTML = pre.map(([l, s]) => `<button class="btn small" data-seq="${s}">${l}</button>`).join(' ');
        $$('[data-seq]', presets).forEach(b => b.onclick = () => { seq = b.dataset.seq.split(','); update(); });
        const opts = Object.keys(gates()).filter(k => k !== 'I').map(k => `<option>${k}</option>`).join('');
        $('#ga', box).innerHTML = opts; $('#gb', box).innerHTML = opts;
        if (mode === 'qubit') { $('#ga', box).value = 'X'; $('#gb', box).value = 'Z'; } else { $('#ga', box).value = 'R'; $('#gb', box).value = 'T'; }
        update(); comm();
      }
      function update() {
        const G = gates(); seq = seq.filter(k => G[k]);
        const prodTex = seq.length ? seq.map(texName).join('\\,') : 'I';
        const M = seq.length ? Q.mprod(...seq.map(k => G[k])) : Q.eye(mode === 'qubit' ? 2 : 3);
        $('#prod', box).innerHTML = tex(`${prodTex} = ${Q.texMat(M)}`, true);
        const { exact, phase } = orderOf(M);
        const id = identify(M, G);
        let html = '';
        if (id) html += `<p>Up to a phase this equals ${tex(texName(id.name))}${Q.near(id.s, Q.ONE) ? ' exactly' : ` (phase factor ${tex(Q.niceC(id.s))})`}.</p>`;
        html += `<p><b>Order:</b> ${exact ? `smallest $m$ with $M^m = I$ is <b>${exact}</b>` : 'no m ≤ 48 gives the identity'}${phase && phase.m !== exact ? `; but $M^{${phase.m}} = ${Q.niceC(phase.s)}\\,I$ already (order ${phase.m} up to global phase).` : '.'}</p>`;
        if (mode === 'qubit') {
          const { theta, axis } = axisAngle(M);
          html += `<p><b>Bloch-sphere action:</b> rotation by ${tex(Q.niceReal(theta / Math.PI) + '\\pi')} ( ${(theta * 180 / Math.PI).toFixed(1)}° ) about axis ${tex('(' + axis.map(Q.niceReal).join(', ') + ')')}.</p>
                   <p class="small muted">Any single-qubit unitary is $e^{i\\alpha}R_{\\hat n}(\\theta)$. A rotation by $\\theta$ has order $360°/\\theta$ as a rotation; as a matrix the order can be <b>double</b> that, because $R_{\\hat n}(2\\pi)=-I$.</p>`;
        }
        $('#res', box).innerHTML = html; math($('#res', box));
      }
      function comm() {
        const G = gates(), A = G[$('#ga', box).value], B = G[$('#gb', box).value];
        const an = texName($('#ga', box).value), bn = texName($('#gb', box).value);
        const AB = Q.mmul(A, B), BA = Q.mmul(B, A);
        const s = Q.scalarMultiple(AB, BA);
        const conjAB = Q.mprod(A, B, Q.dagger(A)); const idc = identify(conjAB, G);
        let out = `<div class="math-out">${tex(`${an}${bn} = ${Q.texMat(AB)},\\quad ${bn}${an} = ${Q.texMat(BA)}`, true)}</div>`;
        out += s ? `<p class="ok">Relation: ${tex(`${an}${bn} = ${Q.near(s, Q.ONE) ? '' : Q.niceC(s)}\\,${bn}${an}`)}</p>` : `<p>${tex(`${an}${bn}`)} is <b>not</b> a scalar multiple of ${tex(`${bn}${an}`)}.</p>`;
        out += `<p>Conjugation: ${tex(`${an}\\,${bn}\\,${an}^{-1} = ${Q.texMat(conjAB)}`)}${idc ? ` $= ${Q.near(idc.s, Q.ONE) ? '' : Q.niceC(idc.s)}${texName(idc.name)}$` : ''}</p>`;
        out += `<p class="small muted">Look for exchange rules like $\\sigma_x H = H\\sigma_z$ (equivalently $H\\sigma_xH^{-1}=\\sigma_z$). For qutrits the analogues are $RT=\\omega TR$, $FT = RF$, $FR = T^{-1}F$.</p>`;
        $('#comm', box).innerHTML = out; math($('#comm', box));
      }
      $$('[data-mode]', box).forEach(b => b.onclick = () => { mode = b.dataset.mode; seq = []; draw(); });
      $('#undo', box).onclick = () => { seq.pop(); update(); };
      $('#clr', box).onclick = () => { seq = []; update(); };
      $('#ga', box).onchange = comm; $('#gb', box).onchange = comm;
      draw();
    }
  });

  // ======================================================================
  // Measurement lab
  // ======================================================================
  const MEAS_PRESETS = {
    pf2b: { label: 'Practice Final 2(b): qutrit, Π₁/Π₂', kind: 'state', state: '1/sqrt(2), 1/sqrt(2), 0', mtype: 'proj', meas: '1/3,1/3,1/3; 1/3,1/3,1/3; 1/3,1/3,1/3\n2/3,-1/3,-1/3; -1/3,2/3,-1/3; -1/3,-1/3,2/3' },
    pf2c: { label: 'Practice Final 2(c): density matrix ρ', kind: 'rho', state: '1/2, 1/4, 0; 1/4, 1/2, 0; 0, 0, 0', mtype: 'proj', meas: '1/3,1/3,1/3; 1/3,1/3,1/3; 1/3,1/3,1/3\n2/3,-1/3,-1/3; -1/3,2/3,-1/3; -1/3,-1/3,2/3' },
    pf4b: { label: 'Practice Final 4(b): ⟨Jx⟩', kind: 'state', state: '2/sqrt6, 1/sqrt6, 1/sqrt6, 0', mtype: 'obs', meas: '0,1/2,1/2,0; 1/2,0,0,1/2; 1/2,0,0,1/2; 0,1/2,1/2,0' },
    ps1: { label: 'Pset 1 #3: qutrit basis {a,b,c}', kind: 'state', state: '1/sqrt3, sqrt(2/3), 0', mtype: 'basis', meas: '1/sqrt2, 1/2, 1/2\n1/sqrt2, -1/2, -1/2\n0, 1/sqrt2, -1/sqrt2' },
    ps3: { label: 'Pset 3 #5: observable with repeated eigenvalue', kind: 'state', state: '2/3, 2/3, -1/3', mtype: 'obs', meas: '0,1,1; 1,0,1; 1,1,0' },
    l4: { label: 'Lecture 4: ⅘|0⟩+⅗|1⟩ in ± basis', kind: 'state', state: '4/5, 3/5', mtype: 'basis', meas: '1/sqrt2, 1/sqrt2\n1/sqrt2, -1/sqrt2' },
    l4b: { label: 'Lecture 4: observable [[2,1],[1,2]]', kind: 'state', state: '3/5, 4/5', mtype: 'obs', meas: '2,1;1,2' },
  };
  App.registerLab({
    id: 'measure', icon: '📏', title: 'Measurement Lab', topic: 'measure',
    desc: 'Measure any state or density matrix with a basis, a set of projectors, or an observable. You get probabilities, post-measurement states and expectation values.',
    render(box, params) {
      box.appendChild(h(`<div class="split">
        <div class="card">
          <div class="field"><span>Preset</span><select id="preset">${Object.entries(MEAS_PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.label)}</option>`).join('')}<option value="custom">— custom —</option></select></div>
          <div class="btn-row"><b>Input:</b><button class="btn small" data-kind="state">State vector</button><button class="btn small" data-kind="rho">Density matrix</button></div>
          <div class="field"><span id="stLbl">State (comma-separated amplitudes; normalized automatically)</span><textarea id="st"></textarea></div>
          <div class="btn-row"><b>Measure with:</b><button class="btn small" data-mt="basis">Orthonormal basis</button><button class="btn small" data-mt="proj">Projectors</button><button class="btn small" data-mt="obs">Observable</button></div>
          <div class="field"><span id="mLbl"></span><textarea id="ms" style="min-height:100px"></textarea></div>
          <button class="btn primary" id="go">Measure ▸</button>
          <p class="small muted">Syntax: <code>1/sqrt(2)</code>, <code>i/2</code>, <code>w</code> (=ω=e^{2πi/3}), <code>exp(i*pi/4)</code>. Matrix rows are separated by <code>;</code> or newlines.</p>
        </div>
        <div class="card"><h3>Result</h3><div id="out" class="muted">Press Measure.</div>
          <details class="reveal"><summary>Recipe (what the lab is computing)</summary>
          <p>Pure state: $p_k = \\bra{\\psi}\\Pi_k\\ket{\\psi}$, post-state $\\Pi_k\\ket\\psi/\\sqrt{p_k}$.</p>
          <p>Density matrix: $p_k = \\Tr(\\Pi_k\\rho)$, post-state $\\Pi_k\\rho\\Pi_k/p_k$.</p>
          <p>Observable $M=\\sum_\\lambda \\lambda\\Pi_\\lambda$: outcomes are eigenvalues; $\\langle M\\rangle = \\bra\\psi M\\ket\\psi = \\Tr(M\\rho)$.</p></details></div>
      </div>`));
      let kind = 'state', mt = 'proj';
      const setKind = k => { kind = k; $$('[data-kind]', box).forEach(b => b.classList.toggle('on', b.dataset.kind === k)); $('#stLbl', box).textContent = k === 'state' ? 'State (comma-separated amplitudes; normalized automatically)' : 'Density matrix (rows separated by ; or newline)'; };
      const setMt = m => { mt = m; $$('[data-mt]', box).forEach(b => b.classList.toggle('on', b.dataset.mt === m)); $('#mLbl', box).textContent = { basis: 'Basis vectors, one per line', proj: 'Projectors, one per line (rows separated by ;)', obs: 'Observable matrix (Hermitian)' }[m]; };
      const load = k => { const p = MEAS_PRESETS[k]; if (!p) return; setKind(p.kind); setMt(p.mtype); $('#st', box).value = p.state; $('#ms', box).value = p.meas; run(); };
      $$('[data-kind]', box).forEach(b => b.onclick = () => setKind(b.dataset.kind));
      $$('[data-mt]', box).forEach(b => b.onclick = () => setMt(b.dataset.mt));
      $('#preset', box).onchange = e => load(e.target.value);
      $('#go', box).onclick = run;
      function run() {
        const out = $('#out', box);
        try {
          let psi = null, rho;
          if (kind === 'state') { psi = Q.normalize(Q.parseVec($('#st', box).value)); rho = Q.outer(psi, psi); } else { rho = Q.parseMat($('#st', box).value); }
          const d = rho.length; let projs = [], labels = [], M = null;
          const txt = $('#ms', box).value.trim();
          if (mt === 'basis') { const vs = txt.split('\n').filter(x => x.trim()).map(l => Q.normalize(Q.parseVec(l))); projs = vs.map(v => Q.outer(v, v)); labels = vs.map((v, i) => `\\ket{v_{${i + 1}}} = ${Q.texKet(v)}`); }
          else if (mt === 'proj') { projs = txt.split('\n').filter(x => x.trim()).map(l => Q.parseMat(l)); labels = projs.map((_, i) => `\\Pi_{${i + 1}}`); }
          else { M = Q.parseMat(txt); if (!Q.isHermitian(M)) throw new Error('Observable is not Hermitian'); const { values, vectors } = Q.eigh(M); const groups = []; values.forEach((v, i) => { const g = groups.find(g => Math.abs(g.v - v) < 1e-6); if (g) g.vecs.push(vectors[i]); else groups.push({ v, vecs: [vectors[i]] }); }); projs = groups.map(g => g.vecs.map(v => Q.outer(v, v)).reduce(Q.madd)); labels = groups.map(g => `\\lambda = ${Q.niceReal(g.v)}\\ (\\text{multiplicity } ${g.vecs.length})`); }
          if (projs.some(P => P.length !== d)) throw new Error('Dimension mismatch between state and measurement');
          const sumP = projs.reduce(Q.madd); const complete = Q.mclose(sumP, Q.eye(d));
          let html = complete ? '' : `<div class="callout warn">Warning: the projectors don't sum to the identity, so this is not a complete measurement.</div>`;
          if (psi) html += `<p>State: ${tex('\\ket\\psi = ' + Q.texKet(psi, [d]))}</p>`; else html += `<p>${tex('\\rho = ' + Q.texMat(rho))}, ${tex('\\Tr\\rho = ' + Q.niceC(Q.trace(rho)))}</p>`;
          html += `<table class="tbl"><tr><th>Outcome</th><th>Probability</th><th>Post-measurement state</th></tr>`;
          projs.forEach((P, k) => {
            const p = Q.trace(Q.mmul(P, rho)).re;
            let post = '—';
            if (p > 1e-10) {
              if (psi) { const v = Q.vscale(Q.apply(P, psi), 1 / Math.sqrt(p)); post = tex(Q.texKet(v, [d])); }
              else { post = tex(Q.texMat(Q.mscale(Q.mprod(P, rho, P), 1 / p))); }
            }
            html += `<tr><td>${tex(labels[k])}${mt === 'proj' ? `<div class="small">${tex(Q.texMat(P))}</div>` : ''}</td><td>${tex(Q.niceReal(p))}<div class="small muted">${p.toFixed(4)}</div></td><td class="scroll-x">${post}</td></tr>`;
          });
          html += `</table>`;
          if (M) { const e = Q.trace(Q.mmul(M, rho)).re; html += `<p><b>Expectation value:</b> ${tex(`\\langle M\\rangle = \\Tr(M\\rho) = ${Q.niceReal(e)}`)} (${e.toFixed(4)})</p>`; }
          out.className = ''; out.innerHTML = html; math(out);
        } catch (e) { out.className = ''; out.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`; }
      }
      load(params.preset && MEAS_PRESETS[params.preset] ? params.preset : 'pf2b');
      if (params.preset) $('#preset', box).value = params.preset;
    }
  });

  // ======================================================================
  // Density-matrix lab
  // ======================================================================
  App.registerLab({
    id: 'density', icon: 'ρ', title: 'Density Matrix Lab', topic: 'density',
    desc: 'Partial traces, purity, Schmidt coefficients and entanglement tests. Compare ensembles (do they give the same ρ?) and see what Bob\'s measurement does to Alice\'s state.',
    render(box, params) {
      box.appendChild(h(`<div>
        <div class="btn-row"><button class="btn on" data-tab="joint">Two-party pure state</button><button class="btn" data-tab="ens">Compare ensembles</button><button class="btn" data-tab="bloch">Qubit ρ ↔ Bloch vector</button></div>
        <div id="tab"></div></div>`));
      const tabs = {
        joint(t) {
          t.appendChild(h(`<div class="split"><div class="card">
            <div class="field"><span>Dimensions dA × dB</span><div class="inline"><input type="number" id="da" value="2" min="2" max="4" style="width:60px"> × <input type="number" id="db" value="2" min="2" max="4" style="width:60px"></div></div>
            <div class="field"><span>Amplitudes in order |00⟩, |01⟩, |10⟩, … (normalized automatically)</span><input type="text" class="wide" id="amp" value="1, 1, 0, 1"></div>
            <div class="btn-row small">Presets: <button class="btn small" data-a="1,0,0,1">Bell Φ⁺</button><button class="btn small" data-a="1,1,0,1">Pset 4 #2: (|00⟩+|01⟩+|11⟩)/√3</button><button class="btn small" data-a="2,1,1,0">PF #4</button><button class="btn small" data-a="1,1,1,1">|++⟩</button><button class="btn small" data-a="0,1,-1,0">Singlet</button></div>
            <div class="field"><span>Bob measures his system in basis (one vector per line)</span><textarea id="bb">1, 0
0, 1</textarea></div>
            <div class="btn-row small">Bob's basis: <button class="btn small" data-b="1,0\n0,1">Z basis</button><button class="btn small" data-b="1/sqrt2,1/sqrt2\n1/sqrt2,-1/sqrt2">X basis</button><button class="btn small" data-b="1/sqrt2,i/sqrt2\n1/sqrt2,-i/sqrt2">Y basis</button></div>
            <button class="btn primary" id="go">Analyze ▸</button></div>
            <div class="card" id="out"></div></div>`));
          $$('[data-a]', t).forEach(b => b.onclick = () => { $('#amp', t).value = b.dataset.a; $('#da', t).value = 2; $('#db', t).value = 2; run(); });
          $$('[data-b]', t).forEach(b => b.onclick = () => { $('#bb', t).value = b.dataset.b.replace(/\\n/g, '\n'); run(); });
          $('#go', t).onclick = run;
          function run() {
            const out = $('#out', t);
            try {
              const dA = +$('#da', t).value, dB = +$('#db', t).value; const dims = [dA, dB];
              const psi = Q.normalize(Q.parseVec($('#amp', t).value)); if (psi.length !== dA * dB) throw new Error(`Need ${dA * dB} amplitudes`);
              const rho = Q.outer(psi, psi); const rA = Q.ptrace(rho, dims, [0]), rB = Q.ptrace(rho, dims, [1]);
              const pur = Q.trace(Q.mmul(rA, rA)).re; const sch = Q.eigh(rA).values.filter(x => x > 1e-10);
              let html = `<p>${tex('\\ket\\psi = ' + Q.texKet(psi, dims))}</p>
                <p>${tex('\\rho_A = \\Tr_B\\ket\\psi\\bra\\psi = ' + Q.texMat(rA))} &nbsp; ${tex('\\rho_B = ' + Q.texMat(rB))}</p>
                <p>Purity ${tex(`\\Tr\\rho_A^2 = ${Q.niceReal(pur)}`)}. Schmidt coefficients² (eigenvalues of ρ_A): ${tex(sch.map(Q.niceReal).join(',\\ '))}</p>
                <p>${sch.length > 1 ? '<span class="tag bad">ENTANGLED</span> Schmidt rank ' + sch.length + ' > 1, so ρ_A is mixed.' : '<span class="tag good">PRODUCT STATE</span> ρ_A is pure.'}</p>`;
              if (dA === 2 && dB === 2) { const [a, b, c, d] = psi; const det = Q.sub(Q.mul(a, d), Q.mul(b, c)); html += `<p class="small muted">2-qubit test: $\\alpha_{00}\\alpha_{11}-\\alpha_{01}\\alpha_{10} = ${Q.niceC(det)}$ (zero ⇔ product).</p>`; }
              // Bob measures
              const bvs = $('#bb', t).value.split('\n').filter(x => x.trim()).map(l => Q.normalize(Q.parseVec(l)));
              if (bvs.every(v => v.length === dB)) {
                html += `<h4>Bob measures in his basis</h4><table class="tbl"><tr><th>Bob's outcome</th><th>Prob.</th><th>Alice's state</th></tr>`;
                let avg = Q.zerosM(dA);
                bvs.forEach((bv, k) => {
                  const P = Q.kron(Q.eye(dA), Q.outer(bv, bv)); const v = Q.apply(P, psi); const p = Q.norm(v) ** 2;
                  if (p < 1e-10) { html += `<tr><td>${tex(Q.texKet(bv))}</td><td>0</td><td>—</td></tr>`; return; }
                  // Alice's conditional vector: <b_k|_B psi
                  const av = Array.from({ length: dA }, (_, i) => bv.reduce((s, x, j) => Q.add(s, Q.mul(Q.conj(x), psi[i * dB + j])), Q.c(0)));
                  const an = Q.normalize(av); avg = Q.madd(avg, Q.mscale(Q.outer(an, an), p));
                  html += `<tr><td>${tex(Q.texKet(bv))}</td><td>${tex(Q.niceReal(p))}</td><td>${tex(Q.texKet(an))}</td></tr>`;
                });
                html += `</table><p>Average of Alice's conditional states: ${tex(Q.texMat(avg))} ${Q.mclose(avg, rA) ? '<span class="tag good">= ρ_A</span>' : ''}</p><p class="small muted">This is no-signalling: whatever basis Bob uses, Alice's average state is always ρ_A.</p>`;
              }
              out.innerHTML = html; math(out);
            } catch (e) { out.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`; }
          }
          run();
        },
        ens(t) {
          t.appendChild(h(`<div><div class="grid grid-2">
            <div class="card"><h3>Ensemble A</h3><p class="small muted">One line per state: <code>probability : amplitudes</code></p><textarea id="ea" style="min-height:110px"></textarea><div id="ra"></div></div>
            <div class="card"><h3>Ensemble B</h3><p class="small muted">Same format.</p><textarea id="eb" style="min-height:110px"></textarea><div id="rb"></div></div></div>
            <div class="btn-row"><button class="btn primary" id="go">Compare ▸</button>
            <span class="small">Pset 4 #1: <button class="btn small" data-p="a,c">(a) vs (c)</button><button class="btn small" data-p="b,d">(b) vs (d)</button><button class="btn small" data-p="a,b">(a) vs (b)</button><button class="btn small" data-p="pm,zz">{|±⟩} vs {|0⟩,|1⟩}</button></span></div>
            <div class="card" id="verdict"></div></div>`));
          const E = { a: '1/2 : 3/5, 4/5\n1/2 : 3/5, -4/5', b: '1/5 : 1, 0\n2/5 : 0, 1\n1/5 : 1/sqrt2, 1/sqrt2\n1/5 : 1/sqrt2, -1/sqrt2', c: '9/25 : 1, 0\n16/25 : 0, 1', d: '9/25 : 1/sqrt2, 1/sqrt2\n9/25 : 1/sqrt2, -1/sqrt2\n7/25 : 0, 1', pm: '1/2 : 1/sqrt2, 1/sqrt2\n1/2 : 1/sqrt2, -1/sqrt2', zz: '1/2 : 1, 0\n1/2 : 0, 1' };
          $('#ea', t).value = E.a; $('#eb', t).value = E.c;
          $$('[data-p]', t).forEach(b => b.onclick = () => { const [x, y] = b.dataset.p.split(','); $('#ea', t).value = E[x]; $('#eb', t).value = E[y]; run(); });
          const parseEns = s => s.split('\n').filter(x => x.trim()).map(l => { const [p, v] = l.split(':'); return { p: Q.parseExpr(p).re, v: Q.normalize(Q.parseVec(v)) }; });
          const rhoOf = ens => ens.map(({ p, v }) => Q.mscale(Q.outer(v, v), p)).reduce(Q.madd);
          $('#go', t).onclick = run;
          function run() {
            try {
              const A = rhoOf(parseEns($('#ea', t).value)), B = rhoOf(parseEns($('#eb', t).value));
              const show = (R, el) => { let s = tex('\\rho = ' + Q.texMat(R)); if (R.length === 2) s += `<p class="small">Bloch vector ${tex('(' + Q.blochOfRho(R).map(Q.niceReal).join(', ') + ')')}</p>`; el.innerHTML = s; math(el); };
              show(A, $('#ra', t)); show(B, $('#rb', t));
              const same = A.length === B.length && Q.mclose(A, B);
              $('#verdict', t).innerHTML = same ? '<p class="ok">✓ Same density matrix, so no experiment can tell these ensembles apart.</p>' : '<p class="no">✗ Different density matrices, so some measurement distinguishes them.</p><p class="small muted">Tip: for qubits, compare Bloch vectors (a mixture is the weighted average of the Bloch vectors).</p>';
            } catch (e) { $('#verdict', t).innerHTML = `<div class="callout bad">${esc(e.message)}</div>`; }
          }
          run();
        },
        bloch(t) {
          t.appendChild(h(`<div class="split"><div class="card">
            <p>$\\rho = \\tfrac12(I + r_x\\sigma_x + r_y\\sigma_y + r_z\\sigma_z)$, $|\\vec r|\\le 1$.</p>
            ${['x', 'y', 'z'].map(a => `<div class="field"><span>r<sub>${a}</sub> = <b id="v${a}"></b></span><input type="range" id="r${a}" min="-1" max="1" step="0.05" value="${a === 'z' ? 0.6 : a === 'x' ? 0.3 : 0}"></div>`).join('')}
          </div><div class="card" id="out"></div></div>`));
          const run = () => {
            let r = ['x', 'y', 'z'].map(a => +$('#r' + a, t).value); const n = Math.hypot(...r); if (n > 1) r = r.map(x => x / n);
            ['x', 'y', 'z'].forEach((a, i) => { $('#v' + a, t).textContent = r[i].toFixed(2); });
            const R = Q.madd(Q.mscale(Q.eye(2), 0.5), Q.mscale(Q.madd(Q.madd(Q.mscale(Q.G.X, r[0]), Q.mscale(Q.G.Y, r[1])), Q.mscale(Q.G.Z, r[2])), 0.5));
            const len = Math.hypot(...r); const pur = (1 + len * len) / 2;
            $('#out', t).innerHTML = `${tex('\\rho = ' + Q.texMat(R, { noFactor: true }), true)}<p>$|\\vec r| = ${len.toFixed(3)}$ → ${len > 0.999 ? '<span class="tag good">pure</span> (surface of the sphere)' : len < 1e-3 ? '<span class="tag warn">maximally mixed</span> I/2 (center)' : '<span class="tag">mixed</span> (inside the ball)'}</p>
              <p>Eigenvalues $\\tfrac12(1\\pm|\\vec r|) = ${((1 + len) / 2).toFixed(3)},\\ ${((1 - len) / 2).toFixed(3)}$; purity $\\Tr\\rho^2 = \\tfrac12(1+|\\vec r|^2) = ${pur.toFixed(3)}$.</p>
              <p>Measuring $\\sigma_z$: $P(0) = \\tfrac{1+r_z}{2} = ${((1 + r[2]) / 2).toFixed(3)}$; $\\langle\\sigma_z\\rangle = r_z$.</p>`;
            math($('#out', t));
          };
          $$('input', t).forEach(i => i.oninput = run); run();
        }
      };
      const show = name => { $$('[data-tab]', box).forEach(b => b.classList.toggle('on', b.dataset.tab === name)); const t = $('#tab', box); t.innerHTML = ''; tabs[name](t); math(t); };
      $$('[data-tab]', box).forEach(b => b.onclick = () => show(b.dataset.tab));
      show(params.tab && tabs[params.tab] ? params.tab : 'joint');
    }
  });
})();
