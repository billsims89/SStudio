// --- Typing Effect for Slide 1 ---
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

// --- GSAP Scroll Architecture ---
if (typeof gsap !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

    const sections = gsap.utils.toArray('.project-section');
    const navbar = document.getElementById('mainNav');
    const navLinks = document.querySelectorAll('.nav-links a');
    const brandLink = document.querySelector('.navbar-brand');

    // Set initial states for all sections except first
    sections.forEach((section, i) => {
        if (i === 0) return;
        const revealBg = section.querySelector('.reveal');
        const projectText = section.querySelector('.project-info');

        if (revealBg) {
            gsap.set(revealBg, {
                clipPath: 'inset(100% 0% 0% 0%)',
                webkitClipPath: 'inset(100% 0% 0% 0%)',
                immediateRender: true
            });
        }
        if (projectText) {
            gsap.set(projectText, {
                opacity: 0,
                y: 36,
                pointerEvents: 'none',
                immediateRender: true
            });
        }
    });

    ScrollTrigger.config({ ignoreMobileResize: true });

    const stepDuration = 1.0;

    const tl = gsap.timeline({
        scrollTrigger: {
            trigger: '.scroll-wrapper',
            start: 'top top',
            end: () => '+=' + (sections.length - 1) * 75 + '%',
            pin: true,
            scrub: 0.15,
            anticipatePin: 1,
            snap: {
                snapTo: 1 / (sections.length - 1),
                duration: { min: 0.18, max: 0.45 },
                delay: 0.06,
                ease: 'power2.inOut'
            },
            markers: false,
            onUpdate: (self) => {
                const currentIndex = Math.min(
                    Math.round(self.progress * (sections.length - 1)),
                    sections.length - 1
                );
                const currentSection = sections[currentIndex];

                if (navbar && currentSection) {
                    if (currentSection.dataset.section === 'dark') {
                        navbar.classList.add('dark-nav');
                    } else {
                        navbar.classList.remove('dark-nav');
                    }
                }

                navLinks.forEach((link, i) => {
                    link.classList.toggle('active', i === currentIndex);
                });
            }
        }
    });

    sections.forEach((section, i) => {
        if (i === 0) return;

        const prevSection = sections[i - 1];
        const prevText = prevSection.querySelector('.project-info');
        const revealBg = section.querySelector('.reveal');
        const projectText = section.querySelector('.project-info');
        const stepStart = (i - 1) * stepDuration;

        if (revealBg && projectText) {
            // 1. Slide up next background quickly
            tl.to(revealBg, {
                clipPath: 'inset(0% 0% 0% 0%)',
                webkitClipPath: 'inset(0% 0% 0% 0%)',
                ease: 'power2.inOut',
                duration: 0.48
            }, stepStart);

            // 2. Crisp color inversion as the rising background crosses the text
            if (prevSection.dataset.section !== section.dataset.section) {
                const targetPalette = section.dataset.section === 'dark'
                    ? {
                        '--sec-heading': '#1c1e1b',
                        '--sec-soft': 'rgba(28, 30, 27, 0.88)',
                        '--sec-muted': '#5e615a',
                        '--sec-accent': '#9a7843',
                        '--bespoke-bg': 'rgba(245, 242, 235, 0.72)'
                    }
                    : {
                        '--sec-heading': '#f4f1ea',
                        '--sec-soft': 'rgba(244, 241, 234, 0.86)',
                        '--sec-muted': 'rgba(244, 241, 234, 0.68)',
                        '--sec-accent': '#c5a46d',
                        '--bespoke-bg': 'rgba(20, 22, 19, 0.38)'
                    };

                tl.to(prevSection, {
                    ...targetPalette,
                    duration: 0.14,
                    ease: 'power2.inOut'
                }, stepStart + 0.16);
            }

            // 3. Fade out outgoing text quickly once read
            if (prevText) {
                tl.to(prevText, {
                    opacity: 0,
                    y: -20,
                    pointerEvents: 'none',
                    duration: 0.22,
                    ease: 'power2.in'
                }, stepStart + 0.34);
            }

            // 4. Load next content after previous text is cleared
            tl.to(projectText, {
                opacity: 1,
                y: 0,
                pointerEvents: 'auto',
                duration: 0.36,
                ease: 'power3.out'
            }, stepStart + 0.58);
        }
    });

    setTimeout(() => {
        ScrollTrigger.refresh();
    }, 100);

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (window.innerWidth >= 768) {
                setMobileMenuOpen(false);
            }
            ScrollTrigger.refresh();
        }, 180);
    });

    function scrollToSection(index) {
        const st = tl.scrollTrigger;
        if (!st) return;
        const totalScroll = st.end - st.start;
        const targetProgress = index / (sections.length - 1);
        const targetScroll = st.start + totalScroll * targetProgress;

        gsap.to(window, {
            scrollTo: { y: targetScroll, autoKill: false },
            duration: 0.85,
            ease: 'power3.inOut'
        });
    }

    const navToggle = document.getElementById('navToggle');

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

    navLinks.forEach((link, index) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            scrollToSection(index);
        });
    });

    if (brandLink) {
        brandLink.addEventListener('click', (e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            scrollToSection(0);
        });
    }

    const showcaseCta = document.getElementById('showcaseCta');
    if (showcaseCta) {
        showcaseCta.addEventListener('click', (e) => {
            e.preventDefault();
            scrollToSection(sections.length - 1);
        });
    }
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
