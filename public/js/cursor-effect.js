// Futuristic cursor trail – only on desktop (width ≥ 768px)
(function() {
  // Check if mobile – if so, exit immediately
  if (window.innerWidth < 768) return;

  const config = {
    maxParticles: 25,
    particleSize: 4,
    particleColor: '100, 200, 255',
    lineColor: '100, 200, 255',
    lineOpacity: 0.3,
    connectionDistance: 70,
    fadeSpeed: 0.95,
    drift: 0.5,
    mouseMoveThrottle: 5
  };

  let canvas, ctx;
  let particles = [];
  let mouseX = 0, mouseY = 0;
  let lastUpdate = 0;
  let animationFrame;

  function initCanvas() {
    canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '9999';
    document.body.appendChild(canvas);

    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
  }

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function onMouseMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;

    const now = Date.now();
    if (now - lastUpdate > config.mouseMoveThrottle) {
      particles.push({
        x: mouseX,
        y: mouseY,
        vx: (Math.random() - 0.5) * config.drift,
        vy: (Math.random() - 0.5) * config.drift,
        size: config.particleSize * (0.7 + Math.random() * 0.6),
        opacity: 1,
        life: 1,
        color: config.particleColor
      });

      if (particles.length > config.maxParticles) {
        particles.shift();
      }

      lastUpdate = now;
    }
  }

  function onTouchMove(e) {
    e.preventDefault();
    if (e.touches.length) {
      mouseX = e.touches[0].clientX;
      mouseY = e.touches[0].clientY;
      const now = Date.now();
      if (now - lastUpdate > config.mouseMoveThrottle) {
        particles.push({
          x: mouseX,
          y: mouseY,
          vx: (Math.random() - 0.5) * config.drift,
          vy: (Math.random() - 0.5) * config.drift,
          size: config.particleSize * (0.7 + Math.random() * 0.6),
          opacity: 1,
          life: 1,
          color: config.particleColor
        });
        if (particles.length > config.maxParticles) {
          particles.shift();
        }
        lastUpdate = now;
      }
    }
  }

  function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life *= config.fadeSpeed;
      p.opacity = p.life;
      if (p.life < 0.01) {
        particles.splice(i, 1);
      }
    }
  }

  function drawConnections() {
    ctx.lineWidth = 1;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < config.connectionDistance) {
          const opacity = config.lineOpacity * 
                          (1 - dist / config.connectionDistance) * 
                          (particles[i].opacity + particles[j].opacity) / 2;
          ctx.strokeStyle = `rgba(${config.lineColor}, ${opacity})`;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  function drawParticles() {
    particles.forEach(p => {
      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.shadowColor = `rgba(${p.color}, ${p.opacity * 0.8})`;
      ctx.shadowBlur = 10;
      ctx.fillStyle = `rgba(${p.color}, 1)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * p.opacity, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function animate() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    updateParticles();
    drawConnections();
    drawParticles();
    animationFrame = requestAnimationFrame(animate);
  }

  function start() {
    initCanvas();
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    animate();
  }

  window.addEventListener('load', start);
})();