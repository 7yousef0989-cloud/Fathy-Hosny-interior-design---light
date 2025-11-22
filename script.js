// 1. التحكم في القائمة الجانبية للموبايل (Burger Menu)
const burger = document.querySelector('.burger-menu');
const nav = document.querySelector('.nav-links');
const navLinksItems = document.querySelectorAll('.nav-links li');

if (burger) {
    burger.addEventListener('click', () => {
        nav.classList.toggle('active');
        burger.classList.toggle('toggle');
    });
}

// إغلاق القائمة عند الضغط على رابط
navLinksItems.forEach(link => {
    link.addEventListener('click', () => {
        nav.classList.remove('active');
    });
});

// 2. تغيير خلفية الناف بار عند التمرير
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }
});

// 3. تأثير ظهور العناصر عند التمرير (Intersection Observer)
const observerOptions = { threshold: 0.2 };

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            
            // تشغيل العدادات إذا وصلنا لقسم الإحصائيات
            if (entry.target.classList.contains('stat-mini') || entry.target.classList.contains('exp-box')) {
                const counter = entry.target.querySelector('.stat-number');
                if (counter && !counter.classList.contains('counted')) {
                    startCount(counter);
                    counter.classList.add('counted');
                }
            }
        }
    });
}, observerOptions);

document.querySelectorAll('.service-card, .portfolio-item, .about-text, .contact-box, .stat-mini, .exp-box').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.8s ease-out';
    observer.observe(el);
});

// دالة العداد الرقمي
function startCount(el) {
    const target = +el.getAttribute('data-target');
    const count = +el.innerText;
    const increment = target / 100;

    if (count < target) {
        el.innerText = Math.ceil(count + increment);
        setTimeout(() => startCount(el), 20);
    } else {
        el.innerText = target + "+";
    }
}

// =========================================================
// 4. كود سلايدر قصص النجاح (يدعم اللمس والماوس/الكمبيوتر)
// =========================================================

const track = document.querySelector('.testimonials-track');
const slides = document.querySelectorAll('.testimonial-slide');
const dotsContainer = document.querySelector('.slider-dots');
let currentIndex = 0;
let slidesPerView = 3;
let autoSlideInterval;

// متغيرات السحب (للماوس واللمس معاً)
let isDragging = false;
let startPos = 0;
let endPos = 0;

// تحديث عدد الكروت حسب الشاشة
function updateSlidesPerView() {
    if (window.innerWidth <= 600) {
        slidesPerView = 1;
    } else if (window.innerWidth <= 992) {
        slidesPerView = 2;
    } else {
        slidesPerView = 3;
    }
    updateDots();
    moveSlider(currentIndex);
}

// إنشاء النقاط
function updateDots() {
    if(!dotsContainer) return;
    dotsContainer.innerHTML = '';
    const dotsCount = slides.length - slidesPerView + 1;
    const loopCount = dotsCount > 0 ? dotsCount : 1;

    for (let i = 0; i < loopCount; i++) {
        const dot = document.createElement('div');
        dot.classList.add('dot');
        if (i === currentIndex) dot.classList.add('active');
        
        dot.addEventListener('click', () => {
            currentIndex = i;
            moveSlider(currentIndex);
            resetAutoSlide();
        });
        
        dotsContainer.appendChild(dot);
    }
}

// دالة التحريك الأساسية
function moveSlider(index) {
    const maxIndex = slides.length - slidesPerView;
    if (index < 0) index = 0;
    if (index > maxIndex && maxIndex >= 0) index = maxIndex;
    
    currentIndex = index;

    if(track) {
        const percentage = 100 / slidesPerView;
        track.style.transform = `translateX(${currentIndex * percentage}%)`;
    }

    const dots = document.querySelectorAll('.dot');
    dots.forEach(dot => dot.classList.remove('active'));
    if(dots[currentIndex]) dots[currentIndex].classList.add('active');
}

// --- منطق السحب الموحد (Unified Swipe Logic) ---

// دالة مساعدة للحصول على موقع المؤشر سواء كان ماوس أو لمس
function getPositionX(event) {
    return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
}

if (track) {
    // إضافة شكل "اليد" لتوضيح إمكانية السحب
    track.style.cursor = 'grab';

    // منع سحب الصور كملفات (يمنع المشاكل أثناء السحب بالماوس)
    track.querySelectorAll('img').forEach(img => {
        img.addEventListener('dragstart', (e) => e.preventDefault());
    });

    // 1. بداية السحب (Start)
    const startSwipe = (e) => {
        isDragging = true;
        startPos = getPositionX(e);
        clearInterval(autoSlideInterval); // إيقاف التحريك التلقائي
        track.style.cursor = 'grabbing';
    };

    track.addEventListener('touchstart', startSwipe, { passive: true });
    track.addEventListener('mousedown', (e) => {
        e.preventDefault(); // منع تحديد النصوص
        startSwipe(e);
    });

    // 2. نهاية السحب (End)
    const endSwipe = (e) => {
        if (!isDragging) return;
        isDragging = false;
        track.style.cursor = 'grab';
        
        // الحصول على الموقع النهائي (في Touchend نستخدم changedTouches)
        endPos = e.type.includes('mouse') ? event.pageX : e.changedTouches[0].clientX;
        
        handleSwipeGesture();
        startAutoSlide(); // إعادة التشغيل التلقائي
    };

    track.addEventListener('touchend', endSwipe, { passive: true });
    track.addEventListener('mouseup', endSwipe);
    
    // إذا خرج الماوس خارج العنصر نعتبرها نهاية للسحب
    track.addEventListener('mouseleave', () => {
        if(isDragging) {
            isDragging = false;
            track.style.cursor = 'grab';
            startAutoSlide();
        }
    });
}

// معالجة حركة السحب
function handleSwipeGesture() {
    const threshold = 50; // المسافة المطلوبة لاعتبارها سحبة
    const swipeDistance = endPos - startPos;

    if (Math.abs(swipeDistance) > threshold) {
        const maxIndex = slides.length - slidesPerView;
        
        // منطق RTL (من اليمين لليسار):
        // سحب لليمين (مسافة موجبة) -> نريد رؤية العناصر المخفية على اليسار (التالي)
        // سحب لليسار (مسافة سالبة) -> نريد رؤية العناصر المخفية على اليمين (السابق)
        
        if (swipeDistance > 0) {
            // Next Slide
            if (currentIndex < maxIndex) {
                currentIndex++;
            }
        } else {
            // Previous Slide
            if (currentIndex > 0) {
                currentIndex--;
            }
        }
        moveSlider(currentIndex);
    }
}

// التشغيل التلقائي
function startAutoSlide() {
    clearInterval(autoSlideInterval);
    autoSlideInterval = setInterval(() => {
        const maxIndex = slides.length - slidesPerView;
        if (currentIndex < maxIndex) {
            currentIndex++;
        } else {
            currentIndex = 0;
        }
        moveSlider(currentIndex);
    }, 3000);
}

function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    startAutoSlide();
}

// تهيئة السلايدر
if (track && slides.length > 0) {
    setTimeout(() => {
        updateSlidesPerView();
        startAutoSlide();
    }, 100);

    window.addEventListener('resize', updateSlidesPerView);
}