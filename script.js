// ===== PARTICLE SYSTEM =====
function createParticles(canvasId, count = 60) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let animId;

  function resize() {
    canvas.width = canvas.offsetWidth || window.innerWidth;
    canvas.height = canvas.offsetHeight || window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);
  screen.orientation && screen.orientation.addEventListener('change', () => setTimeout(resize, 200));

  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: -Math.random() * 0.4 - 0.1,
      alpha: Math.random() * 0.6 + 0.1,
      color: Math.random() > 0.5 ? '#c9a84c' : '#a0d4b2'
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      p.x += p.vx;
      p.y += p.vy;
      p.alpha += (Math.random() - 0.5) * 0.01;
      p.alpha = Math.max(0.05, Math.min(0.7, p.alpha));
      if (p.y < -5) { p.y = canvas.height + 5; p.x = Math.random() * canvas.width; }
      if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    });
    ctx.globalAlpha = 1;
    animId = requestAnimationFrame(draw);
  }
  draw();
}

// ===== ENVELOPE ANIMATION =====
const openBtn = document.getElementById('open-btn');
const envBody = document.querySelector('.env-body');
const envCard = document.getElementById('env-card');
const envSeal = document.getElementById('env-seal');
const envelopeScreen = document.getElementById('envelope-screen');
const invitationScreen = document.getElementById('invitation-screen');

createParticles('particles-canvas', 50);

let opened = false;
function openEnvelope() {
  if (opened) return;
  opened = true;
  openBtn.style.opacity = '0';
  openBtn.style.pointerEvents = 'none';

  envSeal.style.transition = 'transform 0.5s ease, opacity 0.5s ease';
  envSeal.style.transform = 'translate(-50%,-50%) scale(0)';
  envSeal.style.opacity = '0';

  setTimeout(() => {
    envBody.classList.add('open');
    const topFlap = document.getElementById('top-flap');
    if (topFlap) {
      topFlap.style.transform = 'rotateX(-180deg)';
      topFlap.style.opacity = '0';
    }
  }, 400);

  setTimeout(() => {
    envCard.classList.add('rising');
  }, 900);

  setTimeout(() => {
    envelopeScreen.classList.remove('active');
    invitationScreen.classList.add('active');
    invitationScreen.style.position = 'relative';
    document.body.style.overflow = 'auto';
    initHero();
    createParticles('hero-particles', 80);
  }, 2000);
}

// Support both click and touch
openBtn.addEventListener('click', openEnvelope);
openBtn.addEventListener('touchend', (e) => { e.preventDefault(); openEnvelope(); }, { passive: false });
envSeal.addEventListener('click', openEnvelope);
envSeal.addEventListener('touchend', (e) => { e.preventDefault(); openEnvelope(); }, { passive: false });

// ===== COUNTDOWN =====
function updateCountdown() {
  const wedding = new Date('2026-04-26T10:00:00');
  const now = new Date();
  const diff = wedding - now;
  if (diff <= 0) {
    ['cd-days','cd-hours','cd-mins','cd-secs'].forEach(id => {
      document.getElementById(id).textContent = '00';
    });
    return;
  }
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
  document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
  document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
  document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
}
setInterval(updateCountdown, 1000);
updateCountdown();

// ===== HERO REVEALS =====
function initHero() {
  const reveals = document.querySelectorAll('.reveal-text');
  reveals.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 300 + i * 200);
  });
}

// ===== SCROLL ANIMATIONS =====
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -40px 0px' };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      if (entry.target.classList.contains('story-item')) {
        entry.target.classList.add('visible');
      } else if (entry.target.classList.contains('event-card')) {
        entry.target.classList.add('visible');
      }
    }
  });
}, observerOptions);

document.querySelectorAll('.story-item, .event-card').forEach(el => observer.observe(el));

// Stagger event cards
document.querySelectorAll('.event-card').forEach((card, i) => {
  card.style.transitionDelay = `${i * 0.15}s`;
});

