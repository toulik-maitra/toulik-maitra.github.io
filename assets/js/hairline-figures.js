/**
 * Hairline archival project tray ("project-riffle") synced with the active case-study stage.
 * Built on @lucasmarkes/hairline kernel (MIT License, Lucas Marques).
 */
(function () {
  "use strict";
  if (typeof window.HL === "undefined") return;

  const {
    Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run, seg,
    tdone, tset, tval, tween, disposer, mk, place, pointer, reflect, register, tour, inject, unproj,
  } = window.HL;

  function mountProjectRiffle({ stage, svg, read, items, onSelect }) {
    const bag = disposer();
    const N = clamp(items && items.length ? items.length : 4, 3, 8);
    const W = 88, H = 54, G = 17.5, TW = 24, TH = 7, TABS = [6, 32, 58], TK = 1.4;
    const REST = -11, BACK = -23, FWD = 19, LIFT = 17;
    const X0 = -6, X1 = W + 6, Y0 = -10, Y1 = (N - 1) * G + 10, WH = 20, WR = 6, WT = 2.4;

    const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

    function trayPaths(P, front, outer, inner) {
      const far = [
        [poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, WH)))), "sil"],
        [poly(ringAt(P, inner, WH)), "nf"],
        [open(ringAt(P, run(inner, (q) => !front(q)), 2.5)), "nf lo"],
      ];
      const iF = LR(ringAt(P, run(inner, front), WH));
      const oT = LR(ringAt(P, run(outer, front), WH));
      const oB = LR(ringAt(P, run(outer, front), 0));
      const hx = (X0 + X1) / 2;
      const onFront = (ring) => ring.map((q) => P(q.u, Y1, q.v));
      const near = [
        [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), "fo"],
        [open(oT), "nf lo"],
        [open(iF), "nf"],
        [open([oT[0], ...oB, oT[oT.length - 1]]), "nf sil"],
        [poly(onFront(rrect(hx - 11, 6.5, hx + 11, 12.5, 3, 5))), "nf"],
        [poly(onFront(rrect(hx - 9.4, 8, hx + 9.4, 11, 1.5, 5))), "nf lo"],
      ];
      return { far, near };
    }

    function cardShape(i) {
      const n = N - i;
      const t0 = TABS[(n - 1) % 3];
      const shape = fillet(
        [[0, 0], [W, 0], [W, H], [t0 + TW, H], [t0 + TW, H + TH], [t0, H + TH], [t0, H], [0, H]],
        [1, 1, 3.2, 1.8, 2.4, 2.4, 1.8, 3.2]
      );
      return { n, idx: n - 1, t0, shape };
    }

    function pose(P, i, t0, shape, th, lift) {
      const yb = i * G, s = Math.sin(rad(th)), c = Math.cos(rad(th));
      const w = (u, v) => P(u, yb + v * s, v * c + lift);
      const wb = (u, v) => P(u, yb + v * s - TK * c, v * c + TK * s + lift);
      const punch = [];
      const dotGap = Math.min(4.2, (TW - 6) / Math.max(1, N - 1));
      for (let k = 0; k < N; k++) {
        punch.push(w(t0 + TW / 2 + (k - (N - 1) / 2) * dotGap, H + TH / 2));
      }
      return {
        back: poly(shape.map((p) => wb(p[0], p[1]))),
        face: poly(shape.map((p) => w(p[0], p[1]))),
        head: seg(w(7, H - 11), w(W - 7, H - 11)),
        rules: [H - 18, H - 25, H - 32, H - 39].map((v) => seg(w(7, v), w(W - 7, v))).join(""),
        punch,
      };
    }

    const C = Cam(45, 0.5, 1.72);
    fit(
      C,
      [
        [X0, Y0, 0],
        [X1, Y1, -8],
        [X1, Y0, 0],
        [X0, Y1, 0],
        [X0, Y0, H + TH],
        [X1, Y0, H + TH + LIFT],
      ],
      200,
      166
    );
    const P = proj(C);
    const front = facing(C);
    const outer = rrect(X0, Y0, X1, Y1, WR, 6);
    const inner = rrect(X0 + WT, Y0 + WT, X1 - WT, Y1 - WT, WR - WT, 6);
    const paths = trayPaths(P, front, outer, inner);

    const g = mk("g", {}, svg);
    reflect(svg, g, P, front, outer, 0, 14);
    for (const [d, cls] of paths.far) mk("path", { d, class: cls }, g);

    const cards = [];
    for (let i = 0; i < N; i++) {
      const { n, idx, t0, shape } = cardShape(i);
      const grp = mk("g", {}, g);
      const back = mk("path", { class: "lo" }, grp);
      const face = mk("path", { class: "sil" }, grp);
      const head = mk("path", { class: "nf" }, grp);
      const rules = mk("path", { class: "nf lo" }, grp);
      const punch = [];
      for (let k = 0; k < N; k++) {
        punch.push(mk("circle", { r: 1.15, class: "dot " + (k === idx ? "m" : "off") }, grp));
      }
      cards.push({ i, n, idx, t0, shape, back, face, head, rules, punch, a: tween(REST), z: tween(0) });
    }
    for (const [d, cls] of paths.near) mk("path", { d, class: cls }, g);

    const restTopY = cards.map((c) => {
      const yb = c.i * G, s = Math.sin(rad(REST)), co = Math.cos(rad(REST));
      return P(W * 0.5, yb + H * s, H * co);
    });

    let active = N - 1;
    let pinned = 0;

    function applyTargets(pickI, now) {
      for (const c of cards) {
        const d = pickI === -1 ? 0 : Math.abs(c.i - pickI);
        const delay = d * 34;
        if (pickI === -1) {
          const isPinned = c.idx === pinned;
          tset(c.a, isPinned ? 0 : REST, now, delay);
          tset(c.z, isPinned ? LIFT * 0.72 : 0, now, delay);
        } else if (c.i === pickI) {
          tset(c.a, 0, now, 0);
          tset(c.z, LIFT, now, 0);
        } else if (c.i < pickI) {
          tset(c.a, BACK, now, delay);
          tset(c.z, 0, now, delay);
        } else {
          tset(c.a, FWD, now, delay);
          tset(c.z, 0, now, delay);
        }
      }
      const projIdx = pickI === -1 ? pinned : cards[pickI].idx;
      const item = items && items[projIdx];
      read.textContent = item ? `0${projIdx + 1} · ${item.short}` : `0${projIdx + 1}`;
      if (onSelect && pickI !== -1) onSelect(projIdx);
    }

    function drawAll(now) {
      let moving = false;
      for (const c of cards) {
        if (!tdone(c.a, now) || !tdone(c.z, now)) moving = true;
        const th = tval(c.a, now);
        const lift = tval(c.z, now);
        const p = pose(P, c.i, c.t0, c.shape, th, lift);
        c.back.setAttribute("d", p.back);
        c.face.setAttribute("d", p.face);
        c.head.setAttribute("d", p.head);
        c.rules.setAttribute("d", p.rules);
        const isLit = lift > LIFT * 0.45;
        c.face.classList.toggle("hi", isLit);
        c.head.classList.toggle("hi", isLit);
        p.punch.forEach((pt, k) => {
          place(c.punch[k], pt);
          c.punch[k].setAttribute("class", "dot " + (k === c.idx ? (isLit ? "" : "m") : "off"));
        });
      }
      return moving;
    }

    const B = register(stage, (_dt, now) => drawAll(now));
    bag.add(B.unregister);

    function pickFromPoint(pt) {
      const w = unproj(C, pt[0], pt[1], H * 0.72);
      if (w[0] < -14 || w[0] > W + 14 || w[1] < -20 || w[1] > Y1 + 20) return -1;
      let best = -1, bestD = Infinity;
      for (let i = 0; i < N; i++) {
        const d = Math.hypot(pt[0] - restTopY[i][0], pt[1] - restTopY[i][1]);
        if (d < bestD) { bestD = d; best = i; }
      }
      return bestD < 88 ? best : -1;
    }

    applyTargets(-1, performance.now());
    drawAll(performance.now() + 900);

    bag.add(
      pointer(stage, {
        move: (pt) => {
          const hit = pickFromPoint(pt);
          if (hit !== active) {
            active = hit;
            applyTargets(hit, performance.now());
            B.wake();
          }
        },
        down: (pt) => {
          const hit = pickFromPoint(pt);
          if (hit !== -1) {
            pinned = cards[hit].idx;
            active = hit;
            applyTargets(hit, performance.now());
            B.wake();
          }
        },
        leave: () => {
          active = -1;
          applyTargets(-1, performance.now());
          B.wake();
        },
      })
    );
    bag.add(() => svg.replaceChildren());

    return {
      selectProject: (projIdx) => {
        pinned = clamp(projIdx, 0, N - 1);
        const cardI = N - 1 - pinned;
        active = cardI;
        applyTargets(cardI, performance.now());
        B.wake();
      },
      tourStops: [restTopY[N - 1], restTopY[Math.max(0, N - 2)], restTopY[Math.max(0, N - 3)], null],
      destroy: bag.dispose,
    };
  }

  function bootHairline() {
    const containers = document.querySelectorAll('[data-hl-figure="project-riffle"]');
    if (!containers.length) return;
    inject(document);

    containers.forEach((el) => {
      if (el.dataset.hlMounted === "true") return;
      el.dataset.hlMounted = "true";

      const stage = el.querySelector(".hl-stage");
      const read = el.querySelector(".hl-read");
      const playBtn = el.querySelector(".hl-play-btn");
      if (!stage || !read) return;

      stage.setAttribute("data-hairline", "project-riffle");
      stage.setAttribute("role", "img");
      const svg = mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);

      const navItems = Array.from(document.querySelectorAll("[data-project-tab]"));
      const panels = Array.from(document.querySelectorAll("[data-project-panel]"));
      const items = navItems.map((btn) => ({ short: btn.dataset.projectShort || "Project" }));

      function showProject(idx) {
        navItems.forEach((b, k) => {
          const active = k === idx;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });
        panels.forEach((p, k) => {
          const isCurrent = k === idx;
          p.hidden = !isCurrent;
          p.classList.toggle("is-active", isCurrent);
          const vid = p.querySelector("video");
          if (vid) {
            if (isCurrent) vid.play().catch(() => {});
            else vid.pause();
          }
        });
      }

      const api = mountProjectRiffle({ stage, svg, read, items, onSelect: showProject });

      navItems.forEach((btn, idx) => {
        const activate = () => {
          showProject(idx);
          api.selectProject(idx);
        };
        btn.addEventListener("click", activate);
        btn.addEventListener("mouseenter", activate);
      });

      let activeTour = null;
      const startTour = () => {
        if (activeTour) return;
        activeTour = tour(stage, api.tourStops);
        if (playBtn) {
          playBtn.setAttribute("aria-pressed", "true");
          playBtn.textContent = "Pause";
        }
      };
      const stopTour = () => {
        if (!activeTour) return;
        activeTour.stop();
        activeTour = null;
        if (playBtn) {
          playBtn.setAttribute("aria-pressed", "false");
          playBtn.textContent = "Tour";
        }
      };

      if (playBtn) {
        playBtn.addEventListener("click", () => {
          if (activeTour) stopTour();
          else startTour();
        });
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootHairline);
  else bootHairline();
})();
