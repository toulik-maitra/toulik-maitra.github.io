/**
 * FeralUI StaticGradient — "Ink wash"
 * Direct vanilla port of the exported React StaticGradient component:
 *   NAME       = "Ink wash"
 *   BACKGROUND = "linear-gradient(180deg in oklab, #36363B 25.0%, #DCDDDD 75.0%)"
 *   FALLBACK   = "linear-gradient(180deg, #36363B 25.0%, #DCDDDD 75.0%)"
 *   BLUR       = 4
 *   GRAIN      = 24
 *   TILE       = 256
 *
 * Mounted on [data-ink-wash] containers with a CSS mask-image edge dissolve so
 * the wash melts seamlessly into the page background with zero abrupt cutoff.
 */
(function () {
  "use strict";

  const NAME = "Ink wash";
  const BLUR = 4;
  const GRAIN = 24;
  const TILE = 256;

  let grainTile = null;

  function makeGrainTile() {
    if (grainTile !== null) return grainTile;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = TILE;
      const context = canvas.getContext("2d");
      if (!context) return "";
      const image = context.createImageData(TILE, TILE);
      for (let i = 0; i < image.data.length; i += 4) {
        const value = Math.round(((Math.random() + Math.random()) / 2) * 255);
        image.data[i] = image.data[i + 1] = image.data[i + 2] = value;
        image.data[i + 3] = 255;
      }
      context.putImageData(image, 0, 0);
      grainTile = canvas.toDataURL();
      return grainTile;
    } catch (_e) {
      return "";
    }
  }

  function gradientsFor(direction, dark) {
    const deg = direction === "up" ? "0deg" : "180deg";
    if (dark) {
      return {
        fallback: `linear-gradient(${deg}, #DCDDDD 25.0%, #36363B 75.0%)`,
        oklab: `linear-gradient(${deg} in oklab, #DCDDDD 25.0%, #36363B 75.0%)`,
      };
    }
    return {
      fallback: `linear-gradient(${deg}, #36363B 25.0%, #DCDDDD 75.0%)`,
      oklab: `linear-gradient(${deg} in oklab, #36363B 25.0%, #DCDDDD 75.0%)`,
    };
  }

  function isDark() {
    return document.documentElement.getAttribute("data-theme") === "dark";
  }

  function mountInkWash(host) {
    const dir = host.getAttribute("data-ink-wash") || "down";
    const layer = document.createElement("div");
    layer.className = `ink-wash-layer ink-wash-layer--${dir}`;
    layer.setAttribute("role", "img");
    layer.setAttribute("aria-label", NAME);
    layer.setAttribute("aria-hidden", "true");

    const scale = String(1 + BLUR / 200);
    const fillFallback = document.createElement("div");
    fillFallback.className = "ink-wash-layer__fill";
    fillFallback.style.filter = `blur(${BLUR}px)`;
    fillFallback.style.transform = `scale(${scale})`;

    const fillOklab = document.createElement("div");
    fillOklab.className = "ink-wash-layer__fill";
    fillOklab.style.filter = `blur(${BLUR}px)`;
    fillOklab.style.transform = `scale(${scale})`;

    layer.appendChild(fillFallback);
    layer.appendChild(fillOklab);

    const noise = GRAIN > 0 ? makeGrainTile() : "";
    if (noise) {
      const grain = document.createElement("div");
      grain.className = "ink-wash-layer__grain";
      grain.style.backgroundImage = `url(${noise})`;
      grain.style.backgroundSize = `${TILE}px ${TILE}px`;
      grain.style.opacity = String(GRAIN / 200);
      layer.appendChild(grain);
    }

    host.insertBefore(layer, host.firstChild);

    function applyTheme() {
      const g = gradientsFor(dir, isDark());
      fillFallback.style.background = g.fallback;
      fillOklab.style.background = g.oklab;
    }

    applyTheme();
    return applyTheme;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const hosts = document.querySelectorAll("[data-ink-wash]");
    if (!hosts.length) return;
    const updaters = [];
    hosts.forEach((h) => updaters.push(mountInkWash(h)));

    const mo = new MutationObserver(() => {
      updaters.forEach((fn) => fn());
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
  });
})();
