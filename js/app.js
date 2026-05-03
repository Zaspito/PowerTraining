const APP_BASE = detectAppBase();
const API_BASE = buildUrl('api');

function detectAppBase() {
    const scripts = Array.from(document.getElementsByTagName('script'));
    const currentScript = document.currentScript || scripts.find((script) => /\/js\/app\.js(\?|$)/.test(script.src || ''));

    if (currentScript && currentScript.src) {
        const path = new URL(currentScript.src, window.location.origin).pathname;
        return path.replace(/\/js\/app\.js$/, '');
    }

    const cleanedPath = window.location.pathname
        .replace(/\/pages\/[^/]+$/, '')
        .replace(/\/index\.html$/, '');

    return cleanedPath === '/' ? '' : cleanedPath;
}

function buildUrl(path = '') {
    const value = String(path || '').replace(/^\/+/, '');

    if (!value) {
        return APP_BASE || '/';
    }

    return APP_BASE ? `${APP_BASE}/${value}` : `/${value}`;
}

function redirectTo(path) {
    window.location.href = buildUrl(path);
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function escapeAttribute(value) {
    return escapeHtml(value);
}

async function apiRequest(endpoint, method = 'GET', body = null) {
    const normalizedEndpoint = String(endpoint || '').replace(/^\/+/, '');
    const url = normalizedEndpoint ? `${API_BASE}/${normalizedEndpoint}` : API_BASE;

    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        credentials: 'same-origin'
    };

    if (body !== null && method !== 'GET') {
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(url, options);
    } catch {
        throw new Error('No se ha podido conectar con el servidor. Comprueba Apache y MySQL.');
    }

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');
    const data = isJson ? await response.json() : null;

    if (!response.ok) {
        throw new Error(data?.error || 'Se ha producido un error inesperado.');
    }

    return data;
}

async function checkSession() {
    try {
        const data = await apiRequest('auth/session.php');
        return data.authenticated ? data.user : null;
    } catch {
        return null;
    }
}

function requireLogin() {
    redirectTo('pages/login.html');
}

async function logout() {
    try {
        await apiRequest('auth/logout.php', 'POST');
    } catch {
        // Si la sesión ya ha expirado, igualmente se redirige a la portada.
    }
    redirectTo('index.html');
}

function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || icons.info}</span>
        <span class="toast-message">${escapeHtml(message)}</span>
        <button type="button" class="toast-close" aria-label="Cerrar">&times;</button>
    `;

    const dismissToast = () => {
        toast.classList.remove('toast-visible');
        setTimeout(() => toast.remove(), 220);
    };

    toast.querySelector('.toast-close').addEventListener('click', dismissToast);

    container.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.add('toast-visible');
    });

    const duration = type === 'warning' ? 12000 : 8000;
    setTimeout(dismissToast, duration);
}

function showLoading(message = 'Cargando...') {
    let overlay = document.querySelector('.loading-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'loading-overlay';
        overlay.innerHTML = `
            <div class="loading-panel">
                <div class="loading-spinner big-spinner"></div>
                <p></p>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    overlay.querySelector('p').textContent = message;
    overlay.classList.add('show');
}

function hideLoading() {
    const overlay = document.querySelector('.loading-overlay');
    if (overlay) {
        overlay.classList.remove('show');
    }
}

function openVideoModal(videoUrl, title = 'Vídeo del ejercicio') {
    let modal = document.querySelector('.modal-overlay.video-modal');

    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'modal-overlay video-modal';
        modal.innerHTML = `
            <div class="modal-content video-modal-content">
                <button class="modal-close" type="button" aria-label="Cerrar" onclick="closeVideoModal()">×</button>
                <p class="modal-eyebrow">Vídeo demostrativo</p>
                <h3 id="modal-title"></h3>
                <div class="video-container">
                    <iframe id="modal-video" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>
                </div>
            </div>
        `;

        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeVideoModal();
            }
        });

        document.body.appendChild(modal);
    }

    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-video').src = videoUrl;
    modal.classList.add('show');
}

function closeVideoModal() {
    const modal = document.querySelector('.modal-overlay.video-modal');
    if (!modal) {
        return;
    }

    const frame = document.getElementById('modal-video');
    if (frame) {
        frame.src = '';
    }

    modal.classList.remove('show');
}

