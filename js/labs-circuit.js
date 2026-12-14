/* labs-circuit.js — click-to-build quantum circuit simulator (1–5 qubits) */
(function () {
  'use strict';
  const { h, esc, tex, math, $, $$ } = App;
  const SINGLE = { H: Q.G.H, X: Q.G.X, Y: Q.G.Y, Z: Q.G.Z, S: Q.G.S, 'S†': Q.G.Sdg, T: Q.G.T, 'T†': Q.G.Tdg };
  const INPUTS = { '0': [1, 0], '1': [0, 1], '+': [Math.SQRT1_2, Math.SQRT1_2], '-': [Math.SQRT1_2, -Math.SQRT1_2], '+i': [Q.c(Math.SQRT1_2), Q.c(0, Math.SQRT1_2)], '-i': [Q.c(Math.SQRT1_2), Q.c(0, -Math.SQRT1_2)] };
  const C = (c, t) => ({ g: 'CNOT', c: [c], t });
  const S1 = (g, t) => ({ g, t });
  const PRESETS = {
    pf6: { name: 'Practice Final #6 circuit', n: 3, inputs: ['0', '+', '1'], cols: [[S1('H', 2)], [C(1, 2)], [S1('H', 1)], [C(0, 2)], [C(0, 1)], [S1('H', 0)]], note: 'Wires 1,2,3 top to bottom. Part (a) has input |0⟩|+⟩|1⟩. For (b), use "Find input for output". For (c), compare this with the flipped circuit.' },
    pf6c: { name: 'Practice Final #6(c), wires 1↔3 swapped', n: 3, inputs: ['0', '+', '1'], cols: [[S1('H', 0)], [C(1, 0)], [S1('H', 1)], [C(2, 0)], [C(2, 1)], [S1('H', 2)]], note: 'Save the unitary of the original circuit, load this one, then compare.' },
    bell: { name: 'Bell state', n: 2, inputs: ['0', '0'], cols: [[S1('H', 0)], [C(0, 1)]] },
    ghz: { name: 'GHZ state', n: 3, inputs: ['0', '0', '0'], cols: [[S1('H', 0)], [C(0, 1)], [C(1, 2)]] },
    tele: { name: 'Teleportation (deferred measurement)', n: 3, inputs: ['+i', '0', '0'], cols: [[S1('H', 1)], [C(1, 2)], [C(0, 1)], [S1('H', 0)], [C(1, 2)], [{ g: 'CZ', c: [0], t: 2 }]], note: 'Measurements are replaced by controlled corrections (deferred measurement), so qubit 3 ends up in the input state of qubit 1. Change qubit 1\'s input and check.' },
    swap: { name: 'SWAP = 3 CNOTs', n: 2, inputs: ['+', '1'], cols: [[C(0, 1)], [C(1, 0)], [C(0, 1)]] },
    kick: { name: 'Phase kickback', n: 2, inputs: ['+', '-'], cols: [[C(0, 1)]], note: 'The target is |−⟩, an eigenvector of X with eigenvalue −1. That phase kicks back onto the control: |+⟩ → |−⟩.' },
    flip: { name: 'CNOT reversed by Hadamards', n: 2, inputs: ['0', '1'], cols: [[S1('H', 0), S1('H', 1)], [C(0, 1)], [S1('H', 0), S1('H', 1)]], note: '(H⊗H)·CNOT₁₂·(H⊗H) = CNOT₂₁. In the ± basis the roles of control and target swap.' },
    dense: { name: 'Superdense coding (send 11)', n: 2, inputs: ['0', '0'], cols: [[S1('H', 0)], [C(0, 1)], [S1('X', 0)], [S1('Z', 0)], [C(0, 1)], [S1('H', 0)]], note: 'Alice applies ZX to her half to encode "11", and Bob decodes with CNOT then H.' },
    rep: { name: '3-qubit bit-flip code + error', n: 5, inputs: ['+', '0', '0', '0', '0'], cols: [[C(0, 1)], [C(0, 2)], [S1('X', 1)], [C(0, 3)], [C(1, 3)], [C(1, 4)], [C(2, 4)]], note: 'Encode, apply an X error on qubit 2, then compute the syndromes q1⊕q2 → qubit 4 and q2⊕q3 → qubit 5. Syndrome 11 points to qubit 2.' },
    dj: { name: 'Deutsch–Jozsa, n=2, balanced f = x₁⊕x₂', n: 3, inputs: ['0', '0', '1'], cols: [[S1('H', 0), S1('H', 1), S1('H', 2)], [C(0, 2)], [C(1, 2)], [S1('H', 0), S1('H', 1)]], note: 'For a balanced f the first n qubits are never all 0. Here the output is |11⟩, which is s for f(x) = s·x (Bernstein–Vazirani).' },
    tof: { name: 'Toffoli', n: 3, inputs: ['1', '1', '0'], cols: [[{ g: 'TOF', c: [0, 1], t: 2 }]] },
    blank: { name: 'Empty 3-qubit circuit', n: 3, inputs: ['0', '0', '0'], cols: [] },
  };
  const W = 54, RH = 46, LM = 64, TM = 18;

  App.registerLab({
    id: 'circuit', icon: '⎍', title: 'Circuit Simulator', topic: 'gates',
    desc: 'Build circuits by clicking, step through the state vector column by column, invert a circuit to find inputs, and test whether two circuits are equal. Practice Final #6 is preloaded.',
    render(box, params) {
      let P = JSON.parse(JSON.stringify(PRESETS[params.preset] || PRESETS.pf6));
      let tool = 'H', pending = null, step = null, saved = null;
      box.appendChild(h(`<div>
        <div class="card">
          <div class="btn-row"><b>Preset:</b><select id="pre">${Object.entries(PRESETS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('')}</select>
            <b style="margin-left:10px">Qubits:</b><select id="nq">${[1, 2, 3, 4, 5].map(n => `<option>${n}</option>`).join('')}</select></div>
          <div class="btn-row"><b>Tool:</b><div class="palette" id="tools"></div></div>
          <p class="small muted" id="hint"></p>
          <div class="circuit-wrap" id="svgwrap"></div>
          <div class="btn-row"><button class="btn small" id="addcol">+ column</button><button class="btn small" id="clear">Clear gates</button><button class="btn small" id="mirror">Flip wires (1↔n)</button><button class="btn small" id="rev">Reverse circuit (U†)</button>
            <span style="margin-left:8px">Step: <input type="range" id="step" min="0" value="0" style="width:150px"> <b id="stepv"></b></span></div>
          <div id="note" class="small"></div>
        </div>
        <div class="grid grid-2">
          <div class="card"><h3>State <span id="stLbl" class="muted small"></span></h3><div id="state"></div><div id="bars"></div><div id="reduced"></div></div>
          <div class="card"><h3>Tools</h3>
            <h4>Find input for a desired output (Practice Final #6b)</h4>
            <div class="btn-row"><input type="text" id="want" value="000" style="width:120px"><button class="btn small primary" id="inv">Compute U†|out⟩</button></div>
            <p class="small muted">Enter a basis label like <code>000</code> or amplitudes like <code>1,0,0,0,0,0,0,1</code>.</p>
            <div id="invout"></div>
            <h4>Circuit equivalence (Practice Final #6c)</h4>
            <div class="btn-row"><button class="btn small" id="save">Save this circuit's unitary</button><button class="btn small primary" id="cmp">Compare current circuit to saved</button></div>
            <div id="cmpout"></div>
            <details class="reveal"><summary>Show full unitary matrix</summary><div id="umat" class="math-out"></div></details>
          </div></div></div>`));
      const tools = ['H', 'X', 'Y', 'Z', 'S', 'S†', 'T', 'T†', 'CNOT', 'CZ', 'SWAP', 'TOF', '⌫'];
      $('#tools', box).innerHTML = tools.map(t => `<button class="btn small" data-t="${t}">${t === 'TOF' ? 'Toffoli' : t === '⌫' ? '⌫ erase' : t}</button>`).join('');
      $$('[data-t]', box).forEach(b => b.onclick = () => { tool = b.dataset.t; pending = null; drawTools(); draw(); });
      function drawTools() {
        $$('[data-t]', box).forEach(b => b.classList.toggle('on', b.dataset.t === tool));
        const msg = { CNOT: 'Click the control, then the target (same column).', CZ: 'Click the control, then the target.', SWAP: 'Click two wires in the same column.', TOF: 'Click control 1, control 2, then the target.', '⌫': 'Click a gate to delete it.' }[tool] || `Click any cell to place ${tool}.`;
        $('#hint', box).textContent = pending ? `Pending: ${pending.picks.length} wire(s) picked. ${msg}` : msg;
      }
      const qubitsOf = op => op.g === 'SWAP' ? [op.a, op.b] : [...(op.c || []), op.t];
      function place(col, q) {
        while (P.cols.length <= col) P.cols.push([]);
        const column = P.cols[col];
        if (tool === '⌫') { P.cols[col] = column.filter(op => !qubitsOf(op).includes(q)); return; }
        const need = { CNOT: 2, CZ: 2, SWAP: 2, TOF: 3 }[tool] || 1;
        if (need === 1) { P.cols[col] = column.filter(op => !qubitsOf(op).includes(q)); P.cols[col].push({ g: tool, t: q }); return; }
        if (!pending || pending.col !== col) pending = { col, picks: [] };
        if (pending.picks.includes(q)) return;
        pending.picks.push(q);
        if (pending.picks.length === need) {
          const pk = pending.picks; const op = tool === 'SWAP' ? { g: 'SWAP', a: pk[0], b: pk[1] } : { g: tool, c: pk.slice(0, -1), t: pk[pk.length - 1] };
          P.cols[col] = column.filter(o => !qubitsOf(o).some(x => pk.includes(x))); P.cols[col].push(op); pending = null;
        }
      }
      function nCols() { return Math.max(P.cols.length + 1, 8); }
      function draw() {
        const n = P.n, nc = nCols(), width = LM + nc * W + 20, height = TM + n * RH;
        const y = q => TM + q * RH + RH / 2, x = c => LM + c * W + W / 2;
        let s = `<svg class="circuit" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`;
        if (step !== null && step > 0) s += `<rect class="col-hl" x="${LM}" y="4" width="${step * W}" height="${height - 8}" rx="6"/>`;
        for (let q = 0; q < n; q++) s += `<line class="wire" x1="${LM - 6}" y1="${y(q)}" x2="${width - 10}" y2="${y(q)}"/>`;
        for (let q = 0; q < n; q++) s += `<foreignObject x="2" y="${y(q) - 14}" width="${LM - 8}" height="28"><select data-in="${q}" style="font-size:12px;padding:1px 2px;width:${LM - 12}px">${Object.keys(INPUTS).map(k => `<option value="${k}" ${P.inputs[q] === k ? 'selected' : ''}>|${k}⟩</option>`).join('')}</select></foreignObject>`;
        P.cols.forEach((col, c) => col.forEach(op => {
          if (op.g === 'SWAP') { s += `<line class="conn" x1="${x(c)}" y1="${y(op.a)}" x2="${x(c)}" y2="${y(op.b)}"/>`; for (const q of [op.a, op.b]) s += `<path class="conn" d="M${x(c) - 7} ${y(q) - 7} l14 14 M${x(c) + 7} ${y(q) - 7} l-14 14"/>`; return; }
          if (op.c) {
            const qs = [...op.c, op.t]; s += `<line class="conn" x1="${x(c)}" y1="${y(Math.min(...qs))}" x2="${x(c)}" y2="${y(Math.max(...qs))}"/>`;
            op.c.forEach(q => { s += `<circle class="ctrl" cx="${x(c)}" cy="${y(q)}" r="5"/>`; });
            if (op.g === 'CZ') s += `<circle class="ctrl" cx="${x(c)}" cy="${y(op.t)}" r="5"/>`;
            else s += `<circle cx="${x(c)}" cy="${y(op.t)}" r="11" fill="var(--panel)" class="conn"/><path class="conn" d="M${x(c) - 11} ${y(op.t)} h22 M${x(c)} ${y(op.t) - 11} v22"/>`;
            return;
          }
          s += `<rect class="gate" x="${x(c) - 16}" y="${y(op.t) - 16}" width="32" height="32" rx="5"/><text class="gate-txt" x="${x(c)}" y="${y(op.t) + 5}" text-anchor="middle" font-size="${op.g.length > 1 ? 12 : 15}">${op.g}</text>`;
        }));
        if (pending) pending.picks.forEach(q => { s += `<circle class="pending" cx="${x(pending.col)}" cy="${y(q)}" r="6"/>`; });
        for (let c = 0; c < nc; c++) for (let q = 0; q < n; q++) s += `<rect class="slot" data-c="${c}" data-q="${q}" x="${x(c) - W / 2 + 2}" y="${y(q) - RH / 2 + 2}" width="${W - 4}" height="${RH - 4}" rx="6"/>`;
        s += `</svg>`;
        $('#svgwrap', box).innerHTML = s;
        $$('.slot', box).forEach(r => r.onclick = () => { place(+r.dataset.c, +r.dataset.q); drawTools(); draw(); });
        $$('[data-in]', box).forEach(sel => sel.onchange = () => { P.inputs[+sel.dataset.in] = sel.value; draw(); });
        const sl = $('#step', box); sl.max = P.cols.length; if (step === null || step > P.cols.length) sl.value = P.cols.length; else sl.value = step;
        simulate();
      }
      function inputState() { return Q.vkronAll(...P.inputs.slice(0, P.n).map(k => Q.vec(INPUTS[k] || INPUTS['0']))); }
      function applyCol(state, col) {
        const dims = Array(P.n).fill(2);
        for (const op of col) {
          if (op.g === 'SWAP') state = Q.applyOp(state, dims, [op.a, op.b], Q.G.SWAP);
          else if (op.g === 'CNOT') state = Q.applyOp(state, dims, [op.c[0], op.t], Q.G.CNOT);
          else if (op.g === 'CZ') state = Q.applyOp(state, dims, [op.c[0], op.t], Q.G.CZ);
          else if (op.g === 'TOF') state = Q.applyOp(state, dims, [op.c[0], op.c[1], op.t], Q.controlled(Q.controlled(Q.G.X)));
          else state = Q.applyOp(state, dims, [op.t], SINGLE[op.g]);
        }
        return state;
      }
      function unitary(cols = P.cols) { const N = 1 << P.n, M = Q.zerosM(N); for (let j = 0; j < N; j++) { let v = Q.basis(N, j); for (const col of cols) v = applyCol(v, col); for (let i = 0; i < N; i++) M[i][j] = v[i]; } return M; }
      function simulate() {
        const k = +$('#step', box).value; $('#stepv', box).textContent = `${k}/${P.cols.length}`;
        let v = inputState(); for (let i = 0; i < k; i++) v = applyCol(v, P.cols[i]);
        const dims = Array(P.n).fill(2);
        $('#stLbl', box).textContent = k === P.cols.length ? '(output)' : `(after column ${k})`;
        $('#state', box).innerHTML = tex(Q.texKet(v, dims), true);
        const probs = v.map(Q.abs2), labels = v.map((_, i) => Q.ketLabel(i, dims));
        $('#bars', box).innerHTML = `<div class="small muted">Measurement probabilities (computational basis)</div>` + App.bars(probs, labels, { max: 1, height: 110 });
        const rho = Q.outer(v, v);
        let red = '<table class="tbl small"><tr><th>Qubit</th><th>Bloch vector of reduced state</th><th>Status</th></tr>';
        for (let q = 0; q < P.n; q++) { const r = Q.ptrace(rho, dims, [q]); const b = Q.blochOfRho(r); const len = Math.hypot(...b); red += `<tr><td>${q + 1}</td><td class="mono">(${b.map(x => x.toFixed(2)).join(', ')})</td><td>${len > 0.999 ? '<span class="tag good">unentangled</span>' : '<span class="tag bad">entangled with rest</span>'}</td></tr>`; }
        $('#reduced', box).innerHTML = red + '</table>';
        math($('#state', box));
        if (P.n <= 3) { $('#umat', box).innerHTML = tex('U = ' + Q.texMat(unitary()), true); math($('#umat', box)); } else $('#umat', box).textContent = 'Shown for ≤ 3 qubits only.';
        $('#note', box).innerHTML = P.note ? `<div class="callout">${esc(P.note)}</div>` : '';
      }
      $('#step', box).oninput = e => { step = +e.target.value; draw(); };
      $('#pre', box).onchange = e => { P = JSON.parse(JSON.stringify(PRESETS[e.target.value])); $('#nq', box).value = P.n; step = null; pending = null; draw(); };
      $('#nq', box).onchange = e => { const n = +e.target.value; P.n = n; while (P.inputs.length < n) P.inputs.push('0'); P.cols = P.cols.map(col => col.filter(op => qubitsOf(op).every(q => q < n))); P.note = ''; draw(); };
      $('#addcol', box).onclick = () => { P.cols.push([]); draw(); };
      $('#clear', box).onclick = () => { P.cols = []; step = null; draw(); };
      $('#mirror', box).onclick = () => { const m = q => P.n - 1 - q; P.cols = P.cols.map(col => col.map(op => op.g === 'SWAP' ? { g: 'SWAP', a: m(op.a), b: m(op.b) } : { ...op, c: op.c ? op.c.map(m) : undefined, t: m(op.t) })); P.inputs = P.inputs.slice(0, P.n).reverse(); P.note = 'Wires flipped top↔bottom.'; draw(); };
      $('#rev', box).onclick = () => { const dg = { S: 'S†', 'S†': 'S', T: 'T†', 'T†': 'T' }; P.cols = P.cols.slice().reverse().map(col => col.map(op => (op.c || op.g === 'SWAP') ? op : { ...op, g: dg[op.g] || op.g })); P.note = 'Circuit reversed and each gate inverted (H, X, Y, Z, CNOT, SWAP are self-inverse).'; draw(); };
      $('#inv', box).onclick = () => {
        const out = $('#invout', box);
        try {
          const N = 1 << P.n; const w = $('#want', box).value.trim(); let target;
          if (/^[01]+$/.test(w) && w.length === P.n) target = Q.basis(N, parseInt(w, 2)); else { target = Q.normalize(Q.parseVec(w)); if (target.length !== N) throw new Error(`Need ${N} amplitudes or a ${P.n}-bit label`); }
          const U = unitary(); const inp = Q.apply(Q.dagger(U), target);
          out.innerHTML = `<p>Input needed: ${tex('U^\\dagger\\ket{\\text{out}} = ' + Q.texKet(inp, Array(P.n).fill(2)))}</p><p class="small muted">Since $U$ is unitary, $U\\ket{\\text{in}}=\\ket{\\text{out}}$ has the unique solution $\\ket{\\text{in}} = U^\\dagger\\ket{\\text{out}}$. By hand: run the circuit backwards, applying each gate's inverse in reverse order.</p>`;
          math(out);
        } catch (e) { out.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`; }
      };
      $('#save', box).onclick = () => { saved = { n: P.n, U: unitary() }; $('#cmpout', box).innerHTML = '<p class="ok">Saved. Now change or load another circuit and press Compare.</p>'; };
      $('#cmp', box).onclick = () => {
        if (!saved) { $('#cmpout', box).innerHTML = '<p class="no">Save a circuit first.</p>'; return; }
        if (saved.n !== P.n) { $('#cmpout', box).innerHTML = '<p class="no">Different numbers of qubits.</p>'; return; }
        const U = unitary(); const s = Q.scalarMultiple(U, saved.U);
        $('#cmpout', box).innerHTML = Q.mclose(U, saved.U) ? '<p class="ok">✓ Identical unitaries: the circuits compute the same function.</p>' : s ? `<p class="ok">Equal up to global phase ${tex(Q.niceC(s))}.</p>` : '<p class="no">✗ Different unitaries.</p>';
        math($('#cmpout', box));
      };
      $('#pre', box).value = params.preset && PRESETS[params.preset] ? params.preset : 'pf6'; $('#nq', box).value = P.n;
      drawTools(); draw();
    }
  });
})();
