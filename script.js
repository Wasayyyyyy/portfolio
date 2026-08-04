/* ============================================================
   NAVBAR — scroll state + active link + hamburger
============================================================ */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');
const navItems  = document.querySelectorAll('.nav-link');
const sections  = document.querySelectorAll('section[id]');

const progressBar = document.getElementById('scroll-progress');
const backToTop   = document.getElementById('back-to-top');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 50);
  highlightNav();
  maybeAnimateBars();

  // Scroll progress
  const docH  = document.documentElement.scrollHeight - window.innerHeight;
  const pct   = docH > 0 ? (window.scrollY / docH) * 100 : 0;
  progressBar.style.width = pct + '%';

  // Back to top visibility
  backToTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

navItems.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

function highlightNav() {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 130) current = sec.id;
  });
  navItems.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}

/* ============================================================
   REVEAL ON SCROLL
============================================================ */
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el       = entry.target;
    const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    const idx      = siblings.indexOf(el);
    setTimeout(() => el.classList.add('visible'), idx * 90);
    revealObs.unobserve(el);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* ============================================================
   SKILL BAR ANIMATION
============================================================ */
let barsAnimated = false;

function maybeAnimateBars() {
  if (barsAnimated) return;
  const skillsSection = document.getElementById('skills');
  if (!skillsSection) return;
  if (skillsSection.getBoundingClientRect().top < window.innerHeight * 0.85) {
    barsAnimated = true;
    document.querySelectorAll('.bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.w + '%';
    });
  }
}

/* ============================================================
   TYPEWRITER EFFECT — hero subtitle
============================================================ */
const heroSub = document.getElementById('hero-sub');
if (heroSub) {
  const lines = [
    'UX/UI Designer & AI Student',
    'HCI Specialist',
    'Design Systems Thinker',
    'Vice President, ACM CUI Wah',
  ];
  let li = 0, ci = 0, deleting = false, paused = false;

  function type() {
    if (paused) return;
    const word = lines[li];
    if (!deleting) {
      ci++;
      heroSub.textContent = word.slice(0, ci);
      if (ci === word.length) {
        paused = true;
        setTimeout(() => { paused = false; deleting = true; type(); }, 2400);
        return;
      }
    } else {
      ci--;
      heroSub.textContent = word.slice(0, ci);
      if (ci === 0) {
        deleting = false;
        li = (li + 1) % lines.length;
      }
    }
    setTimeout(type, deleting ? 38 : 68);
  }

  setTimeout(type, 1100);
}

/* ============================================================
   HERO CURSOR GLOW
============================================================ */
const hero = document.querySelector('.hero');
if (hero) {
  hero.addEventListener('mousemove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    hero.style.setProperty('--my', (e.clientY - r.top)  + 'px');
  }, { passive: true });
}

/* ============================================================
   CONTACT FORM — feedback state
============================================================ */
const form       = document.getElementById('contact-form');
const submitBtn  = document.getElementById('submit-btn');

if (form && submitBtn) {
  const origHTML = submitBtn.innerHTML;

  form.addEventListener('submit', e => {
    e.preventDefault();

    submitBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
           stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      Message Sent!`;
    submitBtn.style.cssText = 'background:#16a34a;box-shadow:0 4px 20px rgba(22,163,74,.4);';
    submitBtn.disabled = true;

    setTimeout(() => {
      submitBtn.innerHTML = origHTML;
      submitBtn.removeAttribute('style');
      submitBtn.disabled = false;
      form.reset();
    }, 3200);
  });
}

/* ============================================================
   CAROUSELS — auto-scroll, dots, fade, lightbox
============================================================ */
document.querySelectorAll('.carousel').forEach(carousel => {
  const slides   = carousel.querySelectorAll('.carousel-slide');
  const prev     = carousel.querySelector('.carousel-prev');
  const next     = carousel.querySelector('.carousel-next');
  const dotsWrap = carousel.querySelector('.carousel-dots');
  const curEl    = carousel.querySelector('.c-cur');
  const INTERVAL = 3000;
  let idx    = 0;
  let timer  = null;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    dot.addEventListener('click', e => { e.stopPropagation(); goTo(i); resetTimer(); });
    dotsWrap.appendChild(dot);
  });
  const dots = dotsWrap.querySelectorAll('.carousel-dot');

  function goTo(n) {
    slides[idx].classList.remove('active');
    dots[idx].classList.remove('active');
    idx = (n + slides.length) % slides.length;
    slides[idx].classList.add('active');
    dots[idx].classList.add('active');
    if (curEl) curEl.textContent = idx + 1;
  }

  function startTimer() {
    timer = setInterval(() => goTo(idx + 1), INTERVAL);
  }
  function resetTimer() {
    clearInterval(timer);
    startTimer();
  }

  startTimer();

  // Pause on hover
  carousel.addEventListener('mouseenter', () => clearInterval(timer));
  carousel.addEventListener('mouseleave', startTimer);

  prev.addEventListener('click', e => { e.stopPropagation(); goTo(idx - 1); resetTimer(); });
  next.addEventListener('click', e => { e.stopPropagation(); goTo(idx + 1); resetTimer(); });

  // Click slide → lightbox
  slides.forEach(slide => {
    slide.addEventListener('click', () => {
      const img = slide.querySelector('img');
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
      clearInterval(timer);
    });
  });
});

/* ============================================================
   LIGHTBOX
============================================================ */
const lightbox      = document.getElementById('lightbox');
const lightboxImg   = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');

document.querySelectorAll('.proj-img-wrap').forEach(wrap => {
  wrap.addEventListener('click', () => {
    const img = wrap.querySelector('.proj-img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  // restart all carousel timers
  document.querySelectorAll('.carousel').forEach(c => c.dispatchEvent(new Event('mouseleave')));
}

/* ============================================================
   SMOOTH ANCHOR FALLBACK (for browsers that ignore CSS scroll-behavior)
============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