// ===== RSVP FORM =====
const acceptBtn = document.getElementById('accept-btn');
const declineBtn = document.getElementById('decline-btn');
const rsvpForm = document.getElementById('rsvp-form');
const rsvpSuccess = document.getElementById('rsvp-success');

function submitRSVP(response) {
  rsvpForm.style.animation = 'fadeOut 0.4s ease forwards';
  setTimeout(() => {
    rsvpForm.style.display = 'none';
    rsvpSuccess.classList.add('show');
    rsvpSuccess.querySelector('p').textContent =
      response === 'accept'
        ? 'We look forward to celebrating with you!'
        : 'We will miss you, but thank you for letting us know.';
  }, 400);
}

const fadeOutStyle = document.createElement('style');
fadeOutStyle.textContent = '@keyframes fadeOut{to{opacity:0;transform:translateY(-20px)}}';
document.head.appendChild(fadeOutStyle);

acceptBtn.addEventListener('click', () => submitRSVP('accept'));
declineBtn.addEventListener('click', () => submitRSVP('decline'));

// ===== MUSIC TOGGLE =====
const musicBtn = document.getElementById('music-btn');
const bgMusic = document.getElementById('bg-music');
const iconPlay = document.getElementById('music-icon-play');
const iconPause = document.getElementById('music-icon-pause');
let musicPlaying = false;

if (musicBtn && bgMusic) {
  function toggleMusic() {
    if (musicPlaying) {
      bgMusic.pause();
      musicPlaying = false;
      musicBtn.classList.remove('playing');
      iconPlay.style.display = '';
      iconPause.style.display = 'none';
    } else {
      bgMusic.play().then(() => {
        musicPlaying = true;
        musicBtn.classList.add('playing');
        iconPlay.style.display = 'none';
        iconPause.style.display = '';
      }).catch(() => {});
    }
  }
  musicBtn.addEventListener('click', toggleMusic);
  musicBtn.addEventListener('touchend', (e) => { e.preventDefault(); toggleMusic(); }, { passive: false });
}

// ===== GOLDEN SHIMMER ON NAMES =====
const heroNames = document.querySelector('.hero-names');
if (heroNames) {
  setInterval(() => {
    heroNames.style.textShadow = `0 0 ${20 + Math.random() * 20}px rgba(201,168,76,${0.1 + Math.random() * 0.15})`;
  }, 1500);
}

// ===== PREVENT SCROLL BOUNCE ON IOS =====
document.addEventListener('touchmove', (e) => {
  if (e.target.closest('#envelope-screen')) e.preventDefault();
}, { passive: false });

// ===== DYNAMIC PHOTO SLIDESHOW =====
(function () {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const dots = Array.from(document.querySelectorAll('.slide-dot'));
  const captionEl = document.getElementById('slide-caption-text');
  const prevBtn = document.getElementById('slide-prev');
  const nextBtn = document.getElementById('slide-next');
  const wrapper = document.querySelector('.slideshow-wrapper');

  if (!slides.length || !wrapper) return;

  let current = 0;
  let autoTimer = null;

  function goTo(index) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
    if (captionEl) captionEl.textContent = slides[current].dataset.caption || '';
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(() => goTo(current + 1), 4000);
  }

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  // Arrow buttons
  prevBtn && prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn && nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  // Dot navigation
  dots.forEach(dot => {
    dot.addEventListener('click', () => { goTo(+dot.dataset.index); startAuto(); });
  });

  // Pause on hover / touch hold
  wrapper.addEventListener('mouseenter', stopAuto);
  wrapper.addEventListener('mouseleave', startAuto);

  // Touch swipe support
  let touchStartX = 0;
  wrapper.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; stopAuto(); }, { passive: true });
  wrapper.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) goTo(dx < 0 ? current + 1 : current - 1);
    startAuto();
  }, { passive: true });

  // Kick off
  startAuto();
})();
