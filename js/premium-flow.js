(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.remove('no-js');

    const updateNavState = () => {
        document.body.classList.toggle('pt-nav-compact', window.scrollY > 14);
    };
    updateNavState();
    window.addEventListener('scroll', updateNavState, { passive: true });

    const revealItems = document.querySelectorAll('.fade-in');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

        revealItems.forEach((item, index) => {
            item.style.transitionDelay = `${Math.min(index % 6, 5) * 55}ms`;
            observer.observe(item);
        });
    } else {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    }

    const interactiveSelectors = [
        '.auth-card', '.auth-showcase', '.feature-card', '.bento-card', '.story-card',
        '.pricing-card', '.generator-panel', '.dashboard-preview-card',
        '.dashboard-hero', '.routine-card', '.recent-routine-card', '.fav-item', '.contact-info-card',
        '.contact-primary-card', '.contact-note-card', '.contact-form-pro', '.profile-side', '.profile-stack',
        '.stat-card', '.stat-item', '.ex-row', '.history-row'
    ].join(',');

    document.querySelectorAll(interactiveSelectors).forEach((card) => {
        card.classList.add('premium-spotlight');
        if (!prefersReducedMotion) {
            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * 100;
                const y = ((event.clientY - rect.top) / rect.height) * 100;
                card.style.setProperty('--spotlight-x', `${x}%`);
                card.style.setProperty('--spotlight-y', `${y}%`);
            }, { passive: true });
        }
    });

    document.querySelectorAll('.btn, .nav-links a, .chip').forEach((element) => {
        element.classList.add('pt-magnetic');
    });

    if (!prefersReducedMotion) {
        document.querySelectorAll('.pt-magnetic').forEach((element) => {
            element.addEventListener('pointermove', (event) => {
                const rect = element.getBoundingClientRect();
                const dx = (event.clientX - rect.left - rect.width / 2) / rect.width;
                const dy = (event.clientY - rect.top - rect.height / 2) / rect.height;
                element.style.transform = `translate3d(${dx * 3}px, ${dy * 3}px, 0)`;
            }, { passive: true });
            element.addEventListener('pointerleave', () => {
                element.style.transform = '';
            });
        });
    }

    const path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a[href]').forEach((link) => {
        const href = link.getAttribute('href') || '';
        if (href.endsWith(path)) {
            link.classList.add('nav-active');
        }
    });
})();
