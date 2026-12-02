/**
 * Interactive RDKit 2D / 3D Molecular Explorer
 * Renders verified RDKit ETKDGv3 + MMFF94 3D coordinates and RDKit 2D ACS-1996 SVG depictions
 * harmonized with the Coolors 9-step slate palette (#f8f9fa .. #212529) and Editor's Note typography.
 */
(function () {
  "use strict";

  const ATOM_RADIUS = { C: 6.2, S: 9.0, F: 7.4, N: 7.4, O: 7.2, H: 4.0 };

  function getPalette() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (dark) {
      return {
        bond: "rgba(222, 226, 230, 0.78)",
        bondArom: "rgba(248, 249, 250, 0.3)",
        atomC: ["#f8f9fa", "#adb5bd", "#343a40"],
        atomF: ["#f8f9fa", "#dee2e6", "#6c757d"],
        atomS: ["#e9ecef", "#adb5bd", "#495057"],
        atomN: ["#dee2e6", "#6c757d", "#343a40"],
        label: "#f8f9fa",
        labelSub: "#212529",
        ringStroke: "rgba(248, 249, 250, 0.85)",
      };
    }
    return {
      bond: "rgba(33, 37, 41, 0.78)",
      bondArom: "rgba(52, 58, 64, 0.24)",
      atomC: ["#6c757d", "#343a40", "#212529"],
      atomF: ["#f8f9fa", "#ced4da", "#495057"],
      atomS: ["#dee2e6", "#6c757d", "#343a40"],
      atomN: ["#e9ecef", "#495057", "#212529"],
      label: "#212529",
      labelSub: "#f8f9fa",
      ringStroke: "rgba(33, 37, 41, 0.82)",
    };
  }

  function createViewer(root, molecules) {
    const canvas = root.querySelector(".mol-canvas");
    const svgBox = root.querySelector(".mol-2d-box");
    const svgImg = root.querySelector(".mol-2d-img");
    const tabsEl = root.querySelector(".mol-tabs");
    const modeBtns = root.querySelectorAll("[data-mol-mode]");
    const phononBtn = root.querySelector("[data-mol-phonon]");
    const metaTitle = root.querySelector("[data-mol-title]");
    const metaSub = root.querySelector("[data-mol-sub]");
    const metaFormula = root.querySelector("[data-mol-formula]");
    const metaMw = root.querySelector("[data-mol-mw]");
    const metaRings = root.querySelector("[data-mol-rings]");
    const metaMetric = root.querySelector("[data-mol-metric]");
    const metaPaper = root.querySelector("[data-mol-paper]");
    const metaCcdc = root.querySelector("[data-mol-ccdc]");
    const hintEl = root.querySelector("[data-mol-hint]");

    if (!canvas || !molecules.length) return;
    const ctx = canvas.getContext("2d");

    let activeIdx = 0;
    let mode = "3d";
    let phononOn = true;
    let rotX = 0.34;
    let rotY = -0.42;
    let velX = 0;
    let velY = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let t = 0;
    let visible = true;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) phononOn = false;

    if (tabsEl) {
      tabsEl.innerHTML = "";
      molecules.forEach((m, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mol-tab" + (idx === 0 ? " is-active" : "");
        btn.textContent = m.name.replace(" Trimer", "");
        btn.setAttribute("aria-pressed", idx === 0 ? "true" : "false");
        btn.addEventListener("click", () => selectMolecule(idx));
        tabsEl.appendChild(btn);
      });
    }

    function updateSvgTheme() {
      const m = molecules[activeIdx];
      if (!svgImg || !m) return;
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      svgImg.src = isDark ? m.svg_dark : m.svg_light;
      svgImg.alt = `${m.name} (${m.formula}) 2D RDKit structure`;
    }

    function selectMolecule(idx) {
      activeIdx = idx;
      const m = molecules[idx];
      if (tabsEl) {
        Array.from(tabsEl.children).forEach((b, k) => {
          b.classList.toggle("is-active", k === idx);
          b.setAttribute("aria-pressed", k === idx ? "true" : "false");
        });
      }
      if (metaTitle) metaTitle.textContent = m.name;
      if (metaSub) metaSub.textContent = m.role;
      if (metaFormula) metaFormula.textContent = m.formula;
      if (metaMw) metaMw.textContent = `${m.mw} Da`;
      if (metaRings) metaRings.textContent = `${m.aromatic_rings} aromatic rings`;
      if (metaMetric) metaMetric.textContent = m.metric;
      if (metaCcdc) metaCcdc.textContent = m.ccdc;
      if (metaPaper) {
        metaPaper.textContent = m.paper;
        metaPaper.href = m.doi;
      }
      rotX = m.id === "tpbi" || m.id === "rubrene" ? 0.45 : 0.36;
      rotY = -0.38;
      velX = 0;
      velY = 0;
      updateSvgTheme();
      drawFrame(0);
    }

    function setMode(nextMode) {
      mode = nextMode;
      modeBtns.forEach((b) => {
        const on = b.dataset.molMode === mode;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      canvas.hidden = mode !== "3d";
      if (svgBox) svgBox.hidden = mode !== "2d";
      if (phononBtn) phononBtn.style.display = mode === "3d" ? "" : "none";
      if (hintEl) {
        hintEl.textContent =
          mode === "3d"
            ? "drag to rotate · rdkit etkdgv3 3d"
            : "rdkit acs 1996 2d depiction";
      }
      if (mode === "2d") updateSvgTheme();
    }

    modeBtns.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.molMode)));

    if (phononBtn) {
      phononBtn.setAttribute("aria-pressed", phononOn ? "true" : "false");
      phononBtn.classList.toggle("is-active", phononOn);
      phononBtn.addEventListener("click", () => {
        phononOn = !phononOn;
        phononBtn.setAttribute("aria-pressed", phononOn ? "true" : "false");
        phononBtn.classList.toggle("is-active", phononOn);
      });
    }

    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      velX = 0;
      velY = 0;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotY += dx * 0.0085;
      rotX += dy * 0.0085;
      velY = dx * 0.003;
      velX = dy * 0.003;
    });
    const endDrag = () => { dragging = false; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    function resize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

    function drawFrame(dt) {
      if (mode !== "3d") return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        resize();
      }

      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const m = molecules[activeIdx];
      if (!m) return;

      if (!dragging) {
        rotY += velY + (prefersReduced ? 0 : dt * 0.22);
        rotX += velX;
        velX *= 0.94;
        velY *= 0.94;
      }
      t += dt;

      const pal = getPalette();
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      const scale = Math.min(w * 0.41, h * 0.44);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const fov = 3.4;

      const vibAmp = phononOn ? (m.id === "bdt-f" ? 0.03 : m.id === "bdt-h" ? 0.07 : 0.042) : 0;
      const vibFreq = m.id === "bdt-f" ? 3.4 : 2.2;

      const projected = m.atoms.map((a, idx) => {
        let ax = a.x, ay = a.y, az = a.z;
        if (vibAmp > 0) {
          const wave = Math.sin(t * vibFreq + ax * 4.2 + idx * 0.15);
          az += vibAmp * wave * (0.4 + Math.abs(ax));
          ay += vibAmp * 0.35 * Math.cos(t * vibFreq * 0.8 + ax * 3.0);
        }
        const x1 = ax * cosY + az * sinY;
        const z1 = -ax * sinY + az * cosY;
        const y2 = ay * cosX - z1 * sinX;
        const z2 = ay * sinX + z1 * cosX;
        const persp = fov / (fov - z2 * 0.72);
        return { idx, el: a.el, sx: cx + x1 * scale * persp, sy: cy + y2 * scale * persp, z: z2, persp };
      });

      const items = [];
      for (const [i, j, order] of m.bonds) {
        const a = projected[i], b = projected[j];
        items.push({ type: "bond", z: (a.z + b.z) * 0.5 - 0.01, a, b, order });
      }
      for (const p of projected) items.push({ type: "atom", z: p.z, p });
      items.sort((u, v) => u.z - v.z);

      for (const item of items) {
        if (item.type === "bond") {
          const { a, b, order } = item;
          const depthAlpha = clamp((item.z + 1.2) / 2.4, 0.3, 1);
          const dx = b.sx - a.sx, dy = b.sy - a.sy;
          const len = Math.hypot(dx, dy) || 1;
          const nx = (-dy / len) * 2.2, ny = (dx / len) * 2.2;

          ctx.lineCap = "round";
          ctx.globalAlpha = depthAlpha;
          if (order >= 1.9) {
            ctx.strokeStyle = pal.bond;
            ctx.lineWidth = 1.65;
            ctx.beginPath();
            ctx.moveTo(a.sx + nx, a.sy + ny);
            ctx.lineTo(b.sx + nx, b.sy + ny);
            ctx.moveTo(a.sx - nx, a.sy - ny);
            ctx.lineTo(b.sx - nx, b.sy - ny);
            ctx.stroke();
          } else {
            ctx.strokeStyle = pal.bond;
            ctx.lineWidth = order === 1.5 ? 2.15 : 1.7;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
            if (order === 1.5) {
              ctx.strokeStyle = pal.bondArom;
              ctx.lineWidth = 1.0;
              ctx.beginPath();
              ctx.moveTo(a.sx + nx * 1.15, a.sy + ny * 1.15);
              ctx.lineTo(b.sx + nx * 1.15, b.sy + ny * 1.15);
              ctx.stroke();
            }
          }
          ctx.globalAlpha = 1;
        } else {
          const p = item.p;
          const baseR = (ATOM_RADIUS[p.el] || 6.0) * p.persp * clamp(scale / 115, 0.78, 1.18);
          const depthAlpha = clamp((p.z + 1.4) / 2.5, 0.48, 1);
          const stops = p.el === "F" ? pal.atomF : p.el === "S" ? pal.atomS : p.el === "N" ? pal.atomN : pal.atomC;

          ctx.globalAlpha = depthAlpha;
          const grad = ctx.createRadialGradient(p.sx - baseR * 0.34, p.sy - baseR * 0.34, baseR * 0.12, p.sx, p.sy, baseR);
          grad.addColorStop(0, stops[0]);
          grad.addColorStop(0.55, stops[1]);
          grad.addColorStop(1, stops[2]);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, baseR, 0, Math.PI * 2);
          ctx.fill();

          if (p.el === "F" || p.el === "S" || p.el === "N") {
            ctx.strokeStyle = pal.ringStroke;
            ctx.lineWidth = p.el === "F" ? 1.55 : 1.0;
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, baseR + (p.el === "F" ? 2.8 : 1.5), 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = p.el === "F" ? pal.labelSub : pal.label;
            ctx.font = `600 ${Math.round(Math.max(8, baseR * 1.02))}px "Editor27sNote", Georgia, serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(p.el, p.sx, p.sy + 0.5);
          }
          ctx.globalAlpha = 1;
        }
      }
    }

    let lastTime = performance.now();
    function loop(now) {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (visible && mode === "3d") drawFrame(dt);
      requestAnimationFrame(loop);
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { threshold: 0.05 });
      io.observe(root);
    }

    const mo = new MutationObserver(() => { updateSvgTheme(); drawFrame(0); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("resize", () => { resize(); drawFrame(0); });

    selectMolecule(0);
    setMode("3d");
    resize();
    requestAnimationFrame(loop);
  }

  function boot() {
    const roots = document.querySelectorAll("[data-molecule-explorer]");
    if (!roots.length) return;
    fetch("/assets/data/molecules_3d.json")
      .then((r) => r.json())
      .then((molecules) => roots.forEach((root) => createViewer(root, molecules)))
      .catch((err) => console.warn("Molecule explorer load error:", err));
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
