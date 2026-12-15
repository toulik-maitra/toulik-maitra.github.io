/**
 * Lightweight UI Motion, Adaptive Header & Theme Controller
 * - Coolors Slate Light Mode (default) / Dark Mode toggle
 * - Adaptive frosted header over the Ink Wash hero
 * - Progressive reveal fallback when CSS scroll-driven view() is unavailable
 * - Cursor spotlight coordinates (--mx, --my) on .surface-card elements
 * - Automatic Editor's Note first-word Bold / rest Italic heading split
 */
(function () {
  "use strict";

  const SUN_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>';
  const MOON_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function syncThemeButton(btn, theme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#DCDDDD" : "#36363B");
    }
    if (!btn) return;
    btn.innerHTML = theme === "dark" ? SUN_ICON : MOON_ICON;
    btn.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"
    );
    btn.title = theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode";
  }

  function initTheme() {
    const btn = document.getElementById("theme-switch");
    const current = document.documentElement.getAttribute("data-theme") || "light";
    syncThemeButton(btn, current);
    if (!btn) return;
    btn.addEventListener("click", () => {
      const next =
        document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("tm-theme-v2", next);
      } catch (_e) {}
      syncThemeButton(btn, next);
    });
  }

  function initAdaptiveHeader() {
    const header = document.querySelector(".site-header");
    const hero = document.querySelector('[data-ink-wash="down"]');
    if (!header || !hero) return;

    function update() {
      const rect = hero.getBoundingClientRect();
      const overInk = rect.bottom > 150;
      header.classList.toggle("is-over-ink", overInk);
    }

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
  }

  function initHeadingSplit() {
    document.querySelectorAll("[data-ed-split], .ed-heading").forEach((heading) => {
      if (heading.dataset.splitDone === "true" || heading.classList.contains("no-heading-split")) return;
      if (heading.querySelector(".heading-first-word, .ed-bold")) return;
      const firstChild = heading.firstChild;
      if (!firstChild || firstChild.nodeType !== 3) return;
      const text = firstChild.textContent.trim();
      const idx = text.indexOf(" ");
      if (idx === -1) return;
      const span = document.createElement("span");
      span.className = "heading-first-word";
      span.textContent = text.slice(0, idx);
      firstChild.textContent = text.slice(idx);
      heading.insertBefore(span, firstChild);
      heading.dataset.splitDone = "true";
    });
  }

  function initSpotlights() {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll(".surface-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        card.style.setProperty("--my", `${e.clientY - rect.top}px`);
      });
    });
  }

  function initReveal() {
    const nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasNativeScrollTimeline =
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timeline", "view()");

    if (reduced || hasNativeScrollTimeline || !("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );
    nodes.forEach((n) => io.observe(n));
  }

  function initMediaVariants() {
    document.querySelectorAll("[data-media-container]").forEach((box) => {
      const buttons = box.querySelectorAll("[data-media-variant]");
      const video = box.querySelector("[data-variant-video]");
      if (!buttons.length || !video) return;
      const scope = box.parentElement;
      const captionEl = scope ? scope.querySelector("[data-media-caption]") : null;

      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (btn.classList.contains("is-active")) return;
          buttons.forEach((b) => {
            const active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-selected", active ? "true" : "false");
          });
          const mp4 = btn.getAttribute("data-mp4");
          const webm = btn.getAttribute("data-webm");
          const poster = btn.getAttribute("data-poster");
          const caption = btn.getAttribute("data-caption");

          if (poster) video.setAttribute("poster", poster);
          video.innerHTML = "";
          if (mp4) {
            const s1 = document.createElement("source");
            s1.src = mp4;
            s1.type = "video/mp4";
            video.appendChild(s1);
          }
          if (webm) {
            const s2 = document.createElement("source");
            s2.src = webm;
            s2.type = "video/webm";
            video.appendChild(s2);
          }
          video.load();
          video.play().catch(() => {});
          if (captionEl && caption) captionEl.textContent = caption;
        });
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initAdaptiveHeader();
    initHeadingSplit();
    initSpotlights();
    initReveal();
    initMediaVariants();
  });
})();
