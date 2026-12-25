/* ============================================================
   AIMD — shared frontend interactions
   Mobile navigation, form feedback, upload preview, reveals.
   Progressive enhancement only; Django forms still submit normally.
   ============================================================ */

(function () {
  "use strict";

  function init() {
    initNavigation();
    initSamePageLinks();
    initHeaderState();
    initLoadingForms();
    initPasswordToggles();
    initUpload();
    initFlashMessages();
    initReveal();
  }

  function initNavigation() {
    const toggle = document.getElementById("mobileToggle");
    const nav = document.getElementById("mainNav");
    if (!toggle || !nav) return;

    const isOpen = () => nav.classList.contains("open");
    const setOpen = (open) => {
      nav.classList.toggle("open", open);
      toggle.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    };

    toggle.addEventListener("click", (event) => {
      event.stopPropagation();
      setOpen(!isOpen());
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest && event.target.closest("a, button")) setOpen(false);
    });

    document.addEventListener("click", (event) => {
      if (!isOpen()) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      setOpen(false);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 800 && isOpen()) setOpen(false);
    });

    setOpen(false);
  }

  function initSamePageLinks() {
    document.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!anchor) return;
      if (anchor.hasAttribute("download") || anchor.hasAttribute("data-confirm")) return;
      if (anchor.target && anchor.target !== "_self") return;

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch (error) {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname !== window.location.pathname) return;
      if (url.search !== window.location.search) return;
      if (url.hash !== window.location.hash) return;

      // Clicking the active page link should not reload the page.
      event.preventDefault();
    });
  }

  function initHeaderState() {
    const header = document.getElementById("siteHeader");
    if (!header) return;

    let ticking = false;
    const update = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    };

    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }, { passive: true });

    update();
  }

  function initLoadingForms() {
    const forms = Array.from(document.querySelectorAll("form[data-loading-form]"));
    if (!forms.length) return;

    const resetForm = (form) => {
      const button = form.querySelector("[data-loading-button]");
      if (!button || !button.dataset.originalHtml) return;

      button.innerHTML = button.dataset.originalHtml;
      button.disabled = false;
      button.classList.remove("is-loading");
      button.removeAttribute("aria-busy");
      delete button.dataset.originalHtml;
      delete button.dataset.loadingButton;

      form.classList.remove("is-submitting");
      form.removeAttribute("aria-busy");
    };

    forms.forEach((form) => {
      form.addEventListener("submit", (event) => {
        if (event.defaultPrevented) return;
        if (typeof form.checkValidity === "function" && !form.checkValidity()) return;

        const submitter = event.submitter && event.submitter.form === form ? event.submitter : null;
        const button = submitter || form.querySelector('button[type="submit"]');
        if (!button || button.disabled || button.dataset.loadingButton) return;

        const label = button.dataset.loadingLabel || "Please wait…";
        button.dataset.originalHtml = button.innerHTML;
        button.dataset.loadingButton = "true";
        button.classList.add("is-loading");
        button.disabled = true;
        button.setAttribute("aria-busy", "true");

        const spinner = document.createElement("span");
        spinner.className = "btn-spinner";
        spinner.setAttribute("aria-hidden", "true");
        const text = document.createElement("span");
        text.textContent = label;
        button.replaceChildren(spinner, text);

        form.classList.add("is-submitting");
        form.setAttribute("aria-busy", "true");
      });
    });

    // Restored from bfcache: never leave a previously submitted form stuck loading.
    window.addEventListener("pageshow", () => {
      forms.forEach(resetForm);
    });
  }

  function initPasswordToggles() {
    document.querySelectorAll("[data-password-toggle]").forEach((button) => {
      button.addEventListener("click", () => {
        const shell = button.closest(".input-shell");
        const input = shell ? shell.querySelector("input") : null;
        if (!input) return;

        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.setAttribute("aria-pressed", String(show));
        button.setAttribute("aria-label", show ? "Hide password" : "Show password");
        button.textContent = show ? "Hide" : "Show";
      });
    });
  }

  function initUpload() {
    const fileInput = document.getElementById("id_image");
    const dropzone = document.getElementById("dropzone");
    if (!fileInput || !dropzone) return;

    const empty = document.getElementById("uploadEmpty");
    const preview = document.getElementById("uploadPreview");
    const previewImg = document.getElementById("uploadPreviewImg");
    const previewName = document.getElementById("uploadPreviewName");
    const previewMeta = document.getElementById("uploadPreviewMeta");
    const errorBox = document.getElementById("uploadError");
    const status = document.getElementById("uploadStatus");
    if (!empty || !preview || !previewImg) return;

    const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
    const MAX_BYTES = 10 * 1024 * 1024;
    let previewUrl = "";
    let dragDepth = 0;

    fileInput.setAttribute("aria-describedby", "fileName");

    const formatBytes = (bytes) => {
      if (!Number.isFinite(bytes) || bytes <= 0) return "Image file";
      if (bytes >= 1024 * 1024) {
        return (bytes / (1024 * 1024)).toFixed(bytes >= MAX_BYTES ? 0 : 1) + " MB";
      }
      return Math.max(1, Math.round(bytes / 1024)) + " KB";
    };

    const announce = (message) => {
      if (status) status.textContent = message;
    };

    const setError = (message) => {
      if (errorBox) {
        errorBox.textContent = message || "";
        errorBox.hidden = !message;
      }
      dropzone.classList.toggle("has-error", Boolean(message));
      if (message) announce(message);
    };

    const releasePreview = () => {
      if (!previewUrl) return;
      URL.revokeObjectURL(previewUrl);
      previewUrl = "";
    };

    const showEmptyState = () => {
      releasePreview();
      previewImg.onerror = null;
      previewImg.removeAttribute("src");
      previewImg.removeAttribute("alt");
      preview.hidden = true;
      empty.hidden = false;
      dropzone.classList.remove("has-file");
    };

    const handleSelection = () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) {
        setError("");
        showEmptyState();
        announce("No image selected.");
        return;
      }

      const type = (file.type || "").toLowerCase();
      const allowedByType = ALLOWED_TYPES.indexOf(type) !== -1;
      const allowedByName = /\.(jpe?g|png|webp)$/i.test(file.name || "");
      if (type ? !allowedByType : !allowedByName) {
        fileInput.value = "";
        showEmptyState();
        setError("Choose a JPG, PNG or WEBP image.");
        return;
      }

      if (file.size > MAX_BYTES) {
        fileInput.value = "";
        showEmptyState();
        setError("This image is larger than 10 MB. Choose a smaller file.");
        return;
      }

      setError("");
      releasePreview();
      previewUrl = URL.createObjectURL(file);
      previewImg.onerror = () => {
        showEmptyState();
        announce((file.name || "The selected image") + " was selected. Preview unavailable.");
      };
      previewImg.alt = "Preview of " + (file.name || "selected image");
      previewImg.src = previewUrl;

      if (previewName) previewName.textContent = file.name || "Selected image";
      if (previewMeta) {
        const typeLabel = type
          ? type.replace("image/", "").replace("jpeg", "jpg").toUpperCase() + " image"
          : "Image";
        previewMeta.textContent = formatBytes(file.size) + " · " + typeLabel;
      }

      empty.hidden = true;
      preview.hidden = false;
      dropzone.classList.add("has-file");
      announce("Selected image: " + (file.name || "image") + ", " + formatBytes(file.size) + ".");
    };

    const hasFiles = (event) => {
      const data = event.dataTransfer;
      if (!data) return false;
      return Array.prototype.indexOf.call(data.types || [], "Files") !== -1;
    };

    fileInput.addEventListener("change", handleSelection);

    dropzone.addEventListener("dragenter", (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      event.stopPropagation();
      dragDepth += 1;
      dropzone.classList.add("dragging");
    });

    dropzone.addEventListener("dragover", (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      dropzone.classList.add("dragging");
    });

    dropzone.addEventListener("dragleave", (event) => {
      event.preventDefault();
      event.stopPropagation();
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) dropzone.classList.remove("dragging");
    });

    dropzone.addEventListener("drop", (event) => {
      event.preventDefault();
      event.stopPropagation();
      dragDepth = 0;
      dropzone.classList.remove("dragging");
      if (!hasFiles(event) || !event.dataTransfer.files.length) return;

      let dropped = event.dataTransfer.files;
      if (dropped.length > 1 && typeof DataTransfer === "function") {
        try {
          const single = new DataTransfer();
          single.items.add(dropped[0]);
          dropped = single.files;
        } catch (error) {
          // Fall back to the full FileList; handleSelection uses the first file.
        }
      }

      try {
        fileInput.files = dropped;
      } catch (error) {
        setError("Could not attach the dropped file. Use “Browse files” instead.");
        return;
      }

      handleSelection();
    });

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) handleSelection();
    });
  }

  function initFlashMessages() {
    document.querySelectorAll("[data-flash-close]").forEach((button) => {
      button.addEventListener("click", () => {
        const flash = button.closest(".flash");
        if (!flash) return;
        flash.classList.add("is-leaving");
        window.setTimeout(() => flash.remove(), 220);
      });
    });
  }

  function initReveal() {
    const items = Array.from(document.querySelectorAll("[data-reveal]"));
    if (!items.length) return;
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    let observer;
    try {
      root.classList.add("reveal-ready");
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

      items.forEach((item) => observer.observe(item));

      window.addEventListener("pageshow", (event) => {
        if (!event.persisted) return;
        items.forEach((item) => {
          item.classList.add("is-visible");
          observer.unobserve(item);
        });
      });
    } catch (error) {
      if (observer) observer.disconnect();
      root.classList.remove("reveal-ready");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
