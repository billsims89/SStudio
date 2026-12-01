// --- Typing Effect for Hero ---
const typingText = document.querySelector('.typing-text');
const words = ['Web Design', 'Creative Branding', 'Brand Assets', 'Basic Media & Audio Edits'];
let wordIndex = 0;
let charIndex = 0;
let isDeleting = false;

function type() {
    if (!typingText) return;
    const currentWord = words[wordIndex];
    if (isDeleting) {
        typingText.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typingText.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
    }

    if (!isDeleting && charIndex === currentWord.length) {
        isDeleting = true;
        setTimeout(type, 2200);
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(type, 450);
    } else {
        setTimeout(type, isDeleting ? 45 : 95);
    }
}
document.addEventListener('DOMContentLoaded', type);

// --- Navbar Theme, Active Section & Mobile Drawer ---
const navbar = document.getElementById('mainNav');
const navLinks = document.querySelectorAll('.nav-links a');
const navToggle = document.getElementById('navToggle');
const sections = Array.from(document.querySelectorAll('.studio-section'));

function setMobileMenuOpen(isOpen) {
    if (!navbar || !navToggle) return;
    navbar.classList.toggle('menu-open', isOpen);
    navToggle.setAttribute('aria-expanded', String(isOpen));
}

if (navToggle) {
    navToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        setMobileMenuOpen(!navbar.classList.contains('menu-open'));
    });

    document.addEventListener('click', (e) => {
        if (navbar && !navbar.contains(e.target)) {
            setMobileMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            setMobileMenuOpen(false);
        }
    });
}

navLinks.forEach((link) => {
    link.addEventListener('click', () => {
        setMobileMenuOpen(false);
    });
});

window.addEventListener('resize', () => {
    if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
    }
});

// Track active section and navbar contrast cleanly
if (sections.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.id;

                if (navbar) {
                    navbar.classList.toggle('dark-nav', entry.target.dataset.navTheme === 'dark');
                }

                navLinks.forEach((link) => {
                    const isMatch = link.getAttribute('href') === `#${id}`;
                    link.classList.toggle('active', isMatch);
                });
            });
        },
        {
            rootMargin: '-35% 0px -55% 0px',
            threshold: 0
        }
    );

    sections.forEach((sec) => observer.observe(sec));
}

// --- Subtle Editorial Reveal Animations ---
if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.reveal-up').forEach((el) => {
        gsap.fromTo(
            el,
            { opacity: 0, y: 24 },
            {
                opacity: 1,
                y: 0,
                duration: 0.75,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: el,
                    start: 'top 86%',
                    once: true
                }
            }
        );
    });
}

// --- Interactive Services Spotlight ---
const serviceData = {
    web: {
        index: '01 · Discipline',
        title: 'Web Design',
        desc: 'Thoughtfully structured websites built from the ground up—balancing visual restraint, speed, and effortless usability.',
        tags: ['Responsive Design', 'SEO Optimisation', 'CMS Integration', 'Domain Transfers', 'Bespoke Styling', 'Performance Tuning']
    },
    branding: {
        index: '02 · Discipline',
        title: 'Creative Branding',
        desc: 'Cohesive visual identities and ready-to-use brand assets designed to feel unmistakable across digital and print.',
        tags: ['Logo & Monogram Systems', 'Colour & Type Suites', 'Brand Guidelines', 'Social Asset Kits', 'Print-Ready Collateral', 'Brand Refresh']
    },
    edits: {
        index: '03 · Discipline',
        title: 'Basic Edits',
        desc: 'Clean, foundational media and audio editing to give your reels, recordings, and imagery a composed finish.',
        tags: ['Video Cuts & Reels', 'Colour & Light Grading', 'Audio Cleanup', 'Podcast & Voice Edits', 'Format Conversion', 'Subtitles & Captions']
    },
    perks: {
        index: '04 · Community',
        title: 'Industry Perks',
        desc: 'Dedicated studio rates and flexible pacing for performing artists, creatives, and members of EQUITY® & DCD®.',
        tags: ['EQUITY® Member Rates', 'DCD® Member Rates', 'Performer Portfolios', 'Showreel & Audition Sites', 'Flexible Timelines', 'Priority Consultation']
    }
};

