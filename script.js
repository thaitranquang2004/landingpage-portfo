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

// ========== ACTIVE NAVIGATION ON SCROLL (SCROLLSPY) ==========
const spySections = [
    { id: 'portfolio', el: document.getElementById('portfolio') },
    { id: 'about', el: document.getElementById('about') },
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

function fadeMusicIn(duration = 1800) {
    if (!bgMusic) return;
    clearInterval(musicFadeInterval);
    bgMusic.volume = 0;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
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
window.addEventListener('load', () => {
    fadeMusicIn(2000);
});

// Autoplay policy fallback: start on first user interaction
const handleFirstAudioGesture = () => {
    if (bgMusic && bgMusic.paused && !userMutedManually) {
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

// ========== MULTI-LANGUAGE SYSTEM (VI / EN) ==========
const translations = {
    vi: {
        page_title: "THAITRAN | Nhiếp Ảnh & Nghệ Thuật Ánh Sáng",
        nav_portfolio: "Portfolio",
        nav_about: "Về tôi",
        nav_contact: "Liên hệ",
        hero_tagline: "Ống Kính & Ánh Sáng",
        hero_title_1: "Nơi những nhịp đập",
        hero_title_2: "<em>thoáng qua</em> của thời gian",
        hero_title_3: "trở nên <em>bất tử</em>",
        hero_cta: "Khám phá tác phẩm",
        hero_scroll: "Cuộn xuống",
        strip_portrait: "Chân Dung",
        strip_couple: "Cặp Đôi",
        strip_cultural: "Văn Hóa",
        strip_lifestyle: "Đời Sống",
        strip_cinematic: "Điện Ảnh",
        portfolio_label: "Tác Phẩm Chọn Lọc",
        portfolio_title: "Portfolio",
        cat_images_title: "Hình ảnh",
        cat_images_desc: "Những khoảnh khắc tôi đã chụp",
        cat_images_count: "53 tác phẩm",
        cat_graphics_title: "Thiết kế đồ họa",
        cat_graphics_desc: "Những ấn phẩm thiết kế tôi đã thực hiện",
        cat_graphics_count: "8 tác phẩm",
        cat_reels_title: "Reels / Tiktok / Youtube Shorts",
        cat_reels_desc: "Các video dọc hoàn chỉnh tôi đã sản xuất",
        cat_reels_count: "8 tác phẩm",
        cat_hooks_title: "Hooks",
        cat_hooks_desc: "Các video hook ngắn thu hút người xem",
        cat_hooks_count: "4 tác phẩm",
        cat_horizontal_title: "Video ngang",
        cat_horizontal_desc: "Các video ngang & cinematic tôi đã sản xuất",
        cat_horizontal_count: "2 tác phẩm",
        cat_posts_title: "Bài viết",
        cat_posts_desc: "Các bài viết tôi đã biên soạn, chụp ảnh & đăng tải",
        cat_posts_count: "4 tác phẩm",
        cat_websites_title: "Trang web",
        cat_websites_desc: "Những trải nghiệm web tôi có thể thiết kế & lập trình",
        cat_websites_count: "3 tác phẩm",
        web_label: "Website",
        web_ngan_title: "Tốt nghiệp của Ngân",
        web_ngan_desc: "Landing page tốt nghiệp của bạn tôi",
        web_ts_title: "TS Art Interior",
        web_ts_desc: "Thiết kế nội thất cao cấp & kiến trúc đương đại.",
        web_haidang_title: "Tốt nghiệp của Hải Đăng",
        web_haidang_desc: "Landing page & thiệp mời tốt nghiệp ĐH Tôn Đức Thắng",
        web_open: "Mở trang",
        quote_text: "\"Mỗi bức ảnh là một câu chuyện<br />đang chờ được rung cảm.\"",
        about_label: "Về tôi",
        about_title: "Người Phía Sau<br />Ống Kính",
        about_desc_1: "Tôi là một nhiếp ảnh gia người Việt, luôn tin rằng mỗi khoảnh khắc đều mang một cảm xúc đáng được gìn giữ. Ống kính của tôi hướng về sự đan xen giữa ánh sáng và bóng tối, sự gần gũi thầm lặng của các cặp đôi, nét đẹp văn hóa Việt Nam và vẻ đẹp mộc mạc của đời thường.",
        about_desc_2: "Từ những bức ảnh chân dung điện ảnh ngập tràn ánh hoàng hôn đến những bộ ảnh văn hóa truyền thống nơi đền chùa cổ kính, tôi tạo nên những câu chuyện thị giác vượt thời gian. Mỗi khung hình là sự giao thoa giữa khoảnh khắc thoáng qua và sự vĩnh cửu của hình ảnh.",
        stat_sessions: "Buổi chụp",
        stat_styles: "Phong cách",
        stat_passion: "Đam mê",
        video_label: "Video Nổi Bật",
        video_title: "Xem Câu Chuyện",
        contact_label: "Liên Hệ",
        contact_title: "Cùng Nhau<br /><em>Sáng Tạo</em>",
        contact_desc: "Sẵn sàng lưu giữ câu chuyện của bạn? Dù là bộ ảnh đôi, chân dung cá nhân, trang phục văn hóa hay bất cứ ý tưởng độc đáo nào — tôi luôn sẵn lòng lắng nghe bạn.",
        footer_copy: "&copy; 2024 THAITHAI Photography. Bản quyền được bảo lưu.",
        footer_quote: "\"Ống kính và ánh sáng: nơi nhịp đập thoáng qua của thời gian trở nên bất tử.\""
    },
    en: {
        page_title: "THAITRAN | Lens & Light Photography",
        nav_portfolio: "Portfolio",
        nav_about: "About",
        nav_contact: "Contact",
        hero_tagline: "Lens & Light",
        hero_title_1: "Where the fleeting",
        hero_title_2: "<em>heartbeat</em> of time",
        hero_title_3: "is made <em>immortal</em>",
        hero_cta: "Explore Works",
        hero_scroll: "Scroll",
        strip_portrait: "Portrait",
        strip_couple: "Couple",
        strip_cultural: "Cultural",
        strip_lifestyle: "Lifestyle",
        strip_cinematic: "Cinematic",
        portfolio_label: "Selected Works",
        portfolio_title: "Portfolio",
        cat_images_title: "Images",
        cat_images_desc: "Photos I've captured",
        cat_images_count: "53 works",
        cat_graphics_title: "Graphics",
        cat_graphics_desc: "Graphic designs I've created",
        cat_graphics_count: "8 works",
        cat_reels_title: "Reels / Tiktok / Youtube Shorts",
        cat_reels_desc: "Complete videos I've produced",
        cat_reels_count: "8 works",
        cat_hooks_title: "Hooks",
        cat_hooks_desc: "Short hook videos to capture attention",
        cat_hooks_count: "4 works",
        cat_horizontal_title: "Horizontal Videos",
        cat_horizontal_desc: "Landscape & cinematic videos I've produced",
        cat_horizontal_count: "2 works",
        cat_posts_title: "Posts",
        cat_posts_desc: "Posts I've written, shot & published",
        cat_posts_count: "4 works",
        cat_websites_title: "Websites",
        cat_websites_desc: "Web experiences I can design & code",
        cat_websites_count: "3 works",
        web_label: "Website",
        web_ngan_title: "Ngan's Graduation",
        web_ngan_desc: "Graduation landing page for my friend",
        web_ts_title: "TS Art Interior",
        web_ts_desc: "High-end interior design & contemporary architecture.",
        web_haidang_title: "Hai Dang's Graduation",
        web_haidang_desc: "Graduation invitation & landing page for Ton Duc Thang University",
        web_open: "Open site",
        quote_text: "\"Every photograph is a story<br />waiting to be felt.\"",
        about_label: "About Me",
        about_title: "The Eye Behind<br />the Lens",
        about_desc_1: "I'm a Vietnamese photographer who believes every moment carries an emotion worth preserving. My lens is drawn to the interplay of light and shadow, the quiet intimacy of couples, the rich tapestry of Vietnamese culture, and the raw beauty of everyday life.",
        about_desc_2: "From cinematic portraits bathed in golden hour to traditional cultural sessions at ancient temples, I craft visual stories that transcend time. Each frame is a collaboration between the fleeting moment and the eternal image.",
        stat_sessions: "Sessions",
        stat_styles: "Styles",
        stat_passion: "Passion",
        video_label: "Featured Video",
        video_title: "Watch The Story",
        contact_label: "Get in Touch",
        contact_title: "Let's Create<br /><em>Together</em>",
        contact_desc: "Ready to capture your story? Whether it's a couple session, portrait, cultural shoot, or something entirely unique — I'd love to hear from you.",
        footer_copy: "&copy; 2024 THAITHAI Photography. All rights reserved.",
        footer_quote: "\"Lens and light: where the fleeting heartbeat of time is made immortal.\""
    }
};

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
