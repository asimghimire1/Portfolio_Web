/* ── SCROLL TO SECTION (Fixed Nav Offset) ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href').substring(1);
    if (!targetId) return;
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      const navHeight = document.querySelector('nav').offsetHeight + 40;
      const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: elementPosition - navHeight,
        behavior: 'smooth'
      });
    }
  });
});

/* ── PARTICLE CONSTELLATION ── */
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
let W, H;
let mouseX = -999, mouseY = -999;
const particles = [];
const MAX_PARTICLES = 40;
const CONNECT_DIST = 100;
const SPAWN_RATE = 1;
let lastMX = -999, lastMY = -999;

/* ── Logo constellation points ── */
const logoPoints = [];
const LOGO_CONNECT_DIST = 40;
let logoReady = false;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  if (logoReady) sampleLogo();
}
resize();
window.addEventListener('resize', resize);

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});

document.addEventListener('mouseleave', () => {
  mouseX = -999;
  mouseY = -999;
});

/* ── Sample logo image into points ── */
const logoImg = new Image();
logoImg.src = 'Images/Logo.png';
logoImg.onload = () => {
  logoReady = true;
  sampleLogo();
};

function sampleLogo() {
  logoPoints.length = 0;
  const offscreen = document.createElement('canvas');
  const logoSize = Math.min(W, H) * 0.28;
  const aspect = logoImg.width / logoImg.height;
  const drawW = logoSize * aspect;
  const drawH = logoSize;
  offscreen.width = drawW;
  offscreen.height = drawH;
  const offCtx = offscreen.getContext('2d');
  offCtx.drawImage(logoImg, 0, 0, drawW, drawH);
  const imageData = offCtx.getImageData(0, 0, drawW, drawH);
  const data = imageData.data;

  const offsetX = W / 2 - drawW / 2;
  const offsetY = H / 2 - drawH / 2;

  const step = Math.max(4, Math.floor(drawW / 50));
  for (let y = 0; y < drawH; y += step) {
    for (let x = 0; x < drawW; x += step) {
      const idx = (y * drawW + x) * 4;
      const a = data[idx + 3];
      if (a > 100) {
        logoPoints.push({
          x: offsetX + x + (Math.random() - 0.5) * 2,
          y: offsetY + y + (Math.random() - 0.5) * 2,
          baseX: offsetX + x,
          baseY: offsetY + y,
          size: 1.2 + Math.random() * 1.2,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
  }
}

/* ── Cursor trail particle ── */
class Particle {
  constructor(x, y) {
    this.x = x + (Math.random() - 0.5) * 30;
    this.y = y + (Math.random() - 0.5) * 30;
    this.vx = (Math.random() - 0.5) * 0.8;
    this.vy = (Math.random() - 0.5) * 0.8;
    this.life = 1;
    this.decay = 0.006 + Math.random() * 0.008;
    this.size = 1.5 + Math.random() * 2;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
  }
  draw() {
    const alpha = this.life * 0.7;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(18, 166, 157, ${alpha})`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(18, 166, 157, ${alpha * 0.15})`;
    ctx.fill();
  }
}

function spawnParticles() {
  const dx = mouseX - lastMX;
  const dy = mouseY - lastMY;
  const moved = Math.sqrt(dx * dx + dy * dy);
  if (mouseX > 0 && moved > 2) {
    for (let i = 0; i < SPAWN_RATE; i++) {
      if (particles.length < MAX_PARTICLES) {
        particles.push(new Particle(mouseX, mouseY));
      }
    }
  }
  lastMX = mouseX;
  lastMY = mouseY;
}

function drawConnections() {
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONNECT_DIST) {
        const alpha = (1 - dist / CONNECT_DIST) * Math.min(particles[i].life, particles[j].life) * 0.3;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(18, 166, 157, ${alpha})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }
}

/* ── Draw logo as constellation web ── */
function drawLogoConstellation(time) {
  if (!logoReady || logoPoints.length === 0) return;

  const mouseNear = mouseX > 0;

  for (let i = 0; i < logoPoints.length; i++) {
    const p = logoPoints[i];
    const float = Math.sin(time * 0.001 + p.phase) * 1.5;
    p.x = p.baseX + float;
    p.y = p.baseY + Math.cos(time * 0.0012 + p.phase) * 1.5;

    let alpha = 0.35;
    let sz = p.size;
    if (mouseNear) {
      const dx = p.x - mouseX;
      const dy = p.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 150) {
        const boost = 1 - dist / 150;
        alpha = 0.35 + boost * 0.55;
        sz = p.size + boost * 1.5;
      }
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(18, 166, 157, ${alpha})`;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(p.x, p.y, sz * 3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(18, 166, 157, ${alpha * 0.1})`;
    ctx.fill();
  }

  for (let i = 0; i < logoPoints.length; i++) {
    for (let j = i + 1; j < logoPoints.length; j++) {
      const dx = logoPoints[i].x - logoPoints[j].x;
      const dy = logoPoints[i].y - logoPoints[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < LOGO_CONNECT_DIST) {
        let alpha = (1 - dist / LOGO_CONNECT_DIST) * 0.18;

        if (mouseNear) {
          const mx = (logoPoints[i].x + logoPoints[j].x) / 2;
          const my2 = (logoPoints[i].y + logoPoints[j].y) / 2;
          const md = Math.sqrt((mx - mouseX) ** 2 + (my2 - mouseY) ** 2);
          if (md < 150) {
            alpha += (1 - md / 150) * 0.25;
          }
        }

        ctx.beginPath();
        ctx.moveTo(logoPoints[i].x, logoPoints[i].y);
        ctx.lineTo(logoPoints[j].x, logoPoints[j].y);
        ctx.strokeStyle = `rgba(18, 166, 157, ${alpha})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animate(time) {
  ctx.clearRect(0, 0, W, H);

  // drawLogoConstellation(time); // Removed center fixed particles as requested

  spawnParticles();
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    if (particles[i].life <= 0) {
      particles.splice(i, 1);
    }
  }
  drawConnections();
  for (const p of particles) {
    p.draw();
  }

  requestAnimationFrame(animate);
}

/* ── EXPERTISE REVEAL OBSERVER ── */
const expertiseObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('reveal');
      expertiseObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

const expSection = document.querySelector('.expertise-sec');
if (expSection) {
  expertiseObserver.observe(expSection);
  
  // Mouse-following glow for cards
  expSection.addEventListener('mousemove', (e) => {
    const cards = expSection.querySelectorAll('.exp-card');
    cards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });
}

/* ── PRELOADER FADE-OUT ── */
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  // Synchronizing with the 3.2s animation - fading out just as "About Me" settles
  setTimeout(() => {
    preloader.classList.add('fade-out');
  }, 3400);
});

/* ── SCROLL-HIJACK VIDEO SCRUB (powered by ScrollyVideo) ── */
(function () {

  var scrollOverlay = document.getElementById('scroll-buttons-overlay');
  var scrollBackdrop = scrollOverlay.querySelector('.scroll-buttons-backdrop');
  var scrollBtnLeft  = scrollOverlay.querySelector('.scroll-btn-left');
  var scrollBtnRight = scrollOverlay.querySelector('.scroll-btn-right');

  // Scroll phases (virtual px) - Slower video scrub, and now slower button reveal
  var VIDEO_END    = 1400; 
  var BUTTONS_IN   = 2000; // Reveal now happens over 600px for a smoother, slower entrance
  var BUTTONS_HOLD = 2600; // Adjusted hold duration
  var BUTTONS_OUT  = 3000; // Adjusted exit duration

  var scrubPos   = 0;
  var isUnlocked = false;

  // ── Init ScrollyVideo ──
  // trackScroll: false — we drive it manually so the page doesn't also scroll
  var sv = new ScrollyVideo({
    scrollyVideoContainer: 'hero-video-container',
    src: 'Images/output1.mp4',
    trackScroll: false,
    full: true,
    sticky: false,
    cover: true,
  });

  /* ── Easing ── */
  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /* ── Update all visuals + drive ScrollyVideo ── */
  function updateVisuals() {
    var divider = document.querySelector('.divider');

    // Phase 1: Scrub video (0 → VIDEO_END)
    if (scrubPos <= VIDEO_END) {
      var progress = scrubPos / VIDEO_END;
      // setTargetTimePercent(0–1, useTransition)
      // true = ScrollyVideo handles its own smooth lerp internally
      sv.setTargetTimePercent(progress, true);

      if (divider) divider.style.transform = 'scaleX(' + progress + ')';

      scrollOverlay.style.opacity      = '0';
      scrollOverlay.style.pointerEvents = 'none';
      scrollBackdrop.style.opacity     = '0';
      scrollBackdrop.style.backdropFilter       = 'blur(0px)';
      scrollBackdrop.style.webkitBackdropFilter = 'blur(0px)';
      scrollBtnLeft.style.opacity      = '0';
      scrollBtnLeft.style.transform    = 'scale(0.3) translateX(0)';
      scrollBtnRight.style.opacity     = '0';
      scrollBtnRight.style.transform   = 'scale(0.3) translateX(0)';
    }

    // Phase 2: Buttons enter (VIDEO_END → BUTTONS_IN)
    else if (scrubPos <= BUTTONS_IN) {
      sv.setTargetTimePercent(1, true); // hold at end frame
      if (divider) divider.style.transform = 'scaleX(1)';

      var t    = (scrubPos - VIDEO_END) / (BUTTONS_IN - VIDEO_END);
      var ease = easeInOutCubic(t);
      var blur   = ease * 14;
      var spread = ease * 80;
      var a      = Math.min(1, ease * 1.5);

      scrollOverlay.style.opacity      = '1';
      scrollOverlay.style.pointerEvents = 'auto';
      scrollBackdrop.style.opacity     = String(ease * 0.7);
      scrollBackdrop.style.backdropFilter       = 'blur(' + blur + 'px)';
      scrollBackdrop.style.webkitBackdropFilter = 'blur(' + blur + 'px)';
      scrollBtnLeft.style.opacity   = String(a);
      scrollBtnLeft.style.transform = 'scale(' + (0.3 + ease * 0.7) + ') translateX(' + (-spread) + 'px)';
      scrollBtnRight.style.opacity   = String(a);
      scrollBtnRight.style.transform = 'scale(' + (0.3 + ease * 0.7) + ') translateX(' + spread + 'px)';
    }

    // Phase 3: Hold buttons steady (BUTTONS_IN → BUTTONS_HOLD)
    else if (scrubPos <= BUTTONS_HOLD) {
      sv.setTargetTimePercent(1, true);
      if (divider) divider.style.transform = 'scaleX(1)';

      scrollOverlay.style.opacity      = '1';
      scrollOverlay.style.pointerEvents = 'auto';
      scrollBackdrop.style.opacity     = '0.7';
      scrollBackdrop.style.backdropFilter       = 'blur(14px)';
      scrollBackdrop.style.webkitBackdropFilter = 'blur(14px)';
      scrollBtnLeft.style.opacity   = '1';
      scrollBtnLeft.style.transform = 'scale(1) translateX(-80px)';
      scrollBtnRight.style.opacity   = '1';
      scrollBtnRight.style.transform = 'scale(1) translateX(80px)';
    }

    // Phase 4: Buttons exit (BUTTONS_HOLD → BUTTONS_OUT)
    else {
      sv.setTargetTimePercent(1, true);
      if (divider) divider.style.transform = 'scaleX(1)';

      var t2    = Math.min(1, (scrubPos - BUTTONS_HOLD) / (BUTTONS_OUT - BUTTONS_HOLD));
      var ease2 = t2 * t2;
      var blur2  = (1 - ease2) * 14;
      var flyOut = ease2 * 400;

      scrollOverlay.style.opacity      = String(1 - ease2);
      scrollOverlay.style.pointerEvents = ease2 >= 0.95 ? 'none' : 'auto';
      scrollBackdrop.style.opacity     = String((1 - ease2) * 0.7);
      scrollBackdrop.style.backdropFilter       = 'blur(' + blur2 + 'px)';
      scrollBackdrop.style.webkitBackdropFilter = 'blur(' + blur2 + 'px)';
      scrollBtnLeft.style.opacity   = String(1 - ease2);
      scrollBtnLeft.style.transform = 'scale(' + (1 - ease2 * 0.4) + ') translateX(' + (-80 - flyOut) + 'px)';
      scrollBtnRight.style.opacity   = String(1 - ease2);
      scrollBtnRight.style.transform = 'scale(' + (1 - ease2 * 0.4) + ') translateX(' + (80 + flyOut) + 'px)';
    }
  }

  /* ── Process scroll delta ── */
  function processDelta(delta) {
    if (isUnlocked) return false;

    scrubPos += delta;
    scrubPos = Math.max(0, scrubPos);

    if (scrubPos >= BUTTONS_OUT) {
      isUnlocked = true;
      scrollOverlay.style.opacity      = '0';
      scrollOverlay.style.pointerEvents = 'none';
      return false; // let page scroll through
    }

    updateVisuals();
    return true; // block page scroll
  }

  /* ── Mouse wheel ── */
  window.addEventListener('wheel', function (e) {
    if (isUnlocked && scrubPos >= BUTTONS_OUT) {
      // Re-lock if user scrolls back to very top
      if (e.deltaY < 0 && window.scrollY <= 10) {
        isUnlocked = false;
        e.preventDefault();
        processDelta(e.deltaY);
      }
      return;
    }
    if (!isUnlocked) {
      e.preventDefault();
      processDelta(e.deltaY);
    }
  }, { passive: false });

  /* ── Touch (mobile) ── */
  var touchStartY = 0;
  window.addEventListener('touchstart', function (e) {
    if (isUnlocked) return;
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (isUnlocked && scrubPos >= BUTTONS_OUT) {
      var currentY = e.touches[0].clientY;
      if (currentY > touchStartY && window.scrollY <= 10) {
        isUnlocked = false;
        e.preventDefault();
        processDelta(-(currentY - touchStartY));
        touchStartY = currentY;
      }
      return;
    }
    if (!isUnlocked) {
      var delta = touchStartY - e.touches[0].clientY;
      touchStartY = e.touches[0].clientY;
      if (processDelta(delta)) e.preventDefault();
    }
  }, { passive: false });

  /* ── Keyboard ── */
  window.addEventListener('keydown', function (e) {
    if (isUnlocked) return;
    var delta = 0;
    if (e.key === 'ArrowDown' || e.key === ' ' || e.key === 'PageDown') delta = 80;
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') delta = -80;
    if (delta !== 0) {
      e.preventDefault();
      processDelta(delta);
    }
  });

})();