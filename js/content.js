/* content.js — unit notes for every lecture (complexity theory omitted per exam scope) */
(function () {
  'use strict';
  const T = App.registerTopic;
  const R = String.raw;

  T({ id: 'qubits', short: '1 · Qubits & Bloch sphere', title: 'Superposition, Qubits & the Bloch Sphere', lectures: 'Lectures 1–3', labs: ['bloch', 'gates'],
    html: R`
<div class="card"><h2>Superposition principle</h2>
<p>If $\ket A,\ket B$ are perfectly distinguishable states, then $\alpha\ket A+\beta\ket B$ with $|\alpha|^2+|\beta|^2=1$ is a valid state. Measuring it gives A with probability $|\alpha|^2$. So states are <b>unit vectors in a complex vector space</b>, and <b>orthogonal ⇔ perfectly distinguishable</b>. A global phase $e^{i\theta}\ket\psi$ is physically unobservable.</p>
<p>Bras are conjugate transposes: if $\ket v = \tfrac{1}{\sqrt2}\ket0+\tfrac{i}{\sqrt2}\ket1$ then $\bra v = (\tfrac1{\sqrt2}, -\tfrac{i}{\sqrt2})$.</p></div>

<div class="card"><h2>Standard states (Shor's conventions)</h2>
<table class="tbl"><tr><th>State</th><th>Vector</th><th>Bloch point</th><th>Photon</th></tr>
<tr><td>$\ket0$</td><td>$(1,0)$</td><td>$+z$ (north pole)</td><td>horizontal ↔</td></tr>
<tr><td>$\ket1$</td><td>$(0,1)$</td><td>$-z$</td><td>vertical ↕</td></tr>
<tr><td>$\ket\pm=\tfrac1{\sqrt2}(\ket0\pm\ket1)$</td><td></td><td>$\pm x$</td><td>diagonal ±45°</td></tr>
<tr><td>$\ket{\pm i}=\tfrac1{\sqrt2}(\ket0\pm i\ket1)$</td><td></td><td>$\pm y$ (Shor calls $+y$ "in")</td><td>circular</td></tr></table>
<p><b>General point:</b> $\ket\psi=\cos\tfrac\theta2\ket0+e^{i\varphi}\sin\tfrac\theta2\ket1 \leftrightarrow (\sin\theta\cos\varphi,\ \sin\theta\sin\varphi,\ \cos\theta)$. Angles on the sphere are <b>double</b> the angles in Hilbert space: orthogonal states are <b>antipodal</b>.</p>
<p>Measuring along axis $\hat n$: $P(+\hat n)=\tfrac{1+\vec r\cdot\hat n}{2}=\cos^2(\gamma/2)$, where γ is the angle between the Bloch vectors.</p></div>

<div class="card"><h2>Unitary evolution</h2>
<p>Isolated systems evolve by unitaries ($U^\dagger U=I$), which arise from the Schrödinger equation $i\hbar\tfrac{d}{dt}\ket\psi=H\ket\psi$, giving $\ket{\psi(t)}=e^{-iHt/\hbar}\ket{\psi(0)}$. Unitary ⇔ columns orthonormal ⇔ rows orthonormal ⇔ preserves inner products.</p>
<p>Pauli matrices: $\sigma_x=\begin{pmatrix}0&1\\1&0\end{pmatrix}$, $\sigma_y=\begin{pmatrix}0&-i\\i&0\end{pmatrix}$, $\sigma_z=\begin{pmatrix}1&0\\0&-1\end{pmatrix}$. Each is a 180° rotation about its axis. They satisfy $\sigma_a^2=I$, $\sigma_x\sigma_y=i\sigma_z$ (cyclic), and they anticommute.</p>
<p><b>Rotations:</b> $R_{\hat n}(\theta)=e^{-i\theta\,\hat n\cdot\vec\sigma/2}=\cos\tfrac\theta2 I - i\sin\tfrac\theta2\,(\hat n\cdot\vec\sigma)$ rotates the sphere by θ about $\hat n$. The proof is Taylor expansion with $(\hat n\cdot\vec\sigma)^2=I$.</p>
$$R_x(\theta)=\begin{pmatrix}\cos\frac\theta2&-i\sin\frac\theta2\\-i\sin\frac\theta2&\cos\frac\theta2\end{pmatrix},\ R_y(\theta)=\begin{pmatrix}\cos\frac\theta2&-\sin\frac\theta2\\\sin\frac\theta2&\cos\frac\theta2\end{pmatrix},\ R_z(\theta)=\begin{pmatrix}e^{-i\theta/2}&0\\0&e^{i\theta/2}\end{pmatrix}$$
<p>$R_a(\pi)=-i\sigma_a$, so it equals the Pauli up to a global phase. Note $R(2\pi)=-I$: matrices have "period 4π". Any one-qubit unitary is $e^{i\alpha}R_z(\theta_3)R_y(\theta_2)R_z(\theta_1)$.</p>
<p>Useful gates: $H$ = 180° about $(x+z)/\sqrt2$ (swaps x↔z, flips y). $S=\mathrm{diag}(1,i)$ = 90° about z. $T=\mathrm{diag}(1,e^{i\pi/4})$ = 45° about z.</p></div>

<div class="card"><h2>Bloch point → state (Practice Final #8a)</h2>
<ol><li>Form $M_p=p_x\sigma_x+p_y\sigma_y+p_z\sigma_z=\begin{pmatrix}p_z&p_x-ip_y\\p_x+ip_y&-p_z\end{pmatrix}$.</li>
<li>$M_p^2=(p_x^2+p_y^2+p_z^2)I=I$ (cross terms cancel by anticommutation) and $\Tr M_p=0$, so the eigenvalues are $+1,-1$.</li>
<li>The state is the <b>+1 eigenvector</b>: $\vec v\propto(p_x-ip_y,\ 1-p_z)$, then normalize. (The −1 eigenvector is the antipode.)</li></ol>
<p>Equivalently, $\cos\theta=p_z$ and $\tan\varphi=p_y/p_x$. For $\tfrac{1}{\sqrt3}(1,1,1)$: $\theta=\arccos(1/\sqrt3)\approx54.7°$, $\varphi=45°$, $\ket\psi=\cos(27.4°)\ket0+e^{i\pi/4}\sin(27.4°)\ket1\approx0.888\ket0+0.460e^{i\pi/4}\ket1$.</p>
<p><b>Practice Final #8b:</b> 180° about x is $\sigma_x$ (= $-iR_x(\pi)$). 90° about z is $S=\mathrm{diag}(1,i)$ (= $e^{i\pi/4}R_z(\pi/2)$).</p></div>

<div class="card"><h2>Polarization filters (Pset 1)</h2>
<p>A filter at angle θ projects onto $\cos\theta\ket0+\sin\theta\ket1$; passage probability is $\cos^2(\Delta\theta)$. Crossed filters (0°, 90°) pass nothing. Insert a 45° filter: $\tfrac12\cdot\tfrac12\cdot\tfrac12$ of unpolarized light passes, i.e. 1/8 overall (1/4 of the light that got through the first filter). With 30° then 60° between them: $\cos^2 30°\cdot\cos^2 30°\cdot\cos^230° = (3/4)^3$ of the light polarized by the first filter.</p></div>`,
    check: [
      [R`Which Bloch point is $\tfrac{1}{\sqrt2}(\ket0 - i\ket1)$?`, R`$-y$. Here $\varphi=-\pi/2$ and $\theta=\pi/2$.`],
      [R`What does $H$ do to the Bloch sphere?`, R`It rotates by 180° about the axis $(1,0,1)/\sqrt2$, so $x\leftrightarrow z$ and $y\to-y$.`],
      [R`Compute $R_z(\pi/2)$ and relate it to S.`, R`$\mathrm{diag}(e^{-i\pi/4},e^{i\pi/4})=e^{-i\pi/4}\mathrm{diag}(1,i)=e^{-i\pi/4}S$.`],
      [R`Why can't a unitary reflect the Bloch sphere (Pset 2 #1)?`, R`Unitaries act as rotations: $SU(2)\to SO(3)$ gives proper rotations (determinant +1). A reflection has determinant −1. Concretely, fixing $x$ and $y$ forces $U\propto I$ (or $U \propto \sigma_z$-type phases), which would also fix $z$.`],
    ] });

  T({ id: 'measure', short: '2 · Measurement', title: 'Quantum Measurement & Observables', lectures: 'Lecture 4 · Psets 1, 3', labs: ['measure'],
    html: R`
<div class="card"><h2>Von Neumann (basis) measurement</h2>
<p>Given an orthonormal basis $\{\ket{v_i}\}$: outcome $i$ has probability $|\braket{v_i|\psi}|^2$ and the state becomes $\ket{v_i}$. Completeness: $\sum_i\ket{v_i}\bra{v_i}=I$.</p>
<p>Example: $\tfrac45\ket0+\tfrac35\ket1$ in the $\pm$ basis gives $P(+)=\tfrac12(\tfrac45+\tfrac35)^2=\tfrac{49}{50}$ and $P(-)=\tfrac1{50}$.</p></div>
<div class="card"><h2>Projective measurement (subspaces)</h2>
<p>Projectors $\Pi_k$ with $\Pi_k^2=\Pi_k=\Pi_k^\dagger$, $\Pi_j\Pi_k=0$ for $j\ne k$, and $\sum\Pi_k=I$:</p>
$$p_k=\bra\psi\Pi_k\ket\psi=\|\Pi_k\ket\psi\|^2,\qquad \ket{\psi}\mapsto\frac{\Pi_k\ket\psi}{\sqrt{p_k}}.$$
<p>To find an orthonormal basis of the subspace for $\Pi$: its rank = trace = dimension; take its columns (they span the range) and Gram–Schmidt them. For $\Pi_1=\tfrac13 J$ (all ones), the range is $\ket u=\tfrac1{\sqrt3}(1,1,1)$. Then $\Pi_2=I-\Pi_1$ is the 2-dimensional complement, with basis e.g. $\tfrac1{\sqrt2}(1,-1,0),\ \tfrac1{\sqrt6}(1,1,-2)$, or the Fourier vectors $\tfrac1{\sqrt3}(1,\omega,\omega^2),\ \tfrac1{\sqrt3}(1,\omega^2,\omega)$.</p></div>
<div class="card"><h2>Observables</h2>
<p>An observable is a Hermitian $M=\sum_\lambda\lambda\,\Pi_\lambda$ (spectral decomposition; eigenvalues are real). Measuring M is the projective measurement $\{\Pi_\lambda\}$, and the outcome is the eigenvalue. <b>Repeated eigenvalues ⇒ higher-rank projectors</b> (Pset 3 #5).</p>
$$\langle M\rangle=\sum_\lambda\lambda\,p_\lambda=\bra\psi M\ket\psi\quad(\text{or } \Tr(M\rho)).$$
<p>Example: $M=\begin{pmatrix}2&1\\1&2\end{pmatrix}=3\ket+\bra++1\ket-\bra-$. For $\tfrac35\ket0+\tfrac45\ket1$: $\langle M\rangle=\tfrac{74}{25}$.</p>
<p>Joint observables: product of values $M_A\otimes M_B$; sum of values $M_A\otimes I+I\otimes M_B$. E.g. $J_x=\tfrac12(\sigma_x\otimes I+I\otimes\sigma_x)$ has eigenvalues $1$ ($\ket{++}$), $0$ ($\ket{+-},\ket{-+}$), $-1$ ($\ket{--}$).</p></div>
<div class="card"><h2>Worked: Practice Final #2</h2>
<p>(b) $\ket\psi=\tfrac{1}{\sqrt2}(\ket0+\ket1)$. Then $\braket{u|\psi}=\tfrac{2}{\sqrt6}$, so $p_1=\tfrac23$ with post-state $\tfrac1{\sqrt3}(\ket0+\ket1+\ket2)$. And $p_2=\tfrac13$ with $\Pi_2\ket\psi=\tfrac{1}{3\sqrt2}(1,1,-2)$, normalized to $\tfrac1{\sqrt6}(\ket0+\ket1-2\ket2)$.</p>
<p>(c) $p_k=\Tr(\Pi_k\rho)$: $\Tr(\Pi_1\rho)=\tfrac13(\text{sum of all entries of }\rho)=\tfrac13\cdot\tfrac32=\tfrac12$, so $p_2=\tfrac12$. Post-states: $\Pi_1\rho\Pi_1/p_1=\ket u\bra u=\tfrac13J$, and $\Pi_2\rho\Pi_2/p_2=\tfrac12\Pi_2$. Slick way: $\rho=\tfrac34\ket{+}\bra{+}+\tfrac14\ket{-}\bra{-}$ on span{0,1}; $\ket-$ lies entirely in the $\Pi_2$ subspace, and $\ket+$ splits 2/3 : 1/3.</p>
<a class="btn small" href="#/lab/measure?preset=pf2c">Verify in the Measurement Lab →</a></div>`,
    check: [
      [R`Pset 1 #3: measure $\tfrac{1}{\sqrt3}(\ket0+\sqrt2\ket1)$ in the basis $\ket a=\tfrac{1}{\sqrt2}\ket0+\tfrac12\ket1+\tfrac12\ket2$, $\ket b=\tfrac{1}{\sqrt2}\ket0-\tfrac12\ket1-\tfrac12\ket2$, $\ket c=\tfrac1{\sqrt2}(\ket1-\ket2)$.`, R`$\braket{a|\psi}=\tfrac{1}{\sqrt6}+\tfrac{\sqrt2}{2\sqrt3}=\tfrac{2}{\sqrt6}$, so $P(a)=\tfrac23$. $\braket{b|\psi}=\tfrac1{\sqrt6}-\tfrac1{\sqrt6}=0$, so $P(b)=0$. $\braket{c|\psi}=\tfrac{1}{\sqrt3}$, so $P(c)=\tfrac13$. Post-states are the basis vectors.`],
      [R`Is $\Pi=\ket0\bra0+\ket+\bra+$ a projector?`, R`No: $\ket0$ and $\ket+$ aren't orthogonal, so $\Pi^2\neq\Pi$. Orthonormalize first.`],
      [R`Expectation of $\sigma_z$ in the state with Bloch vector $\vec r$?`, R`$r_z$. In general $\langle\hat n\cdot\vec\sigma\rangle=\vec r\cdot\hat n$.`],
    ] });

  T({ id: 'tensor', short: '3 · Tensor products', title: 'Joint Systems, Tensor Products & Entanglement', lectures: 'Lectures 5–6', labs: ['density', 'circuit'],
    html: R`
<div class="card"><h2>Tensor products</h2>
<p>The joint space of dimensions $d_1,d_2$ has dimension $d_1d_2$, with basis $\ket{00},\ket{01},\ket{10},\ket{11}$ in lexicographic order. $(a_0,a_1)\otimes(b_0,b_1)=(a_0b_0,a_0b_1,a_1b_0,a_1b_1)$, and $(A\otimes B)(\ket u\otimes\ket v)=A\ket u\otimes B\ket v$. $A\otimes B$ is the block matrix $(a_{ij}B)$.</p>
<p><b>Entangled</b> = not a product. A two-qubit pure state $\sum\alpha_{ij}\ket{ij}$ is a product iff $\alpha_{00}\alpha_{11}=\alpha_{01}\alpha_{10}$ (iff the coefficient matrix has rank 1). Example: $\tfrac1{\sqrt3}(\ket{00}+\ket{01}+\ket{10})$ is entangled. Product unitaries can't create entanglement; CNOT can: $\mathrm{CNOT}\ket+\ket0=\tfrac1{\sqrt2}(\ket{00}+\ket{11})$.</p>
<p>Degrees of freedom: 2 qubits have 6 real parameters, while product states have only 4, so most states are entangled.</p></div>
<div class="card"><h2>Changing basis (Practice Final #4)</h2>
<p>Use $\ket0=\tfrac{1}{\sqrt2}(\ket++\ket-)$ and $\ket1=\tfrac1{\sqrt2}(\ket+-\ket-)$, or just apply $H\otimes H$: the coefficient of $\ket{\pm\pm}$ is $\braket{\pm\pm|\psi}$.</p>
$$\tfrac1{\sqrt6}(2\ket{00}+\ket{01}+\ket{10})=\tfrac{1}{\sqrt6}(2\ket{++}+\ket{+-}+\ket{-+})$$
<p>(The state is symmetric under $H\otimes H$!) Then $\langle J_x\rangle = 1\cdot\tfrac46+0\cdot\tfrac26+(-1)\cdot0=\tfrac23$. Check: $\bra\psi\sigma_x\otimes I\ket\psi=\tfrac23$ and so does the other term; the average is $\tfrac23$.</p></div>
<div class="card"><h2>Measuring part of a system</h2>
<p>Measure A with $\{\Pi_k\otimes I\}$. "Bra trick": $(\bra{k}\otimes I)\ket\psi$ is an unnormalized state of B whose squared norm is the probability. Example: $\alpha\ket{00}+\beta\ket{01}+\gamma\ket{10}$: outcome 0 w.p. $|\alpha|^2+|\beta|^2$ leaves B $\propto\alpha\ket0+\beta\ket1$.</p>
<p><b>Singlet</b> $\tfrac1{\sqrt2}(\ket{01}-\ket{10})$: measured in the <i>same</i> basis (any basis), the two results are always opposite. Bell states: $\Phi^\pm=\tfrac{1}{\sqrt2}(\ket{00}\pm\ket{11})$, $\Psi^\pm=\tfrac1{\sqrt2}(\ket{01}\pm\ket{10})$. Useful identity: $(A\otimes I)\ket{\Phi^+}=(I\otimes A^T)\ket{\Phi^+}$.</p></div>
<div class="card"><h2>Bell-type argument (Lecture 6)</h2>
<p>Bases at angles $0,\pi/8,\pi/4,3\pi/8$. With local hidden variables, a table of predetermined answers must have adjacent columns agree ≈85% ($\cos^2\pi/8$), so columns 0 and $3\pi/8$ agree ≥ 1 − 3(0.15) = 55%. Quantum mechanics predicts only $\cos^2(3\pi/8)\approx15\%$. Contradiction, so no local realistic model. Still, <b>entanglement can't send signals</b> (Bob's reduced state doesn't depend on Alice's choice).</p></div>`,
    check: [
      [R`Is $\tfrac12(\ket{00}+\ket{01}+\ket{10}-\ket{11})$ entangled?`, R`$\alpha_{00}\alpha_{11}=-\tfrac14\ne\alpha_{01}\alpha_{10}=\tfrac14$, so yes. (It's $\mathrm{CZ}\ket{++}$.)`],
      [R`Write $\ket{\Phi^+}$ in the $\pm$ basis.`, R`$\tfrac{1}{\sqrt2}(\ket{++}+\ket{--})$.`],
      [R`Write $\ket{\Psi^-}$ in the $\pm$ basis.`, R`$\tfrac1{\sqrt2}(\ket{-+}-\ket{+-})$, the singlet again (up to sign). It is invariant under $U\otimes U$.`],
    ] });

  T({ id: 'circuits', short: '4 · Classical/reversible circuits', title: 'Classical & Reversible Boolean Circuits', lectures: 'Lectures 7–8 · Pset 2', labs: ['circuit'],
    html: R`
<div class="card"><h2>Classical circuits</h2>
<p>{AND, OR, NOT} (plus FANOUT) is universal: $f(x)=(x_1\wedge f(1,x'))\vee(\neg x_1\wedge f(0,x'))$ gives $O(2^n)$ gates. Counting shows most functions need exponentially many gates. NAND alone is universal: $\neg x=\mathrm{NAND}(x,x)$ and $x\wedge y=\neg\mathrm{NAND}(x,y)$, and OR follows by De Morgan.</p>
<p>The circuit model was chosen over quantum Turing machines because circuits are physically natural.</p></div>
<div class="card"><h2>Reversible gates</h2>
<ul><li>Reversible 1-bit gates: identity and NOT. Reversible 2-bit gates are, up to NOTs and SWAP, identity or <b>CNOT</b> $(a,b)\to(a,a\oplus b)$. SWAP = 3 CNOTs.</li>
<li><b>CNOT, NOT and SWAP alone are not universal</b>: they only compute affine functions $y=Mx+b$ over GF(2) (induction on gates). AND is not affine.</li>
<li><b>Toffoli</b> $(a,b,c)\to(a,b,c\oplus ab)$ is universal (with constants): AND = $T(x,y,0)$, NOT = $T(1,1,x)$, FANOUT = $T(1,x,0)$.</li>
<li><b>Fredkin</b> (controlled-SWAP) is also universal and conserves the number of 1s (billiard-ball computing). AND: $F(x,y,0)\to$ third output $xy$. NOT/FANOUT: $F(x,1,0)=(x,\bar x,x)$.</li></ul></div>
<div class="card"><h2>Garbage & uncomputation</h2>
<p>Garbage bits are entangled with the computation and <b>destroy interference</b>, so they must be uncomputed.</p>
<p><b>Theorem (compute–copy–uncompute).</b> If a circuit of $a$ gates computes $x\mapsto f(x)$, there is a reversible circuit of $O(a+|f(x)|)$ gates with $(x,0,0)\mapsto(x,f(x),0)$: run $C$, CNOT-copy the output, then run $C^{-1}$.</p>
<p><b>Theorem.</b> If both $f$ and $f^{-1}$ are efficiently computable, then $(x,0)\mapsto(f(x),0)$ can be done in place: compute $f(x)$ alongside x, then uncompute x using the circuit for $f^{-1}$ run backwards. (This is how $U_a\ket x=\ket{ax\bmod N}$ is built, using $a^{-1}$.)</p>
<p>Quantum FANOUT: $\ket a\ket0\xrightarrow{\text{CNOT}}\ket a\ket a$ copies <b>basis states only</b>. On superpositions it entangles; it doesn't clone (no-cloning).</p></div>`,
    check: [
      [R`Build OR from Toffoli + NOT.`, R`$x\vee y=\neg(\neg x\wedge\neg y)$: NOT both inputs, Toffoli into a 0 ancilla, NOT the result (then restore the inputs).`],
      [R`Why can't CNOT circuits compute AND?`, R`Every output is an XOR of inputs plus a constant (affine). AND is quadratic.`],
      [R`Show Fredkin conserves the number of 1s.`, R`It only swaps y and z (or not), and x is unchanged, so the multiset of bits is preserved.`],
    ] });

  T({ id: 'gates', short: '5 · Quantum gates', title: 'Quantum Gates, Circuit Identities & Universality', lectures: 'Lectures 9–10 · Practice Final #1, #6', labs: ['gates', 'circuit'],
    html: R`
<div class="card"><h2>Identities to know cold</h2>
<table class="tbl"><tr><td>$HXH=Z,\ HZH=X,\ HYH=-Y$</td><td>$XZ=-ZX$, $XY=iZ$ (cyclic)</td></tr>
<tr><td>$\sigma_xH=H\sigma_z$, $\sigma_zH=H\sigma_x$</td><td>$XR_z(\theta)X=R_z(-\theta)$, $XR_y(\theta)X=R_y(-\theta)$</td></tr>
<tr><td>$(H\otimes H)\,\mathrm{CNOT}_{12}\,(H\otimes H)=\mathrm{CNOT}_{21}$</td><td>CZ is symmetric. $\mathrm{CNOT}=(I\otimes H)\mathrm{CZ}(I\otimes H)$</td></tr>
<tr><td>Phase kickback: $\mathrm{CNOT}\ket x\ket-=(-1)^x\ket x\ket-$</td><td>SWAP = CNOT₁₂ CNOT₂₁ CNOT₁₂</td></tr></table>
<p>Pauli propagation through CNOT (control 1, target 2): $X_1\to X_1X_2$, $Z_2\to Z_1Z_2$, $X_2\to X_2$, $Z_1\to Z_1$.</p></div>
<div class="card"><h2>Practice Final #1</h2>
<p>$\sigma_xH=\tfrac{1}{\sqrt2}\begin{pmatrix}1&-1\\1&1\end{pmatrix}$ is a <b>real rotation matrix by 45°</b> (and on the Bloch sphere a 90° rotation about the y axis: indeed $\sigma_xH = R_y(\pi/2)$). So $(\sigma_xH)^2=\begin{pmatrix}0&-1\\1&0\end{pmatrix}=-i\sigma_y$, $(\sigma_xH)^4=-I$, and the smallest m with $(\sigma_xH)^m=I$ is <b>m = 8</b>. (Up to global phase the order is 4.)</p>
<a class="btn small" href="#/lab/gates?seq=X,H,X,H">Open in workbench →</a></div>
<div class="card"><h2>Controlled gates</h2>
<p>$\mathrm{C}\text{-}U=\ket0\bra0\otimes I+\ket1\bra1\otimes U$. Construction: $R_z(\theta)$ on the target, CNOT, $R_z(-\theta)$, CNOT. Control 0 gives $I$; control 1 gives $R_z(\theta)XR_z(-\theta)X=R_z(2\theta)$. For general U, use $U=e^{i\alpha}R_zR_yR_z$, and the global phase becomes a <b>relative</b> phase under control (fix it with a phase gate on the control).</p>
<p>$C^k$-U: compute the AND of the controls into $k-1$ ancillas with Toffolis, apply C-U from the last ancilla, then uncompute.</p></div>
<div class="card"><h2>Universality</h2>
<ol><li>Any unitary is a product of <b>two-level unitaries</b> (zero out sub-diagonal entries column by column, like Givens rotations): $O(d^2)$ of them.</li>
<li>A two-level unitary on basis states $\ket s,\ket t$: use a Gray-code permutation (NOTs and CNOTs) to bring them to adjacent states, apply a multiply-controlled one-qubit gate, then undo the permutation.</li>
<li>So {one-qubit gates, CNOT} is universal (exponential cost in general). A finite set ({H, T, CNOT}) <i>approximates</i> any gate efficiently (Solovay–Kitaev). There are uncountably many unitaries, so exact universality with a finite set is impossible.</li></ol></div>
<div class="card"><h2>Practice Final #6 (circuit with H's and CNOTs)</h2>
<p>Gates (wires 1,2,3 top to bottom): $H_3$, CNOT$_{2\to3}$, $H_2$, CNOT$_{1\to3}$, CNOT$_{1\to2}$, $H_1$.</p>
<p><b>Strategy without 8×8 matrices:</b> track the state term by term, or push Hadamards through CNOTs using $H$-conjugation (a CNOT with H on both wires reverses). For (b), run the circuit backwards: every gate is self-inverse, so apply them in reverse order to $\ket{000}$. For (c), conjugate each CNOT by the H's to show that the mirrored circuit implements the same unitary. In the circuit lab, save the unitary, flip the wires, and compare.</p>
<a class="btn small" href="#/lab/circuit?preset=pf6">Work it in the simulator →</a></div>`,
    check: [
      [R`Order of $HS$ (up to global phase)?`, R`$HS$ is a 120° rotation about $(1,1,1)/\sqrt3$-type axis, so order 3 up to phase. As a matrix, $(HS)^3=e^{i\pi/4}I$, so the exact order is 24.`],
      [R`What is $(H\otimes H)\,\mathrm{CZ}\,(H\otimes H)$?`, R`Write $\mathrm{CZ}=\tfrac12(I+Z_1+Z_2-Z_1Z_2)$ and use $HZH=X$: the result is $\tfrac12(I+X_1+X_2-X_1X_2)$, a symmetric gate that flips the sign of $\ket{--}$ only (CZ in the $\pm$ basis). Compare: $(I\otimes H)\,\mathrm{CZ}\,(I\otimes H)=\mathrm{CNOT}$.`],
      [R`How do you build C-$R_y(2\theta)$?`, R`$R_y(\theta)$ on the target, CNOT, $R_y(-\theta)$, CNOT.`],
    ] });

  T({ id: 'teleport', short: '6 · Teleportation (+ qutrits)', title: 'Teleportation, Superdense Coding & Qutrit Teleportation', lectures: 'Lecture 11 · Practice Final #5', labs: ['teleport', 'qutrit'],
    html: R`
<div class="card"><h2>No-go: no sending quantum info over a classical channel</h2>
<p>Classical messages can be copied. If Bob can reconstruct $\ket\psi$ from a message, so can Carol from a copy, which would clone $\ket\psi$. Contradiction.</p></div>
<div class="card"><h2>Qubit teleportation</h2>
<p>Alice has $\ket\psi=\alpha\ket0+\beta\ket1$ (A₁) and shares $\ket{\Phi^+}$ (A₂, B). Bell measurement: CNOT$_{A_1\to A_2}$, then $H_{A_1}$, then measure (a, b).</p>
$$\ket\psi\ket{\Phi^+}\to\tfrac12\sum_{a,b\in\{0,1\}}\ket{a}\ket{b}\otimes X^bZ^a\ket\psi$$
<p>Each outcome has probability 1/4 (independent of ψ, so an eavesdropper learns nothing). Bob applies $X^b$ then $Z^a$. Cost: 1 ebit + 2 cbits per qubit. Nothing goes faster than light (Bob needs the bits), and nothing is cloned (Alice's copy is measured away).</p>
<p>Bell states from $\ket{\Phi^+}$: $(Z\otimes I)\to\Phi^-$, $(X\otimes I)\to\Psi^+$, $(ZX\otimes I)=(iY\otimes I)\to\Psi^-$. Shor's slick proof: do the $\Phi^+$ outcome explicitly, then move the Pauli from A₂ to B using $(w\otimes I)\ket{\Phi^+}=(I\otimes w)\ket{\Phi^+}$.</p>
<p><b>Superdense coding:</b> Alice applies $Z^aX^b$ to her half of $\Phi^+$ and sends it; Bob does a Bell measurement and reads 2 bits. <b>Optimality:</b> fewer than 2 cbits per teleported qubit would, combined with superdense coding, compress classical communication indefinitely, allowing faster-than-light signalling.</p></div>
<div class="card"><h2>Qutrit gates (Practice Final #5a)</h2>
<p>$T\ket j=\ket{j+1}$, $R\ket j=\omega^j\ket j$, $F\ket j=\tfrac{1}{\sqrt3}\sum_k\omega^{jk}\ket k$, $\omega=e^{2\pi i/3}$ (indices mod 3).</p>
<table class="tbl"><tr><th>Qubit</th><th>Qutrit analogue</th><th>Proof (on basis states)</th></tr>
<tr><td>$\sigma_x\sigma_z=-\sigma_z\sigma_x$</td><td>$RT=\omega\,TR$</td><td>$RT\ket j=\omega^{j+1}\ket{j+1}$, $TR\ket j=\omega^j\ket{j+1}$</td></tr>
<tr><td>$\sigma_xH=H\sigma_z$</td><td>$FT=RF$</td><td>$FT\ket j=\tfrac1{\sqrt3}\sum_k\omega^{(j+1)k}\ket k=R\,F\ket j$</td></tr>
<tr><td>$\sigma_zH=H\sigma_x$</td><td>$FR=T^{-1}F=T^2F$</td><td>$FR\ket j=\tfrac{1}{\sqrt3}\sum_k\omega^{j(k+1)}\ket k=\tfrac{1}{\sqrt3}\sum_{k'}\omega^{jk'}\ket{k'-1}$</td></tr>
<tr><td>$H^2=I$</td><td>$F^2=P$ ($\ket j\mapsto\ket{-j}$), $F^4=I$</td><td>$\sum_k\omega^{(j+l)k}=3\delta_{l,-j}$</td></tr></table>
<p>Also $T^3=R^3=I$. Equivalently $FTF^{-1}=R$ and $FRF^{-1}=T^{-1}$: the Fourier transform swaps "shift" and "phase", just as H swaps X and Z.</p></div>
<div class="card"><h2>Qutrit teleportation (Practice Final #5b)</h2>
<p>Shared $\ket\Phi=\tfrac{1}{\sqrt3}(\ket{00}+\ket{11}+\ket{22})$. Let $\ket\psi=\sum_j\alpha_j\ket j$. Alice applies SUM$^\dagger$ (= the given gate $\ket a\ket b\to\ket a\ket{b+a}$ applied <b>twice</b>), control A₁, target A₂:</p>
$$\tfrac1{\sqrt3}\sum_{j,k}\alpha_j\ket j\ket k\ket k\ \to\ \tfrac1{\sqrt3}\sum_{j,k}\alpha_j\ket j\ket{k-j}\ket k=\tfrac{1}{\sqrt3}\sum_{j,n}\alpha_j\ket j\ket n\ket{n+j}.$$
<p>Then $F$ on A₁:</p>
$$\tfrac13\sum_{m,n}\ket m\ket n\otimes\sum_j\alpha_j\omega^{jm}\ket{j+n}=\tfrac13\sum_{m,n}\ket m_{A_1}\ket n_{A_2}\otimes T^nR^m\ket\psi_B.$$
<p>Alice measures both qutrits in the canonical basis, getting (m, n) each with probability 1/9, and sends two trits ($\log_2 9\approx3.17$ bits). Bob applies $T^{-n}=T^{2n}$ and then $R^{-m}=R^{2m}$. (Order only affects a global phase, because $RT=\omega TR$.)</p>
<p><b>Circuit:</b> A₁: ●(SUM†)─F─measure m. A₂: ⊕(SUM†)─measure n. B: $T^{-n}$ ─ $R^{-m}$ ─ $\ket\psi$ (double lines carry m, n).</p>
<p><b>Variant:</b> with SUM instead of SUM†, Bob gets $T^nPR^m\ket\psi$, where $P=F^2$, so his correction is $T^{-n}$, then $P$, then $R^{-m}$. Both are acceptable. Just be consistent and show the algebra.</p>
<a class="btn small" href="#/lab/qutrit">Practice it in the Qutrit Teleportation Lab →</a></div>`,
    check: [
      [R`Alice's Bell measurement gives $\Psi^-$. What does Bob do?`, R`His qubit is $ZX\ket\psi$ (up to phase), so he applies X then Z, i.e. $XZ$ (equivalently Y up to phase).`],
      [R`Pset 3 #1: can an eavesdropper on the classical bits learn anything?`, R`No. The 2 bits are uniformly random (each outcome has probability 1/4), independent of ψ.`],
      [R`In qutrit teleportation, Alice measures m = 2, n = 1. What does Bob hold, and what does he apply?`, R`$TR^2\ket\psi$. He applies $T^{-1}=T^2$, then $R^{-2}=R$.`],
      [R`Pset 3 #4: from GHZ $\tfrac{1}{\sqrt2}(\ket{000}+\ket{111})$, how do Alice and Bob end up with an EPR pair using phone calls?`, R`Charlie measures in the $\pm$ basis and announces the result. If he gets −, Alice applies Z. Result: $\tfrac{1}{\sqrt2}(\ket{00}+\ket{11})$.`],
    ] });

  T({ id: 'density', short: '7 · Density matrices', title: 'Density Matrices, Partial Trace & Mixed States', lectures: 'Lectures 12–13 · Psets 4–6', labs: ['density', 'measure'],
    html: R`
<div class="card"><h2>Definition & rules</h2>
<p>Ensemble $\{p_i,\ket{v_i}\}$: $\rho=\sum_ip_i\ket{v_i}\bra{v_i}$. It is Hermitian, PSD, and $\Tr\rho=1$ (and every such matrix is a density matrix). Two ensembles with the same ρ are <b>indistinguishable by any experiment</b>.</p>
<table class="tbl"><tr><th>Operation</th><th>Pure</th><th>Density matrix</th></tr>
<tr><td>Evolve</td><td>$U\ket\psi$</td><td>$U\rho U^\dagger$</td></tr>
<tr><td>Probability of $\Pi_k$</td><td>$\bra\psi\Pi_k\ket\psi$</td><td>$\Tr(\Pi_k\rho)$</td></tr>
<tr><td>Post-measurement</td><td>$\Pi_k\ket\psi/\sqrt{p_k}$</td><td>$\Pi_k\rho\Pi_k/p_k$</td></tr>
<tr><td>Expectation</td><td>$\bra\psi M\ket\psi$</td><td>$\Tr(M\rho)$ (Pset 5 #1: linearity + cyclic trace)</td></tr>
<tr><td>Measure, forget result</td><td>—</td><td>$\sum_k\Pi_k\rho\Pi_k$ (kills off-diagonals)</td></tr></table>
<p>Pure ⇔ $\rho^2=\rho$ ⇔ $\Tr\rho^2=1$. Maximally mixed: $I/d$.</p>
<p><b>Superposition vs mixture:</b> $\ket+$ has $\rho=\tfrac12\begin{pmatrix}1&1\\1&1\end{pmatrix}$, while a 50/50 mix of $\ket0,\ket1$ has $I/2$. Measuring in the ± basis tells them apart.</p></div>
<div class="card"><h2>Qubit Bloch ball</h2>
<p>$\rho=\tfrac12(I+r_x\sigma_x+r_y\sigma_y+r_z\sigma_z)$, $|\vec r|\le1$, $r_j=\Tr(\rho\sigma_j)$. Eigenvalues $\tfrac12(1\pm|\vec r|)$, $\Tr\rho^2=\tfrac12(1+|\vec r|^2)$. A mixture's Bloch vector is the <b>weighted average</b> of the Bloch vectors. This is the fastest way to compare ensembles (Pset 4 #1).</p>
<p>Example (Lecture 12): $\{\tfrac45\ket0\pm\tfrac35\ket1\}$ 50/50 and $\{\ket0:\tfrac{16}{25},\ket1:\tfrac9{25}\}$ both give $\mathrm{diag}(\tfrac{16}{25},\tfrac{9}{25})$.</p></div>
<div class="card"><h2>Partial trace</h2>
<p>For qubit A: write $\rho_{AB}=\begin{pmatrix}P&Q\\R&S\end{pmatrix}$ in 2×2 blocks. Then $\Tr_A\rho=P+S$ and $\Tr_B\rho=\begin{pmatrix}\Tr P&\Tr Q\\\Tr R&\Tr S\end{pmatrix}$. Basis-free: $\Tr_A\rho=\sum_i(\bra{e_i}\otimes I)\rho(\ket{e_i}\otimes I)$ for any orthonormal basis, which is <b>why Alice's measurement choice can't signal to Bob</b>.</p>
<p>Shortcut for a pure state $\sum c_{ab}\ket a\ket b$ with coefficient matrix C: $\rho_A=CC^\dagger$ and $\rho_B=(C^\dagger C)^T$. The eigenvalues of $\rho_A$ are the Schmidt coefficients squared. A pure state is entangled iff $\rho_A$ is mixed. Any Bell state gives $\rho_A=I/2$.</p>
<p>Example (Pset 4 #2): $\tfrac{1}{\sqrt3}(\ket{00}+\ket{01}+\ket{11})$: $C=\tfrac1{\sqrt3}\begin{pmatrix}1&1\\0&1\end{pmatrix}$, so $\rho_A=\tfrac13\begin{pmatrix}2&1\\1&1\end{pmatrix}$. Every way Bob measures, Alice's average state is this.</p></div>
<div class="card"><h2>Mixed-state entanglement</h2>
<p>ρ is <b>separable</b> if $\rho=\sum_ip_i\rho^A_i\otimes\rho^B_i$. LOCC can't create entanglement. Any 50/50 mixture of two Bell states is separable, e.g. $\tfrac12(\Phi^++\Psi^+)=\tfrac12\ket{++}\bra{++}+\tfrac12\ket{--}\bra{--}$ (Practice Exam 2 #1). GHZ → no Bell pair between A and C without communication, because $\rho_{AC}=\tfrac12(\ket{00}\bra{00}+\ket{11}\bra{11})$ is separable and local operations can't increase entanglement (Pset 5 #3).</p></div>
<div class="card"><h2>Fidelity (Pset 6)</h2>
<p>$F(\ket\psi,\ket\phi)=|\braket{\psi|\phi}|$. $F(\rho,\sigma)=\Tr\sqrt{\rho^{1/2}\sigma\rho^{1/2}}$. It is unitarily invariant and equals $\sqrt{\bra\psi\sigma\ket\psi}$ when ρ is pure. Dropping a gate $\mathrm{diag}(1,1,1,e^{2i\epsilon})$ changes the final state by fidelity $\ge1-O(\epsilon^2)$, i.e. distance $O(\epsilon)$. Errors add at most linearly across gates, which justifies the approximate QFT.</p></div>`,
    check: [
      [R`Pset 4 #1: which of these have the same ρ? (a) $\tfrac35\ket0\pm\tfrac45\ket1$, 50/50; (c) $\ket0$: 9/25, $\ket1$: 16/25.`, R`Both are $\mathrm{diag}(9/25,16/25)$, so yes, they're the same.`],
      [R`Partial trace of $\tfrac2{\sqrt5}\ket{00}+\tfrac1{\sqrt5}\ket{11}$ over A?`, R`$\tfrac15\mathrm{diag}(4,1)$.`],
      [R`Show $\langle M\rangle=\Tr(M\rho)$.`, R`$\sum_ip_i\bra{v_i}M\ket{v_i}=\sum_ip_i\Tr(M\ket{v_i}\bra{v_i})=\Tr(M\rho)$.`],
    ] });

  T({ id: 'nonlocal', short: '8 · GHZ, CHSH & optics', title: 'Nonlocality: GHZ, CHSH, and Quantum Optics', lectures: 'Lectures 14–15', labs: ['circuit'],
    html: R`
<div class="card"><h2>GHZ game (Lecture 14)</h2>
<p>Three players each get X or Y, with an <b>odd number of X's</b> (XXX, XYY, YXY, YYX, each w.p. 1/4), and each answers ±. Win: on XXX, an <b>odd</b> number of + answers; on the others, an <b>even</b> number of +.</p>
<p><b>Classical ≤ 3/4.</b> Deterministic answers a, d (Alice on X, Y), b, e (Bob), c, f (Carol). The four answer triples are abc, dec, dbf, aef. Winning all four needs total #+ = odd + 3·even = odd, but each variable appears exactly twice, so the total is even. Contradiction. (Always answering − wins 3/4.)</p>
<p><b>Quantum wins with probability 1:</b> share $\tfrac1{\sqrt2}(\ket{000}+\ket{111})$; measure $\sigma_x$ on X and $\sigma_y$ on Y. GHZ is a +1 eigenstate of $XXX$ and a −1 eigenstate of $XYY, YXY, YYX$ (use $Y\ket0=i\ket1$, $Y\ket1=-i\ket0$). Product of the outcomes in ±1 language: $xxx=+1$ and $xyy=-1$, etc. Local hidden variables: multiplying the three −1 relations gives $x_Ax_Bx_C(y_Ay_By_C)^2=-1$, contradicting $+1$. <b>Contradiction in every run</b>, not just statistically.</p></div>
<div class="card"><h2>CHSH (for comparison)</h2>
<p>Inputs x, y random bits; win iff $a\oplus b=x\wedge y$. Classical max 3/4. Quantum with $\Phi^+$: $\cos^2(\pi/8)\approx0.854$ (Tsirelson). Optimal real polarization angles: Alice 0, π/4; Bob π/8, −π/8; $P(\text{agree})=\cos^2(\theta_A-\theta_B)$.</p></div>
<div class="card"><h2>Optics (Lecture 15)</h2>
<ul><li>Beam splitter $M=\tfrac{1}{\sqrt2}\begin{pmatrix}1&i\\i&1\end{pmatrix}$ (H up to basis change). Mach–Zehnder: $M^2=\begin{pmatrix}0&i\\i&0\end{pmatrix}$, so with equal arms the photon always exits one port. A phase in one arm changes which port.</li>
<li><b>Elitzur–Vaidman bomb tester:</b> a dud always fires the "bright" detector. A live bomb explodes w.p. 1/2, fires the dark detector w.p. 1/4 (certifying a live bomb without exploding it), and the bright one w.p. 1/4.</li>
<li>Polarizing beam splitter: transmits H, reflects V. Parametric down-conversion: one photon at ω becomes an entangled pair at ω/2.</li>
<li>GHZ experiment (Zeilinger group): two down-conversions, postselect on 4-fold coincidences; one photon is a trigger and the other three are in a GHZ state. Loopholes: detection efficiency (fair sampling), locality (spacelike-separated choices), freedom of choice.</li></ul></div>`,
    check: [
      [R`Probability of $(+,+,+)$ on input XYY with GHZ?`, R`0. The XYY outcomes must have an even number of +'s.`],
      [R`Why can't GHZ correlations be used to signal?`, R`Each player's reduced state is I/2 regardless of the others' choices (no-signalling).`],
      [R`Live-bomb tester: what fraction of live bombs can be certified without exploding?`, R`One pass: a live bomb explodes w.p. 1/2, gives the inconclusive "bright" output w.p. 1/4, and the "dark" output (certified live, unexploded) w.p. 1/4. Re-testing the inconclusive ones certifies $\tfrac14+\tfrac1{16}+\cdots=\tfrac13$ of live bombs overall. The quantum Zeno version pushes this toward 1.`],
    ] });

  T({ id: 'oracle', short: '9 · DJ, BV & Simon', title: 'Oracles: Deutsch–Jozsa, Bernstein–Vazirani & Simon', lectures: 'Lectures 16, 18 · Psets 5–6', labs: ['oracle', 'circuit'],
    html: R`
<div class="card"><h2>Hadamard transform</h2>
$$H^{\otimes n}\ket x=\frac{1}{2^{n/2}}\sum_y(-1)^{x\cdot y}\ket y,\qquad \sum_x(-1)^{x\cdot y}=2^n[y=0].$$
<p>Oracles: bit oracle $\ket x\ket z\to\ket x\ket{z\oplus f(x)}$; phase oracle $\ket x\to(-1)^{f(x)}\ket x$ (compute f, apply Z, uncompute; or use phase kickback with target $\ket-$).</p></div>
<div class="card"><h2>Deutsch–Jozsa</h2>
<p>$H^{\otimes n}$, $O_f$, $H^{\otimes n}$, measure. Amplitude of $\ket y$: $\tfrac{1}{2^n}\sum_x(-1)^{f(x)+x\cdot y}$. Constant gives $\ket{0^n}$ with probability 1. Balanced gives $\ket{0^n}$ with probability 0. One query versus $2^{n-1}+1$ deterministic classical queries, though a randomized classical algorithm errs with probability $2^{-k}$ after k queries.</p>
<p><b>Pset 5 #2:</b> if f has r zeros and s ones, $P(\text{claims constant})=P(0^n)=\left(\tfrac{r-s}{2^n}\right)^2$.</p>
<p><b>Bernstein–Vazirani:</b> $f(x)=s\cdot x$ gives output exactly s, in one query.</p></div>
<div class="card"><h2>Simon's algorithm</h2>
<p>Promise: $f(x)=f(y)\iff y\in\{x,x\oplus c\}$, $c\ne0$.</p>
<ol><li>$\tfrac{1}{2^{n/2}}\sum_x\ket x\ket{f(x)}$. Measuring (or ignoring) register 2 leaves $\tfrac{1}{\sqrt2}(\ket{x_0}+\ket{x_0\oplus c})$.</li>
<li>$H^{\otimes n}$: the amplitude of y is $\propto(-1)^{x_0\cdot y}(1+(-1)^{c\cdot y})$, so only $y$ with $c\cdot y=0$ survive, uniformly ($2^{n-1}$ of them).</li>
<li>Repeat until you have $n-1$ independent y's (expected < n + 2 runs), then solve $Yc=0$ over GF(2) by Gaussian elimination.</li></ol>
<p>Classical: $\Theta(2^{n/2})$ queries (birthday bound). Quantum: O(n). This is an exponential separation relative to an oracle.</p>
<p><b>Pset 6 #1:</b> without 2-to-1 (only $f(x)=f(x\oplus c)$), every output still has $c\cdot k=0$, but the k's needn't span $c^\perp$ (constant f always gives k = 0), so there's no guaranteed efficient algorithm.</p>
<p><b>Back-action:</b> the oracle doesn't touch the first register, yet changes it (phase kickback). $H^{\otimes n}H^{\otimes n}=I$ without the oracle.</p></div>`,
    check: [
      [R`Simon: samples $k_1=11011, k_2=01011, k_3=01111, k_4=11010$. Find c.`, R`Row reduce: $11011, 01011, 00100, 00001$, so $c=01010$. Check each $k_i\cdot c=0$.`],
      [R`DJ on n = 3 with f having 6 zeros and 2 ones: P(output 000)?`, R`$((6-2)/8)^2=1/4$.`],
      [R`Why is Simon's sample uniform over $c^\perp$?`, R`Every surviving y has amplitude magnitude $2/2^n$ per value of $f$ (or $\sqrt{2/2^n}$ after register 2 collapses), which is the same for all $y\perp c$.`],
    ] });

  T({ id: 'qft', short: '10 · QFT & phase estimation', title: 'Quantum Fourier Transform & Phase Estimation', lectures: 'Lectures 19–20', labs: ['qft'],
    html: R`
<div class="card"><h2>QFT</h2>
$$\mathrm{QFT}_N\ket j=\frac{1}{\sqrt N}\sum_{k=0}^{N-1}e^{2\pi ijk/N}\ket k,\qquad N=2^n.$$
<p>For N = 2 it is H. Unitarity follows from $\sum_{k}\omega^{mk}=N[N\mid m]$. <b>Product form</b> ($j=j_1j_2\ldots j_n$ in binary):</p>
$$\mathrm{QFT}\ket j=\tfrac{1}{\sqrt{2^n}}\left(\ket0+e^{2\pi i0.j_n}\ket1\right)\left(\ket0+e^{2\pi i0.j_{n-1}j_n}\ket1\right)\cdots\left(\ket0+e^{2\pi i0.j_1\ldots j_n}\ket1\right)$$
<p>Circuit: on qubit 1 apply H, then controlled-$R_2,R_3,\ldots$ from the later qubits, where $R_k=\mathrm{diag}(1,e^{2\pi i/2^k})$; repeat on each qubit; finally reverse the qubit order. That is $n(n+1)/2=O(n^2)$ gates. <b>Approximate QFT:</b> drop $R_k$ for $k>\log(n/\epsilon)$ to get $O(n\log n)$ gates with error ≤ ε (errors add linearly).</p>
<p>Periodic input (period r, r | N) → peaks at multiples of N/r. Caveat: you can't read out the amplitudes, so this is not a faster FFT for classical data.</p></div>
<div class="card"><h2>Phase estimation</h2>
<p>Given controlled-$U^{2^k}$ and $U\ket u=e^{2\pi i\varphi}\ket u$:</p>
<ol><li>t ancillas in $\ket+$; controlled-$U^{2^k}$ from ancilla k gives $\tfrac{1}{\sqrt{2^t}}\sum_x e^{2\pi i\varphi x}\ket x\ket u$. (Phase kickback; $\ket u$ is unchanged.)</li>
<li>Apply QFT$^{-1}$ and measure m, giving the estimate $\varphi\approx m/2^t$.</li></ol>
<p>Exact if $\varphi=m/2^t$. Otherwise $P(m)=\left|\tfrac{1}{2^t}\sum_xe^{2\pi ix(\varphi-m/2^t)}\right|^2=\tfrac{\sin^2(\pi2^t\delta)}{4^t\sin^2(\pi\delta)}$; the nearest m has probability ≥ 4/π² ≈ 0.405, with tails ~ $1/(\pi^2 d^2)$. A superposition $\sum c_s\ket{u_s}$ yields $\varphi_s$ with probability $|c_s|^2$. Cost: $2^t-1$ uses of U unless $U^{2^k}$ is cheap (as for modular exponentiation).</p></div>`,
    check: [
      [R`$\mathrm{QFT}_4\ket1=$?`, R`$\tfrac12(\ket0+i\ket1-\ket2-i\ket3)$.`],
      [R`Phase estimation with t = 3 and φ = 5/8: outcome distribution?`, R`m = 5 with probability 1 (exact).`],
      [R`Why does phase estimation leave the eigenvector unchanged?`, R`Controlled-$U^k$ on an eigenvector only produces a phase, which kicks back onto the control register.`],
    ] });

  T({ id: 'shor', short: '11 · Shor factoring', title: "Shor's Factoring Algorithm & Number Theory", lectures: 'Lectures 21–22 · Practice Exam 2 · Practice Final #3', labs: ['shor'],
    html: R`
<div class="card"><h2>Reduction: factoring → order finding</h2>
<ol><li>If N is even or a prime power, handle it classically. Pick a random $1<a<N$; if $\gcd(a,N)>1$ you already have a factor.</li>
<li><b>Quantum:</b> find the order r, the least r with $a^r\equiv1\pmod N$.</li>
<li>If r is even and $a^{r/2}\not\equiv-1$, then $\gcd(a^{r/2}\pm1,N)$ are nontrivial factors, because $(a^{r/2}-1)(a^{r/2}+1)\equiv0$ and neither factor is $\equiv 0$ mod N. Otherwise retry. Success probability ≥ 1/2 if N has ≥ 2 distinct odd prime factors.</li></ol>
<p>Examples: N = 15, a = 7: r = 4, $7^2=49\equiv4$, factors gcd(3,15) = 3 and gcd(5,15) = 5. N = 33, a = 5: r = 10, $5^5\equiv23$, gcd(22,33) = 11 and gcd(24,33) = 3. N = 33, a = 2: r = 10 but $2^5=32\equiv-1$, so it fails.</p></div>
<div class="card"><h2>Eigenvectors of $U_a\ket x=\ket{ax\bmod N}$ (Practice Final #3a)</h2>
<p>$U_a$ is a permutation (since gcd(a, N) = 1) that cyclically shifts the orbit $1\to a\to a^2\to\cdots\to a^{r-1}\to1$.</p>
$$\ket{u_s}=\frac{1}{\sqrt r}\sum_{k=0}^{r-1}e^{-2\pi isk/r}\ket{a^k\bmod N},\qquad U_a\ket{u_s}=e^{2\pi is/r}\ket{u_s},\quad s=0,\ldots,r-1.$$
<p>(Shor's notes put $+$ in the exponent and get eigenvalue $e^{-2\pi is/r}$. Both are correct.) Eigenvalues are r-th roots of unity. Other orbits (other cycles of the permutation) give further eigenvectors with eigenvalues that are roots of unity of their cycle lengths, but they have zero overlap with $\ket 1$. Key identity: $\ket1=\tfrac{1}{\sqrt r}\sum_s\ket{u_s}$, so phase estimation on $\ket1$ returns $s/r$ for a uniformly random s.</p>
<p>Recipe: list the orbit; Fourier-transform around the cycle; s = 0 gives the uniform sum (eigenvalue 1), and s = r/2 gives alternating signs (eigenvalue −1). For N = 21, a = 2: orbit 1, 2, 4, 8, 16, 11, so r = 6 and there are six eigenvectors in $\ket1$'s support.</p></div>
<div class="card"><h2>Precision & continued fractions (Practice Final #3c)</h2>
<p>N has L bits. Use $t\approx2L$ (+1) counting qubits so that $2^t\ge N^2$. The measurement gives $m/2^t$ within $1/2^{t+1}\le\tfrac{1}{2N^2}<\tfrac{1}{2r^2}$ of $s/r$.</p>
<p><b>Why:</b> (1) Two distinct fractions with denominators < N differ by $\ge\tfrac{1}{N^2}$, so precision $\tfrac1{2N^2}$ pins down $s/r$ uniquely. (2) Theorem: if $|x-p/q|<\tfrac{1}{2q^2}$, then p/q is a convergent of x's continued fraction, so the continued fractions algorithm finds $s/r$ efficiently (O(L) convergents). Take the last convergent with denominator < N.</p>
<p>Example: $615/2048=[0;3,3,33,1,5]$, with convergents 1/3, 3/10, 100/333, …; the denominator must be < 33, so r = 10.</p>
<p>Gotcha: if gcd(s, r) > 1 you get a divisor of r. Fix by repeating and taking the lcm, or by trying small multiples. One run gives r with probability $\phi(r)/r=\Omega(1/\log\log r)$.</p>
<p>Cost: modular exponentiation (repeated squaring) is $O(L^3)$ gates and dominates; the QFT is $O(L^2)$.</p></div>
<div class="card"><h2>Number theory toolkit (Lecture 22)</h2>
<ul><li><b>Euclid:</b> gcd(33, 24): 33 = 1·24 + 9, 24 = 2·9 + 6, 9 = 1·6 + 3, 6 = 2·3, so the gcd is 3.</li>
<li><b>Extended Euclid:</b> $1=2\cdot33-13\cdot5$, so $5^{-1}\equiv-13\equiv20\pmod{33}$. This is needed to make $U_a$ reversible.</li>
<li><b>CRT:</b> $x\bmod PQ\leftrightarrow(x\bmod P,x\bmod Q)$. $r=\mathrm{lcm}(r_P,r_Q)$. a fails iff r is odd or the 2-adic valuations of $r_P, r_Q$ are equal (then $a^{r/2}\equiv-1$ mod both). Random a fails with probability ≤ 1/2.</li>
<li>Only ±1 are square roots of 1 mod a prime (power), which is why prime powers fail.</li>
<li>Euler: $a^{\phi(N)}\equiv1$, so $r\mid\phi(N)$.</li></ul></div>
<div class="card"><h2>Failure modes (Practice Exam 2)</h2>
<ul><li>$N=p^k$: $a^{r/2}\pm1$ can't both be multiples of p (they differ by 2), so the algorithm fails. Check for perfect powers classically.</li>
<li>$\gcd(a,N)>1$: $a^r\bmod N$ is always a multiple of p, never 1, and $U_a$ isn't a permutation. But the gcd itself is a factor!</li>
<li>N = 21, $U\ket y=\ket{2y}$: denominators 6 (s = 1, 5) give $2^3=8$, then gcd(7, 21) = 7 and gcd(9, 21) = 3. Denominator 2 (s = 3) gives gcd(3, 21) = 3 by coincidence. Denominators 3, 1 are odd. So P = 1/3 (or 1/2 counting the coincidence).</li></ul></div>`,
    check: [
      [R`Factor 35 with a = 2.`, R`Orbit 2, 4, 8, 16, 32, 29, 23, 11, 22, 9, 18, 1, so r = 12. $2^6=64\equiv29$; gcd(28, 35) = 7 and gcd(30, 35) = 5.`],
      [R`N = 77, a = 30 ↔ (2 mod 7, 8 mod 11). Will it work?`, R`$r_7=3$, $r_{11}=5$, so r = 15 is odd: fails.`],
      [R`Compute $7^{-1}\bmod 33$.`, R`19, since 7·19 = 133 = 4·33 + 1.`],
      [R`Why can't we just prepare an eigenvector $\ket{u_s}$?`, R`Writing it down requires knowing r. Instead, use $\ket1$, which is a uniform superposition of all of them.`],
    ] });

  T({ id: 'dlog', short: '12 · Discrete log', title: 'The Discrete Log Algorithm', lectures: 'Lecture 23', labs: ['shor'],
    html: R`
<div class="card"><h2>Problem & motivation</h2>
<p>P prime, g a generator of $(\mathbb Z/P)^*$ (order P − 1), $h=g^x$. Find x. Breaking Diffie–Hellman (Alice sends $g^x$, Bob sends $g^y$, shared key $g^{xy}$) reduces to discrete log. Example: 2 generates mod 11 (powers 2, 4, 8, 5, 10, 9, 7, 3, 6, 1); 3 doesn't ($3^5\equiv1$).</p></div>
<div class="card"><h2>Shor's algorithm (as presented in lecture)</h2>
<p>$U_g\ket y=\ket{gy\bmod P}$ (reversible since $g^{-1}$ exists). Eigenvectors:</p>
$$\ket{v_k}=\frac{1}{\sqrt{P-1}}\sum_{\ell=0}^{P-2}e^{2\pi ik\ell/(P-1)}\ket{g^\ell},\quad U_g\ket{v_k}=e^{-2\pi ik/(P-1)}\ket{v_k},\quad U_h\ket{v_k}=e^{-2\pi ikx/(P-1)}\ket{v_k}.$$
<ol><li>Phase-estimate $U_g$ on $\ket1=\tfrac{1}{\sqrt{P-1}}\sum_k\ket{v_k}$. This collapses to a random $\ket{v_k}$ and gives k.</li>
<li>Phase-estimate $U_h$ on the <b>same</b> $\ket{v_k}$ to get $kx\bmod(P-1)$.</li>
<li>If gcd(k, P−1) = 1: $x=k^{-1}(kx)\bmod(P-1)$. Otherwise retry.</li></ol>
<p>Worked: P = 31, g = 3, h = 16. k = 7 and kx = 12 give $7^{-1}=13$ (mod 30), so x = 156 mod 30 = 6. Check: $3^6=729\equiv16$. ✓</p>
<p>Precision: P − 1 is known, so we need $2^L$ a small constant factor above P (≈ 20P) to round to the exact integer. (The textbook version uses a 2D Fourier transform over $\mathbb Z_{P-1}^2$ on $f(a,b)=g^ah^{-b}$; same idea.)</p></div>`,
    check: [[R`If k = 5 with P − 1 = 30, what do you learn?`, R`Only x mod 6 (since gcd(5, 30) = 5). Rerun.`], [R`Why is $\ket{v_k}$ also an eigenvector of $U_h$?`, R`$h=g^x$, so $U_h=U_g^x$, and powers share eigenvectors.`]] });

  T({ id: 'grover', short: '13 · Grover', title: "Grover's Search & Its Optimality", lectures: 'Lectures 24–25', labs: ['grover'],
    html: R`
<div class="card"><h2>Algorithm</h2>
<p>Start in $\ket\phi=H^{\otimes n}\ket0$. Iterate $G=(2\ket\phi\bra\phi-I)O$, where $O\ket x=-\ket x$ for marked x, and $2\ket\phi\bra\phi-I=H^{\otimes n}(2\ket0\bra0-I)H^{\otimes n}$ is <b>inversion about the mean</b> ($a_x\mapsto2\bar a-a_x$).</p>
<p><b>Geometry:</b> $\ket\alpha$ = uniform over unmarked, $\ket\beta$ = uniform over marked. $\ket\phi=\cos\tfrac\theta2\ket\alpha+\sin\tfrac\theta2\ket\beta$ with $\sin\tfrac\theta2=\sqrt{M/N}$. O reflects about $\ket\alpha$ and the diffusion reflects about $\ket\phi$; two reflections make a <b>rotation by θ</b>. After k iterations:</p>
$$G^k\ket\phi=\cos\tfrac{(2k+1)\theta}{2}\ket\alpha+\sin\tfrac{(2k+1)\theta}{2}\ket\beta,\qquad k_{opt}\approx\tfrac{\pi}{2\theta}-\tfrac12\approx\tfrac\pi4\sqrt{N/M}.$$
<p>Overshooting rotates past $\ket\beta$, so success drops. Unknown M: try random iteration counts in doubling ranges, for total $O(\sqrt{N/M})$. Example: N = 4, M = 1 gives θ = 60° and one iteration succeeds with certainty.</p></div>
<div class="card"><h2>Optimality: Ω(√N) (BBBV hybrid argument)</h2>
<p>Let $\ket{\psi_k^x}$ be the state after k queries with marked item x and $\ket{\psi_k}$ the state with no marked item. Define $D_k=\sum_x\|\psi_k^x-\psi_k\|^2$.</p>
<ul><li><b>Upper bound:</b> $D_{k+1}\le D_k+4\sqrt{D_k}+4$ (triangle inequality + Cauchy–Schwarz + $\sum_x|\braket{x|\psi_k}|^2=1$), so $D_k\le4k^2$.</li>
<li><b>Lower bound:</b> success requires the $\psi_t^x$ to be (nearly) orthonormal, and for orthonormal $e_x$ and any unit v, $\sum_x\|e_x-v\|^2\ge2N-2\sqrt N$.</li>
<li>So $4t^2\ge2N-2\sqrt N$, giving $t=\Omega(\sqrt N)$. Consequence: NP-complete problems via brute force get only a quadratic speedup.</li></ul></div>`,
    check: [[R`N = 2^20, M = 1: how many iterations?`, R`θ ≈ 2/1024, so ≈ (π/4)·1024 ≈ 804.`], [R`After the oracle and one inversion with N = 8, M = 1, what's the marked amplitude?`, R`The mean after the oracle is $(7-1)/(8\sqrt8)=6/(8\sqrt8)$, so the marked amplitude becomes $2\cdot\tfrac{6}{8\sqrt8}+\tfrac1{\sqrt8}=\tfrac{5}{2\sqrt8}\approx0.884$ (P ≈ 0.78).`]] });

  T({ id: 'hamsim', short: '14 · Hamiltonian simulation', title: 'Hamiltonian Simulation', lectures: 'Lecture 26', labs: ['trotter'],
    html: R`
<div class="card"><h2>Schrödinger evolution</h2>
<p>$\tfrac{d}{dt}\ket\psi=-iH\ket\psi\Rightarrow\ket{\psi(t)}=e^{-iHt}\ket{\psi(0)}$. Norm conservation forces H to be Hermitian. In the energy eigenbasis, $\ket{\psi(t)}=\sum_Ec_Ee^{-iEt}\ket{v_E}$. One qubit: $H=v_0I+\vec v\cdot\vec\sigma$ rotates the Bloch vector about $\vec v$ at angular speed $2|\vec v|$ (the I term is a global phase).</p>
<p>Local Hamiltonians, e.g. the transverse Ising model $H=-\sum Z_jZ_{j+1}-g\sum X_j=A+B$: terms inside A commute with each other, as do terms inside B, but $[A,B]\neq0$.</p></div>
<div class="card"><h2>Trotter–Suzuki</h2>
$$e^{-i(A+B)t}-e^{-iAt}e^{-iBt}=\tfrac12[A,B]t^2+O(t^3)$$
<ul><li>First order: $(e^{-iAt/L}e^{-iBt/L})^L$ has error $O(t^2/L)$, so $L=O(t^2/\varepsilon)$.</li>
<li>Second order (symmetric): $(e^{-iAt/2L}e^{-iBt/L}e^{-iAt/2L})^L$ has error $O(t^3/L^2)$, so $L=O(t^{3/2}/\sqrt\varepsilon)$.</li>
<li>Errors add: $\|R_1\cdots R_m-S_1\cdots S_m\|\le\sum\|R_j-S_j\|$ for unitaries (operator norm; ‖UR‖ = ‖R‖).</li></ul></div>
<div class="card"><h2>Circuits for Pauli terms</h2>
<p>$e^{-i\theta Z\otimes Z\otimes Z}$: CNOTs compute the parity $z_1\oplus z_2\oplus z_3$ onto one qubit, apply $R_z(2\theta)$ (= $e^{-i\theta Z}$) there, then uncompute the parity. For X factors conjugate by H; for Y factors conjugate by $SH$ (or $R_x(\pi/2)$). Cost is linear in the weight of the term, so a local Hamiltonian on n qubits can be simulated in poly(n, t, 1/ε) gates.</p></div>`,
    check: [[R`Why is the symmetric product second order?`, R`It is time-reversal symmetric, so the $t^2$ error terms cancel and the first error is $O(t^3)$.`], [R`Circuit for $e^{-i\theta X\otimes X}$?`, R`H on both qubits, CNOT₁₂, $R_z(2\theta)$ on qubit 2, CNOT₁₂, H on both.`]] });

  T({ id: 'qec', short: '15 · Error correction & CSS', title: 'Quantum Error Correction: 3-, 9-, 7-Qubit & CSS Codes', lectures: 'Lectures 27–30 · Practice Final #7', labs: ['css', 'shor9', 'circuit'],
    html: R`
<div class="card"><h2>Classical background</h2>
<p>A linear [n, k, d] code. Distance d corrects $\lfloor(d-1)/2\rfloor$ errors and detects $d-1$. Generator G (rows span C, codewords $mG$); parity check: syndrome $s=Hr^T=He^T$, independent of the message. $\dim C+\dim C^\perp=n$, and over GF(2), C and $C^\perp$ can overlap. To find $C^\perp$, solve $Gx^T=0$. Hamming [7,4,3]: the columns of the check matrix are 1…7 in binary, so the syndrome <b>is</b> the error position. Example: r = 1001010 has syndrome 011 = 3, so flip bit 3.</p></div>
<div class="card"><h2>3-qubit codes & Shor's 9-qubit code</h2>
<p>Bit flip: $\alpha\ket0+\beta\ket1\to\alpha\ket{000}+\beta\ket{111}$ (two CNOTs; not cloning). Measure $Z_1Z_2$, $Z_2Z_3$ (which of 4 subspaces), never the data. The logical error rate falls from p to ≈ 3p², but the phase error rate rises to ≈ 3p. Phase flip: $\ket{+++},\ket{---}$.</p>
<p><b>Shor code</b> = concatenation: $\ket{0_L}=\tfrac{1}{2\sqrt2}(\ket{000}+\ket{111})^{\otimes3}$, $\ket{1_L}=\tfrac1{2\sqrt2}(\ket{000}-\ket{111})^{\otimes3}$. It has 6 bit-flip checks (pairs within blocks) and 2 phase checks ($X^{\otimes6}$ on blocks 1–2 and 2–3).</p>
<p><b>Discretization theorem:</b> if a code corrects X, Y, Z on a qubit, it corrects every error on that qubit. $E=aI+bX+cY+dZ$, and the syndrome measurement collapses onto one Pauli. More generally, correcting $\{E_i\}$ implies correcting any linear combination.</p></div>
<div class="card"><h2>Steane [[7,1,3]] code</h2>
<p>$\ket{0_L}=\tfrac1{\sqrt8}\sum_{c\in H}\ket c$ (the 8 even-weight Hamming codewords = the [7,3,4] dual), and $\ket{1_L}=\tfrac1{\sqrt8}\sum_{c\in H}\ket{c\oplus1111111}$. Bit flips: Hamming syndrome. Phase flips: $H^{\otimes7}$ maps the code to itself ($\ket{0_L}\to\tfrac{1}{\sqrt2}(\ket{0_L}+\ket{1_L})$), so Z errors become X errors. Transversal gates: $X^{\otimes7}$, $Z^{\otimes7}$, $H^{\otimes7}$.</p></div>
<div class="card"><h2>CSS codes</h2>
<p>Given $C_2\subset C_1$: codewords $\ket{x+C_2}=\tfrac{1}{\sqrt{|C_2|}}\sum_{c\in C_2}\ket{x+c}$, one per coset, so the code encodes $k=\dim C_1-\dim C_2$ qubits. It corrects $t_1$ bit flips if $C_1$ corrects $t_1$ errors, and $t_2$ phase flips if $C_2^\perp$ corrects $t_2$, because $H^{\otimes n}\ket{x+C_2}\propto\sum_{y\in C_2^\perp}(-1)^{x\cdot y}\ket y$, a codeword superposition of CSS($C_2^\perp:C_1^\perp$). Key identity: $\sum_{c\in C}(-1)^{c\cdot y}=|C|[y\in C^\perp]$.</p>
<p>Quantum distance $d=\min(\mathrm{wt}(C_1\setminus C_2),\mathrm{wt}(C_2^\perp\setminus C_1^\perp))$. Bit-flip syndrome: measure rows of $C_1^\perp$ (Z-type checks). Phase syndrome: rows of $C_2$ (X-type checks).</p></div>
<div class="card"><h2>Practice Final #7 worked</h2>
<p>$C_2=\langle10101,01110\rangle=\{00000,10101,01110,11011\}$, $C_1=C_2\cup(10110+C_2)$.</p>
<p>(a) $\ket{0_L}=\tfrac12(\ket{00000}+\ket{10101}+\ket{01110}+\ket{11011})$ and $\ket{1_L}=\tfrac12(\ket{10110}+\ket{00011}+\ket{11000}+\ket{01101})$.</p>
<p>(b) $C_1^\perp$ (dim 2) = $\langle11100,00111\rangle$. $C_2^\perp$ (dim 3) = $\langle11100,00111,10110\rangle$ (check: each is orthogonal to both rows of $C_2$; note $C_1^\perp\subset C_2^\perp$).</p>
<p>(c) The circuit measures $s_1=x_1\oplus x_2\oplus x_3$ and $s_2=x_3\oplus x_4\oplus x_5$ (the rows of $C_1^\perp$). Syndrome (1,0): X on qubit 1 or 2 (ambiguous, so detect only). Syndrome (1,1): X on qubit 3 (correctable). (0,1): qubit 4 or 5.</p>
<p>Distance 2: $C_2^\perp$ contains $11100+10110=01010$ of weight 2, not in $C_1^\perp$.</p>
<a class="btn small" href="#/lab/css?preset=pf7">Explore in the CSS Code Lab →</a></div>`,
    check: [[R`How many qubits does CSS(Hamming[7,4] : [7,3]) encode?`, R`4 − 3 = 1.`], [R`Why doesn't measuring the syndrome destroy the encoded superposition?`, R`Every codeword has the same syndrome (0). The checks measure only the error, which reveals nothing about α, β.`], [R`3-qubit bit-flip code: syndrome $Z_1Z_2=-1$, $Z_2Z_3=+1$. Error?`, R`X on qubit 1.`]] });

  T({ id: 'bb84', short: '16 · BB84', title: 'BB84 Quantum Key Distribution & Its Security', lectures: 'Lecture 31', labs: ['bb84'],
    html: R`
<div class="card"><h2>Protocol</h2>
<ol><li>Alice sends random bits in random bases: $\ket0,\ket1$ (Z) or $\ket+,\ket-$ (X).</li>
<li>Bob measures each in a random basis.</li>
<li><b>Sift:</b> they publicly compare bases (not bits) and keep the ≈ 1/2 that match.</li>
<li><b>Estimate errors</b> on a random sample of the sifted bits, which are then discarded. Abort if the rate is too high.</li>
<li><b>Reconcile:</b> Alice announces $a+c$ for a random codeword c of a code $C_1$ that corrects δ-fraction errors. Bob computes $(a+c)-b=c+e$ and decodes c.</li>
<li><b>Privacy amplification:</b> the key is a random linear hash $Mc$, i.e. the coset of $C_2=\ker M$ in $C_1$.</li></ol>
<p>Assumptions: an authenticated classical channel (otherwise man-in-the-middle), and Eve controls the quantum channel. No computational assumptions, unlike Diffie–Hellman. Intercept-resend in a random basis causes 25% errors on sifted bits.</p></div>
<div class="card"><h2>Security proof idea (Shor–Preskill)</h2>
<p>Consider an EPR-based protocol: Alice prepares EPR pairs, encodes her halves in a CSS code shifted by random s (bit) and t (phase), and mixes in test qubits. Random shifts plus random test positions mean Eve's view is maximally mixed, and test-qubit errors are representative of code-qubit errors. After correction they share ≈ perfect EPR pairs, and monogamy of entanglement means Eve has ~no information. Alice could measure early, Bob doesn't need t (averaging over t), and the protocol reduces exactly to BB84 with $C_1$ for reconciliation and $C_2$ for privacy amplification.</p></div>`,
    check: [[R`Why is an authenticated classical channel needed?`, R`Otherwise Eve can impersonate Bob to Alice and Alice to Bob (man-in-the-middle).`], [R`Error rate from intercept-resend on every qubit?`, R`25%: Eve picks the wrong basis 1/2 of the time, and then Bob errs 1/2 of the time.`]] });
})();
