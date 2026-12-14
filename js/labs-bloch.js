/* labs-bloch.js — interactive Bloch sphere with gate animations, point→state solver, and a challenge game */
(function () {
  'use strict';
  const { h, esc, tex, math, $, $$ } = App;

  const GATE_ROT = {
    X: { U: () => Q.G.X, axis: [1, 0, 0], ang: Math.PI },
    Y: { U: () => Q.G.Y, axis: [0, 1, 0], ang: Math.PI },
    Z: { U: () => Q.G.Z, axis: [0, 0, 1], ang: Math.PI },
    H: { U: () => Q.G.H, axis: [Math.SQRT1_2, 0, Math.SQRT1_2], ang: Math.PI },
    S: { U: () => Q.G.S, axis: [0, 0, 1], ang: Math.PI / 2 },
    'S†': { U: () => Q.G.Sdg, axis: [0, 0, 1], ang: -Math.PI / 2 },
    T: { U: () => Q.G.T, axis: [0, 0, 1], ang: Math.PI / 4 },
    'T†': { U: () => Q.G.Tdg, axis: [0, 0, 1], ang: -Math.PI / 4 },
  };
  function rotate(v, n, a) { // Rodrigues
    const [x, y, z] = v, [u, w, s] = n, c = Math.cos(a), si = Math.sin(a), d = u * x + w * y + s * z;
    return [x * c + (w * z - s * y) * si + u * d * (1 - c), y * c + (s * x - u * z) * si + w * d * (1 - c), z * c + (u * y - w * x) * si + s * d * (1 - c)];
  }
  function rotU(axis, ang) { // e^{-i ang n.sigma/2}
    const [x, y, z] = axis, c = Math.cos(ang / 2), s = Math.sin(ang / 2);
    return [[Q.c(c, -s * z), Q.c(-s * y, -s * x)], [Q.c(s * y, -s * x), Q.c(c, s * z)]];
  }

  function makeSphere(canvas) {
    const ctx = canvas.getContext('2d');
    const view = { yaw: -0.55, pitch: 0.32 };
    let vecs = [], trail = [];
    function proj(p, W) {
      const [x, y, z] = p, a = view.yaw, b = view.pitch;
      const x1 = x * Math.cos(a) - y * Math.sin(a), y1 = x * Math.sin(a) + y * Math.cos(a), z1 = z;
      const z2 = z1 * Math.cos(b) - x1 * Math.sin(b), x2 = z1 * Math.sin(b) + x1 * Math.cos(b);
      const R = W * 0.36; return { x: W / 2 + R * y1, y: W / 2 - R * z2, d: x2 };
    }
    function draw() {
      const dpr = window.devicePixelRatio || 1; const W = canvas.clientWidth; if (!W) return;
      canvas.width = W * dpr; canvas.height = W * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const css = getComputedStyle(document.documentElement);
      const col = { line: css.getPropertyValue('--border').trim() || '#ccc', text: css.getPropertyValue('--text').trim(), muted: css.getPropertyValue('--muted').trim(), acc: css.getPropertyValue('--accent').trim(), good: css.getPropertyValue('--good').trim(), bad: css.getPropertyValue('--bad').trim(), warn: css.getPropertyValue('--warn').trim() };
      ctx.clearRect(0, 0, W, W);
      const R = W * 0.36;
      ctx.beginPath(); ctx.arc(W / 2, W / 2, R, 0, 2 * Math.PI); ctx.fillStyle = col.acc + '10'; ctx.fill(); ctx.strokeStyle = col.muted; ctx.lineWidth = 1.2; ctx.stroke();
      const circle = f => { let prev = null; for (let i = 0; i <= 96; i++) { const t = i / 96 * 2 * Math.PI; const p = proj(f(t), W); if (prev) { ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(p.x, p.y); ctx.strokeStyle = col.muted; ctx.globalAlpha = p.d >= 0 ? 0.55 : 0.18; ctx.setLineDash(p.d >= 0 ? [] : [3, 3]); ctx.stroke(); } prev = p; } ctx.globalAlpha = 1; ctx.setLineDash([]); };
      circle(t => [Math.cos(t), Math.sin(t), 0]); circle(t => [Math.cos(t), 0, Math.sin(t)]); circle(t => [0, Math.cos(t), Math.sin(t)]);
      const axes = [[[1, 0, 0], 'x  |+⟩'], [[-1, 0, 0], '|−⟩'], [[0, 1, 0], 'y  |+i⟩'], [[0, -1, 0], '|−i⟩'], [[0, 0, 1], 'z  |0⟩'], [[0, 0, -1], '|1⟩']];
      ctx.font = '12px ui-monospace, monospace';
      for (const [p, lbl] of axes) { const o = proj([0, 0, 0], W), q = proj(p.map(x => x * 1.0), W), l = proj(p.map(x => x * 1.2), W); ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = col.muted; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1; ctx.fillStyle = col.text; ctx.textAlign = 'center'; ctx.fillText(lbl, l.x, l.y + 4); }
      if (trail.length > 1) { ctx.beginPath(); trail.forEach((p, i) => { const s = proj(p, W); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }); ctx.strokeStyle = col.warn; ctx.lineWidth = 2; ctx.globalAlpha = 0.8; ctx.stroke(); ctx.globalAlpha = 1; ctx.lineWidth = 1.2; }
      for (const v of vecs) {
        const o = proj([0, 0, 0], W), q = proj(v.p, W);
        ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(q.x, q.y); ctx.strokeStyle = col[v.color] || v.color; ctx.lineWidth = 3; ctx.setLineDash(v.dash ? [6, 4] : []); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(q.x, q.y, v.dash ? 7 : 6, 0, 2 * Math.PI); ctx.fillStyle = col[v.color] || v.color; ctx.globalAlpha = v.dash ? 0.35 : 1; ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    // drag to rotate
    let drag = null;
    canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (!drag) return; view.yaw = drag.yaw - (e.clientX - drag.x) * 0.01; view.pitch = Math.max(-1.4, Math.min(1.4, drag.pitch + (e.clientY - drag.y) * 0.01)); draw(); });
    canvas.addEventListener('pointerup', () => { drag = null; });
    const ro = new ResizeObserver(draw); ro.observe(canvas);
    return { draw, set(v, tr) { vecs = v; if (tr) trail = tr; draw(); }, setTrail(t) { trail = t; }, destroy() { ro.disconnect(); } };
  }

  App.registerLab({
    id: 'bloch', icon: '🌐', title: 'Bloch Sphere Lab', topic: 'qubits',
    desc: 'Drag to rotate the sphere. Set a state with θ and φ, apply gates and watch the rotation, convert a Bloch point to a ket (Practice Final #8), or play the "reach the target" game.',
    render(box) {
      box.appendChild(h(`<div class="split">
        <div class="card"><canvas class="bloch" id="cv"></canvas>
          <div class="btn-row" style="justify-content:center"><span class="small muted">Drag to rotate view</span></div>
          <div class="palette" id="gates"></div>
          <div class="btn-row"><select id="rax"><option value="x">R_x</option><option value="y">R_y</option><option value="z">R_z</option></select>
            θ = <input type="range" id="rang" min="-180" max="180" step="15" value="90" style="width:120px"> <b id="rangv">90°</b>
            <button class="btn small" id="rapply">Apply rotation</button></div>
          <div class="btn-row"><button class="btn small" id="reset">Reset to |0⟩</button><button class="btn small" id="clearTrail">Clear trail</button></div>
        </div>
        <div>
          <div class="card"><h3>Current state</h3><div id="info"></div>
            <div class="field"><span>θ (polar) = <b id="thv"></b></span><input type="range" id="th" min="0" max="180" step="1"></div>
            <div class="field"><span>φ (azimuth) = <b id="phv"></b></span><input type="range" id="ph" min="-180" max="180" step="1"></div>
            <div class="small muted">History: <span id="hist" class="mono"></span></div>
          </div>
          <div class="card"><h3>Bloch point → quantum state</h3>
            <p class="small">Enter a point (normalized automatically), e.g. <code>1,1,1</code> for $\\tfrac{1}{\\sqrt3}(1,1,1)$.</p>
            <div class="btn-row"><input type="text" id="pt" value="1,1,1" style="width:160px"><button class="btn small primary" id="ptgo">Solve</button><button class="btn small" id="ptshow">Show on sphere</button></div>
            <div id="ptout"></div></div>
          <div class="card"><h3>🎯 Challenge: reach the target</h3>
            <p class="small">Start at the current state and use only the gate buttons (H, S, T, X, Y, Z…) to reach the dashed green target. Use as few gates as you can.</p>
            <div class="btn-row"><button class="btn small primary" id="newT">New target</button><span id="tinfo" class="small"></span></div></div>
        </div></div>`));
      const sphere = makeSphere($('#cv', box));
      let psi = [Q.c(1), Q.c(0)], trail = [], hist = [], target = null, moves = 0, anim = null;
      const gbox = $('#gates', box);
      gbox.innerHTML = Object.keys(GATE_ROT).map(k => `<button class="btn" data-g="${k}">${k}</button>`).join('');
      function vecs() { const v = [{ p: Q.blochOf(psi), color: 'acc' }]; if (target) v.unshift({ p: target.p, color: 'good', dash: true }); return v; }
      function refresh(fromSliders) {
        const [x, y, z] = Q.blochOf(psi);
        const th = Math.acos(Math.max(-1, Math.min(1, z))), ph = Math.atan2(y, x);
        if (!fromSliders) { $('#th', box).value = Math.round(th * 180 / Math.PI); $('#ph', box).value = Math.round(ph * 180 / Math.PI); }
        $('#thv', box).textContent = `${(th * 180 / Math.PI).toFixed(0)}°`; $('#phv', box).textContent = `${(ph * 180 / Math.PI).toFixed(0)}°`;
        // fix global phase so amplitude of |0> is real >= 0
        let v = psi; if (Q.abs(v[0]) > 1e-9) { const ph0 = Q.expi(-Q.arg(v[0])); v = v.map(a => Q.mul(a, ph0)); }
        const pz = Q.abs2(v[0]), px = (1 + x) / 2, py = (1 + y) / 2;
        $('#info', box).innerHTML = `${tex('\\ket\\psi = ' + Q.texKet(v, [2], { noFactor: true }) + ' = \\cos\\tfrac{\\theta}{2}\\ket0 + e^{i\\varphi}\\sin\\tfrac{\\theta}{2}\\ket1', true)}
          <p>Bloch vector $(x,y,z) = (${x.toFixed(3)}, ${y.toFixed(3)}, ${z.toFixed(3)})$</p>
          <table class="tbl small"><tr><th>Basis</th><th>P(first)</th><th>P(second)</th></tr>
          <tr><td>Z: |0⟩,|1⟩</td><td>${pz.toFixed(3)}</td><td>${(1 - pz).toFixed(3)}</td></tr>
          <tr><td>X: |+⟩,|−⟩</td><td>${px.toFixed(3)}</td><td>${(1 - px).toFixed(3)}</td></tr>
          <tr><td>Y: |+i⟩,|−i⟩</td><td>${py.toFixed(3)}</td><td>${(1 - py).toFixed(3)}</td></tr></table>
          <p class="small muted">$P(+\\hat n) = \\tfrac{1+\\vec r\\cdot\\hat n}{2}$: the probability depends only on the angle between the Bloch vectors.</p>`;
        math($('#info', box));
        $('#hist', box).textContent = hist.length ? hist.join(' → ') : '(none)';
        sphere.set(vecs(), trail);
        if (target) { const f = Q.abs(Q.inner(target.psi, psi)); if (f > 0.999) { $('#tinfo', box).innerHTML = `<span class="ok">🎉 Reached in ${moves} gate${moves === 1 ? '' : 's'}!</span> ${target.par ? `(best possible: ${target.par})` : ''}`; } else $('#tinfo', box).innerHTML = `Target: ${tex(target.label)} · moves: ${moves}`; math($('#tinfo', box)); }
      }
      function applyRot(name, U, axis, ang) {
        if (anim) return;
        const start = Q.blochOf(psi); const steps = Math.max(12, Math.round(Math.abs(ang) / Math.PI * 40)); let k = 0;
        const n = Math.hypot(...axis); axis = axis.map(x => x / n);
        anim = setInterval(() => {
          k++; const p = rotate(start, axis, ang * k / steps); trail.push(p); if (trail.length > 400) trail.shift();
          sphere.set([...(target ? [{ p: target.p, color: 'good', dash: true }] : []), { p, color: 'acc' }], trail);
          if (k >= steps) { clearInterval(anim); anim = null; psi = Q.apply(U, psi); hist.push(name); if (hist.length > 14) hist.shift(); if (target) moves++; refresh(); }
        }, 16);
      }
      $$('[data-g]', gbox).forEach(b => b.onclick = () => { const g = GATE_ROT[b.dataset.g]; applyRot(b.dataset.g, g.U(), g.axis, g.ang); });
      $('#rang', box).oninput = e => { $('#rangv', box).textContent = e.target.value + '°'; };
      $('#rapply', box).onclick = () => { const a = $('#rax', box).value, ang = +$('#rang', box).value * Math.PI / 180; const axis = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[a]; applyRot(`R${a}(${$('#rang', box).value}°)`, rotU(axis, ang), axis, ang); };
      const fromSliders = () => { const th = +$('#th', box).value * Math.PI / 180, ph = +$('#ph', box).value * Math.PI / 180; psi = [Q.c(Math.cos(th / 2)), Q.scale(Q.expi(ph), Math.sin(th / 2))]; refresh(true); };
      $('#th', box).oninput = fromSliders; $('#ph', box).oninput = fromSliders;
      $('#reset', box).onclick = () => { psi = [Q.c(1), Q.c(0)]; hist = []; refresh(); };
      $('#clearTrail', box).onclick = () => { trail = []; refresh(); };
      // point -> state solver
      function solvePoint(show) {
        const out = $('#ptout', box);
        try {
          let p = Q.parseVec($('#pt', box).value).map(z => z.re); const n = Math.hypot(...p); if (p.length !== 3 || n < 1e-9) throw new Error('Enter three numbers'); p = p.map(x => x / n);
          const M = Q.madd(Q.madd(Q.mscale(Q.G.X, p[0]), Q.mscale(Q.G.Y, p[1])), Q.mscale(Q.G.Z, p[2]));
          const st = Q.stateOfBloch(...p); const th = Math.acos(p[2]), ph = Math.atan2(p[1], p[0]);
          out.innerHTML = `<div class="step"><b>Method 1 (Shor, Lecture 3):</b> form $M_p = p_x\\sigma_x + p_y\\sigma_y + p_z\\sigma_z$, which has $M_p^2=I$ and $\\Tr M_p = 0$, so its eigenvalues are $\\pm1$. The state is the <b>+1 eigenvector</b>.
            ${tex('M_p = ' + Q.texMat(M), true)}
            Solve $(M_p - I)\\vec v = 0$: from the first row, $(p_z-1)v_0 + (p_x - i p_y)v_1 = 0$, so $\\vec v \\propto (p_x - i p_y,\\ 1-p_z)$ and then normalize.</div>
            <div class="step"><b>Method 2 (angles):</b> $\\cos\\theta = p_z = ${Q.niceReal(p[2])}$, $\\tan\\varphi = p_y/p_x$ ⇒ $\\theta = ${(th * 180 / Math.PI).toFixed(2)}°$, $\\varphi = ${(ph * 180 / Math.PI).toFixed(2)}°$, and
            ${tex('\\ket{p} = \\cos\\tfrac\\theta2\\ket0 + e^{i\\varphi}\\sin\\tfrac\\theta2\\ket1', true)}</div>
            <div class="callout good">${tex('\\ket p \\approx ' + Q.texKet(st, [2], { noFactor: true }), true)}<span class="small">Check: $\\cos^2\\tfrac\\theta2 = \\tfrac{1+p_z}{2} = ${Q.niceReal((1 + p[2]) / 2)}$.</span></div>`;
          math(out);
          if (show) { psi = st; hist.push('set'); refresh(); }
        } catch (e) { out.innerHTML = `<div class="callout bad">${esc(e.message)}</div>`; }
      }
      $('#ptgo', box).onclick = () => solvePoint(false); $('#ptshow', box).onclick = () => solvePoint(true);
      // challenge: BFS over gate words from current state for par
      const TARGETS = [
        { label: '\\ket{1}', p: [0, 0, -1] }, { label: '\\ket{+}', p: [1, 0, 0] }, { label: '\\ket{-}', p: [-1, 0, 0] }, { label: '\\ket{+i}', p: [0, 1, 0] }, { label: '\\ket{-i}', p: [0, -1, 0] },
        { label: '\\tfrac{1}{\\sqrt2}(\\ket0+e^{i\\pi/4}\\ket1)', p: [Math.SQRT1_2, Math.SQRT1_2, 0] }, { label: '\\tfrac{1}{\\sqrt2}(\\ket0-e^{i\\pi/4}\\ket1)', p: [-Math.SQRT1_2, -Math.SQRT1_2, 0] },
        { label: '\\tfrac{1}{\\sqrt2}(\\ket0+e^{-i\\pi/4}\\ket1)', p: [Math.SQRT1_2, -Math.SQRT1_2, 0] }, { label: '\\tfrac{1}{\\sqrt2}(\\ket0+e^{3i\\pi/4}\\ket1)', p: [-Math.SQRT1_2, Math.SQRT1_2, 0] },
      ];
      function par(from, tpsi) {
        const names = Object.keys(GATE_ROT); let frontier = [from];
        for (let d = 0; d <= 5; d++) { if (frontier.some(s => Q.abs(Q.inner(tpsi, s)) > 0.999)) return d; const next = []; for (const s of frontier) for (const k of names) next.push(Q.apply(GATE_ROT[k].U(), s)); frontier = next.slice(0, 40000); }
        return null;
      }
      $('#newT', box).onclick = () => {
        const cands = TARGETS.filter(t => Q.abs(Q.inner(Q.stateOfBloch(...t.p), psi)) < 0.99);
        const t = App.pick(cands); target = { ...t, psi: Q.stateOfBloch(...t.p) }; target.par = par(psi, target.psi); moves = 0; hist = []; refresh();
      };
      refresh();
      return () => { if (anim) clearInterval(anim); sphere.destroy(); };
    }
  });
})();
