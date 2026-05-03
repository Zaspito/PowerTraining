(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const body = document.body;

    const progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    body.prepend(progress);

    const updateScrollProgress = () => {
        const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        const ratio = Math.min(Math.max(window.scrollY / scrollable, 0), 1);
        document.documentElement.style.setProperty('--scroll-progress', ratio.toFixed(4));
        body.classList.toggle('is-scrolled', window.scrollY > 8);
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });

    const revealItems = document.querySelectorAll('.fade-in');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
        revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
        revealItems.forEach((el) => observer.observe(el));
    }

    const glowSelectors = [
        '.feature-card', '.metric-card', '.story-card', '.stat-card', '.routine-card',
        '.routine-row', '.fav-item', '.ex-row', '.generator-card', '.contact-card',
        '.profile-card', '.pricing-card'
    ].join(',');

    document.querySelectorAll(glowSelectors).forEach((card) => {
        card.classList.add('premium-pointer-glow');
        card.addEventListener('pointermove', (event) => {
            const rect = card.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width) * 100;
            const y = ((event.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--card-glow-x', `${x.toFixed(2)}%`);
            card.style.setProperty('--card-glow-y', `${y.toFixed(2)}%`);
        }, { passive: true });
    });

    if (!prefersReducedMotion) {
        document.addEventListener('click', (event) => {
            const button = event.target.closest('.btn, button');
            if (!button || button.disabled) return;
            const rect = button.getBoundingClientRect();
            const ripple = document.createElement('span');
            ripple.className = 'premium-ripple';
            ripple.style.left = `${event.clientX - rect.left}px`;
            ripple.style.top = `${event.clientY - rect.top}px`;
            button.appendChild(ripple);
            ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
        });
    }

    const current = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a[href]').forEach((link) => {
        const href = link.getAttribute('href') || '';
        const normalized = href.split('#')[0].split('/').pop() || 'index.html';
        if (normalized === current) {
            link.classList.add('nav-active');
            link.setAttribute('aria-current', 'page');
        }
    });
})();
