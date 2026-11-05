/* ============================================================
   AIMD — Shared JavaScript (vanilla, no frameworks)
   Navbar, scroll animations, notifications, smooth scroll, year
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Notification system (global) ---------- */
  window.showNotification = function (message, type) {
    const existing = document.querySelector('.notification');
    if (existing) existing.remove();

    const notification = document.createElement('div');
    notification.className = 'notification notification--' + (type || 'info');
    notification.innerHTML = '<span>' + message + '</span>';

    const styles = {
      position: 'fixed',
      top: '90px',
      right: '24px',
      padding: '14px 24px',
      borderRadius: '12px',
      fontSize: '0.9rem',
      fontWeight: '500',
      zIndex: '9999',
      maxWidth: '380px',
      lineHeight: '1.5',
      animation: 'fadeIn 0.3s ease',
      border: '1px solid'
    };
    Object.assign(notification.style, styles);

    if (type === 'error') {
      notification.style.background = 'rgba(248, 113, 113, 0.12)';
      notification.style.borderColor = 'rgba(248, 113, 113, 0.3)';
      notification.style.color = '#f87171';
    } else if (type === 'success') {
      notification.style.background = 'rgba(52, 211, 153, 0.12)';
      notification.style.borderColor = 'rgba(52, 211, 153, 0.3)';
      notification.style.color = '#34d399';
    } else {
      notification.style.background = 'rgba(96, 165, 250, 0.15)';
      notification.style.borderColor = 'rgba(96, 165, 250, 0.3)';
      notification.style.color = '#60a5fa';
    }

    document.body.appendChild(notification);

    setTimeout(function () {
      notification.style.opacity = '0';
      notification.style.transition = 'opacity 0.3s ease';
      setTimeout(function () { notification.remove(); }, 300);
    }, 4000);
  };

  /* ---------- Navbar: scroll effect & mobile toggle ---------- */
  const navbar = document.querySelector('.navbar');
  const navToggle = document.querySelector('.nav-toggle');
  const navbarNav = document.querySelector('.navbar-nav');

  function handleScroll() {
    if (window.scrollY > 20) {
      if (navbar) navbar.classList.add('scrolled');
    } else {
      if (navbar) navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (navToggle && navbarNav) {
    navToggle.addEventListener('click', function () {
      navToggle.classList.toggle('open');
      navbarNav.classList.toggle('open');
      const expanded = navToggle.classList.contains('open');
      navToggle.setAttribute('aria-expanded', expanded);
    });

    navbarNav.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () {
        navToggle.classList.remove('open');
        navbarNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Active nav link highlighting ---------- */
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href && currentPath.endsWith(href) && href !== '/') {
      link.classList.add('active');
    } else if (href === '/' && currentPath === '/') {
      link.classList.add('active');
    }
  });

  /* ---------- Scroll animations (Intersection Observer) ---------- */
  const animatedElements = document.querySelectorAll('.animate-on-scroll');

  if ('IntersectionObserver' in window && animatedElements.length > 0) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );

    animatedElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    animatedElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }

  /* ---------- Smooth scroll for anchor links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ---------- Current year in footer ---------- */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- Mouse-following gradient glow (desktop, non-touch only) ---------- */
  (function () {
    'use strict';

    var glow = document.getElementById('cursor-glow');
    var isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    var isMobile = window.matchMedia('(max-width: 768px)').matches;

    if (!glow || isTouch || isMobile) {
      return;
    }

    var layers = glow.querySelectorAll('.glow-layer');
    if (!layers.length) {
      return;
    }

    var targetX = window.innerWidth / 2;
    var targetY = window.innerHeight / 2;

    var positions = Array.from(layers, function () {
      return { x: targetX, y: targetY };
    });

    // Per-layer offsets so the blobs bloom around the cursor rather than stacking perfectly
    var offsets = [
      { dx: 0, dy: 0, scale: 1.0 },
      { dx: 55, dy: -45, scale: 0.85 },
      { dx: -85, dy: 65, scale: 0.75 },
      { dx: 40, dy: 100, scale: 0.9 }
    ];

    window.addEventListener('mousemove', function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
    }, { passive: true });

    function render() {
      var lerp = 0.10; // lower = smoother, more delayed follow

      positions.forEach(function (pos, i) {
        var opt = offsets[i] || offsets[0];
        var tx = targetX + opt.dx;
        var ty = targetY + opt.dy;

        pos.x += (tx - pos.x) * lerp;
        pos.y += (ty - pos.y) * lerp;

        layers[i].style.transform =
          'translate3d(' + pos.x + 'px, ' + pos.y + 'px, 0) ' +
          'translate(-50%, -50%) scale(' + opt.scale + ')';
      });

      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  })();

})();
