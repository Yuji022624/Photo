
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");

const W = 420;
const H = 560;
const STEP = 5;

canvas.width = W;
canvas.height = H;

let particles = [];
let connections = [];
let animationFrame = null;
let currentPhoto = "gf1.jpg";

const photo = new Image();

function loadPhoto(filename) {
  photo.onload = () => {
    prepareParticles();
  };

  photo.onerror = () => {
    document.getElementById("caption").textContent =
      "Photo not found! Check image filename.";

    console.error("Cannot load:", filename);
  };

  photo.src = filename + "?v=" + Date.now();
}

function prepareParticles() {
  cancelAnimationFrame(animationFrame);

  particles = [];
  connections = [];

  const offscreen = document.createElement("canvas");
  offscreen.width = W;
  offscreen.height = H;

  const offCtx = offscreen.getContext("2d", {
    willReadFrequently: true
  });

  const scale = Math.min(
    (W - 30) / photo.width,
    (H - 30) / photo.height
  );

  const iw = photo.width * scale;
  const ih = photo.height * scale;

  const ox = (W - iw) / 2;
  const oy = (H - ih) / 2;

  offCtx.fillStyle = "#080817";
  offCtx.fillRect(0, 0, W, H);

  offCtx.drawImage(photo, ox, oy, iw, ih);

  const data = offCtx.getImageData(0, 0, W, H).data;
  const lookup = new Map();

  for (let y = 0; y < H; y += STEP) {
    for (let x = 0; x < W; x += STEP) {

      const i = (y * W + x) * 4;

      if (data[i + 3] < 100) continue;

      const p = {
        x: Math.random() * W,
        y: Math.random() * H,
        tx: x,
        ty: y,
        color: `rgb(${data[i]},${data[i+1]},${data[i+2]})`,
        size: 1.6
      };

      const index = particles.length;

      particles.push(p);
      lookup.set(`${x},${y}`, index);
    }
  }

  particles.forEach((p, i) => {
    const right = lookup.get(`${p.tx + STEP},${p.ty}`);
    const down = lookup.get(`${p.tx},${p.ty + STEP}`);

    if (right !== undefined) connections.push([i, right]);
    if (down !== undefined) connections.push([i, down]);
  });

  document.getElementById("caption").textContent =
    "Watch the magic happen... ✨";

  const startTime = performance.now();
  animate(startTime);
}

function animate(startTime) {

  function draw(now) {

    ctx.clearRect(0, 0, W, H);

    const elapsed = now - startTime;
    const progress = Math.min(elapsed / 6500, 1);

    // Smooth easing
    const ease = 1 - Math.pow(1 - progress, 4);

    // Move particles smoothly
    particles.forEach(p => {

      p.x = p.x + (p.tx - p.x) * 0.09;
      p.y = p.y + (p.ty - p.y) * 0.09;

    });

    // Connecting lines
    if (progress > 0.15) {

      ctx.beginPath();
      ctx.lineWidth = 0.6;
      ctx.strokeStyle =
        `rgba(255,170,220,${0.12 + ease * 0.3})`;

      connections.forEach(([a, b]) => {

        const p1 = particles[a];
        const p2 = particles[b];

        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);

      });

      ctx.stroke();
    }

    // Glowing particles
    ctx.shadowBlur = 0;

    particles.forEach(p => {

      ctx.beginPath();
      ctx.fillStyle = p.color;
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();

    });

    if (progress < 1) {

      animationFrame = requestAnimationFrame(draw);

    } else {

      document.getElementById("caption").textContent =
        "My Favourite Person ❤️";

      document.getElementById("message").style.display = "block";

      document.getElementById("replay").style.display = "inline-block";

    }
  }

  animationFrame = requestAnimationFrame(draw);
}

// Reveal button
document.getElementById("revealBtn").onclick = () => {

  document.getElementById("intro").style.display = "none";

  document.getElementById("animationPage").style.display = "flex";

  document.getElementById("message").style.display = "none";

  document.getElementById("replay").style.display = "none";

  loadPhoto(currentPhoto);

};

// Replay
document.getElementById("replay").onclick = () => {

  document.getElementById("message").style.display = "none";
  document.getElementById("replay").style.display = "none";

  loadPhoto(currentPhoto);

};
