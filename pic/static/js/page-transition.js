/* ============================================================
   AIMD — Pixel curtain page transition
   Free Motion build only (no Motion+ APIs).
   Cover -> navigate -> reveal, so Django keeps normal page loads.
   ============================================================ */

(function () {
    "use strict";

    window.__aimdCurtainReady = true;

    var Motion = window.Motion;
    var root = document.documentElement;
    var overlay = document.getElementById("pixel-curtain");
    var grid = overlay ? overlay.querySelector(".pixel-curtain__grid") : null;

    if (!overlay || !grid) {
        root.classList.remove("curtain-covering");
        return;
    }

    var STORAGE_KEY = "aimd:curtain";
    var EASE = [0.22, 1, 0.36, 1];
    var COVER = { duration: 0.3, spread: 0.14, noise: 0.05, angle: 0 };
    var REVEAL = { duration: 0.34, spread: 0.16, noise: 0.05, angle: 180 };
    var MAX_TILES = 420;

    var tiles = [];
    var busy = false;

    function reducedMotion() {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function clearCover() {
        root.classList.remove("curtain-covering");
        root.classList.remove("curtain-animating");
        if (overlay) overlay.style.background = "";
        if (grid) {
            grid.textContent = "";
            grid.style.removeProperty("--curtain-glow");
        }
        tiles = [];
    }

    function tileSize() {
        var min = Math.min(window.innerWidth, window.innerHeight);
        var size = Math.round(min / 8);
        if (size < 64) size = 64;
        if (size > 120) size = 120;
        return size;
    }

    function buildTiles(scale) {
        if (!grid) return false;

        grid.textContent = "";
        tiles = [];

        var size = tileSize();
        var cols = Math.max(1, Math.ceil(window.innerWidth / size));
        var rows = Math.max(1, Math.ceil(window.innerHeight / size));

        // Keep the DOM count bounded on very large screens.
        while (cols * rows > MAX_TILES) {
            size += 8;
            cols = Math.max(1, Math.ceil(window.innerWidth / size));
            rows = Math.max(1, Math.ceil(window.innerHeight / size));
        }

        var w = window.innerWidth / cols;
        var h = window.innerHeight / rows;
        var frag = document.createDocumentFragment();
        var r, c, tile;

        for (r = 0; r < rows; r++) {
            for (c = 0; c < cols; c++) {
                tile = document.createElement("div");
                tile.className = "pixel-tile";
                tile.style.width = w + "px";
                tile.style.height = h + "px";
                tile.style.left = c * w + "px";
                tile.style.top = r * h + "px";
                tile.style.transform = "scale(" + scale + ")";
                frag.appendChild(tile);
                tiles.push(tile);
            }
        }

        grid.appendChild(frag);
        grid.dataset.cols = String(cols);
        grid.dataset.rows = String(rows);
        return true;
    }

    function delays(cols, rows, config) {
        var rad = (config.angle * Math.PI) / 180;
        var cos = Math.cos(rad);
        var sin = Math.sin(rad);
        var count = cols * rows;
        var projected = new Array(count);
        var min = Infinity;
        var max = -Infinity;
        var i, c, r, x, y, p;

        for (i = 0; i < count; i++) {
            c = i % cols;
            r = (i / cols) | 0;
            x = (c + 0.5) / cols;
            y = (r + 0.5) / rows;
            p = x * cos + y * sin;
            projected[i] = p;
            if (p < min) min = p;
            if (p > max) max = p;
        }

        var span = max - min || 1;
        var out = new Array(count);
        for (i = 0; i < count; i++) {
            out[i] =
                ((projected[i] - min) / span) * config.spread +
                Math.random() * config.noise;
        }
        return out;
    }

    function run(config, keyframes) {
        var cols = parseInt(grid.dataset.cols, 10) || 1;
        var rows = parseInt(grid.dataset.rows, 10) || 1;
        var d = delays(cols, rows, config);

        return Motion.animate(tiles, keyframes, {
            duration: config.duration,
            ease: EASE,
            delay: function (i) {
                return d[i];
            },
        }).finished;
    }

    function cover() {
        root.classList.add("curtain-animating");
        overlay.style.background = "transparent";

        if (!buildTiles(0)) return Promise.resolve();

        return run(COVER, { scale: [0, 1], opacity: [0, 1] }).then(function () {
            // Solid fill covers any sub-pixel seam while the browser navigates.
            overlay.style.background = "";
            root.classList.add("curtain-covering");
        });
    }

    function reveal() {
        if (!buildTiles(1)) {
            clearCover();
            return;
        }

        // Fade the bloom out before the tiles start shrinking so it never
        // tints the incoming page.
        grid.style.setProperty("--curtain-glow", "0");

        // Two frames so the fully covering grid is painted before the solid
        // fallback fill is removed.
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                overlay.style.background = "transparent";
                run(REVEAL, { scale: 0, opacity: 0 }).then(clearCover);
            });
        });
    }

    function eligible(anchor, event) {
        if (!anchor || event.defaultPrevented) return false;
        if (event.button !== 0) return false;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
        if (anchor.hasAttribute("download")) return false;
        if (anchor.hasAttribute("data-confirm")) return false;
        if (anchor.hasAttribute("data-no-curtain")) return false;
        if (anchor.target && anchor.target !== "_self") return false;

        var href = anchor.getAttribute("href");
        if (!href || href.charAt(0) === "#") return false;
        if (/^(mailto:|tel:|javascript:|blob:|data:)/i.test(href)) return false;

        var url;
        try {
            url = new URL(anchor.href, window.location.href);
        } catch (e) {
            return false;
        }

        if (url.origin !== window.location.origin) return false;
        if (url.pathname === window.location.pathname && url.search === window.location.search) return false;
        if (url.pathname.indexOf("/admin/") === 0) return false;
        if (url.pathname.indexOf("/static/") === 0) return false;
        if (url.pathname.indexOf("/media/") === 0) return false;
        if (url.pathname.indexOf("/logout") === 0) return false;
        if (/\.(pdf|zip|rar|7z|png|jpe?g|webp|gif|svg|mp4|webm|mp3|wav|csv|xlsx?|docx?)$/i.test(url.pathname)) return false;

        return true;
    }

    document.addEventListener(
        "click",
        function (event) {
            if (busy) {
                event.preventDefault();
                return;
            }

            var target = event.target;
            var anchor =
                target && target.closest ? target.closest("a[href]") : null;

            if (!eligible(anchor, event)) return;
            if (reducedMotion()) return;
            if (!Motion || typeof Motion.animate !== "function") return;

            event.preventDefault();
            busy = true;

            var url = new URL(anchor.href, window.location.href);
            var destination = url.href;

            try {
                window.sessionStorage.setItem(STORAGE_KEY, url.pathname);
            } catch (e) {}

            var coverPromise;
            try {
                coverPromise = cover();
            } catch (e) {
                busy = false;
                clearCover();
                try {
                    window.sessionStorage.removeItem(STORAGE_KEY);
                } catch (e2) {}
                window.location.assign(destination);
                return;
            }

            coverPromise
                .then(function () {
                    // If navigation is blocked or cancelled, never leave the
                    // page covered indefinitely.
                    window.setTimeout(function () {
                        if (root.classList.contains("curtain-covering")) {
                            busy = false;
                            clearCover();
                        }
                    }, 4000);

                    // Let the final covered frame paint before leaving.
                    window.setTimeout(function () {
                        window.location.assign(destination);
                    }, 40);
                })
                .catch(function () {
                    busy = false;
                    clearCover();
                    try {
                        window.sessionStorage.removeItem(STORAGE_KEY);
                    } catch (e) {}
                    window.location.assign(destination);
                });
        },
        false
    );

    window.addEventListener("pageshow", function (event) {
        if (!event.persisted) return;
        busy = false;
        try {
            window.sessionStorage.removeItem(STORAGE_KEY);
        } catch (e) {}
        clearCover();
    });

    if (!Motion || typeof Motion.animate !== "function" || reducedMotion()) {
        clearCover();
        return;
    }

    if (root.classList.contains("curtain-covering")) {
        try {
            window.sessionStorage.removeItem(STORAGE_KEY);
        } catch (e) {}
        reveal();
    } else if (overlay) {
        overlay.style.background = "";
    }

    // Safety net: never leave a visitor on a permanently covered page.
    window.setTimeout(function () {
        if (root.classList.contains("curtain-covering")) {
            clearCover();
        }
    }, 3500);
})();
