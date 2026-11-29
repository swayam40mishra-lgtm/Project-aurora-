
const canvas = document.getElementById("portrait");
const ctx = canvas.getContext("2d");

const opening = document.getElementById("opening");
const experience = document.getElementById("experience");
const photoSetup = document.getElementById("photoSetup");

const enterBtn = document.getElementById("enterBtn");
const photoInput = document.getElementById("photoInput");

let img = new Image();
let particles = [];
let ripples = [];

let width = 0;
let height = 0;
let zoom = 1.8;
let ready = false;

const pointer = {
    x: -1000,
    y: -1000,
    active: false
};

enterBtn.onclick = () => {
    photoSetup.style.display = "flex";
};

photoInput.onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);

    img.onload = () => {
        opening.style.opacity = "0";

        setTimeout(() => {
            opening.style.display = "none";
            experience.style.display = "block";
            photoSetup.style.display = "none";

            resizeCanvas();
            experience.style.opacity = "1";

            URL.revokeObjectURL(url);
        }, 1200);
    };

    img.src = url;
};

function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = rect.width;
    height = rect.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (img.complete && img.naturalWidth) {
        createParticles();
    }
}

function createParticles() {

    const temp = document.createElement("canvas");
    const tctx = temp.getContext("2d", {
        willReadFrequently: true
    });

    // Particle resolution
    const cols = Math.min(180, Math.floor(width / 4));
    const rows = Math.floor(cols * height / width);

    temp.width = cols;
    temp.height = rows;

    // Preserve complete photograph
    const scale = Math.min(
        cols / img.width,
        rows / img.height
    );

    const iw = img.width * scale;
    const ih = img.height * scale;

    tctx.drawImage(
        img,
        (cols - iw) / 2,
        (rows - ih) / 2,
        iw,
        ih
    );

    const pixels = tctx.getImageData(
        0, 0, cols, rows
    ).data;

    particles = [];

    const cellW = width / cols;
    const cellH = height / rows;

    for (let y = 0; y < rows; y++) {

        for (let x = 0; x < cols; x++) {

            const i = (y * cols + x) * 4;

            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];
            const a = pixels[i + 3];

            if (a < 20) continue;

            particles.push({

                // Original position
                x: (x + 0.5) * cellW,
                y: (y + 0.5) * cellH,

                // Current position
                px: (x + 0.5) * cellW,
                py: (y + 0.5) * cellH,

                // Original photograph colours
                color: `rgba(${r},${g},${b},${a / 255})`,

                // Individual particle size
                size: Math.max(
                    1.2,
                    Math.min(cellW, cellH) * 0.52
                ),

                vx: 0,
                vy: 0
            });
        }
    }

    zoom = 1.8;
    ready = true;
}

function animate() {

    ctx.clearRect(0, 0, width, height);

    if (ready) {

        // Cinematic zoom out
        zoom += (1 - zoom) * 0.025;

        ctx.save();

        ctx.translate(width / 2, height / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-width / 2, -height / 2);

        particles.forEach(p => {

            // Touch interaction
            if (pointer.active) {

                const dx = p.px - pointer.x;
                const dy = p.py - pointer.y;

                const distance = Math.sqrt(dx * dx + dy * dy);

                const radius = 95;

                if (distance < radius && distance > 0) {

                    const force = (radius - distance) / radius;

                    p.vx += (dx / distance) * force * 3;
                    p.vy += (dy / distance) * force * 3;
                }
            }

            // Smooth particle movement
            p.vx += (p.x - p.px) * 0.035;
            p.vy += (p.y - p.py) * 0.035;

            p.vx *= 0.88;
            p.vy *= 0.88;

            p.px += p.vx;
            p.py += p.vy;

            // Draw original photo colour
            ctx.beginPath();

            ctx.fillStyle = p.color;

            ctx.arc(
                p.px,
                p.py,
                p.size,
                0,
                Math.PI * 2
            );

            ctx.fill();

        });

        ctx.restore();
    }

    // Ripple effects
    ripples.forEach((r, i) => {

        r.radius += 3;
        r.alpha -= 0.018;

        ctx.beginPath();

        ctx.arc(
            r.x,
            r.y,
            r.radius,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle =
            `rgba(255,120,190,${Math.max(0,r.alpha)})`;

        ctx.lineWidth = 2;
        ctx.stroke();

        if (r.alpha <= 0) {
            ripples.splice(i, 1);
        }

    });

    requestAnimationFrame(animate);
}

// Touch and mouse interaction
canvas.addEventListener("pointerdown", e => {

    const rect = canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    pointer.x = x;
    pointer.y = y;
    pointer.active = true;

    ripples.push({
        x,
        y,
        radius: 2,
        alpha: 1
    });

});

canvas.addEventListener("pointermove", e => {

    const rect = canvas.getBoundingClientRect();

    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;

});

canvas.addEventListener("pointerleave", () => {
    pointer.active = false;
});

canvas.addEventListener("pointerup", () => {
    pointer.active = false;
});

window.addEventListener("resize", () => {
    if (experience.style.display === "block") {
        resizeCanvas();
    }
});

// Start animation
resizeCanvas();
animate();
  
