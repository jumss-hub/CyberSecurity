/* Lightweight UX: particles, lazy video play, reveal-on-scroll, timeline keyboard nav, form handlers.
   No external libs. Keep scripts minimal and performant.
*/

document.addEventListener('DOMContentLoaded', () => {
  // set year in footer
  const y = new Date().getFullYear();
  const yEl = document.getElementById('year');
  if (yEl) yEl.textContent = y;

  /* === SMOOTH SCROLL FOR NAVIGATION === */
  document.querySelectorAll('.nav a, .hero-ctas a, .foot-links a').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  /* === PARTICLES (canvas) === */
  const canvas = document.getElementById('particles');
  let ctx, W, H, particles = [];
  if (canvas && canvas.getContext) {
    ctx = canvas.getContext('2d');
    const DPR = Math.max(1, window.devicePixelRatio || 1);
    function resize() {
      W = canvas.width = Math.floor(canvas.clientWidth * DPR);
      H = canvas.height = Math.floor(canvas.clientHeight * DPR);
      ctx.scale(DPR, DPR);
    }
    resize();
    window.addEventListener('resize', resize);

    function initParticles(count = 28) {
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.clientWidth,
          y: Math.random() * canvas.clientHeight,
          r: 0.6 + Math.random() * 3.6,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          hue: (180 + Math.random() * 120) | 0
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -20) p.x = canvas.clientWidth + 20;
        if (p.x > canvas.clientWidth + 20) p.x = -20;
        if (p.y < -20) p.y = canvas.clientHeight + 20;
        if (p.y > canvas.clientHeight + 20) p.y = -20;
        ctx.beginPath();
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 8);
        g.addColorStop(0, `rgba(0,216,255,0.24)`);
        g.addColorStop(0.6, `rgba(0,255,156,0.08)`);
        g.addColorStop(1, `rgba(0,0,0,0)`);
        ctx.fillStyle = g;
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    initParticles();
    draw();
  }

  /* === LAZY PLAY HERO VIDEO WHEN VISIBLE === */
  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          if (heroVideo.paused) heroVideo.play().catch(() => {});
        } else {
          if (!heroVideo.paused) heroVideo.pause();
        }
      });
    }, { threshold: 0.25 });
    obs.observe(heroVideo);
  }

  /* === REVEAL ON SCROLL === */
  const reveals = document.querySelectorAll('.reveal-up, .reveal-fade, .reveal-left, .reveal-right, .reveal-slide, .reveal-pop');
  if ('IntersectionObserver' in window) {
    const rObs = new IntersectionObserver((entries, o) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          o.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(r => rObs.observe(r));
  } else {
    reveals.forEach(r => r.classList.add('visible'));
  }

  /* === HORIZONTAL TIMELINE === */
  const track = document.querySelector('.timeline-track');
  if (track) {
    track.parentElement.addEventListener('keydown', (ev) => {
      if (ev.key === 'ArrowRight') track.scrollBy({ left: 260, behavior: 'smooth' });
      if (ev.key === 'ArrowLeft') track.scrollBy({ left: -260, behavior: 'smooth' });
    });
    track.parentElement.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) {
        e.preventDefault();
        track.scrollBy({ left: e.deltaY, behavior: 'auto' });
      }
    }, { passive: false });
    track.querySelectorAll('.step').forEach(s => {
      s.addEventListener('mouseenter', () => s.classList.add('active'));
      s.addEventListener('mouseleave', () => s.classList.remove('active'));
    });
  }

  /* === CONTACT FORM HANDLERS === */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      btn.textContent = 'Sending…';
      btn.disabled = true;
      setTimeout(() => {
        btn.textContent = 'Sent ✓';
        form.reset();
        setTimeout(() => { btn.textContent = 'Send Securely'; btn.disabled = false; }, 2000);
      }, 900);
    });
  }

  /* === THEME TOGGLE (LIGHT FIRST, WORKING WITH .alt-tone) === */
  const themeBtn = document.getElementById('themeBtn');
  const body = document.body;
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    body.classList.add('alt-tone');
    themeBtn?.setAttribute('aria-pressed', true);
  } else {
    body.classList.remove('alt-tone');
    themeBtn?.setAttribute('aria-pressed', false);
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const isDark = body.classList.toggle('alt-tone');
      themeBtn.setAttribute('aria-pressed', isDark);
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  /* === FOCUS OUTLINE FOR KEYBOARD USERS === */
  function handleFirstTab(e) {
    if (e.key === 'Tab') {
      document.body.classList.add('user-is-tabbing');
      window.removeEventListener('keydown', handleFirstTab);
    }
  }
  window.addEventListener('keydown', handleFirstTab);
  
});
 
  const track = document.querySelector('.carousel-track');
  const slides = Array.from(track.children);
  let currentIndex = 0;

  function updateSlides() {
    slides.forEach((slide, index) => {
      slide.classList.remove('active');
    });
    slides[currentIndex].classList.add('active');
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
  }

  function autoSlide() {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlides();
  }

  // Initial setup
  updateSlides();

  // Auto-slide every 4 seconds
  setInterval(autoSlide, 6000);