function buildNav(user = null, activePage = '') {
    const nav = document.createElement('nav');
    nav.className = 'navbar';
    nav.id = 'main-nav';

    const routes = {
        home: buildUrl('index.html'),
        features: buildUrl('index.html#features'),
        howItWorks: buildUrl('index.html#how-it-works'),
        contact: buildUrl('index.html#contact'),
        dashboard: buildUrl('pages/dashboard.html'),
        generator: buildUrl('pages/generator.html'),
        favorites: buildUrl('pages/favorites.html'),
        profile: buildUrl('pages/profile.html'),
        login: buildUrl('pages/login.html'),
        register: buildUrl('pages/register.html')
    };

    const currentPath = window.location.pathname;
    const isLanding = /(?:\/|\/index\.html)$/.test(currentPath);

    const navLinks = user ? `
        <a href="${routes.dashboard}" class="${activePage === 'dashboard' ? 'nav-active' : ''}">Panel</a>
        <a href="${routes.generator}" class="${activePage === 'generator' ? 'nav-active' : ''}">Rutinas</a>
        <a href="${routes.favorites}" class="${activePage === 'favorites' ? 'nav-active' : ''}">Favoritos</a>
        <a href="${routes.profile}" class="${activePage === 'profile' ? 'nav-active' : ''}">Perfil</a>
        <button type="button" class="nav-logout" onclick="logout()">Salir</button>
    ` : `
        ${isLanding ? `
            <a href="${routes.features}">Funciones</a>
            <a href="${routes.howItWorks}">Cómo funciona</a>
            <a href="${routes.contact}">Contacto</a>
        ` : `<a href="${routes.home}">Inicio</a>`}
        <a href="${routes.login}">Iniciar sesión</a>
        <a href="${routes.register}" class="btn btn-secondary-cta btn-sm nav-register-cta">Crear cuenta</a>
    `;

    nav.innerHTML = `
        <div class="nav-container">
            <a href="${user ? routes.dashboard : routes.home}" class="nav-logo" aria-label="PowerTraining">
                <img src="${buildUrl('assets/img/logo-mark.svg')}" alt="Logotipo de PowerTraining" class="logo-mark">
                <img src="${buildUrl('assets/img/wordmark.svg')}" alt="PowerTraining" class="logo-wordmark">
            </a>

            <button class="nav-hamburger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav-links" onclick="toggleMobileMenu(this)">
                <span></span>
                <span></span>
                <span></span>
            </button>

            <div class="nav-links" id="nav-links">
                ${user ? `<span class="nav-points">${user.points || 0} pts</span>` : ''}
                ${navLinks}
            </div>
        </div>
    `;

    document.body.prepend(nav);
}

function toggleMobileMenu(button = null) {
    const links = document.getElementById('nav-links');
    if (links) {
        const isOpen = links.classList.toggle('show');
        const trigger = button || document.querySelector('.nav-hamburger');
        if (trigger) {
            trigger.setAttribute('aria-expanded', String(isOpen));
        }
    }
}

function initScrollAnimations() {
    const animatedElements = Array.from(document.querySelectorAll('.fade-in'));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
        animatedElements.forEach((element) => element.classList.add('visible'));
        return;
    }

    animatedElements.forEach((element, index) => {
        const delay = Math.min(index * 45, 220);
        element.style.transitionDelay = `${delay}ms`;
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                entry.target.addEventListener('transitionend', () => {
                    entry.target.style.willChange = 'auto';
                }, { once: true });
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });

    animatedElements.forEach((element) => observer.observe(element));
}

const MUSCLE_ICONS = {
    1: 'PE', 2: 'ES', 3: 'PI', 4: 'HO',
    5: 'BR', 6: 'GE', 7: 'CO', 8: 'GL'
};

const EQUIPMENT_LABELS = {
    bodyweight: 'Peso corporal',
    dumbbells: 'Mancuernas',
    full_gym: 'Gimnasio completo'
};

const OBJECTIVE_LABELS = {
    fat_loss: 'Pérdida de grasa',
    endurance: 'Resistencia',
    hypertrophy: 'Hipertrofia',
    strength: 'Ganancia de fuerza'
};

const DIFFICULTY_LABELS = {
    beginner: 'Principiante',
    intermediate: 'Intermedio',
    advanced: 'Avanzado'
};

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initScrollAnimations();
    initFluidExperience();
});


