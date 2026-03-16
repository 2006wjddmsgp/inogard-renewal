/**
 * INOGARD - Main JavaScript
 * Features: scroll header, mobile nav, AOS, counter, form submit, modals
 */

/* =============================================
   0. MODAL FUNCTIONS (글로벌)
   ============================================= */
function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('open');
    document.body.style.overflow = '';
}

function closeModalOutside(event, id) {
    if (event.target === event.currentTarget) closeModal(id);
}

// ESC 키로 모달 닫기
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.open').forEach(m => {
            m.classList.remove('open');
            document.body.style.overflow = '';
        });
    }
});

document.addEventListener('DOMContentLoaded', () => {

    /* =============================================
       1. HEADER - Scroll Effect
       ============================================= */
    const header = document.getElementById('header');

    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        toggleBackToTop();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });


    /* =============================================
       2. MOBILE HAMBURGER MENU
       ============================================= */
    const hamburger = document.getElementById('hamburger');
    const nav       = document.getElementById('nav');

    hamburger?.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('open');
        hamburger.setAttribute('aria-expanded', isOpen);
        const spans = hamburger.querySelectorAll('span');
        if (isOpen) {
            spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            spans[1].style.opacity   = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        } else {
            spans[0].style.transform = '';
            spans[1].style.opacity   = '';
            spans[2].style.transform = '';
        }
    });

    // Close nav when link is clicked
    nav?.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            nav.classList.remove('open');
            hamburger.setAttribute('aria-expanded', 'false');
            const spans = hamburger.querySelectorAll('span');
            spans[0].style.transform = '';
            spans[1].style.opacity   = '';
            spans[2].style.transform = '';
        });
    });


    /* =============================================
       3. SMOOTH SCROLL for anchor links
       ============================================= */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', e => {
            const targetId = anchor.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const offset = 80;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });


    /* =============================================
       4. AOS - Animate On Scroll (custom lightweight)
       ============================================= */
    const aosElements = document.querySelectorAll('[data-aos]');

    const aosObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el    = entry.target;
                    const delay = parseInt(el.getAttribute('data-aos-delay') || '0', 10);
                    setTimeout(() => {
                        el.classList.add('aos-animate');
                    }, delay);
                    aosObserver.unobserve(el);
                }
            });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    aosElements.forEach(el => aosObserver.observe(el));


    /* =============================================
       5. COUNTER ANIMATION
       ============================================= */
    function animateCounter(el, target, suffix = '', duration = 1800) {
        let start     = 0;
        const step    = target / (duration / 16);
        let current   = 0;

        const tick = () => {
            current += step;
            if (current >= target) {
                el.textContent = target.toLocaleString();
                return;
            }
            el.textContent = Math.floor(current).toLocaleString();
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    // Hero trust counters
    const trustCounters = document.querySelectorAll('.trust-num[data-count]');
    // Stats section counters
    const statCounters  = document.querySelectorAll('.stat-num[data-count]');
    const allCounters   = [...trustCounters, ...statCounters];

    const counterObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el     = entry.target;
                    const target = parseInt(el.getAttribute('data-count'), 10);
                    animateCounter(el, target);
                    counterObserver.unobserve(el);
                }
            });
        },
        { threshold: 0.4 }
    );

    allCounters.forEach(el => counterObserver.observe(el));


    /* =============================================
       6. BACK TO TOP BUTTON
       ============================================= */
    const backToTop = document.getElementById('backToTop');

    function toggleBackToTop() {
        if (window.scrollY > 400) {
            backToTop?.classList.add('visible');
        } else {
            backToTop?.classList.remove('visible');
        }
    }

    backToTop?.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });


    /* =============================================
       7. CONTACT FORM SUBMISSION
       ============================================= */
    const contactForm  = document.getElementById('contactForm');
    const formSuccess  = document.getElementById('formSuccess');

    contactForm?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const btn = contactForm.querySelector('button[type="submit"]');
        btn.disabled    = true;
        btn.innerHTML   = '<i class="fas fa-spinner fa-spin"></i> 전송 중...';

        // Simulate async submission
        await new Promise(resolve => setTimeout(resolve, 1200));

        // Save inquiry to Table API
        try {
            const data = {
                org_name : document.getElementById('orgName')?.value  || '',
                user_name: document.getElementById('userName')?.value || '',
                phone    : document.getElementById('phone')?.value    || '',
                email    : document.getElementById('email')?.value    || '',
                service  : document.getElementById('service')?.value  || '',
                message  : document.getElementById('message')?.value  || '',
            };

            await fetch('tables/inquiries', {
                method : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body   : JSON.stringify(data),
            });
        } catch (err) {
            // Silently continue – show success UI regardless
            console.warn('Table API not available:', err);
        }

        // Show success
        contactForm.style.display = 'none';
        formSuccess.style.display = 'flex';
    });


    /* =============================================
       8. ACTIVE NAV HIGHLIGHT on scroll
       ============================================= */
    const sections  = document.querySelectorAll('section[id]');
    const navLinks  = document.querySelectorAll('.nav-link');

    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    navLinks.forEach(link => link.classList.remove('active'));
                    const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
                    active?.classList.add('active');
                }
            });
        },
        { rootMargin: '-50% 0px -50% 0px' }
    );

    sections.forEach(sec => sectionObserver.observe(sec));


    /* =============================================
       9. SERVICE CARD hover tilt effect
       ============================================= */
    document.querySelectorAll('.service-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect   = card.getBoundingClientRect();
            const x      = e.clientX - rect.left;
            const y      = e.clientY - rect.top;
            const cx     = rect.width  / 2;
            const cy     = rect.height / 2;
            const rotateX = ((y - cy) / cy) * -5;
            const rotateY = ((x - cx) / cx) *  5;
            card.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

});
document.querySelectorAll(".faq-question").forEach(q => {
    q.addEventListener("click", () => {
        const answer = q.nextElementSibling;

        if(answer.style.display === "block"){
            answer.style.display = "none";
        } else {
            answer.style.display = "block";
        }
    });
});