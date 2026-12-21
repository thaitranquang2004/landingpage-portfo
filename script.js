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
        page_title: "THAITHAI | Creative Marketing Portfolio",
        nav_portfolio: "Portfolio",
        nav_contact: "Liên hệ",
        hero_tagline: "Creative Marketing & Visual Storytelling",
        hero_title_1: "Nơi câu chuyện thương hiệu",
        hero_title_2: "được <em>chạm khắc</em> bằng cảm xúc",
        hero_title_3: "và <em>tư duy</em> thị trường",
        hero_cta: "Khám phá hồ sơ",
        hero_scroll: "Cuộn xuống",
        strip_portrait: "Chiến Lược Nội Dung",
        strip_couple: "Kể Chuyện Thị Giác",
        strip_cultural: "Truyền Thông Thương Hiệu",
        strip_lifestyle: "Sản Xuất Đa Kênh",
        strip_cinematic: "Trải Nghiệm Số",
        portfolio_label: "Hồ Sơ Dự Án",
        portfolio_title: "Portfolio",
        cat_images_title: "Hình ảnh thương hiệu & Nghệ thuật",
        cat_images_desc: "Ngôn ngữ ánh sáng và khung hình kể câu chuyện cảm xúc cho thương hiệu",
        cat_images_count: "53 tác phẩm",
        cat_graphics_title: "Thiết kế ấn phẩm truyền thông",
        cat_graphics_desc: "Key visual, poster và ấn phẩm sáng tạo định hình nhận diện thị giác",
        cat_graphics_count: "8 tác phẩm",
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
        tools_label: "Bộ Công Cụ Sáng Tạo & Marketing",
        tools_title: "Công Cụ Tạo Nên Tác Phẩm",
        contact_label: "Sẵn Sàng Đồng Hành",
        contact_title: "Cùng Kiến Tạo<br /><em>Dấu Ấn Thương Hiệu</em>",
        contact_desc: "Tôi tin Marketing hay nhất là điểm giao thoa giữa cảm xúc nghệ thuật và hiệu quả thực tế. Hiện tôi đang tìm kiếm cơ hội làm việc toàn thời gian hoặc cộng tác ở vị trí Creative / Content Marketing — rất mong được kết nối và đồng hành cùng đội ngũ của anh/chị.",
        footer_copy: "&copy; 2024 THAITHAI — Creative Marketing Portfolio. Bản quyền được bảo lưu.",
        footer_quote: "\"Nghệ thuật tạo nên rung cảm; Marketing biến rung cảm thành dấu ấn bền lâu.\""
    },
    en: {
        page_title: "THAITHAI | Creative Marketing Portfolio",
        nav_portfolio: "Portfolio",
        nav_contact: "Contact",
        hero_tagline: "Creative Marketing & Visual Storytelling",
        hero_title_1: "Where brand stories",
        hero_title_2: "are <em>sculpted</em> with feeling",
        hero_title_3: "and built to <em>resonate</em>",
        hero_cta: "Explore Portfolio",
        hero_scroll: "Scroll",
        strip_portrait: "Content Strategy",
        strip_couple: "Visual Storytelling",
        strip_cultural: "Brand Communication",
        strip_lifestyle: "Multi-Channel Production",
        strip_cinematic: "Digital Experience",
        portfolio_label: "Selected Campaigns & Works",
        portfolio_title: "Portfolio",
        cat_images_title: "Brand & Editorial Photography",
        cat_images_desc: "Light, mood, and visual frames crafted to give brands an unmistakable voice",
        cat_images_count: "53 works",
        cat_graphics_title: "Brand & Campaign Design",
        cat_graphics_desc: "Key visuals, posters, and graphic assets designed to stop the scroll",
        cat_graphics_count: "8 works",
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
        tools_label: "Creative & Marketing Stack",
        tools_title: "Tools Behind the Craft",
        contact_label: "Open to Marketing Roles",
        contact_title: "Let's Shape<br /><em>Your Brand Story</em>",
        contact_desc: "I believe the most memorable marketing lives where artistic craft meets real impact. I'm currently open to full-time and freelance Creative & Content Marketing roles — let's connect and explore how I can help your brand stand out.",
        footer_copy: "&copy; 2024 THAITHAI — Creative Marketing Portfolio. All rights reserved.",
        footer_quote: "\"Art sparks the feeling; marketing turns that feeling into lasting brand resonance.\""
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
