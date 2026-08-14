// ========== CUSTOM CURSOR ==========
const dot = document.getElementById('cursorDot');
const ring = document.getElementById('cursorRing');
let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top = mouseY + 'px';
});

function animateRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    ring.style.left = ringX + 'px';
    ring.style.top = ringY + 'px';
    requestAnimationFrame(animateRing);
}
animateRing();

// Hover effect on interactive elements
document.querySelectorAll('a, button, .carousel-item').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
});

// ========== LIGHTBOX (defined first so carousel can use it) ==========
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxVideo = document.getElementById('lightboxVideo');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');

let lightboxIndex = 0;
let lightboxItems = [];

function isNonLightboxItem(item) {
    return item.classList.contains('video-item') || item.classList.contains('article-item') || item.classList.contains('web-item');
}

function getCarouselItems(item) {
    const track = item.closest('.carousel-track');
    return [...track.querySelectorAll('.carousel-item')];
}

function openLightbox(item) {
    // Skip embedded or linked portfolio items; they handle their own interaction.
    if (isNonLightboxItem(item)) return;
    const track = item.closest('.carousel-track');
    lightboxItems = [...track.querySelectorAll('.carousel-item:not(.video-item):not(.article-item):not(.web-item)')];
    lightboxIndex = lightboxItems.indexOf(item);
    if (lightboxIndex < 0) return;
    showLightboxItem();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function showLightboxItem() {
    const item = lightboxItems[lightboxIndex];
    const img = item.querySelector('img');
    if (!img) return;
    lightboxImg.style.display = 'block';
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
}

function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

function prevLightboxItem() {
    lightboxIndex = (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length;
    showLightboxItem();
}

function nextLightboxItem() {
    lightboxIndex = (lightboxIndex + 1) % lightboxItems.length;
    showLightboxItem();
}

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', prevLightboxItem);
lightboxNext.addEventListener('click', nextLightboxItem);

lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target === lightbox.querySelector('.lightbox-content')) {
        closeLightbox();
    }
});

document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prevLightboxItem();
    if (e.key === 'ArrowRight') nextLightboxItem();
});

// ========== NAVIGATION ==========
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const mobileMenu = document.getElementById('mobileMenu');

window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
});

navToggle.addEventListener('click', () => {
    navToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
});

document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
    });
});

// ========== HERO SLIDESHOW ==========
const slides = document.querySelectorAll('.hero-slide');
const counter = document.getElementById('slideCounter');
let currentSlide = 0;

function nextSlide() {
    slides[currentSlide].classList.remove('active');
    currentSlide = (currentSlide + 1) % slides.length;
    slides[currentSlide].classList.add('active');
    counter.textContent = String(currentSlide + 1).padStart(2, '0');
}

setInterval(nextSlide, 5000);

// ========== HERO ANIMATIONS ==========
window.addEventListener('load', () => {
    document.querySelectorAll('.hero-content [data-animate]').forEach(el => {
        el.classList.add('visible');
    });
    document.querySelectorAll('.hero-line').forEach(el => {
        el.classList.add('visible');
    });
});

// ========== SCROLL ANIMATIONS ==========
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('[data-animate]:not(.hero-content [data-animate])').forEach(el => {
    observer.observe(el);
});

// ========== CAROUSEL SYSTEM ==========
document.querySelectorAll('.carousel-wrapper').forEach(wrapper => {
    const track = wrapper.querySelector('.carousel-track');
    if (!track) return;
    if (track.classList.contains('static-grid') || track.classList.contains('mv-grid') || track.classList.contains('web-grid')) return;
    const prevBtn = wrapper.querySelector('.carousel-prev');
    const nextBtn = wrapper.querySelector('.carousel-next');
    const progressBar = wrapper.querySelector('.carousel-progress-bar');
    const items = [...track.querySelectorAll('.carousel-item')];
    if (!items.length) return;

    const scrollAmount = items[0].offsetWidth + 16;

    prevBtn.addEventListener('click', () => {
        track.scrollBy({ left: -scrollAmount * 2, behavior: 'smooth' });
    });
    nextBtn.addEventListener('click', () => {
        track.scrollBy({ left: scrollAmount * 2, behavior: 'smooth' });
    });

    function updateProgress() {
        const maxScroll = track.scrollWidth - track.clientWidth;
        if (maxScroll <= 0) {
            if (progressBar) progressBar.parentElement.style.display = 'none';
            if (prevBtn) prevBtn.style.display = 'none';
            if (nextBtn) nextBtn.style.display = 'none';
            track.style.justifyContent = 'center';
            return;
        } else {
            if (progressBar) progressBar.parentElement.style.display = '';
            if (prevBtn) prevBtn.style.display = '';
            if (nextBtn) nextBtn.style.display = '';
            track.style.justifyContent = '';
        }
        const progress = (track.scrollLeft / maxScroll) * 100;
        if (progressBar) progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }
    track.addEventListener('scroll', updateProgress);
    window.addEventListener('resize', updateProgress);
    updateProgress();

    // Mouse drag — only activate dragging after movement threshold
    let isDown = false;
    let startX = 0;
    let scrollLeftStart = 0;
    let didDrag = false;

    track.addEventListener('mousedown', (e) => {
        // Ignore if clicking on nav buttons
        if (e.target.closest('.carousel-nav')) return;
        isDown = true;
        didDrag = false;
        startX = e.pageX;
        scrollLeftStart = track.scrollLeft;
        // Don't add 'dragging' class yet — wait for actual movement
    });

    document.addEventListener('mouseup', () => {
        if (!isDown) return;
        isDown = false;
        track.classList.remove('dragging');
        track.style.scrollBehavior = '';
        track.style.scrollSnapType = '';
    });

    track.addEventListener('mouseleave', () => {
        if (!isDown) return;
        isDown = false;
        track.classList.remove('dragging');
        track.style.scrollBehavior = '';
        track.style.scrollSnapType = '';
    });

    track.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        const dx = e.pageX - startX;
        if (Math.abs(dx) > 5) {
            didDrag = true;
            track.classList.add('dragging');
            track.style.scrollBehavior = 'auto';
            track.style.scrollSnapType = 'none';
        }
        if (didDrag) {
            e.preventDefault();
            track.scrollLeft = scrollLeftStart - dx * 1.2;
        }
    });

    // Click on items — open lightbox only if not a drag
    items.forEach(item => {
        item.addEventListener('click', () => {
            if (didDrag) {
                didDrag = false;
                return; // was a drag, don't open
            }
            openLightbox(item);
        });
    });
});

// ========== SMOOTH ANCHOR SCROLLING ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ========== PARALLAX ON QUOTE SECTION ==========
window.addEventListener('scroll', () => {
    const quoteBg = document.querySelector('.quote-bg');
    if (quoteBg) {
        const rect = quoteBg.parentElement.getBoundingClientRect();
        const speed = 0.3;
        quoteBg.style.transform = `translateY(${rect.top * speed}px)`;
    }
});
