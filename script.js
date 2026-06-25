/* ═══════════════════════════════════════════════════
   SEMUL DAIRY & SWEETS — script.js
═══════════════════════════════════════════════════ */

'use strict';

/* ── LOADER ── */
window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    if (!loader) return;
    setTimeout(() => loader.classList.add('hidden'), 800);
});

/* ── NAVBAR: scroll + active link ── */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function updateNavbar() {
    if (window.scrollY > 60) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
}

function updateActiveLink() {
    let current = '';
    sections.forEach(sec => {
        const top = sec.offsetTop - 120;
        const bottom = top + sec.offsetHeight;
        if (window.scrollY >= top && window.scrollY < bottom) {
            current = sec.getAttribute('id');
        }
    });
    navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
}

window.addEventListener('scroll', () => {
    updateNavbar();
    updateActiveLink();
    toggleScrollTopBtn();
}, { passive: true });

updateNavbar();

/* ── HAMBURGER MENU ── */
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
    const isOpen = navLinksEl.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
});

// Close on link click
document.querySelectorAll('.nav-link, .nav-cta').forEach(link => {
    link.addEventListener('click', () => {
        navLinksEl.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    });
});

// Close on outside click
document.addEventListener('click', e => {
    if (!navbar.contains(e.target) && navLinksEl.classList.contains('open')) {
        navLinksEl.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }
});

/* ── SCROLL REVEAL ── */
const revealEls = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const delay = getComputedStyle(el).getPropertyValue('--delay') || '0s';
            setTimeout(() => {
                el.classList.add('visible');
            }, parseFloat(delay) * 1000);
            revealObserver.unobserve(el);
        }
    });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

/* ── ANIMATED COUNTERS ── */
function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const step = Math.max(1, Math.floor(target / 80));
    let current = 0;

    const update = () => {
        current = Math.min(current + step, target);
        el.textContent = current >= 1000
            ? (current / 1000).toFixed(current % 1000 === 0 ? 0 : 0) + 'K'
            : current;
        if (current < target) {
            setTimeout(update, duration / 80);
        } else {
            el.textContent = target >= 1000 ? (target / 1000) + 'K' : target;
        }
    };
    update();
}

const counterEls = document.querySelectorAll('.stat-num[data-target]');
const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.5 });

counterEls.forEach(el => counterObserver.observe(el));

/* ── SCROLL TO TOP ── */
const scrollTopBtn = document.getElementById('scrollTop');

function toggleScrollTopBtn() {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
}

scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ── SMOOTH SCROLL for anchor links ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
        const target = document.querySelector(anchor.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 72;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    });
});

/* ── GALLERY LIGHTBOX ── */
const galleryItems = document.querySelectorAll('.gallery-item');

// Create lightbox DOM
const lightbox = document.createElement('div');
lightbox.id = 'lightbox';
lightbox.setAttribute('role', 'dialog');
lightbox.setAttribute('aria-modal', 'true');
lightbox.setAttribute('aria-label', 'Image lightbox');
lightbox.innerHTML = `
  <div class="lb-overlay"></div>
  <div class="lb-content">
    <button class="lb-close" aria-label="Close lightbox">&times;</button>
    <img class="lb-img" src="" alt="" />
    <p class="lb-caption"></p>
    <button class="lb-prev" aria-label="Previous">&#8592;</button>
    <button class="lb-next" aria-label="Next">&#8594;</button>
  </div>
`;
document.body.appendChild(lightbox);

// Inject lightbox styles
const lbStyle = document.createElement('style');
lbStyle.textContent = `
#lightbox {
  position: fixed; inset: 0; z-index: 2000;
  display: flex; align-items: center; justify-content: center;
  opacity: 0; visibility: hidden; transition: opacity .3s ease, visibility .3s ease;
}
#lightbox.active { opacity: 1; visibility: visible; }
.lb-overlay {
  position: absolute; inset: 0; background: rgba(10,4,2,.9);
  backdrop-filter: blur(8px);
}
.lb-content {
  position: relative; z-index: 1; max-width: 90vw; max-height: 90vh;
  display: flex; flex-direction: column; align-items: center; gap: .75rem;
}
.lb-img {
  max-width: 100%; max-height: 75vh; border-radius: 12px;
  object-fit: contain; box-shadow: 0 20px 60px rgba(0,0,0,.5);
  width: auto; height: auto;
}
.lb-caption { color: rgba(255,248,231,.8); font-size: .9rem; }
.lb-close {
  position: absolute; top: -2.5rem; right: 0;
  color: #fff; font-size: 2rem; background: none; border: none; cursor: pointer;
  line-height: 1; opacity: .8; transition: opacity .2s;
}
.lb-close:hover { opacity: 1; }
.lb-prev, .lb-next {
  position: absolute; top: 50%; transform: translateY(-50%);
  background: rgba(212,175,55,.2); border: 1px solid rgba(212,175,55,.4);
  color: #D4AF37; font-size: 1.4rem; padding: .5rem .85rem; border-radius: 8px;
  cursor: pointer; transition: background .2s; line-height: 1;
}
.lb-prev { left: -3.5rem; }
.lb-next { right: -3.5rem; }
.lb-prev:hover, .lb-next:hover { background: rgba(212,175,55,.45); }
@media (max-width: 600px) {
  .lb-prev { left: .5rem; }
  .lb-next { right: .5rem; }
}
`;
document.head.appendChild(lbStyle);

let lbCurrentIndex = 0;
const lbImages = Array.from(galleryItems).map(item => ({
    src: item.querySelector('img').src,
    alt: item.querySelector('img').alt,
    caption: item.querySelector('.gallery-caption')?.textContent || ''
}));

const lbImg = lightbox.querySelector('.lb-img');
const lbCaption = lightbox.querySelector('.lb-caption');
const lbClose = lightbox.querySelector('.lb-close');
const lbPrev = lightbox.querySelector('.lb-prev');
const lbNext = lightbox.querySelector('.lb-next');

function openLightbox(index) {
    lbCurrentIndex = index;
    lbImg.src = lbImages[index].src;
    lbImg.alt = lbImages[index].alt;
    lbCaption.textContent = lbImages[index].caption;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}
function showPrev() { openLightbox((lbCurrentIndex - 1 + lbImages.length) % lbImages.length); }
function showNext() { openLightbox((lbCurrentIndex + 1) % lbImages.length); }

galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
    item.style.cursor = 'pointer';
});
lbClose.addEventListener('click', closeLightbox);
lightbox.querySelector('.lb-overlay').addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', e => { e.stopPropagation(); showPrev(); });
lbNext.addEventListener('click', e => { e.stopPropagation(); showNext(); });

document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
});

/* ── PRODUCT CARD TILT ── */
document.querySelectorAll('.product-card, .why-card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `translateY(-5px) rotateX(${y * -5}deg) rotateY(${x * 5}deg)`;
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = '';
    });
});

/* ── HERO PARALLAX ── */
const heroSection = document.querySelector('.hero');
if (heroSection && window.matchMedia('(min-width: 1025px)').matches) {
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        if (scrolled < window.innerHeight) {
            const shapes = heroSection.querySelectorAll('.hero-shape');
            shapes[0] && (shapes[0].style.transform = `translateY(${scrolled * 0.15}px)`);
            shapes[1] && (shapes[1].style.transform = `translateY(${scrolled * -0.1}px)`);
        }
    }, { passive: true });
}

/* ── NAV ALWAYS SCROLLED DARK (no transparent variant at top) ── */
// The hero has its own dark background so we keep the navbar always styled
navbar.classList.add('scrolled');