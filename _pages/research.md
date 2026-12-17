---
layout: single
permalink: /research/
title: "Research & Awards"
kicker: "UC Davis · Chemical Engineering"
subtitle: "Connecting molecular vibrations, crystal packing, and atom-resolved polarizability to charge transport and OLED device behavior."
wide: true
---

<section class="liquid-glass feature-split" style="margin-bottom: 2.75rem;" data-reveal>
  <div>
    <div class="case-media" style="margin-bottom: 0.55rem;">
      <video autoplay loop muted playsinline preload="metadata" poster="/assets/media/optics_website_animation/conformal_opd_poster.png?v={{ site.time | date: '%s' }}">
        <source src="/assets/media/optics_website_animation/conformal_opd_showcase.mp4?v={{ site.time | date: '%s' }}" type="video/mp4">
        <source src="/assets/media/optics_website_animation/conformal_opd_showcase.webm?v={{ site.time | date: '%s' }}" type="video/webm">
      </video>
    </div>
    <p class="case-media__caption" style="margin-bottom:0;">Conformal sinusoidal P3HT/PNDI-2T organic photodetector stack illustrating lateral guided-mode and Glass-TIR infrared trapping with shear-induced face-on (010) π–π alignment.</p>
  </div>

  <div class="feature-split__copy">
    <div class="section-kicker">Latest Project · Nanophotonics &amp; RCWA Optical Modeling</div>
    <h2 class="feature-split__title ed-heading">Conformal Nanoimprinted Infrared Photodetectors</h2>
    <p class="feature-split__desc">
      Applying conformal sinusoidal and 2D crossed-dome nanoimprinting to thick P3HT/PNDI-2T junctions alongside calibrated full-wave 1D/2D RCWA modeling (27 devices, 12 AFM scans) blocks visible light by over 60 dB with gigaohm dark resistance while trapping infrared light via lateral guided modes and Glass-TIR at the λ/(4n) antinode. Imprint shear aligns polymer chains toward face-on (010) π–π stacking, lifting 900 nm EQE by 5–6× experimentally and enabling 3.8–6.9 nm pitch-only narrowband tuning across 943–1531 nm.
    </p>
    <div class="hero-actions" style="margin-bottom:0;margin-top:0.25rem;">
      <a class="btn-pill btn-pill--primary" href="/#projects">
        <span>Explore All 8 Projects</span> {% include icon-arrow-right.html %}
      </a>
      <a class="btn-pill liquid-glass" href="https://doi.org/10.48550/arxiv.2606.09647" target="_blank" rel="noopener noreferrer">
        <span>Recent arXiv 2606.09647</span> {% include icon-arrow-up-right.html %}
      </a>
    </div>
  </div>
</section>

<div class="open-two-col" data-reveal>
  <div class="cap-col">
    <div class="section-kicker">Research Questions</div>
    <h2 class="cap-col__title no-heading-split" style="margin-bottom:0.65rem;">Core Open Problems</h2>
    <ul class="clean-list">
      <li>How can we predict organic semiconductor charge mobility from crystal structure prior to synthesis?</li>
      <li>Which vibrational modes govern dynamic disorder in inelastic neutron scattering spectra that optical spectroscopy cannot resolve?</li>
      <li>How do atom-resolved polarizability tensors improve predictions for charged and excited states in TADF emitters?</li>
      <li>Where can equivariant machine-learning surrogates remove first-principles parameterization bottlenecks without losing physical interpretability?</li>
    </ul>
  </div>

  <div class="cap-col">
    <div class="section-kicker">Methods</div>
    <h2 class="cap-col__title no-heading-split" style="margin-bottom:0.65rem;">Computational &amp; Experimental Stack</h2>
    <ul class="clean-list">
      <li><strong style="color:var(--ink);">Spectroscopy</strong> · Inelastic neutron scattering (INS), optical ellipsometry and refractive-index anisotropy, UV–Vis, photoluminescence (PL), Raman, FTIR, XPS, and electrochemical impedance spectroscopy (EIS)</li>
      <li><strong style="color:var(--ink);">Electronic Structure &amp; MD</strong> · Periodic DFT, TD-DFT, GROMACS, LAMMPS, damped induced-dipole force fields</li>
      <li><strong style="color:var(--ink);">Analysis &amp; ML</strong> · Singular value decomposition of electron–phonon coupling, equivariant GNNs, Bayesian inference</li>
      <li><strong style="color:var(--ink);">Software</strong> · VOTCA, Python, RDKit, MATLAB, Bash, LaTeX</li>
    </ul>
  </div>
</div>

<section class="section-block" style="padding-top:3rem;" data-reveal>
  <div class="section-header" style="margin-bottom:1.5rem;">
    <div>
      <div class="section-kicker">Complete Archive</div>
      <h2 class="section-title ed-heading">All Publications</h2>
    </div>
    <a class="btn-pill liquid-glass" href="https://scholar.google.com/citations?user=uno6C3UAAAAJ&sortby=pubdate" target="_blank" rel="noopener noreferrer">
      <span>Google Scholar</span> {% include icon-arrow-up-right.html %}
    </a>
  </div>

  <div class="pub-ledger">
    {% for pub in site.data.publications %}
      <a class="pub-row" href="{{ pub.doi }}" target="_blank" rel="noopener noreferrer">
        <span class="pub-row__year">{{ pub.year }}</span>
        <div>
          <h3 class="pub-row__title no-heading-split">{{ pub.title }}</h3>
          <p class="pub-row__authors">{{ pub.authors_html }}</p>
          <span class="pub-row__venue">{{ pub.venue }}</span>
        </div>
        <span class="pub-row__action">
          <span class="pub-badge {% if pub.badge == 'First Author' %}pub-badge--first{% endif %}">{{ pub.badge }}</span>
          <span class="pub-arrow" aria-hidden="true">{% include icon-arrow-up-right.html %}</span>
        </span>
      </a>
    {% endfor %}
  </div>
