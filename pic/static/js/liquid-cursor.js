
document.addEventListener("DOMContentLoaded", () => {
    const cursor = document.getElementById("liquid-cursor");
    const particles = document.getElementById("cursor-particles");

    if (!cursor || !particles) return;

    // Disable on touch devices and reduced-motion preference
    if (
        window.matchMedia("(pointer: coarse)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    let cursorX = mouseX;
    let cursorY = mouseY;

    let lastParticleTime = 0;

    document.addEventListener("pointermove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        cursor.classList.add("visible");

        const now = performance.now();

        // Generate droplets at controlled intervals
        if (now - lastParticleTime > 35) {
            createParticle(mouseX, mouseY);
            lastParticleTime = now;
        }
    });

    function createParticle(x, y) {
        const particle = document.createElement("span");

        particle.className = "cursor-particle";

        const size = Math.random() * 5 + 3;

        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.left = `${x + (Math.random() - 0.5) * 12}px`;
        particle.style.top = `${y + (Math.random() - 0.5) * 12}px`;

        particles.appendChild(particle);

        particle.addEventListener("animationend", () => {
            particle.remove();
        });
        
    }

    // Smooth cursor movement
    function animateCursor() {
        cursorX += (mouseX - cursorX) * 0.22;
        cursorY += (mouseY - cursorY) * 0.22;

        cursor.style.left = `${cursorX}px`;
        cursor.style.top = `${cursorY}px`;

        requestAnimationFrame(animateCursor);
    }

    animateCursor();

    // Hover effects
    document.addEventListener("pointerover", (e) => {
        if (e.target.closest("a, button, input, select, textarea, label")) {
            cursor.classList.add("hovering");
        }
    });

    document.addEventListener("pointerout", (e) => {
        if (e.target.closest("a, button, input, select, textarea, label")) {
            cursor.classList.remove("hovering");
        }
    });

    // Click effect
    document.addEventListener("pointerdown", () => {
        cursor.classList.add("clicking");
    });

    document.addEventListener("pointerup", () => {
        cursor.classList.remove("clicking");
    });

    // Hide when pointer leaves the page
    document.addEventListener("pointerleave", () => {
        cursor.classList.remove("visible");
    });

    document.addEventListener("pointerenter", () => {
        cursor.classList.add("visible");
    });
});
