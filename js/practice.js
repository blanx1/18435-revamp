/* practice.js — dashboard, practice-final walkthrough, problem generator, quiz, flashcards, formula sheet */
(function () {
  'use strict';
  const { h, esc, tex, math, $, $$, store, save, rand, pick, shuffle } = App;
  const R = String.raw;

  // ======================================================================
  // Dashboard
  // ======================================================================
  App.registerPage('home', { title: 'Dashboard', icon: '🏠', nav: true, group: 'main', order: 0, render(view) {
    const topics = App.topics, done = topics.filter(t => store.topics[t.id] && store.topics[t.id].done).length;
    const finalParts = FINAL.reduce((s, p) => s + p.parts.length, 0); const rated = Object.values(store.final).filter(Boolean); const got = rated.filter(r => r === 'got').length;
    const known = Object.values(store.cards).filter(c => c.box >= 3).length;
    const acc = store.quiz.answered ? Math.round(100 * store.quiz.correct / store.quiz.answered) : null;
    const weak = Object.entries(store.quiz.byTopic || {}).filter(([, v]) => v.n >= 2).map(([k, v]) => [k, v.c / v.n]).sort((a, b) => a[1] - b[1]).slice(0, 3);
    const nextTopic = topics.find(t => !(store.topics[t.id] && store.topics[t.id].done));
    view.appendChild(h(`<div>
      <div class="hero"><h1>18.435 Final Exam Study Hub</h1>
        <p>All the course material except complexity theory: notes for every lecture, ${App.labs.length} interactive labs, a step-by-step walkthrough of the practice final, unlimited generated practice problems, a quiz and flashcards.</p>
        <div class="btn-row" style="margin-top:12px"><a class="btn" href="#/final">📝 Practice final walkthrough</a><a class="btn" href="#/gen">🎲 Problem generator</a><a class="btn" href="#/lab/qutrit">△ Qutrit teleportation</a><a class="btn" href="#/cards">🃏 Flashcards</a></div></div>
      <div class="grid grid-4" style="margin-top:14px">
        <div class="card"><div class="stat">${done}/${topics.length}</div><div class="stat-lbl">units marked understood</div><div class="progress"><div style="width:${100 * done / topics.length}%"></div></div></div>
        <div class="card"><div class="stat">${got}/${finalParts}</div><div class="stat-lbl">practice-final parts you nailed</div><div class="progress"><div style="width:${100 * got / finalParts}%"></div></div></div>
        <div class="card"><div class="stat">${acc === null ? '—' : acc + '%'}</div><div class="stat-lbl">quiz accuracy (${store.quiz.answered} answered)</div></div>
        <div class="card"><div class="stat">${known}/${App.data.cards.length}</div><div class="stat-lbl">flashcards mastered (box ≥ 3)</div><div class="progress"><div style="width:${100 * known / App.data.cards.length}%"></div></div></div></div>
      <div class="grid grid-2">
        <div class="card"><h2>Suggested next steps</h2><ol>
          ${nextTopic ? `<li>Read <a href="#/learn/${nextTopic.id}">${esc(nextTopic.title)}</a>, try its "check yourself" questions, then mark it understood.</li>` : '<li>All units are marked understood. Nice! Now drill with the generator.</li>'}
          <li>Do the <a href="#/final">practice final</a>: attempt each part before you open the hints.</li>
          ${weak.length ? `<li>Your weakest quiz topics: ${weak.map(([k, v]) => `<a href="#/learn/${k}">${esc((App.topic(k) || {}).short || k)}</a> (${Math.round(v * 100)}%)`).join(', ')}.</li>` : '<li>Take a <a href="#/quiz">quiz</a> so the dashboard can find your weak spots.</li>'}
          <li>Generate fresh exam-style problems in the <a href="#/gen">problem generator</a> until you get 5 in a row.</li>
          <li>Print the <a href="#/sheet">formula sheet</a> and review it the night before.</li></ol></div>
        <div class="card"><h2>How the practice final maps to the course</h2><table class="tbl small">
          <tr><th>#</th><th>Topic</th><th>Study</th><th>Lab</th></tr>
          ${FINAL.map(p => `<tr><td>${p.n}</td><td>${esc(p.topicLabel)}</td><td><a href="#/learn/${p.topic}">notes</a></td><td>${p.lab ? `<a href="#/lab/${p.lab}">${esc(App.lab(p.lab.split('?')[0]).title)}</a>` : ''}</td></tr>`).join('')}</table></div></div>
      <h2>Units</h2><div class="grid grid-3">${topics.map(t => `<a class="tile" href="#/learn/${t.id}"><div class="t-title">${store.topics[t.id] && store.topics[t.id].done ? '✅' : '📘'} ${esc(t.short)}</div><div class="t-sub">${esc(t.lectures)}</div></a>`).join('')}</div>
      <h2>Interactive labs</h2><div class="grid grid-3">${App.labs.map(l => `<a class="tile" href="#/lab/${l.id}"><div class="t-title">${l.icon} ${esc(l.title)}</div><div class="t-sub">${esc(l.desc.slice(0, 120))}${l.desc.length > 120 ? '…' : ''}</div></a>`).join('')}</div>
      <p class="small muted" style="margin-top:20px">Progress lives in your browser's localStorage. <button class="btn small" id="resetAll">Reset all progress</button></p></div>`));
    $('#resetAll', view).onclick = () => { if (confirm('Reset all saved progress?')) { localStorage.removeItem('qstudy-18435-v1'); location.reload(); } };
  } });

  // ======================================================================
  // Practice final walkthrough
  // ======================================================================
  const FINAL = [
    { n: 1, topic: 'gates', topicLabel: 'Gate algebra (σx, H)', lab: 'gates?seq=X,H,X,H', parts: [
      { q: R`(a) What is $\sigma_xH\sigma_xH$?`, hints: [R`Multiply out $\sigma_xH$ first. What kind of matrix is it?`, R`$\sigma_xH=\tfrac{1}{\sqrt2}\begin{pmatrix}1&-1\\1&1\end{pmatrix}$ is a rotation matrix by 45°.`],
        sol: R`$\sigma_xH=\tfrac1{\sqrt2}\begin{pmatrix}1&-1\\1&1\end{pmatrix}$, so $(\sigma_xH)^2=\tfrac12\begin{pmatrix}0&-2\\2&0\end{pmatrix}=\begin{pmatrix}0&-1\\1&0\end{pmatrix}=-i\sigma_y$. (Alternatively: $\sigma_xH\sigma_xH=\sigma_x(H\sigma_xH)=\sigma_x\sigma_z=-i\sigma_y$.)` },
      { q: R`(b) Smallest positive m with $(\sigma_xH)^m=I$?`, hints: [R`Rotation by 45° in the plane. How many until a full turn?`, R`$(\sigma_xH)^4=(-i\sigma_y)^2=-I$.`],
        sol: R`$(\sigma_xH)^4=(-i\sigma_y)^2=-\sigma_y^2=-I$, so $m=8$. On the Bloch sphere $\sigma_xH=R_y(\pi/2)$ is a 90° rotation, and the matrix needs 720°. (Up to global phase the order is 4, but the question asks for exact equality.)` }] },
    { n: 2, topic: 'measure', topicLabel: 'Qutrit projective measurement', lab: 'measure?preset=pf2b', parts: [
      { q: R`(a) Orthonormal bases for the subspaces of $\Pi_1=\tfrac13J$ and $\Pi_2=I-\Pi_1$.`, hints: [R`Rank = trace. $\Tr\Pi_1=1$, $\Tr\Pi_2=2$.`, R`The columns of $\Pi_1$ are all $\propto(1,1,1)$. $\Pi_2$'s range is everything orthogonal to $(1,1,1)$.`],
        sol: R`$\Pi_1$: $\{\tfrac{1}{\sqrt3}(\ket0+\ket1+\ket2)\}$. $\Pi_2$: any orthonormal pair orthogonal to it, e.g. $\{\tfrac{1}{\sqrt2}(\ket0-\ket1),\ \tfrac1{\sqrt6}(\ket0+\ket1-2\ket2)\}$, or the Fourier pair $\tfrac{1}{\sqrt3}(\ket0+\omega\ket1+\omega^2\ket2)$, $\tfrac1{\sqrt3}(\ket0+\omega^2\ket1+\omega\ket2)$.` },
      { q: R`(b) Start in $\tfrac{1}{\sqrt2}(\ket0+\ket1)$. Probabilities and resulting states?`, hints: [R`$p_1=|\braket{u|\psi}|^2$ where $\ket u=\tfrac1{\sqrt3}(1,1,1)$.`, R`$\Pi_2\ket\psi=\ket\psi-\Pi_1\ket\psi$.`],
        sol: R`$\braket{u|\psi}=\tfrac{2}{\sqrt6}$, so $p_1=\tfrac23$ with state $\tfrac1{\sqrt3}(\ket0+\ket1+\ket2)$. $\Pi_2\ket\psi=\tfrac{1}{\sqrt2}(1,1,0)-\tfrac{2}{3\sqrt2}(1,1,1)=\tfrac{1}{3\sqrt2}(1,1,-2)$, so $p_2=\tfrac13$ with state $\tfrac1{\sqrt6}(\ket0+\ket1-2\ket2)$.` },
      { q: R`(c) Start in $\rho=\begin{pmatrix}1/2&1/4&0\\1/4&1/2&0\\0&0&0\end{pmatrix}$. Probabilities and resulting density matrices?`, hints: [R`$p_k=\Tr(\Pi_k\rho)$. For $\Pi_1=\tfrac13J$, $\Tr(J\rho)$ = sum of all entries of ρ.`, R`Decompose $\rho=\tfrac34\ket{+}\bra{+}+\tfrac14\ket{-}\bra{-}$ (± on span{0,1}). Where does each piece go?`],
        sol: R`$p_1=\tfrac13(\tfrac12+\tfrac14+\tfrac14+\tfrac12)=\tfrac12$, $p_2=\tfrac12$. $\rho_1=\Pi_1\rho\Pi_1/p_1=\ket u\bra u=\tfrac13\begin{pmatrix}1&1&1\\1&1&1\\1&1&1\end{pmatrix}$. $\rho_2=\Pi_2\rho\Pi_2/p_2=\tfrac12\Pi_2=\tfrac16\begin{pmatrix}2&-1&-1\\-1&2&-1\\-1&-1&2\end{pmatrix}$. Check: $\ket-$ (weight 1/4) lies in $\Pi_2$; $\ket+$ (weight 3/4) goes 2/3 to $\Pi_1$, giving 1/2, and 1/3 to $\Pi_2$ as $\tfrac1{\sqrt6}(1,1,-2)$, giving 1/4. So $\rho_2=\tfrac12\ket w\bra w+\tfrac12\ket-\bra-$, which is $\Pi_2/2$.` }] },
    { n: 3, topic: 'shor', topicLabel: 'Factoring: U_a eigenvectors, precision', lab: 'shor', parts: [
      { q: R`(a) Order of a mod N is r. Eigenvalues and eigenvectors of $U_a\ket x=\ket{ax\bmod N}$?`, hints: [R`$U_a$ cyclically shifts $\ket1\to\ket a\to\ket{a^2}\to\cdots$.`, R`Eigenvectors of a cyclic shift are Fourier modes.`],
        sol: R`$\ket{u_s}=\tfrac{1}{\sqrt r}\sum_{k=0}^{r-1}e^{-2\pi isk/r}\ket{a^k\bmod N}$ with $U_a\ket{u_s}=e^{2\pi is/r}\ket{u_s}$, $s=0,\ldots,r-1$. (Proof: $U_a$ moves the coefficient of $\ket{a^k}$ to $\ket{a^{k+1}}$; reindexing gives the factor $e^{2\pi is/r}$.) On other cosets $\{ba^k\}$ there are similar eigenvectors. Note $\sum_s\ket{u_s}=\sqrt r\ket1$.` },
      { q: R`(b) Given r, how do we factor N?`, hints: [R`$a^r-1=(a^{r/2}-1)(a^{r/2}+1)$.`],
        sol: R`If r is even and $a^{r/2}\not\equiv-1\pmod N$, then N divides $(a^{r/2}-1)(a^{r/2}+1)$ but neither factor, so $\gcd(a^{r/2}\pm1,N)$ are nontrivial factors (computed by Euclid). Otherwise pick a new a; this succeeds with probability ≥ 1/2 per a when N is odd and not a prime power.` },
      { q: R`(c) N has L bits. How much accuracy in phase estimation, and why?`, hints: [R`What do continued fractions need to recover s/r?`, R`Two fractions with denominators < N differ by at least $1/N^2$.`],
        sol: R`About $2L$ bits: $t\approx2L+1$ qubits so that the estimate is within $\tfrac{1}{2^{t+1}}\le\tfrac{1}{2N^2}<\tfrac1{2r^2}$ of $s/r$. Then (i) $s/r$ is the unique fraction with denominator < N that close, since distinct ones are ≥ $1/N^2$ apart, and (ii) by the continued-fraction theorem, $s/r$ is a convergent of $m/2^t$, so the continued fractions algorithm finds it efficiently.` }] },
    { n: 4, topic: 'tensor', topicLabel: 'Change of basis & expectation', lab: 'measure?preset=pf4b', parts: [
      { q: R`(a) Write $\tfrac{1}{\sqrt6}(2\ket{00}+\ket{01}+\ket{10})$ in the $\{\ket+,\ket-\}$ basis.`, hints: [R`Substitute $\ket0=\tfrac{1}{\sqrt2}(\ket++\ket-)$, $\ket1=\tfrac1{\sqrt2}(\ket+-\ket-)$, or apply $H\otimes H$ to the coefficients.`],
        sol: R`$\ket{00}=\tfrac12(++\,+\,+-\,+\,-+\,+\,--)$, $\ket{01}=\tfrac12(++\,-\,+-\,+\,-+\,-\,--)$, $\ket{10}=\tfrac12(++\,+\,+-\,-\,-+\,-\,--)$. Summing $2\ket{00}+\ket{01}+\ket{10}$ gives $\tfrac12(4\ket{++}+2\ket{+-}+2\ket{-+}+0\ket{--})$. So $\ket\psi=\tfrac{1}{\sqrt6}(2\ket{++}+\ket{+-}+\ket{-+})$.` },
      { q: R`(b) Expectation of $J_x=\tfrac12(\sigma_x\otimes I+I\otimes\sigma_x)$?`, hints: [R`In the ± basis $J_x$ is diagonal: eigenvalue $\tfrac12(\pm1\pm1)$.`],
        sol: R`Eigenvalues: $\ket{++}\to1$, $\ket{+-},\ket{-+}\to0$, $\ket{--}\to-1$. So $\langle J_x\rangle=1\cdot\tfrac46+0\cdot\tfrac26-1\cdot0=\tfrac23$.` }] },
    { n: 5, topic: 'teleport', topicLabel: 'Qutrit gates & teleportation', lab: 'qutrit', parts: [
      { q: R`(a) Commutation relations for T, R, F.`, hints: [R`Act on $\ket j$ and compare.`, R`Analogues of $XZ=-ZX$, $XH=HZ$, $ZH=HX$.`],
        sol: R`$RT=\omega TR$ (so $TR=\omega^2RT$); $FT=RF$; $FR=T^{-1}F=T^2F$. Proofs: $RT\ket j=\omega^{j+1}\ket{j+1}$ vs $TR\ket j=\omega^j\ket{j+1}$. $FT\ket j=\tfrac{1}{\sqrt3}\sum_k\omega^{(j+1)k}\ket k=R\,F\ket j$. $FR\ket j=\tfrac1{\sqrt3}\sum_k\omega^{j(k+1)}\ket k=\tfrac1{\sqrt3}\sum_{k'}\omega^{jk'}\ket{k'-1}=T^{-1}F\ket j$. Bonus: $F^2\ket j=\ket{-j}$ and $F^4=I$.` },
      { q: R`(b) Teleport a qutrit using $\tfrac{1}{\sqrt3}(\ket{00}+\ket{11}+\ket{22})$, T, R, F, SUM, and measurement. Draw the circuit.`, hints: [R`Mimic qubit teleportation: CNOT, then H, then measure, then Bob applies $X^b$ and $Z^a$.`, R`Use SUM twice (SUM† : $\ket a\ket b\to\ket a\ket{b-a}$) so that Bob's register ends up as $\ket{j+n}$.`],
        sol: R`$\tfrac1{\sqrt3}\sum_{j,k}\alpha_j\ket{j}\ket k\ket k\xrightarrow{\SUM^\dagger}\tfrac{1}{\sqrt3}\sum_{j,n}\alpha_j\ket j\ket n\ket{n+j}\xrightarrow{F_{A_1}}\tfrac13\sum_{m,n}\ket m\ket n\,T^nR^m\ket\psi$. Alice measures (m, n) (each w.p. 1/9) and sends them; Bob applies $T^{-n}$ then $R^{-m}$. Circuit: A₁: control of SUM†, then F, then meter → m. A₂: target of SUM†, then meter → n. B: $T^{-n}$, $R^{-m}$ (classically controlled), output $\ket\psi$.` }] },
    { n: 6, topic: 'gates', topicLabel: 'Circuit of H & CNOTs', lab: 'circuit?preset=pf6', parts: [
      { q: R`(a) Input $\ket0\ket+\ket1$. What is the output?`, hints: [R`Track the state gate by gate (use the simulator to check).`, R`After $H_3$: $\ket0\ket+\ket-$. CNOT$_{2\to3}$ with target $\ket-$ kicks a phase back onto qubit 2…`],
        sol: R`$\ket0\ket+\ket1\xrightarrow{H_3}\ket0\ket+\ket-\xrightarrow{\CNOT_{23}}\ket0\ket-\ket-\xrightarrow{H_2}\ket0\ket1\ket-\xrightarrow{\CNOT_{13}}\ket0\ket1\ket-$ (control 0) $\xrightarrow{\CNOT_{12}}\ket0\ket1\ket-\xrightarrow{H_1}\ket+\ket1\ket-$. <b>Output: $\ket+\ket1\ket-$.</b>`, check: 'pf6a' },
      { q: R`(b) Which input gives output $\ket0\ket0\ket0$?`, hints: [R`Every gate is its own inverse: run the circuit backwards on $\ket{000}$.`],
        sol: R`Backwards: $\ket{000}\xrightarrow{H_1}\ket{+00}\xrightarrow{\CNOT_{12}}\tfrac1{\sqrt2}(\ket{000}+\ket{110})\xrightarrow{\CNOT_{13}}\tfrac{1}{\sqrt2}(\ket{000}+\ket{111})\xrightarrow{H_2}\tfrac12(\ket{000}+\ket{010}+\ket{101}-\ket{111})\xrightarrow{\CNOT_{23}}\tfrac12(\ket{000}+\ket{011}+\ket{101}-\ket{110})\xrightarrow{H_3}$ $\tfrac{1}{2\sqrt2}\big(\ket{000}+\ket{001}+\ket{010}-\ket{011}+\ket{100}-\ket{101}-\ket{110}-\ket{111}\big)$. Equivalently $\tfrac{1}{2\sqrt2}\sum_x(-1)^{x_1x_2+x_1x_3+x_2x_3}\ket x$. Verify with "Find input for output" in the simulator.` },
      { q: R`(c) Show the circuit with wires 1 and 3 swapped computes the same function.`, hints: [R`Write the output phase as a function: the circuit maps basis states in a way that is symmetric in the three wires.`, R`Or compute $U\ket x$ for basis states: show $U=\tfrac{1}{2\sqrt2}\sum(-1)^{f(x,y)}\ket y\bra x$ with f symmetric.`],
        sol: R`Track a basis input $\ket{x_1x_2x_3}$ with summation variables: $H_3$ gives $\sum_a(-1)^{x_3a}\ket{x_1x_2a}$; $\CNOT_{23}$ gives $\ket{x_1,x_2,a\oplus x_2}$; $H_2$ gives $\sum_b(-1)^{x_2b}\ket{x_1,b,a\oplus x_2}$; $\CNOT_{13}$, $\CNOT_{12}$ give $\ket{x_1,b\oplus x_1,a\oplus x_2\oplus x_1}$; $H_1$ gives $\sum_c(-1)^{x_1c}\ket{c,\ldots}$. With output $y=(c,\ b\oplus x_1,\ a\oplus x_1\oplus x_2)$, substituting back: $$\bra yU\ket x=\tfrac{1}{2\sqrt2}(-1)^{x_1y_1+x_2y_2+x_3y_3+x_1x_2+x_1x_3+x_2x_3}.$$ The exponent is unchanged when you swap $x_1\leftrightarrow x_3$ and $y_1\leftrightarrow y_3$, so $\mathrm{SWAP}_{13}\,U\,\mathrm{SWAP}_{13}=U$: the mirrored circuit computes the same unitary. (Check: setting $y=000$ reproduces the answer to (b).) In the simulator: Save, then Flip wires, then Compare.` }] },
    { n: 7, topic: 'qec', topicLabel: 'CSS [5,1,2] code', lab: 'css?preset=pf7', parts: [
      { q: R`(a) Codewords.`, hints: [R`$\ket{0_L}$ = uniform superposition over $C_2$; $\ket{1_L}$ = over the other coset $x+C_2$ with $x\in C_1\setminus C_2$.`],
        sol: R`$C_2=\{00000,10101,01110,11011\}$. $\ket{0_L}=\tfrac12(\ket{00000}+\ket{10101}+\ket{01110}+\ket{11011})$. With $x=10110$: $\ket{1_L}=\tfrac12(\ket{10110}+\ket{00011}+\ket{11000}+\ket{01101})$.` },
      { q: R`(b) Generator matrices for $C_2^\perp$ and $C_1^\perp$.`, hints: [R`$\dim C^\perp=5-\dim C$: so $\dim C_2^\perp=3$, $\dim C_1^\perp=2$.`, R`Solve $Gx^T=0$. Also $C_1^\perp\subset C_2^\perp$.`],
        sol: R`$C_1^\perp=\begin{bmatrix}1&1&1&0&0\\0&0&1&1&1\end{bmatrix}$; $C_2^\perp=\begin{bmatrix}1&1&1&0&0\\0&0&1&1&1\\1&0&1&1&0\end{bmatrix}$. Check: e.g. $11100\cdot10101=1+0+1=0$, $10110\cdot01110=0+0+1+1+0=0$.` },
      { q: R`(c) Syndrome (1,0)? Syndrome (1,1)?`, hints: [R`The circuit computes $s_1=x_1\oplus x_2\oplus x_3$, $s_2=x_3\oplus x_4\oplus x_5$.`],
        sol: R`(1,0): a bit flip on qubit 1 or 2 (it can't tell which, so it detects but can't correct). (1,1): qubit 3. (For completeness, (0,1) means qubit 4 or 5.)` }] },
    { n: 8, topic: 'qubits', topicLabel: 'Bloch sphere', lab: 'bloch', parts: [
      { q: R`(a) How to find the state for the point $\tfrac{1}{\sqrt3}(1,1,1)$.`, hints: [R`$M=p_x\sigma_x+p_y\sigma_y+p_z\sigma_z$ has eigenvalues ±1.`],
        sol: R`Form $M=\tfrac{1}{\sqrt3}(\sigma_x+\sigma_y+\sigma_z)=\tfrac{1}{\sqrt3}\begin{pmatrix}1&1-i\\1+i&-1\end{pmatrix}$. Its +1 eigenvector is the state: $\propto(1-i,\ \sqrt3-1)$, normalized. Equivalently $\theta=\arccos\tfrac1{\sqrt3}$, $\varphi=\pi/4$: $\cos\tfrac\theta2\ket0+e^{i\pi/4}\sin\tfrac\theta2\ket1\approx0.888\ket0+0.460e^{i\pi/4}\ket1$.` },
      { q: R`(b) Unitary for a 180° rotation about x? For 90° about z?`, hints: [R`$R_{\hat n}(\theta)=e^{-i\theta\hat n\cdot\vec\sigma/2}$.`],
        sol: R`180° about x: $\sigma_x$ (= $iR_x(\pi)$). 90° about z: $\begin{pmatrix}1&0\\0&i\end{pmatrix}=S$ (= $e^{i\pi/4}R_z(\pi/2)$).` }] },
  ];
  App.registerPage('final', { title: 'Practice Final Walkthrough', icon: '📝', nav: true, group: 'practice', order: 1, render(view, params) {
    view.appendChild(h(`<div><h1>Practice Final: guided walkthrough</h1>
      <p class="muted">For each part: write your attempt, open hints one at a time, reveal the solution, then rate yourself. The "Try it" buttons open a lab preloaded with that problem. Your notes and ratings are saved.</p>
      <div class="btn-row"><button class="btn small" id="exam">⏱ Exam mode (hide hints, 3h timer)</button><span id="timer" class="pill" style="display:none"></span></div>
      <div id="probs"></div></div>`));
    const box = $('#probs', view); let examMode = false, tId = null;
    const render = () => {
      box.innerHTML = FINAL.map(p => `<div class="card" id="p${p.n}"><h2 style="display:flex;align-items:center"><span class="problem-num">${p.n}</span>${esc(p.topicLabel)}</h2>
        <div class="btn-row"><a class="btn small" href="#/learn/${p.topic}">📘 Review notes</a>${p.lab ? `<a class="btn small" href="#/lab/${p.lab}">⚗ Try it in the lab</a>` : ''}</div>
        ${p.parts.map((pt, i) => { const key = `${p.n}.${i}`; const r = store.final[key]; return `<div class="step ${r === 'got' ? 'done' : ''}"><p>${pt.q}</p>
          <textarea data-note="${key}" placeholder="Your work…">${esc((store.final['note:' + key]) || '')}</textarea>
          ${examMode ? '' : pt.hints.map((hh, k) => `<details class="reveal"><summary>Hint ${k + 1}</summary>${hh}</details>`).join('')}
          <details class="reveal"><summary>Solution</summary>${pt.sol}</details>
          <div class="btn-row small">Rate yourself: <button class="btn small ${r === 'got' ? 'good' : ''}" data-r="${key}" data-v="got">✓ Got it</button><button class="btn small ${r === 'partial' ? 'on' : ''}" data-r="${key}" data-v="partial">~ Partially</button><button class="btn small ${r === 'missed' ? 'bad' : ''}" data-r="${key}" data-v="missed">✗ Missed</button></div></div>`; }).join('')}</div>`).join('');
      $$('[data-note]', box).forEach(t => t.oninput = () => { store.final['note:' + t.dataset.note] = t.value; save(); });
      $$('[data-r]', box).forEach(b => b.onclick = () => { store.final[b.dataset.r] = b.dataset.v; save(); render(); });
      math(box);
    };
    $('#exam', view).onclick = () => {
      examMode = !examMode; $('#exam', view).classList.toggle('on', examMode); const tm = $('#timer', view);
      if (examMode) { let s = 3 * 3600; tm.style.display = ''; tId = setInterval(() => { s--; tm.textContent = `⏱ ${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; if (s <= 0) clearInterval(tId); }, 1000); }
      else { clearInterval(tId); tm.style.display = 'none'; }
      render();
    };
    render();
    return () => clearInterval(tId);
  } });
  App.FINAL = FINAL;

  // ======================================================================
  // Problem generator
  // ======================================================================
  const fmt = x => Q.niceReal(x);
  const gens = {
    gateOrder() {
      const names = ['X', 'Y', 'Z', 'H', 'S', 'T']; const G = { X: Q.G.X, Y: Q.G.Y, Z: Q.G.Z, H: Q.G.H, S: Q.G.S, T: Q.G.T };
      let a, b; do { a = pick(names); b = pick(names); } while (a === b || (a + b === 'HT') || (a + b === 'TH'));
      const M = Q.mmul(G[a], G[b]); let P = Q.eye(2), m = 0; for (let k = 1; k <= 64; k++) { P = Q.mmul(P, M); if (Q.mclose(P, Q.eye(2))) { m = k; break; } }
      const tn = n => ({ X: '\\sigma_x', Y: '\\sigma_y', Z: '\\sigma_z' }[n] || n);
      return { topic: 'gates', title: 'Gate order', prompt: R`Find the smallest positive integer m with $(${tn(a)}${tn(b)})^m = I$ (exact equality, not up to phase).`, kind: 'num', answer: m,
        sol: `$${tn(a)}${tn(b)} = ${Q.texMat(M)}$. Compute powers (or find the Bloch rotation and remember $R(2\\pi)=-I$): the first identity power is <b>m = ${m}</b>.`, lab: `gates?seq=${a},${b}` };
    },
    qutritMeas() {
      const opts = [['1,0,0', R`\ket0`], ['1,1,0', R`\tfrac{1}{\sqrt2}(\ket0+\ket1)`], ['1,-1,0', R`\tfrac1{\sqrt2}(\ket0-\ket1)`], ['1,1,1', R`\tfrac{1}{\sqrt3}(\ket0+\ket1+\ket2)`], ['2,1,0', R`\tfrac1{\sqrt5}(2\ket0+\ket1)`], ['1,0,1', R`\tfrac{1}{\sqrt2}(\ket0+\ket2)`], ['1,1,-1', R`\tfrac{1}{\sqrt3}(\ket0+\ket1-\ket2)`], ['1,2,2', R`\tfrac13(\ket0+2\ket1+2\ket2)`]];
      const [v, t] = pick(opts); const psi = Q.normalize(Q.parseVec(v)); const s = psi.reduce((a, b) => Q.add(a, b), Q.c(0)); const p1 = Q.abs2(s) / 3;
      return { topic: 'measure', title: 'Qutrit measurement', prompt: R`Measure $${t}$ with $\Pi_1=\tfrac13\begin{pmatrix}1&1&1\\1&1&1\\1&1&1\end{pmatrix}$, $\Pi_2=I-\Pi_1$. What is the probability of outcome 1?`, kind: 'num', answer: p1,
        sol: `$p_1=|\\braket{u|\\psi}|^2$ with $\\ket u=\\tfrac{1}{\\sqrt3}(1,1,1)$, i.e. $\\tfrac13|\\text{sum of amplitudes}|^2 = ${fmt(p1)}$. Then $p_2 = ${fmt(1 - p1)}$.`, lab: 'measure' };
    },
    shorOrder() {
      const Ns = [15, 21, 33, 35, 39, 51, 55, 57, 65, 77, 85, 91]; let N, a; do { N = pick(Ns); a = 2 + rand(N - 3); } while (Q.gcd(a, N) !== 1);
      const r = Q.order(a, N); const half = r % 2 ? null : Q.modpow(a, r / 2, N);
      let tail = r % 2 ? 'r is odd, so this a fails.' : half === N - 1 ? `$a^{r/2}\\equiv-1$, so this a fails.` : `$a^{r/2}\\equiv${half}$, and $\\gcd(${half}\\pm1, ${N})$ = ${Q.gcd(half - 1, N)}, ${Q.gcd(half + 1, N)}.`;
      const orbit = [1]; while (orbit.length < r) orbit.push((orbit[orbit.length - 1] * a) % N);
      return { topic: 'shor', title: 'Order finding', prompt: R`Find the order r of a = ${a} modulo N = ${N}. Does this a yield a factorization?`, kind: 'num', answer: r,
        sol: `Orbit: ${orbit.join(', ')}, 1, so <b>r = ${r}</b>. ${tail}`, lab: `shor?N=${N}&a=${a}` };
    },
    pmBasis() {
      let c; do { c = [0, 0, 0, 0].map(() => rand(5) - 2); } while (c.every(x => x === 0));
      const v = Q.normalize(Q.vec(c)); const Jx = Q.mscale(Q.madd(Q.kron(Q.G.X, Q.G.I), Q.kron(Q.G.I, Q.G.X)), 0.5); const e = Q.inner(v, Q.apply(Jx, v)).re;
      const pm = Q.apply(Q.kron(Q.G.H, Q.G.H), v);
      return { topic: 'tensor', title: '± basis & ⟨Jx⟩', prompt: R`For $\ket\psi = ${Q.texKet(v, [2, 2])}$, compute $\langle J_x\rangle$ with $J_x=\tfrac12(\sigma_x\otimes I+I\otimes\sigma_x)$.`, kind: 'num', answer: e,
        sol: `In the ± basis: $\\ket\\psi = ${Q.texKet(pm, [2, 2], { labels: [['+', '-']] })}$. The eigenvalues are 1, 0, 0, −1 for ++, +−, −+, −−, so $\\langle J_x\\rangle = |c_{++}|^2-|c_{--}|^2 = ${fmt(e)}$.` };
    },
    circuitClassical() {
      const n = 3, ops = []; for (let k = 0; k < 4; k++) { const t = rand(3); if (rand(3) === 0) ops.push({ g: 'X', t }); else { let c; do { c = rand(3); } while (c === t); ops.push({ g: 'CNOT', c, t }); } }
      const x = Array.from({ length: n }, () => rand(2)); let y = x.slice(); for (const o of ops) { if (o.g === 'X') y[o.t] ^= 1; else if (y[o.c]) y[o.t] ^= 1; }
      const desc = ops.map(o => o.g === 'X' ? `X on wire ${o.t + 1}` : `CNOT ${o.c + 1}→${o.t + 1}`).join(', then ');
      return { topic: 'circuits', title: 'Reversible circuit', prompt: R`Input $\ket{${x.join('')}}$ to the circuit: ${desc}. What is the output basis state? (answer as 3 bits)`, kind: 'str', answer: y.join(''), sol: `Track bits: output <b>${y.join('')}</b>.` };
    },
    cssSyn() {
      const useSteane = rand(2); const checks = useSteane ? ['0001111', '0110011', '1010101'] : ['11100', '00111']; const n = checks[0].length; const q = rand(n);
      const s = checks.map(r => r[q]).join('');
      return { topic: 'qec', title: 'CSS syndrome', prompt: useSteane ? R`Steane code: a bit flip hits qubit ${q + 1}. Using the checks 0001111, 0110011, 1010101, what syndrome is measured? (3 bits)` : R`Practice-final [5,1,2] code with checks $s_1=x_1\oplus x_2\oplus x_3$, $s_2=x_3\oplus x_4\oplus x_5$: a bit flip hits qubit ${q + 1}. Syndrome? (2 bits)`, kind: 'str', answer: s,
        sol: `The syndrome is column ${q + 1} of the check matrix: <b>${s}</b>.${useSteane ? ` Read in binary that's ${parseInt(s, 2)}, the error position.` : ''}`, lab: `css?preset=${useSteane ? 'steane' : 'pf7'}` };
    },
    bloch() {
      const th = pick([0, 30, 45, 60, 90, 120, 135, 150, 180]), ph = pick([0, 45, 90, 180, 270]);
      const p0 = Math.cos(th * Math.PI / 360) ** 2; const z = Math.cos(th * Math.PI / 180);
      return { topic: 'qubits', title: 'Bloch probabilities', prompt: R`A qubit has Bloch polar angle θ = ${th}° and azimuth φ = ${ph}°. What is the probability of measuring $\ket0$?`, kind: 'num', answer: p0, sol: `$P(0)=\\cos^2(\\theta/2)=\\tfrac{1+\\cos\\theta}{2} = ${fmt(p0)}$ (z = ${fmt(z)}). φ doesn't matter.` };
    },
    qutritTele() {
      const m = rand(3), n = rand(3); const corr = []; if (n) corr.push(n === 1 ? 'T^{-1}' : 'T^{-2}=T'); if (m) corr.push(m === 1 ? 'R^{-1}' : 'R^{-2}=R');
      const choices = shuffle([[n, m], [m, n], [(3 - n) % 3, m], [n, (3 - m) % 3]].filter((c, i, arr) => arr.findIndex(d => d[0] === c[0] && d[1] === c[1]) === i));
      return { topic: 'teleport', title: 'Qutrit teleportation', prompt: R`Qutrit teleportation (SUM† then F, as in lecture style). Alice measures m = ${m}, n = ${n}. Bob's state is $T^aR^b\ket\psi$. Which (a, b)?`, kind: 'mc', choices: choices.map(([a, b]) => `a = ${a}, b = ${b}`), answer: choices.findIndex(([a, b]) => a === n && b === m),
        sol: `Bob holds $T^nR^m\\ket\\psi = T^{${n}}R^{${m}}\\ket\\psi$. He corrects with ${corr.length ? corr.map(c => `$${c}$`).join(' then ') : 'nothing'}.`, lab: 'qutrit' };
    },
    grover() { const n = pick([4, 6, 8, 10, 12, 16, 20]), M = pick([1, 1, 2, 4]); const N = 2 ** n; const th = 2 * Math.asin(Math.sqrt(M / N)); const k = Math.round(Math.PI / (2 * th) - 0.5);
      return { topic: 'grover', title: 'Grover iterations', prompt: R`N = $2^{${n}}$ items, M = ${M} marked. How many Grover iterations maximize success? (nearest integer)`, kind: 'num', answer: k, tol: 0.5, sol: `$\\sin(\\theta/2)=\\sqrt{M/N}$, $k\\approx\\tfrac{\\pi}{2\\theta}-\\tfrac12\\approx\\tfrac\\pi4\\sqrt{N/M}$ = <b>${k}</b>.`, lab: 'grover' }; },
    contfrac() {
      const pairs = [[21, 6], [15, 4], [33, 10], [35, 12], [91, 12], [55, 20], [85, 16]]; const [N, r] = pick(pairs); let s; do { s = 1 + rand(r - 1); } while (Q.gcd(s, r) !== 1);
      const L = Math.ceil(Math.log2(N)), t = 2 * L + 1, T = 2 ** t; const m = Math.round(s / r * T);
      const conv = Q.convergents(Q.contFrac(m, T)); let best = conv.filter(([, q]) => q < N).pop();
      return { topic: 'shor', title: 'Continued fractions', prompt: R`Factoring N = ${N} with t = ${t} counting qubits, you measure m = ${m} (out of $2^{${t}}$ = ${T}). What period r does continued fractions suggest?`, kind: 'num', answer: best[1],
        sol: `$${m}/${T}$ has convergents ${conv.map(([p, q]) => `$\\tfrac{${p}}{${q}}$`).join(', ')}. The last one with denominator < ${N} is $\\tfrac{${best[0]}}{${best[1]}}$, so r = <b>${best[1]}</b>.`, lab: `shor?N=${N}` };
    },
    purity() {
      const opts = [[[1, 0, 0, 1], 'Bell'], [[1, 1, 0, 1], ''], [[2, 0, 0, 1], ''], [[1, 1, 1, 1], ''], [[3, 0, 0, 1], ''], [[1, 2, 0, 0], ''], [[2, 1, 1, 0], '']];
      const [c] = pick(opts); const v = Q.normalize(Q.vec(c)); const rA = Q.ptrace(Q.outer(v, v), [2, 2], [0]); const p = Q.trace(Q.mmul(rA, rA)).re;
      return { topic: 'density', title: 'Partial trace & purity', prompt: R`For $\ket\psi=${Q.texKet(v, [2, 2])}$, compute $\Tr(\rho_A^2)$ where $\rho_A=\Tr_B\ket\psi\bra\psi$.`, kind: 'num', answer: p,
        sol: `$\\rho_A = CC^\\dagger = ${Q.texMat(rA)}$, so $\\Tr\\rho_A^2 = ${fmt(p)}$ ${Math.abs(p - 1) < 1e-9 ? '(pure, so it is a product state)' : '(< 1, so it is entangled)'}.`, lab: 'density' };
    },
    dj() { const n = pick([2, 3, 4]), N = 2 ** n; const s = rand(N + 1); const r = N - s; const p = ((r - s) / N) ** 2;
      return { topic: 'oracle', title: 'Deutsch–Jozsa', prompt: R`f on n = ${n} bits has ${r} zeros and ${s} ones. What is the probability that Deutsch–Jozsa outputs $0^n$?`, kind: 'num', answer: p, sol: `$\\left(\\tfrac{r-s}{2^n}\\right)^2 = \\left(\\tfrac{${r - s}}{${N}}\\right)^2 = ${fmt(p)}$.`, lab: 'oracle' }; },
    phaseEst() { const t = pick([3, 4, 5]), T = 2 ** t; const j = 1 + rand(T - 1); const phi = j / T;
      return { topic: 'qft', title: 'Phase estimation', prompt: R`Phase estimation with t = ${t} qubits on an eigenvector with eigenvalue $e^{2\pi i\cdot ${fmt(phi)}}$. Which m is measured (and with what probability)? Enter m.`, kind: 'num', answer: j, sol: `$\\varphi\\cdot2^t = ${j}$ is an integer, so m = <b>${j}</b> with probability 1.`, lab: 'qft' }; },
  };
  const GEN_LABELS = { gateOrder: 'Gate orders', qutritMeas: 'Qutrit measurement', shorOrder: 'Order finding', pmBasis: '± basis / ⟨Jx⟩', circuitClassical: 'Reversible circuits', cssSyn: 'CSS syndromes', bloch: 'Bloch sphere', qutritTele: 'Qutrit teleportation', grover: 'Grover', contfrac: 'Continued fractions', purity: 'Partial trace', dj: 'Deutsch–Jozsa', phaseEst: 'Phase estimation' };
  App.registerPage('gen', { title: 'Problem Generator', icon: '🎲', nav: true, group: 'practice', order: 2, render(view) {
    let streak = 0;
    view.appendChild(h(`<div><h1>Problem generator</h1><p class="muted">Unlimited randomized exam-style problems with auto-checked answers. Number answers accept expressions like <code>2/3</code>, <code>1/sqrt(2)</code>, <code>0.25</code>.</p>
      <div class="card"><div class="btn-row"><b>Types:</b>${Object.entries(GEN_LABELS).map(([k, l]) => `<label class="inline"><input type="checkbox" data-k="${k}" checked> ${esc(l)}</label>`).join(' ')}</div>
      <div class="btn-row"><button class="btn primary" id="new">New problem ▸</button><span class="pill" id="streak">Streak: 0</span><span class="small muted" id="tot"></span></div></div>
      <div class="card" id="prob"></div></div>`));
    const show = () => {
      const ks = $$('[data-k]', view).filter(c => c.checked).map(c => c.dataset.k); if (!ks.length) return;
      const k = pick(ks); const P = gens[k](); const box = $('#prob', view);
      box.innerHTML = `<div class="muted small">${esc(GEN_LABELS[k])} · <a href="#/learn/${P.topic}">notes</a>${P.lab ? ` · <a href="#/lab/${P.lab}">lab</a>` : ''}</div><h3>${esc(P.title)}</h3><p>${P.prompt}</p>
        ${P.kind === 'mc' ? P.choices.map((c, i) => `<button class="choice" data-i="${i}">${c}</button>`).join('') : `<div class="btn-row"><input type="text" id="ans" placeholder="your answer" style="width:200px"><button class="btn primary" id="chk">Check</button><button class="btn small" id="give">Show solution</button></div>`}
        <div id="fb" class="feedback"></div>`;
      const finish = ok => { store.gen.tried++; if (ok) store.gen.correct++; save(); streak = ok ? streak + 1 : 0; $('#streak', view).textContent = `Streak: ${streak}${streak >= 5 ? ' 🔥' : ''}`; $('#tot', view).textContent = `${store.gen.correct}/${store.gen.tried} correct all-time`; $('#fb', box).innerHTML = `<p class="${ok ? 'ok' : 'no'}">${ok ? '✓ Correct!' : '✗ Not quite.'}</p><div class="callout ${ok ? 'good' : ''}">${P.sol}</div>`; math($('#fb', box)); };
      if (P.kind === 'mc') $$('[data-i]', box).forEach(b => b.onclick = () => { const ok = +b.dataset.i === P.answer; b.classList.add(ok ? 'right' : 'wrong'); $$('[data-i]', box)[P.answer].classList.add('right'); finish(ok); });
      else {
        const check = () => { const v = $('#ans', box).value.trim(); let ok; if (P.kind === 'str') ok = v.replace(/\s/g, '') === P.answer; else ok = App.checkExpr(v, P.answer, P.tol || 2e-3); finish(ok); };
        $('#chk', box).onclick = check; $('#ans', box).onkeydown = e => { if (e.key === 'Enter') check(); };
        $('#give', box).onclick = () => { streak = 0; $('#streak', view).textContent = 'Streak: 0'; $('#fb', box).innerHTML = `<div class="callout">${P.sol}<p class="small">Answer: <b>${typeof P.answer === 'number' ? esc(Q.niceReal(P.answer)) : esc(P.answer)}</b></p></div>`; math($('#fb', box)); };
      }
      math(box);
    };
    $('#new', view).onclick = show; show();
  } });

  // ======================================================================
  // Quiz
  // ======================================================================
  App.registerPage('quiz', { title: 'Quiz', icon: '❓', nav: true, group: 'practice', order: 3, render(view, params) {
    const topics = [...new Set(App.data.quiz.map(q => q[0]))];
    view.appendChild(h(`<div><h1>Concept quiz</h1><div class="card"><div class="btn-row">Topic: <select id="tp"><option value="all">All topics (${App.data.quiz.length})</option>${topics.map(t => `<option value="${t}" ${params.topic === t ? 'selected' : ''}>${esc((App.topic(t) || {}).short || t)}</option>`).join('')}</select>
      Questions: <select id="nq"><option>10</option><option>20</option><option value="999">all</option></select><button class="btn primary" id="start">Start</button></div></div><div id="qz"></div></div>`));
    const start = () => {
      const tp = $('#tp', view).value; let qs = App.data.quiz.filter(q => tp === 'all' || q[0] === tp); qs = shuffle(qs).slice(0, +$('#nq', view).value);
      let i = 0, score = 0; const box = $('#qz', view);
      const next = () => {
        if (i >= qs.length) { box.innerHTML = `<div class="card"><h2>Score: ${score}/${qs.length}</h2><button class="btn primary" id="again">Again</button></div>`; $('#again', box).onclick = start; return; }
        const [topic, q, choices, ans, expl] = qs[i]; const order = shuffle(choices.map((c, k) => k));
        box.innerHTML = `<div class="card"><div class="muted small">Question ${i + 1}/${qs.length} · ${esc((App.topic(topic) || {}).short || topic)} · score ${score}</div><h3>${q}</h3>${order.map(k => `<button class="choice" data-k="${k}">${choices[k]}</button>`).join('')}<div id="ex"></div></div>`;
        $$('[data-k]', box).forEach(b => b.onclick = () => {
          if (box.dataset.locked === '1') return; box.dataset.locked = '1';
          const ok = +b.dataset.k === ans; if (ok) score++;
          store.quiz.answered++; if (ok) store.quiz.correct++; store.quiz.byTopic[topic] = store.quiz.byTopic[topic] || { n: 0, c: 0 }; store.quiz.byTopic[topic].n++; if (ok) store.quiz.byTopic[topic].c++; save();
          $$('[data-k]', box).forEach(x => { if (+x.dataset.k === ans) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
          $('#ex', box).innerHTML = `<div class="callout ${ok ? 'good' : 'bad'}">${ok ? '✓' : '✗'} ${expl} <a href="#/learn/${topic}">Review →</a></div><button class="btn primary" id="nx">Next ▸</button>`;
          $('#nx', box).onclick = () => { i++; box.dataset.locked = '0'; next(); }; math($('#ex', box));
        });
        math(box);
      };
      box.dataset.locked = '0'; next();
    };
    $('#start', view).onclick = start; start();
  } });

  // ======================================================================
  // Flashcards (Leitner boxes)
  // ======================================================================
  App.registerPage('cards', { title: 'Flashcards', icon: '🃏', nav: true, group: 'practice', order: 4, render(view) {
    const topics = [...new Set(App.data.cards.map(c => c[0]))];
    view.appendChild(h(`<div><h1>Flashcards</h1><p class="muted">Spaced repetition: cards you know move up a box and come back less often. Keys: <kbd>Space</kbd> flip, <kbd>1</kbd> again, <kbd>2</kbd> good, <kbd>3</kbd> easy.</p>
      <div class="card"><div class="btn-row">Deck: <select id="tp"><option value="all">All (${App.data.cards.length})</option>${topics.map(t => `<option value="${t}">${esc((App.topic(t) || {}).short || t)}</option>`).join('')}</select><span id="stat" class="small muted"></span></div></div>
      <div class="flash" id="fc"><div class="flash-inner"><div class="flash-face"><span class="lbl">Prompt</span><div id="front" style="font-size:1.15rem"></div></div><div class="flash-face flash-back"><span class="lbl">Answer</span><div id="back" style="font-size:1.1rem"></div></div></div></div>
      <div class="btn-row" style="justify-content:center"><button class="btn" id="flip">Flip</button><button class="btn bad" data-g="0">Again (1)</button><button class="btn" data-g="1">Good (2)</button><button class="btn good" data-g="2">Easy (3)</button></div></div>`));
    let deck = [], cur = null, turn = 0;
    const id = c => App.data.cards.indexOf(c);
    const build = () => { const tp = $('#tp', view).value; deck = App.data.cards.filter(c => tp === 'all' || c[0] === tp); next(); };
    const next = () => {
      turn++; const due = deck.filter(c => { const s = store.cards[id(c)]; return !s || s.due <= turn; });
      const pool = due.length ? due : deck; cur = pool.slice().sort((a, b) => ((store.cards[id(a)] || {}).box || 0) - ((store.cards[id(b)] || {}).box || 0) || Math.random() - 0.5)[rand(Math.min(3, pool.length))];
      $('#fc', view).classList.remove('flipped'); $('#front', view).innerHTML = cur[1]; $('#back', view).innerHTML = cur[2]; math($('#fc', view));
      const known = deck.filter(c => (store.cards[id(c)] || {}).box >= 3).length; $('#stat', view).textContent = `${known}/${deck.length} mastered · box ${(store.cards[id(cur)] || {}).box || 0}`;
    };
    const grade = g => { const s = store.cards[id(cur)] || { box: 0, due: 0 }; s.box = g === 0 ? 0 : Math.min(5, s.box + g); s.due = turn + [1, 3, 6, 12, 25, 50][s.box]; store.cards[id(cur)] = s; save(); next(); };
    $('#fc', view).onclick = () => $('#fc', view).classList.toggle('flipped'); $('#flip', view).onclick = () => $('#fc', view).classList.toggle('flipped');
    $$('[data-g]', view).forEach(b => b.onclick = () => grade(+b.dataset.g)); $('#tp', view).onchange = build;
    const onKey = e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return; if (e.key === ' ') { e.preventDefault(); $('#fc', view).classList.toggle('flipped'); } if (['1', '2', '3'].includes(e.key)) grade(+e.key - 1); };
    document.addEventListener('keydown', onKey); build();
    return () => document.removeEventListener('keydown', onKey);
  } });

  // ======================================================================
  // Formula sheet
  // ======================================================================
  App.registerPage('sheet', { title: 'Formula Sheet', icon: '📄', nav: true, group: 'ref', order: 5, render(view) {
    view.appendChild(h(R`<div class="sheet"><div class="btn-row no-print"><button class="btn" onclick="window.print()">🖨 Print</button></div><h1>18.435 Final: formula sheet</h1><div class="sheet-grid">
      <div class="card"><h3>States & Bloch</h3><p>$\cos\tfrac\theta2\ket0+e^{i\varphi}\sin\tfrac\theta2\ket1$. $\ket\pm$ = ±x, $\ket{\pm i}$ = ±y. $\rho=\tfrac12(I+\vec r\cdot\vec\sigma)$. $P(+\hat n)=\tfrac{1+\vec r\cdot\hat n}2$. Point → state: +1 eigenvector of $\vec p\cdot\vec\sigma$.</p></div>
      <div class="card"><h3>Gates</h3><p>$R_{\hat n}(\theta)=\cos\tfrac\theta2I-i\sin\tfrac\theta2\hat n\cdot\vec\sigma$. $R(\pi)=-i\sigma$. $HXH=Z$, $HYH=-Y$. $XY=iZ$. $\sigma_xH=R_y(\pi/2)$, order 8. S = 90°z, T = 45°z. $(H\otimes H)\mathrm{CNOT}(H\otimes H)$ = reversed CNOT. Kickback: $\mathrm{CNOT}\ket x\ket-=(-1)^x\ket x\ket-$.</p></div>
      <div class="card"><h3>Measurement</h3><p>$p_k=\bra\psi\Pi_k\ket\psi=\Tr\Pi_k\rho$; post $\Pi_k\ket\psi/\sqrt{p_k}$, $\Pi_k\rho\Pi_k/p_k$. $\langle M\rangle=\Tr M\rho$. $M=\sum\lambda\Pi_\lambda$.</p></div>
      <div class="card"><h3>Density matrices</h3><p>Hermitian, PSD, trace 1. Pure iff $\Tr\rho^2=1$. $\Tr_A\begin{pmatrix}P&Q\\R&S\end{pmatrix}=P+S$, $\Tr_B=(\Tr\text{ of blocks})$. $\rho_A=CC^\dagger$. Same ρ ⇒ indistinguishable. Fidelity $\Tr\sqrt{\sqrt\rho\sigma\sqrt\rho}$.</p></div>
      <div class="card"><h3>Teleportation</h3><p>$\ket\psi\ket{\Phi^+}\to\tfrac12\sum\ket{ab}X^bZ^a\ket\psi$ (CNOT, H). Bob: $X^b$ then $Z^a$. Superdense: $Z^aX^b$ on Alice's half.</p><p><b>Qutrit:</b> $T\ket j=\ket{j+1}$, $R\ket j=\omega^j\ket j$, $F\ket j=\tfrac1{\sqrt3}\sum\omega^{jk}\ket k$. $RT=\omega TR$, $FT=RF$, $FR=T^{-1}F$, $F^2=P$. SUM†, then F, gives $\tfrac13\sum\ket{mn}T^nR^m\ket\psi$; Bob applies $T^{-n}$, $R^{-m}$.</p></div>
      <div class="card"><h3>Nonlocality</h3><p>GHZ: XXX = +1, XYY = YXY = YYX = −1; classical 3/4, quantum 1. CHSH: 3/4 vs $\cos^2\tfrac\pi8$.</p></div>
      <div class="card"><h3>Oracles</h3><p>$H^{\otimes n}\ket x=2^{-n/2}\sum(-1)^{x\cdot y}\ket y$. DJ: $P(0^n)=((r-s)/2^n)^2$. BV: outputs s. Simon: $y\cdot c=0$, n−1 independent samples, Gaussian elimination; $O(n)$ vs $2^{n/2}$.</p></div>
      <div class="card"><h3>QFT / phase estimation</h3><p>$\ket j\to\tfrac1{\sqrt N}\sum e^{2\pi ijk/N}\ket k$, $O(n^2)$ gates. PE: $\ket+^{\otimes t}$, controlled-$U^{2^k}$, QFT$^{-1}$; exact if $\varphi2^t\in\mathbb Z$, else ≥ 4/π².</p></div>
      <div class="card"><h3>Shor</h3><p>$\ket{u_s}=\tfrac1{\sqrt r}\sum e^{-2\pi isk/r}\ket{a^k}$, eigenvalue $e^{2\pi is/r}$; $\ket1=\tfrac1{\sqrt r}\sum\ket{u_s}$. $t\approx2L$; $|x-p/q|<\tfrac1{2q^2}$ ⇒ convergent. Factors $\gcd(a^{r/2}\pm1,N)$ if r is even and $a^{r/2}\ne-1$. P(success) ≥ 1/2. Fails on $p^k$. Cost $O(L^3)$.</p></div>
      <div class="card"><h3>Discrete log</h3><p>PE of $U_g$ on $\ket1$ gives k; PE of $U_h$ on the same $\ket{v_k}$ gives kx; $x=k^{-1}kx$ mod P−1.</p></div>
      <div class="card"><h3>Grover</h3><p>$\sin\tfrac\theta2=\sqrt{M/N}$; $G^k$: amplitude $\sin\tfrac{(2k+1)\theta}2$; $k\approx\tfrac\pi4\sqrt{N/M}$. Diffusion: $a\to2\bar a-a$. Lower bound $\Omega(\sqrt N)$: $D_k\le4k^2$ vs $2N-2\sqrt N$.</p></div>
      <div class="card"><h3>Hamiltonian simulation</h3><p>$e^{-iHt}$. Trotter-1: $O(t^2/L)$. Symmetric: $O(t^3/L^2)$. $e^{-i\theta ZZZ}$: CNOT parity, $R_z(2\theta)$, uncompute.</p></div>
      <div class="card"><h3>QEC</h3><p>d corrects $\lfloor\tfrac{d-1}2\rfloor$. Shor code $(\ket{000}\pm\ket{111})^{\otimes3}$. Correct X, Z ⇒ correct all. CSS: $\ket{x+C_2}=|C_2|^{-1/2}\sum_{c\in C_2}\ket{x+c}$, k = dim C₁ − dim C₂; bit flips via $C_1$ (checks $C_1^\perp$), phase flips via $C_2^\perp$ (checks $C_2$). Steane = CSS(Ham, Ham⊥).</p></div>
      <div class="card"><h3>BB84</h3><p>Random bits and bases → sift (1/2) → test → reconcile ($a+c$, $c\in C_1$) → amplify (coset of $C_2$). Intercept-resend: 25%.</p></div>
      <div class="card"><h3>Reversible circuits</h3><p>CNOT/NOT/SWAP give only affine maps. Toffoli and Fredkin are universal. Compute–copy–uncompute.</p></div>
    </div></div>`));
  } });
})();
