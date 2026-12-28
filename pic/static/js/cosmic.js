/* ============================================================
   AIMD — cosmic motion layer
   Starfield canvas, scroll parallax, card tilt, magnetic
   buttons, spotlight tracking, stat counters, scan overlay
   and hero scroll choreography.
   Progressive enhancement only; honours reduced motion and
   falls back gracefully when a feature is unsupported.
   ============================================================ */

(function () {
  "use strict";

  const reduceQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;
  const finePointer = window.matchMedia
    ? window.matchMedia("(hover: hover) and (pointer: fine)")
    : null;

  function reducedMotion() {
    return Boolean(reduceQuery && reduceQuery.matches);
  }

  function hasFinePointer() {
    return !finePointer || finePointer.matches;
  }

  function init() {
    initStarfield();
    initParallax();
    initTilt();
    initMagnetic();
    initSpotlight();
    initCounters();
    initScanOverlay();
    initHeroScroll();
  }

  /* ------------------------------------------------------------
     Starfield — lightweight canvas constellation behind the page.
     Three depth tiers, soft twinkle and rare shooting stars.
     Pauses when the tab is hidden; static frame under reduced motion.
     ------------------------------------------------------------ */
  function initStarfield() {
    const canvas = document.getElementById("starfield");
    if (!canvas) return;

    let ctx;
    try {
      ctx = canvas.getContext("2d");
    } catch (error) {
      ctx = null;
    }
    if (!ctx) return;

    const TAU = Math.PI * 2;
    const COLORS = [
      [255, 255, 255],
      [255, 255, 255],
      [255, 255, 255],
      [216, 185, 255],
      [216, 185, 255],
      [184, 172, 201],
      [151, 71, 255],
      [236, 69, 168],
      [94, 234, 212],
    ];

    let width = 0;
    let height = 0;
    let stars = [];
    let shooting = [];
    let elapsed = 0;
    let nextShot = 0;
    let raf = 0;
    let lastDraw = 0;
    let running = false;
    let resizeRaf = 0;

    function buildStars() {
      const count = Math.round(
        Math.min(220, Math.max(60, (width * height) / 9000))
      );
      stars = [];

      for (let i = 0; i < count; i++) {
        const depth = 0.3 + Math.random() * 0.7;
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.35 + Math.random() * (depth > 0.8 ? 1.2 : 0.8),
          alpha: 0.22 + Math.random() * 0.62,
          phase: Math.random() * TAU,
          speed: 0.4 + Math.random() * 1.5,
          vx: (0.002 + Math.random() * 0.006) * depth,
          color: COLORS[(Math.random() * COLORS.length) | 0],
          halo: Math.random() < 0.12,
        });
      }

      nextShot = 2400 + Math.random() * 4200;
      shooting = [];
    }

    function resize() {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildStars();
    }

    function spawnShot(time) {
      const fromLeft = Math.random() < 0.72;
      const dir = fromLeft ? 1 : -1;
      const slope = 0.2 + Math.random() * 0.24;
      const speed = 0.62 + Math.random() * 0.42;

      shooting.push({
        start: time,
        x: fromLeft
          ? width * (0.06 + Math.random() * 0.42)
          : width * (0.52 + Math.random() * 0.42),
        y: height * (0.03 + Math.random() * 0.3),
        vx: dir * speed * Math.cos(slope),
        vy: speed * Math.sin(slope),
        life: 720 + Math.random() * 460,
        tail: 150 + Math.random() * 70,
        color: Math.random() < 0.35 ? [236, 150, 220] : [216, 185, 255],
      });
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const x = ((star.x + time * star.vx) % width + width) % width;
        const alpha =
          star.alpha *
          (0.68 + 0.32 * Math.sin(time * 0.001 * star.speed + star.phase));
        const c = star.color;

        if (star.halo) {
          ctx.fillStyle =
            "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (alpha * 0.13).toFixed(3) + ")";
          ctx.beginPath();
          ctx.arc(x, star.y, star.r * 3.4, 0, TAU);
          ctx.fill();
        }

        ctx.fillStyle =
          "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(x, star.y, star.r, 0, TAU);
        ctx.fill();
      }

      if (!shooting.length) return;

      for (let i = shooting.length - 1; i >= 0; i--) {
        const shot = shooting[i];
        const age = time - shot.start;
        if (age >= shot.life) {
          shooting.splice(i, 1);
          continue;
        }

        const progress = age / shot.life;
        const fade = Math.sin(progress * Math.PI);
        const headX = shot.x + shot.vx * age;
        const headY = shot.y + shot.vy * age;
        const tailMs = Math.min(age, shot.tail);
        const tailX = headX - shot.vx * tailMs;
        const tailY = headY - shot.vy * tailMs;
        const c = shot.color;

        const gradient = ctx.createLinearGradient(tailX, tailY, headX, headY);
        gradient.addColorStop(0, "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0)");
        gradient.addColorStop(0.72, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (fade * 0.34).toFixed(3) + ")");
        gradient.addColorStop(1, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (fade * 0.92).toFixed(3) + ")");

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(headX, headY);
        ctx.stroke();

        ctx.fillStyle = "rgba(255,255,255," + (fade * 0.9).toFixed(3) + ")";
        ctx.beginPath();
        ctx.arc(headX, headY, 1.5, 0, TAU);
        ctx.fill();
      }
    }

    function frame(now) {
      if (!running) return;
      raf = window.requestAnimationFrame(frame);

      const delta = now - lastDraw;
      if (delta < 30) return;

      lastDraw = now;
      elapsed += Math.min(delta, 64);

      if (elapsed > nextShot && shooting.length < 2 && width > 520) {
        spawnShot(elapsed);
        nextShot = elapsed + 7200 + Math.random() * 8000;
      }

      draw(elapsed);
    }

    function start() {
      if (running || reducedMotion() || document.hidden) return;
      running = true;
      lastDraw = window.performance.now();
      raf = window.requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    }

    function sync() {
      if (reducedMotion()) {
        stop();
        elapsed = 0;
        shooting = [];
        draw(900);
        return;
      }
      if (document.hidden) {
        stop();
        return;
      }
      draw(elapsed);
      start();
    }

    window.addEventListener(
      "resize",
      function () {
        if (resizeRaf) return;
        resizeRaf = window.requestAnimationFrame(function () {
          resizeRaf = 0;
          resize();
          if (reducedMotion() || !running) draw(elapsed);
        });
      },
      { passive: true }
    );

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else sync();
    });

    if (reduceQuery) {
      if (reduceQuery.addEventListener) reduceQuery.addEventListener("change", sync);
      else if (reduceQuery.addListener) reduceQuery.addListener(sync);
    }

    resize();
    sync();
  }

  /* ------------------------------------------------------------
     Scroll parallax — uses the standalone `translate` property so it
     composes with transforms/animated layers instead of fighting them.
     ------------------------------------------------------------ */
  function initParallax() {
    if (reducedMotion()) return;

    const layers = Array.from(document.querySelectorAll("[data-parallax]"));
    if (!layers.length) return;

    const config = layers.map(function (layer) {
      const raw = parseFloat(layer.getAttribute("data-parallax"));
      return {
        el: layer,
        factor: Number.isFinite(raw) ? raw : 0.25,
      };
    });

    let ticking = false;

    const update = function () {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      for (let i = 0; i < config.length; i++) {
        const item = config[i];
        const shift = Math.round(y * item.factor * 0.35 * 100) / 100;
        item.el.style.translate = "0 " + shift + "px";
      }
    };

    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );

    update();
  }

  /* ------------------------------------------------------------
     Card tilt — writes --tilt-x / --tilt-y consumed by the CSS
     transform on [data-tilt]. Subtle by design.
     ------------------------------------------------------------ */
  function initTilt() {
    if (reducedMotion() || !hasFinePointer()) return;

    const cards = Array.from(document.querySelectorAll("[data-tilt]"));
    if (!cards.length) return;

    cards.forEach(function (card) {
      const rawMax = parseFloat(card.getAttribute("data-tilt-max"));
      const max = Number.isFinite(rawMax) ? rawMax : 5;
      let frame = 0;
      let tiltX = 0;
      let tiltY = 0;

      const apply = function () {
        frame = 0;
        card.style.setProperty("--tilt-x", tiltX.toFixed(2) + "deg");
        card.style.setProperty("--tilt-y", tiltY.toFixed(2) + "deg");
      };

      const schedule = function () {
        if (!frame) frame = window.requestAnimationFrame(apply);
      };

      const move = function (event) {
        if (event.pointerType && event.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;

        // Tilt the card gently toward the pointer.
        tiltY = -px * 2 * max;
        tiltX = py * 2 * max;
        schedule();
      };

      const reset = function () {
        tiltX = 0;
        tiltY = 0;
        schedule();
      };

      card.addEventListener("pointerenter", move);
      card.addEventListener("pointermove", move, { passive: true });
      card.addEventListener("pointerleave", reset);
      card.addEventListener("pointercancel", reset);
      card.addEventListener("blur", reset);
    });
  }

  /* ------------------------------------------------------------
     Magnetic buttons — small, clamped pull toward the cursor.
     ------------------------------------------------------------ */
  function initMagnetic() {
    if (reducedMotion() || !hasFinePointer()) return;

    const buttons = Array.from(document.querySelectorAll(".btn-magnetic"));
    if (!buttons.length) return;

    buttons.forEach(function (button) {
      let frame = 0;
      let dx = 0;
      let dy = 0;
      let rect = null;

      const apply = function () {
        frame = 0;
        if (!dx && !dy) {
          button.style.transform = "";
          return;
        }
        button.style.transform =
          "translate3d(" + dx.toFixed(2) + "px, " + dy.toFixed(2) + "px, 0)";
      };

      const schedule = function () {
        if (!frame) frame = window.requestAnimationFrame(apply);
      };

      button.addEventListener("pointerenter", function (event) {
        if (event.pointerType && event.pointerType !== "mouse") return;
        rect = button.getBoundingClientRect();
      });

      button.addEventListener(
        "pointermove",
        function (event) {
          if (event.pointerType && event.pointerType !== "mouse") return;
          if (!rect || (!rect.width && !rect.height)) {
            rect = button.getBoundingClientRect();
          }
          if (!rect.width || !rect.height) return;

          const relX =
            (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
          const relY =
            (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

          dx = Math.max(-1, Math.min(1, relX)) * 7;
          dy = Math.max(-1, Math.min(1, relY)) * 4.5;
          schedule();
        },
        { passive: true }
      );

      const reset = function () {
        rect = null;
        dx = 0;
        dy = 0;
        schedule();
      };

      button.addEventListener("pointerleave", reset);
      button.addEventListener("pointercancel", reset);
      button.addEventListener("blur", reset);
    });
  }

  /* ------------------------------------------------------------
     Spotlight tracking — sets --mx / --my in pixels on [data-glow]
     cards and injects a decorative .glow-spot layer.
     ------------------------------------------------------------ */
  function initSpotlight() {
    const targets = Array.from(document.querySelectorAll("[data-glow]"));
    if (!targets.length) return;

    targets.forEach(function (target) {
      if (!target.querySelector(":scope > .glow-spot")) {
        const spot = document.createElement("span");
        spot.className = "glow-spot";
        spot.setAttribute("aria-hidden", "true");
        target.insertBefore(spot, target.firstChild);
      }

      if (reducedMotion()) return;

      let frame = 0;
      let mx = 0;
      let my = 0;

      const apply = function () {
        frame = 0;
        target.style.setProperty("--mx", mx.toFixed(1) + "px");
        target.style.setProperty("--my", my.toFixed(1) + "px");
      };

      target.addEventListener(
        "pointermove",
        function (event) {
          if (event.pointerType && event.pointerType === "touch") return;
          const rect = target.getBoundingClientRect();
          if (!rect.width || !rect.height) return;

          mx = event.clientX - rect.left;
          my = event.clientY - rect.top;
          if (!frame) frame = window.requestAnimationFrame(apply);
        },
        { passive: true }
      );
    });
  }

  /* ------------------------------------------------------------
     Stat counters — count up once when scrolled into view.
     The server-rendered number stays the source of truth.
     ------------------------------------------------------------ */
  function initCounters() {
    const nodes = Array.from(document.querySelectorAll("[data-count]"));
    if (!nodes.length) return;
    if (reducedMotion()) return;
    if (!("IntersectionObserver" in window)) return;
    if (typeof window.requestAnimationFrame !== "function") return;

    const items = [];

    const parseTarget = function (node) {
      const attr = node.getAttribute("data-count");
      const source =
        attr !== null && attr.trim() !== ""
          ? attr
          : (node.textContent || "").replace(/,/g, "");
      const value = Number(String(source).replace(/[^0-9.-]/g, ""));
      return Number.isFinite(value) ? value : null;
    };

    const settle = function (item) {
      item.done = true;
      item.node.textContent = String(item.target);
    };

    const run = function (item) {
      if (item.done) return;
      item.done = true;

      const target = item.target;
      const duration = 1100;
      const start = window.performance.now();

      const tick = function (now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        item.node.textContent = String(Math.round(target * eased));
        if (progress < 1) {
          window.requestAnimationFrame(tick);
        } else {
          item.node.textContent = String(target);
        }
      };

      window.requestAnimationFrame(tick);
    };

    nodes.forEach(function (node) {
      const target = parseTarget(node);
      if (target === null || target <= 0) return;

      const item = { node: node, target: target, done: false };
      items.push(item);
      node.textContent = "0";

      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            run(item);
          });
        },
        { threshold: 0.35 }
      );

      observer.observe(node);
    });

    if (!items.length) return;

    // bfcache restores must never leave a counter frozen mid-animation.
    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      items.forEach(settle);
    });
  }

  /* ------------------------------------------------------------
     Scan overlay — shown only while a real, valid submission is
     in flight. Mirrors the selected image; cleaned up on bfcache.
     ------------------------------------------------------------ */
  function initScanOverlay() {
    const overlay = document.getElementById("scanOverlay");
    const form = document.getElementById("scanForm");
    if (!overlay || !form) return;

    // Escape <main>'s stacking context.
    if (overlay.parentNode !== document.body) {
      document.body.appendChild(overlay);
    }

    const image = document.getElementById("scanOverlayImg");
    const input = document.getElementById("id_image");
    const previewImg = document.getElementById("uploadPreviewImg");
    const root = document.documentElement;

    let timer = 0;
    let open = false;

    const close = function () {
      if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
      open = false;
      overlay.hidden = true;
      overlay.classList.remove("is-open");
      root.classList.remove("is-scanning");
      if (image) image.removeAttribute("src");
    };

    form.addEventListener("submit", function (event) {
      if (event.defaultPrevented) return;
      if (typeof form.checkValidity === "function" && !form.checkValidity()) {
        return;
      }

      const file = input && input.files && input.files[0];
      if (!file) return;

      const type = (file.type || "").toLowerCase();
      if (
        type &&
        type !== "image/jpeg" &&
        type !== "image/png" &&
        type !== "image/webp"
      ) {
        return;
      }
      if (file.size > 10 * 1024 * 1024) return;

      const src =
        previewImg && (previewImg.currentSrc || previewImg.getAttribute("src"));
      if (image) {
        if (src && src !== "about:blank") image.src = src;
        else image.removeAttribute("src");
      }

      overlay.hidden = false;
      open = true;
      window.requestAnimationFrame(function () {
        if (open) overlay.classList.add("is-open");
      });
      root.classList.add("is-scanning");

      // Safety net: never trap the page behind the overlay.
      timer = window.setTimeout(function () {
        if (open) close();
      }, 90000);
    });

    window.addEventListener("pageshow", close);
  }

  /* ------------------------------------------------------------
     Hero scroll choreography — gentle background drift and a
     scroll cue that fades once you start moving.
     ------------------------------------------------------------ */
  function initHeroScroll() {
    if (reducedMotion()) return;

    const hero = document.getElementById("hero");
    if (!hero) return;

    const bg = hero.querySelector(".hero-bg");
    const cue = hero.querySelector(".scroll-cue");
    if (!bg && !cue) return;

    let ticking = false;

    const update = function () {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;

      if (bg) {
        const shift = Math.round(Math.min(y, 900) * 0.18);
        bg.style.translate = "0 " + shift + "px";
      }

      if (cue) {
        const fade = Math.max(0, 1 - y / 260);
        cue.style.opacity = fade.toFixed(3);
        cue.style.pointerEvents = fade <= 0 ? "none" : "";
      }
    };

    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );

    update();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