</section>

<section class="section-block" style="padding-top:3rem;" data-reveal>
  <div class="section-header" style="margin-bottom:1.25rem;">
    <div>
      <div class="section-kicker">Recognition</div>
      <h2 class="section-title ed-heading">Awards and Honors</h2>
    </div>
  </div>

  <table class="data-table">
    <tbody>
      <tr>
        <td>
          <span class="data-table__title"><a href="https://engineering.ucdavis.edu/news/beyond-silicon-modeling-materials-behind-future-electronics" target="_blank" rel="noopener noreferrer" style="border-bottom:1px solid var(--border-strong);">Beyond Silicon: Modeling Materials Behind Future Electronics {% include icon-arrow-up-right.html %}</a></span>
          <span class="data-table__sub">UC Davis College of Engineering · Press Feature on organic semiconductor modeling</span>
        </td>
        <td class="data-table__date">Feature</td>
      </tr>
      <tr>
        <td>
          <span class="data-table__title">UC Davis Dissertation Fellowship</span>
          <span class="data-table__sub">Graduate Studies, UC Davis · Top 1% (~$71k stipend, tuition, and research allowance for one year)</span>
        </td>
        <td class="data-table__date">Mar 2026</td>
      </tr>
      <tr>
        <td>
          <span class="data-table__title">DMP Ovshinsky Travel Grant</span>
          <span class="data-table__sub">APS Division of Materials Physics · $750 travel support for the 2026 APS Global Physics Summit</span>
        </td>
        <td class="data-table__date">2026</td>
      </tr>
      <tr>
        <td>
          <span class="data-table__title">Max Planck Institute Fellowship</span>
          <span class="data-table__sub">Graduate Studies, UC Davis · Fellowship award</span>
        </td>
        <td class="data-table__date">Jul 2025</td>
      </tr>
      <tr>
        <td>
          <span class="data-table__title">UC Davis Graduate Research Award</span>
          <span class="data-table__sub">Graduate Studies, UC Davis · $3k grant for research supplies</span>
        </td>
        <td class="data-table__date">Mar 2025</td>
      </tr>
      <tr>
        <td>
          <span class="data-table__title">Outstanding Poster, CHMS Symposium</span>
          <span class="data-table__sub">Department of Chemical Engineering, UC Davis</span>
        </td>
        <td class="data-table__date">2023</td>
      </tr>
      <tr>
        <td>
          <span class="data-table__title">1st Place, Eureka at Kshitij 2020</span>
          <span class="data-table__sub">IIT Kharagpur · Annual technical innovation competition</span>
        </td>
        <td class="data-table__date">Feb 2020</td>
      </tr>
      <tr>
        <td>
          <span class="data-table__title">Top 25 Teams in India, Empresario 2020</span>
          <span class="data-table__sub">E-Cell IIT Kharagpur · Selected from 1,400 teams nationwide</span>
        </td>
        <td class="data-table__date">Jan 2020</td>
      </tr>
      <tr>
        <td>
          <span class="data-table__title">1st Place, Azeotropy Entrepreneurship Competition</span>
          <span class="data-table__sub">IIT Bombay · Nanotechnology innovation and technical feasibility study</span>
        </td>
        <td class="data-table__date">Mar 2019</td>
      </tr>
    </tbody>
  </table>
</section>

<section class="section-block" style="padding-top:3rem;padding-bottom:0;" data-reveal>
  <div class="section-header" style="margin-bottom:1.5rem;">
    <div>
      <div class="section-kicker">Presentations</div>
      <h2 class="section-title ed-heading">Selected Conferences</h2>
    </div>
  </div>

  <div class="cap-columns">
    <div class="cap-col">
      <span class="cap-col__num">2026 · Denver, CO</span>
      <h3 class="cap-col__title no-heading-split">APS March Meeting 2026</h3>
      <ul class="clean-list">
        <li><em>Talk</em> · Understanding the effect of fluorination on charge transport in organic semiconductors</li>
        <li><em>Poster</em> · Structural effects of TADF molecules on device performance</li>
      </ul>
    </div>

    <div class="cap-col">
      <span class="cap-col__num">2026 · Atlanta, GA</span>
      <h3 class="cap-col__title no-heading-split">ACS Spring 2026</h3>
      <ul class="clean-list">
        <li><em>Talk</em> · Understanding structure and phonon signatures using a voxelization approach to MD simulations</li>
        <li><em>Talk</em> · Structural effects of TADF molecules on device performance</li>
      </ul>
    </div>

    <div class="cap-col">
      <span class="cap-col__num">2026 · Italy</span>
      <h3 class="cap-col__title no-heading-split">Gordon Research Seminar &amp; Conference</h3>
      <p class="cap-col__desc">Electronic Processes in Organic Materials. Selected as speaker (GRS) and poster presenter (GRC).</p>
    </div>
  </div>
</section>
