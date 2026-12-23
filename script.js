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
document.querySelectorAll('a, button, .carousel-item, .tool-card').forEach(el => {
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

const reducedMotion = document.documentElement.classList.contains('reduce-motion');

function showLightboxItem() {
    const item = lightboxItems[lightboxIndex];
    const img = item.querySelector('img');
    if (!img) return;
    const wasOpen = lightbox.classList.contains('active');

    if (wasOpen) {
        // Leave the previous photo in place and fade it out over the new one
        const ghost = lightboxImg.cloneNode();
        ghost.removeAttribute('id');
        ghost.className = 'lightbox-ghost';
        ghost.alt = '';
        lightboxImg.after(ghost);
        ghost.animate({ opacity: [1, 0] }, { duration: 350, easing: 'ease' }).onfinish = () => ghost.remove();
    }
    const startScale = wasOpen || reducedMotion ? 'none' : 'scale(0.94)';
    lightboxImg.animate(
        { opacity: [0, 1], transform: [startScale, 'none'] },
        { duration: wasOpen ? 350 : 500, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' }
    );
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
}, { passive: true });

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

// ========== ACTIVE NAVIGATION ON SCROLL (SCROLLSPY) ==========
const spySections = [
    { id: 'portfolio', el: document.getElementById('portfolio') },
    { id: 'contact', el: document.getElementById('contact') }
];

const desktopNavLinks = document.querySelectorAll('.nav-link');
const mobileNavLinks = document.querySelectorAll('.mobile-link');

function updateActiveNav() {
    const scrollY = window.scrollY;
    const isAtBottom = (window.innerHeight + scrollY) >= (document.documentElement.scrollHeight - 60);

    let activeId = '';

    if (isAtBottom) {
        activeId = 'contact';
    } else {
        spySections.forEach(({ id, el }) => {
            if (!el) return;
            const sectionTop = el.offsetTop - 200;
            if (scrollY >= sectionTop) {
                activeId = id;
            }
        });
    }

    desktopNavLinks.forEach(link => {
        const target = link.getAttribute('href');
        link.classList.toggle('active', target === `#${activeId}`);
    });

    mobileNavLinks.forEach(link => {
        const target = link.getAttribute('href');
        link.classList.toggle('active', target === `#${activeId}`);
    });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
window.addEventListener('resize', updateActiveNav, { passive: true });
updateActiveNav();

// ========== BACK TO TOP BUTTON ==========
const backToTopBtn = document.getElementById('backToTop');
if (backToTopBtn) {
    window.addEventListener('scroll', () => {
        backToTopBtn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// ========== BACKGROUND MUSIC SYSTEM ==========
const bgMusic = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');
const TARGET_MUSIC_VOLUME = 0.35;
let musicFadeInterval = null;
let userMutedManually = false;

function setMusicButtonState(isPlaying) {
    if (musicToggle) {
        musicToggle.classList.toggle('playing', isPlaying);
        musicToggle.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    }
}

// Counts start/stop requests, so a stop made while play() is still pending wins
let musicRequest = 0;

function fadeMusicIn(duration = 1800) {
    if (!bgMusic) return;
    const request = ++musicRequest;
    clearInterval(musicFadeInterval);
    bgMusic.volume = 0;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            if (request !== musicRequest) return;
            setMusicButtonState(true);
            const stepTime = 50;
            const stepCount = duration / stepTime;
            const volumeStep = TARGET_MUSIC_VOLUME / stepCount;

            musicFadeInterval = setInterval(() => {
                if (bgMusic.volume + volumeStep < TARGET_MUSIC_VOLUME) {
                    bgMusic.volume += volumeStep;
                } else {
                    bgMusic.volume = TARGET_MUSIC_VOLUME;
                    clearInterval(musicFadeInterval);
                }
            }, stepTime);
        }).catch(() => {
            setMusicButtonState(false);
        });
    }
}

function fadeMusicOut(duration = 1000, onComplete = null) {
    musicRequest++;
    if (!bgMusic || bgMusic.paused) {
        setMusicButtonState(false);
        if (onComplete) onComplete();
        return;
    }
    clearInterval(musicFadeInterval);
    const stepTime = 50;
    const stepCount = duration / stepTime;
    const volumeStep = bgMusic.volume / stepCount;

    musicFadeInterval = setInterval(() => {
        if (bgMusic.volume - volumeStep > 0.01) {
            bgMusic.volume -= volumeStep;
        } else {
            bgMusic.volume = 0;
            bgMusic.pause();
            clearInterval(musicFadeInterval);
            setMusicButtonState(false);
            if (onComplete) onComplete();
        }
    }, stepTime);
}

if (musicToggle) {
    musicToggle.addEventListener('click', () => {
        if (bgMusic.paused) {
            userMutedManually = false;
            fadeMusicIn(1200);
        } else {
            userMutedManually = true;
            fadeMusicOut(800);
        }
    });
}

// Initial playback attempt on load
const povOpen = () => Boolean(document.querySelector('.pov-item iframe'));

window.addEventListener('load', () => {
    if (!povOpen()) fadeMusicIn(2000);
});

// Autoplay policy fallback: start on first user interaction
const handleFirstAudioGesture = () => {
    if (bgMusic && bgMusic.paused && !userMutedManually && !povOpen()) {
        fadeMusicIn(1800);
    }
    ['click', 'scroll', 'touchstart', 'keydown'].forEach(evt => {
        window.removeEventListener(evt, handleFirstAudioGesture);
    });
};

['click', 'scroll', 'touchstart', 'keydown'].forEach(evt => {
    window.addEventListener(evt, handleFirstAudioGesture, { passive: true, once: true });
});

// Auto-pause background music when any video is played
// 1. YouTube iframes postMessage listener
document.querySelectorAll('iframe[src*="youtube.com"]').forEach(iframe => {
    let src = iframe.getAttribute('src');
    if (src && !src.includes('enablejsapi=1')) {
        iframe.src = src + (src.includes('?') ? '&' : '?') + 'enablejsapi=1';
    }
});

window.addEventListener('message', (e) => {
    try {
        const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        if (data && (data.event === 'onStateChange' && (data.info === 1 || data.info === 3))) {
            fadeMusicOut(800);
        }
    } catch (err) {}
});

// 2. Click or focus on any video / iframe container
let isHoveringVideoContainer = false;
document.querySelectorAll('.video-item, .mv-item, .video-frame, .article-item, iframe').forEach(container => {
    container.addEventListener('mouseenter', () => { isHoveringVideoContainer = true; });
    container.addEventListener('mouseleave', () => { isHoveringVideoContainer = false; });
});

window.addEventListener('blur', () => {
    if (isHoveringVideoContainer || (document.activeElement && document.activeElement.tagName === 'IFRAME')) {
        fadeMusicOut(800);
    }
});

// 3. HTML5 video elements
document.querySelectorAll('video').forEach(video => {
    video.addEventListener('play', () => {
        fadeMusicOut(800);
    });
});

// ========== HERO SLIDESHOW ==========
// The progress bar's CSS animation is the clock: when it ends, the next photo shows.
// Pausing the animation therefore pauses the slideshow, with nothing to keep in sync.
const hero = document.getElementById('hero');
const slides = [...document.querySelectorAll('.hero-slide')];
const heroBars = [...document.querySelectorAll('.hero-bar')];
const heroPause = document.getElementById('heroPause');
const heroPauseReasons = new Set();
let currentSlide = 0;
let slideRequest = 0;

function setHeroPaused(reason, paused) {
    heroPauseReasons[paused ? 'add' : 'delete'](reason);
    hero.classList.toggle('is-paused', heroPauseReasons.size > 0);
}

// Swap in the real sources, then wait until the photo can be painted
function loadSlide(index) {
    const slide = slides[index];
    const source = slide.querySelector('source');
    const img = slide.querySelector('img');
    if (img.dataset.src) {
        source.srcset = source.dataset.srcset;
        img.src = img.dataset.src;
        delete img.dataset.src;
    }
    return img.decode().catch(() => {});
}

async function showSlide(index) {
    const request = ++slideRequest;
    await loadSlide(index);
    if (request !== slideRequest) return; // a newer choice won
    slides[currentSlide].classList.remove('active');
    heroBars[currentSlide].classList.remove('active');
    currentSlide = index;
    slides[index].classList.add('active');
    heroBars[index].classList.add('active');
    heroBars.forEach((bar, i) => bar.toggleAttribute('aria-current', i === index));
    loadSlide((index + 1) % slides.length);
}

heroBars.forEach((bar, i) => {
    bar.addEventListener('click', () => {
        if (i !== currentSlide) showSlide(i);
    });
    bar.firstElementChild.addEventListener('animationend', () => showSlide((i + 1) % slides.length));
});

heroPause.addEventListener('click', () => {
    const paused = !heroPauseReasons.has('user');
    setHeroPaused('user', paused);
    heroPause.dataset.i18nLabel = paused ? 'hero_play' : 'hero_pause';
    heroPause.classList.toggle('is-stopped', paused);
    applyLabels(document.documentElement.lang);
});

document.addEventListener('visibilitychange', () => setHeroPaused('hidden', document.hidden));
new IntersectionObserver(([entry]) => setHeroPaused('offscreen', !entry.isIntersecting), { threshold: 0.2 }).observe(hero);

// ========== HERO OPENING ==========
if (window.heroIntroOpen) loadSlide(0).then(window.heroIntroOpen);

window.heroIntro.then(() => {
    document.querySelectorAll('.hero-content [data-animate], .hero-line').forEach(el => {
        el.classList.add('visible');
    });
    hero.classList.add('is-running');
    heroBars[0].classList.add('active');
    heroBars[0].toggleAttribute('aria-current', true);
    loadSlide(1);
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

// ========== FACEBOOK POSTS ==========
// Facebook lays a post out at the width in its URL; ask for its narrowest one on phones
if (window.matchMedia('(max-width: 600px)').matches) {
    document.querySelectorAll('.article-frame iframe').forEach(frame => {
        frame.src = frame.src.replace('width=500', 'width=350');
    });
}

// ========== POV VIDEOS ==========
// The YouTube player loads only when a cover is pressed; one video plays at a time
document.querySelectorAll('.pov-item').forEach(item => {
    item.querySelector('.pov-play').addEventListener('click', () => {
        document.querySelectorAll('.pov-item iframe').forEach(frame => frame.remove());
        fadeMusicOut(800);
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube.com/embed/${item.dataset.video}?autoplay=1&playsinline=1&rel=0&enablejsapi=1`;
        frame.title = item.querySelector('.pov-play').getAttribute('aria-label');
        frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        item.append(frame);
        frame.focus();
    });
});

// ========== WEBSITE PREVIEWS ==========
// Step through each site's screens on hover or focus; on touch, while the card is in view
document.querySelectorAll('.web-item').forEach(card => {
    const strip = card.querySelector('.web-strip');
    const frames = Number(strip?.dataset.frames) || 1;
    if (frames < 2) return;
    let frame = 0;
    let timer = null;

    const show = n => {
        frame = n % frames;
        strip.style.transform = `translateY(${-100 * frame / frames}%)`;
    };
    const play = () => {
        if (timer) return;
        timer = setInterval(() => show(frame + 1), 2000);
    };
    const stop = () => {
        clearInterval(timer);
        timer = null;
        show(0);
    };

    if (window.matchMedia('(hover: hover)').matches) {
        card.addEventListener('mouseenter', () => { show(1); play(); });
        card.addEventListener('mouseleave', stop);
        card.addEventListener('focus', () => { if (card.matches(':focus-visible')) { show(1); play(); } });
        card.addEventListener('blur', stop);
    } else if (!reducedMotion) {
        new IntersectionObserver(([entry]) => entry.isIntersecting ? play() : stop(), { threshold: 0.8 }).observe(card);
    }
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
        item.addEventListener('dragstart', (e) => e.preventDefault());
        item.addEventListener('click', (e) => {
            if (didDrag) {
                e.preventDefault();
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

// ========== MULTI-LANGUAGE SYSTEM (VI / EN) ==========
const translations = {
    vi: {
        page_title: "THAITHAI | Sáng tạo nội dung & Nhiếp ảnh",
        nav_portfolio: "Tác phẩm",
        nav_contact: "Liên hệ",
        hero_tagline: "Sáng tạo nội dung &amp; Nhiếp ảnh",
        hero_title_1: "Kể chuyện thương hiệu",
        hero_title_2: "bằng hình ảnh chỉn chu",
        hero_title_3: "và cảm xúc thật",
        hero_cta: "Xem tác phẩm",
        hero_pause: "Dừng chuyển ảnh",
        hero_play: "Tiếp tục chuyển ảnh",
        hero_slide: "Xem ảnh",
        strip_portrait: "Ý tưởng &amp; Kịch bản",
        strip_couple: "Video ngắn",
        strip_cultural: "Nhiếp ảnh",
        strip_lifestyle: "Thiết kế",
        strip_cinematic: "Landing Page",
        portfolio_title: "Tác phẩm",
        cat_images_count: "69 ảnh",
        cat_graphics_title: "Thiết kế ấn phẩm truyền thông",
        cat_graphics_desc: "Key visual, poster và ấn phẩm sáng tạo định hình nhận diện thị giác",
        cat_graphics_count: "7 tác phẩm",
        cat_reels_title: "Reels / TikTok / YouTube Shorts",
        cat_reels_desc: "Video ngắn giàu nhịp điệu, tối ưu giữ chân và lan tỏa trên mạng xã hội",
        cat_reels_count: "15 tác phẩm",
        cat_horizontal_title: "Video Thương Hiệu & Điện Ảnh",
        cat_horizontal_desc: "Những thước phim chiều sâu nuôi dưỡng cảm xúc và bản sắc thương hiệu",
        cat_horizontal_count: "2 tác phẩm",
        cat_posts_title: "Nội dung & Bài viết Social",
        cat_posts_desc: "Ngôn từ, hình ảnh và góc nhìn cộng hưởng để chạm đến đúng tệp khán giả",
        cat_posts_count: "4 tác phẩm",
        cat_websites_title: "Trải nghiệm Web & Landing Page",
        cat_websites_desc: "Không gian số tinh tế nơi thẩm mỹ thương hiệu gặp gỡ trải nghiệm chuyển đổi",
        cat_websites_count: "6 tác phẩm",
        web_label: "Website",
        web_game_label: "Web Game",
        web_bespoke_title: "Bespoke Scent",
        web_bespoke_desc: "Trải nghiệm nước hoa & mùi hương cá nhân hóa cao cấp.",
        web_studio_title: "Viet Beauties Studio",
        web_studio_desc: "Trải nghiệm web game tương tác sáng tạo từ Viet Beauties.",
        web_vietbeauties_title: "Viet Beauties",
        web_vietbeauties_desc: "Tinh dầu nước hoa, máy khuếch tán & giải pháp mùi hương cao cấp.",
        web_ngan_title: "Tốt nghiệp của Ngân",
        web_ngan_desc: "Landing page tốt nghiệp của bạn tôi",
        web_ts_title: "TS Art Interior",
        web_ts_desc: "Thiết kế nội thất cao cấp & kiến trúc đương đại.",
        web_haidang_title: "Tốt nghiệp của Hải Đăng",
        web_haidang_desc: "Landing page & thiệp mời tốt nghiệp ĐH Tôn Đức Thắng",
        web_open: "Mở trang",
        pov_title: "POV: làm việc với tôi",
        pov_desc: "Một buổi chụp nhìn từ phía sau máy ảnh: lúc tạo dáng, lúc bấm máy và tấm ảnh hoàn thiện.",
        pov_play: "Phát video POV",
        post_open: "Xem trên Facebook",
        tools_title: "Bộ công cụ",
        contact_label: "Sẵn Sàng Đồng Hành",
        contact_title: "Cùng làm nội dung<br />đáng xem",
        contact_desc: "Tôi đang tìm công việc toàn thời gian hoặc cộng tác ở vị trí Creative / Content Marketing. Nếu đội của anh/chị cần người biết cầm máy, chăm chút từng nội dung và thành thạo các công cụ mới, kể cả AI, hãy viết cho tôi.",
        footer_copy: "&copy; 2024 THAITHAI. Bản quyền được bảo lưu.",
        footer_quote: "Công cụ giúp tôi đi nhanh. Con mắt giúp tôi đi đúng.",
        photos_title: "Ảnh tôi chụp",
        photos_desc: "Ánh sáng thật, người thật, khoảnh khắc thật",
        tools_ai: "Trợ lý AI",
        tools_visual: "Hình ảnh &amp; thiết kế",
        tools_video: "Video &amp; âm thanh",
        tools_publish: "Đăng bài &amp; cộng tác",
        tools_web: "Web &amp; tự động hoá"
    },
    en: {
        page_title: "THAITHAI | Content Creation & Photography",
        nav_portfolio: "Work",
        nav_contact: "Contact",
        hero_tagline: "Content Creation &amp; Photography",
        hero_title_1: "Brand stories told",
        hero_title_2: "through considered images",
        hero_title_3: "and real feeling",
        hero_cta: "See the work",
        hero_pause: "Pause slideshow",
        hero_play: "Resume slideshow",
        hero_slide: "Show photo",
        strip_portrait: "Ideas &amp; Scripts",
        strip_couple: "Short Video",
        strip_cultural: "Photography",
        strip_lifestyle: "Design",
        strip_cinematic: "Landing Pages",
        portfolio_title: "Selected work",
        cat_images_count: "69 photos",
        cat_graphics_title: "Brand & Campaign Design",
        cat_graphics_desc: "Key visuals, posters, and graphic assets designed to stop the scroll",
        cat_graphics_count: "7 works",
        cat_reels_title: "Reels / TikTok / YouTube Shorts",
        cat_reels_desc: "Rhythm-driven vertical videos crafted for attention, retention, and reach",
        cat_reels_count: "15 works",
        cat_horizontal_title: "Brand Films & Cinematic Video",
        cat_horizontal_desc: "Widescreen visual stories built to deepen brand emotion and identity",
        cat_horizontal_count: "2 works",
        cat_posts_title: "Social Content & Copywriting",
        cat_posts_desc: "Words, visuals, and publishing crafted to spark genuine audience connection",
        cat_posts_count: "4 works",
        cat_websites_title: "Web & Landing Page Experiences",
        cat_websites_desc: "Digital spaces where brand aesthetics meet conversion-minded storytelling",
        cat_websites_count: "6 works",
        web_label: "Website",
        web_game_label: "Web Game",
        web_bespoke_title: "Bespoke Scent",
        web_bespoke_desc: "Bespoke fragrance & personalized luxury scent experience.",
        web_studio_title: "Viet Beauties Studio",
        web_studio_desc: "Interactive web game experience crafted for Viet Beauties.",
        web_vietbeauties_title: "Viet Beauties",
        web_vietbeauties_desc: "Luxury fragrance oils, diffusers & bespoke scenting solutions.",
        web_ts_title: "TS Art Interior",
        web_ts_desc: "High-end interior design & contemporary architecture.",
        web_haidang_title: "Hai Dang's Graduation",
        web_haidang_desc: "Graduation invitation & landing page for Ton Duc Thang University",
        web_ngan_title: "Ngan's Graduation",
        web_ngan_desc: "Graduation landing page for my friend",
        web_open: "Open site",
        pov_title: "POV: working with me",
        pov_desc: "A shoot seen from behind the camera: the posing, the shutter, and the finished photo.",
        pov_play: "Play POV video",
        post_open: "View on Facebook",
        tools_title: "Toolkit",
        contact_label: "Open to Marketing Roles",
        contact_title: "Let's make content<br />worth watching",
        contact_desc: "I'm open to full-time and freelance Creative / Content Marketing roles. If your team needs someone who can pick up a camera, cares about every piece and is fluent in new tools, AI included, write to me.",
        footer_copy: "&copy; 2024 THAITHAI. All rights reserved.",
        footer_quote: "Tools help me move fast. My eye keeps me on course.",
        photos_title: "Photographs I took",
        photos_desc: "Real light, real people, real moments",
        tools_ai: "AI assistants",
        tools_visual: "Image &amp; design",
        tools_video: "Video &amp; audio",
        tools_publish: "Publishing &amp; teamwork",
        tools_web: "Web &amp; automation"
    }
};

// Accessible names that need translating: data-i18n-label="key", plus an optional number
function applyLabels(lang) {
    document.querySelectorAll('[data-i18n-label]').forEach(el => {
        const text = translations[lang][el.dataset.i18nLabel];
        el.setAttribute('aria-label', el.dataset.labelN ? `${text} ${el.dataset.labelN}` : text);
    });
}

function setLanguage(lang) {
    if (!translations[lang]) return;

    // Update document title & lang attribute
    if (translations[lang].page_title) {
        document.title = translations[lang].page_title;
    }
    document.documentElement.lang = lang;

    // Update all elements with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key] !== undefined) {
            el.innerHTML = translations[lang][key];
        }
    });

    applyLabels(lang);

    // Update active class on all language buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    // Save to localStorage
    try {
        localStorage.setItem('site_lang', lang);
    } catch (e) {
        // Local storage might be unavailable or disabled
    }
}

// Attach event listeners to language switcher buttons
document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const selectedLang = btn.dataset.lang;
        if (selectedLang) {
            setLanguage(selectedLang);
        }
    });
});

// Initialize language from localStorage or default to Vietnamese ('vi')
const savedLang = (() => {
    try {
        return localStorage.getItem('site_lang') || 'vi';
    } catch (e) {
        return 'vi';
    }
})();
setLanguage(savedLang);