const serviceTabs = document.querySelectorAll('.service-box[data-service]');
const showcaseIndex = document.getElementById('showcaseIndex');
const showcaseTitle = document.getElementById('showcaseTitle');
const showcaseDesc = document.getElementById('showcaseDesc');
const showcaseTags = document.getElementById('showcaseTags');

if (serviceTabs.length && showcaseTitle && showcaseTags) {
    function selectService(key) {
        const data = serviceData[key];
        if (!data) return;

        serviceTabs.forEach((tab) => {
            const isActive = tab.dataset.service === key;
            tab.classList.toggle('active', isActive);
            tab.setAttribute('aria-selected', String(isActive));
        });

        showcaseIndex.textContent = data.index;
        showcaseTitle.textContent = data.title;
        showcaseDesc.textContent = data.desc;
        showcaseTags.innerHTML = data.tags
            .map((tag) => `<span class="service-tag">${tag}</span>`)
            .join('');

        if (typeof gsap !== 'undefined') {
            gsap.fromTo(
                [showcaseIndex, showcaseTitle, showcaseDesc],
                { opacity: 0, y: 8 },
                { opacity: 1, y: 0, duration: 0.3, stagger: 0.04, ease: 'power2.out' }
            );
            gsap.fromTo(
                showcaseTags.querySelectorAll('.service-tag'),
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.32, stagger: 0.035, ease: 'power2.out' }
            );
        }
    }

    serviceTabs.forEach((tab) => {
        tab.addEventListener('click', () => selectService(tab.dataset.service));
    });
}

// --- Floating Contact Menu ---
const floatingContact = document.getElementById('floatingContact');
const floatingContactBtn = document.getElementById('floatingContactBtn');

if (floatingContact && floatingContactBtn) {
    function setFloatingMenuOpen(isOpen) {
        floatingContact.classList.toggle('open', isOpen);
        floatingContactBtn.setAttribute('aria-expanded', String(isOpen));
    }

    floatingContactBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setFloatingMenuOpen(!floatingContact.classList.contains('open'));
    });

    document.addEventListener('click', (e) => {
        if (!floatingContact.contains(e.target)) {
            setFloatingMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            setFloatingMenuOpen(false);
        }
    });
}

// --- GDPR Basic Cookie Consent + Google Analytics ---
(function initCookieConsent() {
    const CONSENT_KEY = 'simmons_cookie_consent';
    const cookieBanner = document.getElementById('cookieBanner');
    const cookieAccept = document.getElementById('cookieAccept');
    const cookieDecline = document.getElementById('cookieDecline');
    const openCookiePrefs = document.getElementById('openCookiePrefs');

    function getSavedConsent() {
        try {
            return localStorage.getItem(CONSENT_KEY);
        } catch (err) {
            return null;
        }
    }

    function saveConsent(value) {
        try {
            localStorage.setItem(CONSENT_KEY, value);
        } catch (err) {
            // Ignore storage errors in restricted browsing modes
        }
    }

    function applyAnalyticsConsent(granted) {
        try {
            if (typeof gtag === 'function') {
                gtag('consent', 'update', {
                    analytics_storage: granted ? 'granted' : 'denied',
                    ad_storage: 'denied',
                    ad_user_data: 'denied',
                    ad_personalization: 'denied'
                });
            }
        } catch (err) {
            // Ignore if gtag is blocked by an ad-blocker
        }
    }

    function showCookieBanner(show) {
        if (!cookieBanner) return;
        cookieBanner.classList.toggle('visible', show);
        cookieBanner.setAttribute('aria-hidden', String(!show));
    }

    const savedConsent = getSavedConsent();
    if (savedConsent === 'accepted') {
        applyAnalyticsConsent(true);
    } else if (savedConsent === 'declined') {
        applyAnalyticsConsent(false);
    } else {
        setTimeout(() => showCookieBanner(true), 600);
    }

    if (cookieAccept) {
        cookieAccept.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showCookieBanner(false);
            saveConsent('accepted');
            applyAnalyticsConsent(true);
        });
    }

    if (cookieDecline) {
        cookieDecline.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            showCookieBanner(false);
            saveConsent('declined');
            applyAnalyticsConsent(false);
        });
    }

    if (openCookiePrefs) {
        openCookiePrefs.addEventListener('click', (e) => {
            e.preventDefault();
            showCookieBanner(true);
        });
    }
})();
