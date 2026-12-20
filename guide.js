window.GUIDE = (L, S, ctx) => {
  const { byCh, isDone, isRight, CHS, titles, TABS } = ctx;
  const cell = (c, t) => {
    const list = byCh(c).filter(i => i.t === t);
    if (!list.length) return '<td class="na">·</td>';
    const d = list.filter(isDone).length;
    return `<td><a class="cnt${d === list.length ? ' full' : ''}" href="#ch=${c}&t=${t}">${d ? `${d}/` : ''}${list.length}</a></td>`;
  };
  const table = `<div class="tblwrap"><table class="prog"><thead><tr><th>Ch</th>${TABS.map(x => `<th>${x.label}</th>`).join('')}</tr></thead><tbody>` +
    CHS.map(c => `<tr><th style="--cc:var(--c${c})"><i></i>${c}</th>${TABS.map(x => cell(c, x.v)).join('')}</tr>`).join('') + '</tbody></table></div>';

  return `
<section class="g-hero">
  <p class="g-kicker">Final exam · Tuesday 22 December</p>
  <h2>Where to spend your time</h2>
  <p>Half the exam is <b>closed book</b>: multiple choice, fill in the blank and short calculations that only use the basic equations. The other half is <b>open book</b> (textbook + your 2-sided sheet): one full system, mostly a heat exchanger, where some parameters must be built from earlier chapters.</p>
  <div class="g-split">
    <div class="g-card"><b>Closed book · 50%</b><span>Ch 1, 2, 3, 4, 6, 7, 8, 11. Learn the short formulas below by heart. Drill per chapter: Short calc → Fill in the blank → MCQ.</span></div>
    <div class="g-card hot"><b>Open book · 50%</b><span>Ch 11 system, often with h from Ch 7 or Ch 8. Drill the problems ranked below: write the solution yourself, then open it.</span></div>
  </div>
</section>

<section class="g-sec">
  <h3>Open book: most likely to come</h3>
  <ol class="rank">
    <li><b>Shell-and-tube design with a tube-length limit</b> (passes, tubes per pass, length). <span class="tag hot">Doctor said it</span> <span class="tag hot">From past exams</span><br>${L('w-a2', 'A2 the photo question')} · ${L('w-a3', 'A3 its twin')}</li>
    <li><b>Same exchanger, but U is hidden</b>: build h<sub>i</sub> (Ch 8) and h<sub>o</sub> (Ch 7), then U.<br>${L('w-a4', 'A4')} · ${L('w-slides-ex-11-1', 'Ex 11-1')} · ${L('w-5th-11-119', '5th 11-119')} · ${L('s-full-system', 'Full-system rehearsal')}</li>
    <li><b>Size known, outlets unknown</b>: ε-NTU.<br>${L('w-a4b', 'A4b')} · ${L('s-11-100', '11-100')} · ${L('s-11-110', '11-110')} · ${L('w-5th-11-100', 'two shells')}</li>
    <li><b>Fouling</b>: find U now, then R<sub>f</sub>.<br>${L('w-5th-11-60', '5th 11-60')} · ${L('w-slides-ex-11-2', 'Ex 11-2')} · ${L('w-slides-ex-11-5', 'Ex 11-5')}</li>
    <li><b>“How many tubes or passes?”</b> by ε-NTU.<br>${L('s-ex-11-10', 'Ex 11-10')} · ${L('s-ex-11-11', 'Ex 11-11')} · ${L('s-11-60', '11-60 (length for a limit)')} · ${L('s-11-71', '11-71 (F factor)')}</li>
    <li><b>Limits and quick concepts</b>: Q̇<sub>max</sub>, C<sub>min</sub>, condensers.<br>${L('s-11-119', '11-119')} · ${L('w-slides-ex-11-7', 'Ex 11-7')} · ${L('w-slides-ex-11-3', 'Ex 11-3')} · ${L('s-11-91c', '11-91C')}</li>
    <li><b>Pipe flow chain (Ch 8)</b>: Re → Nu → h → T<sub>e</sub> → L → ΔP.<br>${L('w-slides-ex-8-1', 'Ex 8-1')} · ${L('w-slides-ex-8-3', 'Ex 8-3')} · ${L('w-slides-ex-8-5-8-6', 'Ex 8-5/8-6')} · ${L('w-textbook-ex-8-7', 'Ex 8-7')} · ${L('s-8-23', '8-23')} · ${L('s-8-70', '8-70')} · ${L('s-8-92e', '8-92E')}</li>
    <li><b>Outside h (Ch 7)</b>: cylinder, plate, tube bank.<br>${L('w-slides-ex-7-5', 'Ex 7-5')} · ${L('w-slides-ex-7-7', 'Ex 7-7')} · ${L('w-major-2-q2', 'Major 2 Q2')} · ${L('w-major-2-q4', 'Major 2 Q4')} · ${L('s-7-84', '7-84')}</li>
  </ol>
  <p class="g-note">Skip the "software" parametric problems (7-75E, 7-85, 7-94, 7-99, 8-76, 8-78) except for their trend: read the last line of each.</p>
</section>

<section class="g-sec">
  <h3>Closed book: what they test</h3>
  <div class="g-grid">
    ${[
      [1, 'Modes, k order, α meaning, rating vs sizing, σT⁴ in kelvin'],
      [2, 'Forms of the equation (Laplace, Poisson…), boundary conditions, k constant or not'],
      [3, 'Resistances, critical radius k/h, fin η and ε, contact resistance'],
      [4, 'Bi and L<sub>c</sub>, lumped e<sup>−bt</sup>, Fourier number, one-term limits'],
      [6, 'Re, Pr, Nu, St meanings, δ vs δ<sub>t</sub>, film temperature, analogies'],
      [7, 'Flat plate laminar/mixed, h̄ = 2h<sub>L</sub>, cylinder separation, V<sub>max</sub>, wake'],
      [8, 'Regimes, D<sub>h</sub>, entry lengths, f = 64/Re, T<sub>s</sub> vs q̇<sub>s</sub> walls'],
      [11, 'LMTD vs ε-NTU, C<sub>min</sub>, counter vs parallel, condensers c = 0, fouling'],
    ].map(([c, s]) => `<div class="g-ch" style="--cc:var(--c${c})"><b>Ch ${c}</b><span>${s}</span><nav>${S(c, 'K', 'Short calc')}${S(c, 'F', 'Blanks')}${S(c, 'M', 'MCQ')}</nav></div>`).join('')}
  </div>
</section>

<section class="g-sec">
  <h3>Plan for the next two days</h3>
  <ol class="plan">
    <li><b>Tonight · open-book core.</b> A2 → A4 → A4b → 11-100 → 11-110 → Ex 11-10 → Ex 11-11. Write each solution before opening it.</li>
    <li><b>Tomorrow morning · the "earlier chapters" link.</b> Ex 8-1, 8-3, 8-5/8-6, 8-7, then Ex 7-5, 7-7 and the full-system rehearsal.</li>
    <li><b>Tomorrow afternoon · closed-book sprint.</b> Per chapter: Short calc and Blanks (10 min), then MCQ with “Unanswered only” on.</li>
    <li><b>Tomorrow evening · weak spots.</b> Redo everything you marked “Missed it” or got wrong. Theory questions for Ch 4, 6 and 11. Check your formula sheet against the problems you solved.</li>
    <li><b>Exam morning.</b> Blanks and short calcs only. No new problems.</li>
  </ol>
</section>

<section class="g-sec">
  <h3>Equations to know by heart (closed book)</h3>
  <details class="fx" open><summary>Ch 1–4</summary><ul>
    <li><span>$\\dot Q = -kA\\,\\dfrac{dT}{dx}$</span><span>$\\dot Q = hA_s(T_s - T_\\infty)$</span><span>$\\dot Q = \\varepsilon\\sigma A_s(T_s^4 - T_{surr}^4)$</span><span>$\\alpha = \\dfrac{k}{\\rho c_p}$</span></li>
    <li><span>$R_{wall} = \\dfrac{L}{kA}$</span><span>$R_{conv} = \\dfrac{1}{hA}$</span><span>$R_{cyl} = \\dfrac{\\ln(r_2/r_1)}{2\\pi kL}$</span><span>$R_{sph} = \\dfrac{r_2 - r_1}{4\\pi r_1r_2k}$</span><span>$\\dot Q = \\dfrac{\\Delta T}{R_{total}}$</span></li>
    <li><span>$r_{cr} = \\dfrac{k}{h}$ (cylinder)</span><span>$\\dfrac{2k}{h}$ (sphere)</span><span>$m = \\sqrt{\\dfrac{hp}{kA_c}}$</span><span>$\\eta = \\dfrac{\\tanh mL_c}{mL_c}$</span><span>$L_c = L + \\dfrac{A_c}{p}$</span></li>
    <li><span>$\\text{Bi} = \\dfrac{hL_c}{k}$</span><span>$L_c = \\dfrac{V}{A_s}$</span><span>$\\dfrac{T - T_\\infty}{T_i - T_\\infty} = e^{-bt}$</span><span>$b = \\dfrac{h}{\\rho c_pL_c}$</span><span>$\\tau = \\dfrac{\\alpha t}{L^2}$</span></li>
  </ul></details>
  <details class="fx"><summary>Ch 6–8</summary><ul>
    <li><span>$\\text{Re} = \\dfrac{VL}{\\nu}$</span><span>$\\text{Pr} = \\dfrac{\\mu c_p}{k}$</span><span>$\\text{Nu} = \\dfrac{hL}{k}$</span><span>$T_f = \\dfrac{T_s + T_\\infty}{2}$</span><span>$\\text{Re}_{cr} = 5\\times10^5$ (plate)</span></li>
    <li><span>Laminar plate:</span><span>$\\delta = \\dfrac{4.91x}{\\sqrt{\\text{Re}_x}}$</span><span>$\\delta_t = \\dfrac{\\delta}{\\text{Pr}^{1/3}}$</span><span>$\\text{Nu} = 0.664\\,\\text{Re}_L^{1/2}\\text{Pr}^{1/3}$</span><span>$\\bar h = 2h_{x=L}$</span></li>
    <li><span>Tube bank: $V_{max} = \\dfrac{S_T}{S_T - D}V$</span><span>Drag: $F_D = C_DA\\dfrac{\\rho V^2}{2}$</span></li>
    <li><span>Pipe:</span><span>$\\text{Re} = \\dfrac{4\\dot m}{\\pi D\\mu}$</span><span>$D_h = \\dfrac{4A_c}{p}$</span><span>$L_h = 0.05\\,\\text{Re}\\,D$</span><span>$L_t = \\text{Pr}\\,L_h$</span><span>$f = \\dfrac{64}{\\text{Re}}$</span><span>Nu = 3.66 / 4.36</span></li>
    <li><span>$T_e = T_s - (T_s - T_i)e^{-hA_s/\\dot mc_p}$</span><span>$T_e = T_i + \\dfrac{\\dot q_sA_s}{\\dot mc_p}$</span><span>$\\Delta T_{lm} = \\dfrac{\\Delta T_i - \\Delta T_e}{\\ln(\\Delta T_i/\\Delta T_e)}$</span></li>
  </ul></details>
  <details class="fx"><summary>Ch 11</summary><ul>
    <li><span>$\\dot Q = \\dot mc_p\\Delta T$</span><span>$\\dot Q = UA_sF\\Delta T_{lm}$</span><span>$\\dfrac{1}{U} = \\dfrac{1}{h_i} + R_f + \\dfrac{1}{h_o}$ (thin wall)</span></li>
    <li><span>$C = \\dot mc_p$</span><span>$c = \\dfrac{C_{min}}{C_{max}}$</span><span>$\\dot Q_{max} = C_{min}(T_{h,in} - T_{c,in})$</span><span>$\\varepsilon = \\dfrac{\\dot Q}{\\dot Q_{max}}$</span><span>$\\text{NTU} = \\dfrac{UA_s}{C_{min}}$</span></li>
    <li><span>$c = 0{:}\\;\\varepsilon = 1 - e^{-\\text{NTU}}$</span><span>Counterflow, $c = 1{:}\\;\\varepsilon = \\dfrac{\\text{NTU}}{1 + \\text{NTU}}$</span><span>Parallel: $\\varepsilon = \\dfrac{1 - e^{-\\text{NTU}(1 + c)}}{1 + c}$</span></li>
    <li><span>$R_f = \\dfrac{1}{U_{dirty}} - \\dfrac{1}{U_{clean}}$</span></li>
  </ul></details>
</section>

<section class="g-sec">
  <h3>Everything in the bank</h3>
  <p class="g-note">Numbers are links. They fill in as you go: done / total.</p>
  ${table}
  <p class="g-note"><b>Book Question Set PDF</b> = your book concepts and FE problems. <b>Chapter booklet PDF</b> = our booklets. <b>Final Study Pack PDF</b> = the group's pack (only its 30 new MCQs are in “MCQ (new)”; the 55 repeats were left out). <b>From past exams</b> = based on the quiz or Major 2. Your progress is saved in this browser only.</p>
</section>`;
};