function initFluidExperience() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('pt-fluid-ready');

    if (!document.querySelector('.pt-scroll-progress')) {
        const progress = document.createElement('div');
        progress.className = 'pt-scroll-progress';
        progress.setAttribute('aria-hidden', 'true');
        document.body.appendChild(progress);
    }

    if (!reduceMotion && window.matchMedia('(pointer: fine)').matches && !document.querySelector('.pt-cursor-glow')) {
        const cursorGlow = document.createElement('div');
        cursorGlow.className = 'pt-cursor-glow';
        cursorGlow.setAttribute('aria-hidden', 'true');
        document.body.appendChild(cursorGlow);

        let targetX = window.innerWidth / 2;
        let targetY = 120;
        let currentX = targetX;
        let currentY = targetY;

        const animateCursorGlow = () => {
            currentX += (targetX - currentX) * 0.12;
            currentY += (targetY - currentY) * 0.12;
            cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate3d(-50%, -50%, 0)`;
            requestAnimationFrame(animateCursorGlow);
        };

        animateCursorGlow();
        document.addEventListener('pointermove', (event) => {
            targetX = event.clientX;
            targetY = event.clientY;
            cursorGlow.style.opacity = '1';
        }, { passive: true });
        document.addEventListener('pointerleave', () => {
            cursorGlow.style.opacity = '0';
        }, { passive: true });
    }

    const progress = document.querySelector('.pt-scroll-progress');
    const updateScrollState = () => {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, window.scrollY / max));
        document.documentElement.classList.toggle('is-scrolled', window.scrollY > 12);
        if (progress) {
            progress.style.transform = `scaleX(${ratio})`;
        }
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    const interactiveSelector = [
        '.settings-section', '.dash-section', '.stat-card', '.metric-card', '.feature-card',
        '.story-card', '.plan-card', '.contact-form', '.contact-info-card', '.auth-card',
        '.auth-showcase', '.generator-panel', '.summary-panel', '.routine-row', '.fav-item',
        '.exercise-card', '.recent-routine-card', '.hero-preview', '.device-floating-card',
        '.dashboard-hero', '.routine-top', '.gen-section'
    ].join(',');

    const markInteractiveCards = (root = document) => {
        root.querySelectorAll(interactiveSelector).forEach((element) => {
            element.classList.add('pt-fluid-card');
        });
    };

    markInteractiveCards();

    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType !== 1) return;
                if (node.matches && node.matches(interactiveSelector)) {
                    node.classList.add('pt-fluid-card');
                }
                if (node.querySelectorAll) {
                    markInteractiveCards(node);
                }
            });
        });
    });
    observer.observe(document.body, { childList: true, subtree: true });

    if (!reduceMotion) {
        document.addEventListener('pointermove', (event) => {
            const card = event.target.closest(interactiveSelector);
            if (!card) return;
            const rect = card.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
            const y = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
            card.style.setProperty('--mx', `${x.toFixed(2)}%`);
            card.style.setProperty('--my', `${y.toFixed(2)}%`);
        }, { passive: true });
    }
}


function openTopLayerDialog({ title, message, confirmText = 'Aceptar', cancelText = null, tone = 'default' }) {
    return new Promise((resolve) => {
        const supportsDialog = typeof HTMLDialogElement !== 'undefined' && typeof HTMLDialogElement.prototype.showModal === 'function';
        const safeTitle = escapeHtml(title || 'Confirmación');
        const safeMessage = escapeHtml(message || '');
        const toneClass = `pt-dialog-card-${tone}`;

        if (supportsDialog) {
            const dialog = document.createElement('dialog');
            dialog.className = 'pt-dialog';
            dialog.innerHTML = `
                <div class="pt-dialog-card ${toneClass}">
                    <h3 class="pt-dialog-title">${safeTitle}</h3>
                    <p class="pt-dialog-copy">${safeMessage}</p>
                    <div class="pt-dialog-actions">
                        ${cancelText ? `<button type="button" class="btn btn-outline" data-dialog-result="cancel">${escapeHtml(cancelText)}</button>` : ''}
                        <button type="button" class="btn btn-primary" data-dialog-result="confirm" autofocus>${escapeHtml(confirmText)}</button>
                    </div>
                </div>
            `;

            const cleanup = (value) => {
                dialog.close();
                dialog.remove();
                resolve(value);
            };

            dialog.addEventListener('cancel', (event) => {
                if (!cancelText) {
                    event.preventDefault();
                    cleanup(true);
                    return;
                }
                cleanup(false);
            });

            dialog.addEventListener('click', (event) => {
                const button = event.target.closest('[data-dialog-result]');
                if (!button) return;
                cleanup(button.dataset.dialogResult === 'confirm');
            });

            document.body.appendChild(dialog);
            dialog.showModal();
            return;
        }

        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay show';
        overlay.innerHTML = `
            <div class="modal-content pt-dialog-card ${toneClass}" role="dialog" aria-modal="true">
                <h3 class="pt-dialog-title">${safeTitle}</h3>
                <p class="pt-dialog-copy">${safeMessage}</p>
                <div class="pt-dialog-actions">
                    ${cancelText ? `<button type="button" class="btn btn-outline" data-dialog-result="cancel">${escapeHtml(cancelText)}</button>` : ''}
                    <button type="button" class="btn btn-primary" data-dialog-result="confirm">${escapeHtml(confirmText)}</button>
                </div>
            </div>
        `;

        const cleanup = (value) => {
            overlay.remove();
            resolve(value);
        };

        overlay.addEventListener('click', (event) => {
            const button = event.target.closest('[data-dialog-result]');
            if (!button) return;
            cleanup(button.dataset.dialogResult === 'confirm');
        });

        document.body.appendChild(overlay);
        const primary = overlay.querySelector('[data-dialog-result="confirm"]');
        if (primary) primary.focus();
    });
}

window.showConfirmModal = function(message) {
    return openTopLayerDialog({
        title: 'Confirmar acción',
        message,
        confirmText: 'Aceptar',
        cancelText: 'Cancelar',
        tone: 'confirm'
    });
};

window.showCompletionModal = function(message, type = 'success') {
    return openTopLayerDialog({
        title: type === 'warning' ? 'Rutina completada con avisos' : 'Rutina completada',
        message,
        confirmText: 'Ver rutina actualizada',
        cancelText: null,
        tone: type === 'warning' ? 'warning' : 'success'
    });
};
