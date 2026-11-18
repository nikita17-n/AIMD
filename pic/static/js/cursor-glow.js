
document.addEventListener("DOMContentLoaded", () => {
    const glow = document.getElementById("cursor-glow");

    if (!glow ||
        window.matchMedia("(pointer: coarse)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const layers = [...glow.querySelectorAll(".glow-layer")];

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    const positions = layers.map(() => ({
        x: mouseX,
        y: mouseY
    }));

    const settings = [
        { speed: 0.18, x: 0, y: 0 },
        { speed: 0.12, x: 25, y: -20 },
        { speed: 0.08, x: -30, y: 25 },
        { speed: 0.045, x: 15, y: 45 }
    ];

    window.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;

        mouseX = e.clientX;
        mouseY = e.clientY;

        glow.classList.add("active");
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
        glow.classList.remove("active");
    });

    function animate() {
        layers.forEach((layer, i) => {
            const config = settings[i];
            const pos = positions[i];

            pos.x += (mouseX + config.x - pos.x) * config.speed;
            pos.y += (mouseY + config.y - pos.y) * config.speed;

            layer.style.transform =
                `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
        });

        requestAnimationFrame(animate);
    }

    animate();
});
