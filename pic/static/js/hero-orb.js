
document.addEventListener("DOMContentLoaded", () => {
    const scene = document.getElementById("art-scene");

    if (
        !scene ||
        matchMedia("(pointer: coarse)").matches ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    document.addEventListener("pointermove", (e) => {
        targetY = ((e.clientX / innerWidth) - 0.5) * 14;
        targetX = ((e.clientY / innerHeight) - 0.5) * -14;
    });

    document.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
    });

    function animate() {
        currentX += (targetX - currentX) * 0.035;
        currentY += (targetY - currentY) * 0.035;

        scene.style.transform =
            `rotateX(${currentX}deg) rotateY(${currentY}deg)`;

        requestAnimationFrame(animate);
    }

    animate();
});
