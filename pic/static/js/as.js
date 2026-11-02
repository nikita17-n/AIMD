/**
 * AIMD - Main JavaScript
 */

document.addEventListener('DOMContentLoaded', function () {
    // ---- Mobile Nav Toggle ----
    const navToggle = document.querySelector('.nav-toggle');
    const navbarNav = document.querySelector('.navbar-nav');

    if (navToggle && navbarNav) {
        navToggle.addEventListener('click', function () {
            navbarNav.classList.toggle('active');
        });
    }

    // ---- Auto-dismiss Alerts ----
    const alerts = document.querySelectorAll('.alert-dismissible');
    alerts.forEach(function (alert) {
        const closeBtn = alert.querySelector('.alert-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', function () {
                alert.style.opacity = '0';
                alert.style.transition = 'opacity 0.3s ease';
                setTimeout(function () {
                    alert.remove();
                }, 300);
            });
        }

        // Auto-dismiss after 5 seconds
        setTimeout(function () {
            if (alert.parentNode) {
                alert.style.opacity = '0';
                alert.style.transition = 'opacity 0.3s ease';
                setTimeout(function () {
                    alert.remove();
                }, 300);
            }
        }, 5000);
    });

    // ---- Smooth Scroll ----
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

    // ---- Form Validation ----
    const forms = document.querySelectorAll('form[data-validate]');
    forms.forEach(function (form) {
        form.addEventListener('submit', function (e) {
            let valid = true;
            const requiredFields = form.querySelectorAll('[required]');

            requiredFields.forEach(function (field) {
                const errorEl = field.parentElement.querySelector('.form-error');
                if (errorEl) errorEl.remove();

                if (!field.value.trim()) {
                    valid = false;
                    field.style.borderColor = 'var(--danger)';
                    const error = document.createElement('span');
                    error.className = 'form-error';
                    error.textContent = 'This field is required.';
                    field.parentElement.appendChild(error);
                } else {
                    field.style.borderColor = '';
                }

                // Email validation
                if (field.type === 'email' && field.value.trim()) {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(field.value.trim())) {
                        valid = false;
                        field.style.borderColor = 'var(--danger)';
                        const error = document.createElement('span');
                        error.className = 'form-error';
                        error.textContent = 'Please enter a valid email address.';
                        field.parentElement.appendChild(error);
                    }
                }
            });

            if (!valid) {
                e.preventDefault();
            }
        });
    });

    // ---- File Upload Zone ----
    const uploadZones = document.querySelectorAll('.upload-zone');
    uploadZones.forEach(function (zone) {
        const fileInput = zone.querySelector('input[type="file"]');

        if (fileInput) {
            zone.addEventListener('click', function () {
                fileInput.click();
            });

            zone.addEventListener('dragover', function (e) {
                e.preventDefault();
                zone.style.borderColor = 'var(--primary)';
                zone.style.background = 'var(--primary-light)';
            });

            zone.addEventListener('dragleave', function (e) {
                e.preventDefault();
                zone.style.borderColor = '';
                zone.style.background = '';
            });

            zone.addEventListener('drop', function (e) {
                e.preventDefault();
                zone.style.borderColor = '';
                zone.style.background = '';
                if (e.dataTransfer.files.length) {
                    fileInput.files = e.dataTransfer.files;
                    updateUploadPreview(zone, e.dataTransfer.files[0]);
                }
            });

            fileInput.addEventListener('change', function () {
                if (this.files.length) {
                    updateUploadPreview(zone, this.files[0]);
                }
            });
        }
    });

    function updateUploadPreview(zone, file) {
        const preview = zone.querySelector('.upload-preview');
        if (preview) {
            preview.innerHTML = '<strong>Selected:</strong> ' + file.name +
                ' (' + formatFileSize(file.size) + ')';
        }
    }

    function formatFileSize(bytes) {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / 1048576).toFixed(1) + ' MB';
    }

    // ---- Animate on Scroll ----
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    if ('IntersectionObserver' in window && animatedElements.length) {
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animated');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        animatedElements.forEach(function (el) {
            observer.observe(el);
        });
    }

    // ---- Dashboard Sidebar Active State ----
    const sidebarLinks = document.querySelectorAll('.sidebar-nav a');
    const currentPath = window.location.pathname;
    sidebarLinks.forEach(function (link) {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });

    // ---- Confirm Dialog ----
    const confirmElements = document.querySelectorAll('[data-confirm]');
    confirmElements.forEach(function (el) {
        el.addEventListener('click', function (e) {
            const message = el.getAttribute('data-confirm') || 'Are you sure?';
            if (!confirm(message)) {
                e.preventDefault();
            }
        });
    });

    // ---- Character Counter ----
    const textareas = document.querySelectorAll('textarea[data-max-length]');
    textareas.forEach(function (textarea) {
        const maxLength = parseInt(textarea.getAttribute('data-max-length'), 10);
        const counter = textarea.parentElement.querySelector('.char-counter');

        if (counter) {
            textarea.addEventListener('input', function () {
                const remaining = maxLength - this.value.length;
                counter.textContent = this.value.length + ' / ' + maxLength + ' characters';
                if (remaining < 0) {
                    counter.style.color = 'var(--danger)';
                } else {
                    counter.style.color = '';
                }
            });
        }
    });
});
