const REDUCED_MOTION_QUERY = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false, addEventListener() {} };

const TAB_TITLES = {
    counter: 'Героїчне протистояння',
    holidays: 'Календар свят — Героїчне протистояння',
    handbook: 'Довідник — Героїчне протистояння'
};

function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const easeProgress = 1 - (1 - progress) * (1 - progress);
        obj.textContent = Math.floor(easeProgress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        } else {
            obj.textContent = end;
        }
    };
    window.requestAnimationFrame(step);
}

function getHeroicDaysCount(referenceDate) {
    const now = referenceDate || new Date();
    const startMidnight = new Date(2022, 1, 24); // 24 лютого 2022
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((todayMidnight - startMidnight) / (1000 * 60 * 60 * 24));
    return Math.max(1, diffDays + 1);
}

function pluralizeUk(value, one, few, many) {
    const mod10 = value % 10;
    const mod100 = value % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
}

function getElapsedBreakdown(referenceDate) {
    const now = referenceDate || new Date();
    const start = new Date(2022, 1, 24);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (end <= start) return { years: 0, months: 0, days: 0 };

    let years = end.getFullYear() - start.getFullYear();
    let months = end.getMonth() - start.getMonth();
    let days = end.getDate() - start.getDate();

    if (days < 0) {
        months -= 1;
        const prevMonthDays = new Date(end.getFullYear(), end.getMonth(), 0).getDate();
        days += prevMonthDays;
    }

    if (months < 0) {
        years -= 1;
        months += 12;
    }

    return { years, months, days };
}

function formatUkrainianDate(date, withWeekday = true) {
    const options = withWeekday
        ? { day: 'numeric', month: 'long', year: 'numeric', weekday: 'short' }
        : { day: 'numeric', month: 'long' };
    return new Intl.DateTimeFormat('uk-UA', options).format(date);
}

function formatDaysUntil(days) {
    if (days === 0) return 'Сьогодні';
    if (days === 1) return 'Завтра';
    return `через ${days} ${pluralizeUk(days, 'день', 'дні', 'днів')}`;
}

function updateDays(animate = false) {
    const now = new Date();
    const diffDays = getHeroicDaysCount(now);
    const breakdown = getElapsedBreakdown(now);

    const dateEl = document.getElementById('current-date');
    if (dateEl) {
        dateEl.textContent = formatUkrainianDate(now, true);
    }

    const daysElement = document.querySelector('#message .days');
    if (daysElement) {
        if (animate && !REDUCED_MOTION_QUERY.matches) {
            animateValue(daysElement, 0, diffDays, 1000);
        } else {
            daysElement.textContent = diffDays;
        }
    }

    const yearsEl = document.getElementById('elapsed-years');
    const yearsLabelEl = document.getElementById('elapsed-years-label');
    const monthsEl = document.getElementById('elapsed-months');
    const monthsLabelEl = document.getElementById('elapsed-months-label');
    const elapsedDaysEl = document.getElementById('elapsed-days');
    const elapsedDaysLabelEl = document.getElementById('elapsed-days-label');

    if (yearsEl) yearsEl.textContent = breakdown.years;
    if (yearsLabelEl) yearsLabelEl.textContent = pluralizeUk(breakdown.years, 'рік', 'роки', 'років');
    if (monthsEl) monthsEl.textContent = breakdown.months;
    if (monthsLabelEl) monthsLabelEl.textContent = pluralizeUk(breakdown.months, 'місяць', 'місяці', 'місяців');
    if (elapsedDaysEl) elapsedDaysEl.textContent = breakdown.days;
    if (elapsedDaysLabelEl) elapsedDaysLabelEl.textContent = pluralizeUk(breakdown.days, 'день', 'дні', 'днів');
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function renderHolidaySpotlight(holidayData) {
    const spotlight = document.getElementById('holiday-spotlight');
    if (!spotlight || !holidayData) return;

    const { today, upcoming } = holidayData;

    if (today.length > 0) {
        const primary = today[0];
        const extraText = today.length > 1 ? ` (+ ще ${today.length - 1})` : '';
        spotlight.classList.add('is-festive');
        spotlight.innerHTML = `
            <span class="spotlight-top">
                <span class="spotlight-kicker">✨ Сьогодні свято</span>
                <span class="category-badge cat-${escapeHtml(primary.category)}">${escapeHtml(primary.categoryLabel)}</span>
            </span>
            <span class="spotlight-title">${escapeHtml(primary.title)}${escapeHtml(extraText)}</span>
            <span class="spotlight-meta">
                <span>${escapeHtml(primary.description)}</span>
                <span class="spotlight-action">Історія →</span>
            </span>
        `;
    } else if (upcoming.length > 0) {
        const next = upcoming[0];
        const extraText = upcoming.length > 1 ? ` (+ ще ${upcoming.length - 1})` : '';
        spotlight.classList.remove('is-festive');
        spotlight.innerHTML = `
            <span class="spotlight-top">
                <span class="spotlight-kicker">Найближче свято</span>
                <span class="spotlight-countdown">${escapeHtml(formatDaysUntil(next.daysUntil))}</span>
            </span>
            <span class="spotlight-title">${escapeHtml(next.title)}${escapeHtml(extraText)}</span>
            <span class="spotlight-meta">
                <span>${escapeHtml(formatUkrainianDate(next.date, false))} · ${escapeHtml(next.categoryLabel)}</span>
                <span class="spotlight-action">Усі свята →</span>
            </span>
        `;
    }
}

function renderHolidaysList(holidayData, categoryFilter = 'all', searchQuery = '', expandedIds = new Set()) {
    const listEl = document.getElementById('holidays-list');
    const countEl = document.getElementById('holidays-count');
    if (!listEl || !holidayData) return;

    const q = searchQuery.trim().toLowerCase();
    const filtered = holidayData.allUpcoming.filter(item => {
        if (categoryFilter !== 'all' && item.category !== categoryFilter) {
            return false;
        }
        if (!q) return true;
        const formattedDate = formatUkrainianDate(item.date, false).toLowerCase();
        const haystack = [
            item.title,
            formattedDate,
            item.categoryLabel,
            item.description,
            item.since || '',
            item.origin || ''
        ].join(' ').toLowerCase();
        return haystack.includes(q);
    });

    if (countEl) {
        countEl.textContent = `Подій у календарі: ${filtered.length}`;
    }

    if (filtered.length === 0) {
        listEl.innerHTML = '<div class="empty-state" role="status">За вашим запитом свят не знайдено.</div>';
        return;
    }

    listEl.innerHTML = filtered.map(item => {
        const isToday = item.daysUntil === 0;
        const isExpanded = expandedIds.has(item.id);
        const safeId = escapeHtml(item.id);
        const panelId = `holiday-origin-${safeId}`;
        return `
            <article class="holiday-item ${isToday ? 'is-today' : ''} ${isExpanded ? 'is-expanded' : ''}"
                data-holiday-id="${safeId}">
                <button type="button" class="holiday-card-trigger" aria-expanded="${isExpanded}" aria-controls="${panelId}">
                    <span class="holiday-item-top">
                        <span class="holiday-date">${escapeHtml(formatUkrainianDate(item.date, false))}</span>
                        <span class="category-badge cat-${escapeHtml(item.category)}">${escapeHtml(item.categoryLabel)}</span>
                    </span>
                    <span class="holiday-name">${escapeHtml(item.title)}</span>
                    <span class="holiday-item-meta">
                        <span class="holiday-desc">${escapeHtml(item.description)}</span>
                        <span class="holiday-until">${escapeHtml(formatDaysUntil(item.daysUntil))}</span>
                    </span>
                    <span class="holiday-toggle-row">
                        <span class="holiday-toggle-label">${isExpanded ? 'Згорнути історію' : 'Походження та з якого року'}</span>
                        <span class="holiday-toggle-icon" aria-hidden="true">▾</span>
                    </span>
                </button>
                <div class="holiday-origin-panel" id="${panelId}" ${isExpanded ? '' : 'hidden'}>
                    <div class="origin-since">
                        <span class="origin-label">Відзначають із</span>
                        <span class="origin-since-val">${escapeHtml(item.since || 'Давня традиція')}</span>
                    </div>
                    <div class="origin-story">
                        <span class="origin-label">Походження свята</span>
                        <p class="origin-text">${escapeHtml(item.origin || item.description)}</p>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function createIcon() {
    const canvas = document.createElement('canvas');
    canvas.width = 192;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#eef3fa';
    ctx.fillRect(0, 0, 192, 192);

    const img = new Image();
    img.onload = function () {
        const maxSide = 192 * 0.78;
        const aspect = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
        const drawHeight = maxSide;
        const drawWidth = maxSide * aspect;
        const horizontalPosition = (192 - drawWidth) / 2;
        const verticalPosition = (192 - drawHeight) / 2 + 4;
        ctx.drawImage(img, horizontalPosition, verticalPosition, drawWidth, drawHeight);

        const newIconUrl = canvas.toDataURL('image/png');
        updateIconLinks(newIconUrl);
    };
    img.src = '1.png';
}

function updateIconLinks(newIconUrl) {
    const link = document.querySelector("link[rel*='icon']") || document.createElement('link');
    link.type = 'image/png';
    link.rel = 'icon';
    link.href = newIconUrl;
    document.head.appendChild(link);

    const appleLink = document.querySelector("link[rel='apple-touch-icon']") || document.createElement('link');
    appleLink.rel = 'apple-touch-icon';
    appleLink.href = newIconUrl;
    document.head.appendChild(appleLink);

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(registration => {
            if (registration.active) {
                registration.active.postMessage({
                    type: 'UPDATE_ICON',
                    iconUrl: newIconUrl
                });
            }
        }).catch(() => {});
    }
}

class TiltEffect {
    constructor(sceneElement) {
        this.scene = sceneElement;
        this.container = sceneElement.closest('.container');
        this.mode = 'counter';
        this.handleMouseMove = this.handleMouseMove.bind(this);
        this.handleMouseLeave = this.handleMouseLeave.bind(this);
        this.handleDeviceOrientation = this.handleDeviceOrientation.bind(this);
        this.handleMotionPreference = this.handleMotionPreference.bind(this);

        if (this.container) {
            this.container.addEventListener('mousemove', this.handleMouseMove);
            this.container.addEventListener('mouseleave', this.handleMouseLeave);
        }
        window.addEventListener('deviceorientation', this.handleDeviceOrientation);
        if (typeof REDUCED_MOTION_QUERY.addEventListener === 'function') {
            REDUCED_MOTION_QUERY.addEventListener('change', this.handleMotionPreference);
        }
    }

    handleMotionPreference() {
        if (REDUCED_MOTION_QUERY.matches) {
            this.scene.style.transform = 'none';
        }
    }

    setMode(mode) {
        this.mode = mode;
        if (mode !== 'counter' || REDUCED_MOTION_QUERY.matches) {
            this.scene.style.transform = 'rotateX(0deg) rotateY(0deg)';
        }
    }

    handleMouseMove(e) {
        const rect = this.scene.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const pctX = Math.max(0, Math.min(100, (x / rect.width) * 100));
        const pctY = Math.max(0, Math.min(100, (y / rect.height) * 100));
        this.scene.style.setProperty('--mouse-x', `${pctX}%`);
        this.scene.style.setProperty('--mouse-y', `${pctY}%`);

        if (this.mode === 'handbook' || REDUCED_MOTION_QUERY.matches) {
            this.scene.style.transform = 'rotateX(0deg) rotateY(0deg)';
            return;
        }

        const maxAngle = this.mode === 'holidays' ? 2.5 : 7;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -maxAngle;
        const rotateY = ((x - centerX) / centerX) * maxAngle;

        this.scene.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    }

    handleMouseLeave() {
        this.scene.style.transform = 'rotateX(0deg) rotateY(0deg)';
    }

    handleDeviceOrientation(e) {
        if (REDUCED_MOTION_QUERY.matches || e.beta == null || e.gamma == null || this.mode !== 'counter') return;
        const rotateX = Math.min(Math.max(e.beta - 45, -9), 9);
        const rotateY = Math.min(Math.max(e.gamma, -9), 9);
        this.scene.style.transform = `rotateX(${-rotateX}deg) rotateY(${rotateY}deg)`;
    }
}

class ParticleSystem {
    constructor(canvasId, festiveMode = false) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.festiveMode = festiveMode;
        this.particles = [];
        this.rafId = null;
        this.resize();

        window.addEventListener('resize', () => this.resize());
        document.addEventListener('visibilitychange', () => this.syncPlayback());
        if (typeof REDUCED_MOTION_QUERY.addEventListener === 'function') {
            REDUCED_MOTION_QUERY.addEventListener('change', () => this.syncPlayback());
        }

        this.syncPlayback();
    }

    setFestiveMode(enabled) {
        if (this.festiveMode !== enabled) {
            this.festiveMode = enabled;
            this.initParticles();
            if (REDUCED_MOTION_QUERY.matches) {
                this.drawFrame(false);
            }
        }
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.initParticles();
        if (REDUCED_MOTION_QUERY.matches) {
            this.drawFrame(false);
        }
    }

    initParticles() {
        this.particles = [];
        const baseCount = Math.min(Math.floor(window.innerWidth / 14), 85);
        const count = this.festiveMode ? Math.min(baseCount + 25, 110) : baseCount;

        for (let i = 0; i < count; i++) {
            const isGold = this.festiveMode ? Math.random() < 0.72 : Math.random() < 0.25;
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: this.festiveMode ? Math.random() * 2.6 + 0.8 : Math.random() * 2 + 0.5,
                speedX: (Math.random() - 0.5) * (this.festiveMode ? 0.55 : 0.35),
                speedY: this.festiveMode ? -(Math.random() * 0.75 + 0.2) : (Math.random() - 0.5) * 0.35,
                opacity: Math.random() * 0.55 + 0.2,
                isGold,
                twinklePhase: Math.random() * Math.PI * 2
            });
        }
    }

    drawFrame(stepParticles = true) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        for (const p of this.particles) {
            if (stepParticles) {
                p.x += p.speedX;
                p.y += p.speedY;
                p.twinklePhase += 0.03;

                if (p.x < -10) p.x = this.canvas.width + 10;
                if (p.x > this.canvas.width + 10) p.x = -10;
                if (p.y < -10) p.y = this.canvas.height + 10;
                if (p.y > this.canvas.height + 10) p.y = -10;
            }

            const pulse = stepParticles ? 0.75 + Math.sin(p.twinklePhase) * 0.25 : 0.85;
            const alpha = Math.min(1, p.opacity * pulse);

            if (p.isGold) {
                this.ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
                if (this.festiveMode) {
                    this.ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
                    this.ctx.shadowBlur = 10;
                } else {
                    this.ctx.shadowBlur = 0;
                }
            } else {
                this.ctx.fillStyle = `rgba(170, 210, 255, ${alpha * 0.85})`;
                this.ctx.shadowBlur = 0;
            }

            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.shadowBlur = 0;
    }

    stop() {
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    syncPlayback() {
        if (document.hidden || REDUCED_MOTION_QUERY.matches) {
            this.stop();
            if (!document.hidden) {
                // Спокійний статичний зоряний кадр при prefers-reduced-motion: reduce
                this.drawFrame(false);
            }
            return;
        }

        if (this.rafId === null) {
            this.animate();
        }
    }

    animate() {
        if (document.hidden || REDUCED_MOTION_QUERY.matches) {
            this.rafId = null;
            return;
        }
        this.drawFrame(true);
        this.rafId = requestAnimationFrame(() => this.animate());
    }
}

// Ініціалізація
document.addEventListener('DOMContentLoaded', () => {
    updateDays(true);

    const holidayApi = window.UKRAINIAN_HOLIDAYS;
    let currentCategory = 'all';
    let currentSearch = '';
    const expandedHolidayIds = new Set();
    let holidayData = holidayApi ? holidayApi.getTodayAndUpcomingHolidays(new Date()) : null;
    let lastDateKey = holidayApi ? holidayApi.toDateKey(new Date()) : '';

    const isFestiveToday = Boolean(holidayData && holidayData.today.length > 0);
    renderHolidaySpotlight(holidayData);
    renderHolidaysList(holidayData, currentCategory, currentSearch, expandedHolidayIds);

    if (typeof window.initHandbook === 'function') {
        window.initHandbook();
    }

    const cardScene = document.getElementById('card-scene');
    const tilt = cardScene ? new TiltEffect(cardScene) : null;
    const particles = new ParticleSystem('particles', isFestiveToday);

    const topNav = document.querySelector('.top-nav');
    const tabButtons = Array.from(document.querySelectorAll('.top-nav-btn[data-tab]'));
    const tabPanels = document.querySelectorAll('.tab-panel[data-panel]');

    const setActiveTab = (tabName, options = {}) => {
        const { focusTab = false } = options;
        let activeButton = null;

        tabButtons.forEach(btn => {
            const active = btn.dataset.tab === tabName;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-selected', String(active));
            btn.tabIndex = active ? 0 : -1;
            if (active) activeButton = btn;
        });

        tabPanels.forEach(panel => {
            const active = panel.dataset.panel === tabName;
            panel.classList.toggle('is-active', active);
            panel.hidden = !active;
        });

        document.title = TAB_TITLES[tabName] || TAB_TITLES.counter;

        if (cardScene) {
            cardScene.classList.toggle('is-expanded', tabName === 'handbook');
            cardScene.classList.toggle('is-holidays-expanded', tabName === 'holidays');
        }
        if (tilt) {
            tilt.setMode(tabName);
        }
        if (focusTab && activeButton) {
            activeButton.focus();
        }
    };

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            setActiveTab(btn.dataset.tab);
        });
    });

    if (topNav) {
        topNav.addEventListener('keydown', (e) => {
            const currentIndex = tabButtons.indexOf(document.activeElement);
            if (currentIndex === -1) return;

            let nextIndex = null;
            if (e.key === 'ArrowRight') {
                nextIndex = (currentIndex + 1) % tabButtons.length;
            } else if (e.key === 'ArrowLeft') {
                nextIndex = (currentIndex - 1 + tabButtons.length) % tabButtons.length;
            } else if (e.key === 'Home') {
                nextIndex = 0;
            } else if (e.key === 'End') {
                nextIndex = tabButtons.length - 1;
            }

            if (nextIndex !== null) {
                e.preventDefault();
                setActiveTab(tabButtons[nextIndex].dataset.tab, { focusTab: true });
            }
        });
    }

    const filtersContainer = document.getElementById('holiday-filters');
    const holidaySearchInput = document.getElementById('holiday-search');
    const holidaysListEl = document.getElementById('holidays-list');

    const syncFilterButtons = (selectedCategory) => {
        if (!filtersContainer) return;
        filtersContainer.querySelectorAll('.filter-chip').forEach(chip => {
            const active = chip.dataset.category === selectedCategory;
            chip.classList.toggle('is-active', active);
            chip.setAttribute('aria-pressed', String(active));
        });
    };

    const openHolidaysFromSpotlight = () => {
        currentCategory = 'all';
        currentSearch = '';
        if (holidaySearchInput) holidaySearchInput.value = '';
        syncFilterButtons('all');
        if (holidayData) {
            const focusItems = holidayData.today.length > 0 ? holidayData.today : holidayData.upcoming;
            if (focusItems.length > 0) {
                expandedHolidayIds.add(focusItems[0].id);
            }
            renderHolidaysList(holidayData, currentCategory, currentSearch, expandedHolidayIds);
        }
        setActiveTab('holidays');
        if (holidaysListEl) {
            holidaysListEl.scrollTop = 0;
        }
    };

    const spotlight = document.getElementById('holiday-spotlight');
    if (spotlight) {
        spotlight.addEventListener('click', openHolidaysFromSpotlight);
    }

    if (filtersContainer) {
        filtersContainer.addEventListener('click', (e) => {
            const chip = e.target.closest('.filter-chip');
            if (!chip) return;

            currentCategory = chip.dataset.category || 'all';
            syncFilterButtons(currentCategory);
            renderHolidaysList(holidayData, currentCategory, currentSearch, expandedHolidayIds);
            if (holidaysListEl) holidaysListEl.scrollTop = 0;
        });
    }

    if (holidaySearchInput) {
        holidaySearchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value || '';
            renderHolidaysList(holidayData, currentCategory, currentSearch, expandedHolidayIds);
        });
    }

    const toggleHolidayCard = (triggerBtn) => {
        const card = triggerBtn ? triggerBtn.closest('.holiday-item[data-holiday-id]') : null;
        if (!card) return;
        const id = card.dataset.holidayId;
        if (!id) return;

        const willExpand = !expandedHolidayIds.has(id);
        if (willExpand) {
            expandedHolidayIds.add(id);
        } else {
            expandedHolidayIds.delete(id);
        }

        card.classList.toggle('is-expanded', willExpand);
        triggerBtn.setAttribute('aria-expanded', String(willExpand));
        const panel = card.querySelector('.holiday-origin-panel');
        if (panel) panel.hidden = !willExpand;
        const label = card.querySelector('.holiday-toggle-label');
        if (label) label.textContent = willExpand ? 'Згорнути історію' : 'Походження та з якого року';
    };

    if (holidaysListEl) {
        holidaysListEl.addEventListener('click', (e) => {
            const trigger = e.target.closest('.holiday-card-trigger');
            if (trigger) toggleHolidayCard(trigger);
        });
    }

    // Періодичне оновлення (лише при зміні календарної доби, щоб не скидати прокрутку)
    setInterval(() => {
        const now = new Date();
        const nextKey = holidayApi ? holidayApi.toDateKey(now) : '';
        if (nextKey && nextKey !== lastDateKey) {
            lastDateKey = nextKey;
            updateDays(false);
            if (holidayApi) {
                holidayData = holidayApi.getTodayAndUpcomingHolidays(now);
                renderHolidaySpotlight(holidayData);
                renderHolidaysList(holidayData, currentCategory, currentSearch, expandedHolidayIds);
                particles.setFestiveMode(holidayData.today.length > 0);
            }
        }
    }, 60000);

    // Service Worker з автооновленням при зміні версії
    if ('serviceWorker' in navigator) {
        const hadController = Boolean(navigator.serviceWorker.controller);
        let isRefreshing = false;

        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (!hadController || isRefreshing) return;
            isRefreshing = true;
            window.location.reload();
        });

        navigator.serviceWorker.register('service-worker.js')
            .then(registration => {
                registration.update();
            })
            .catch(err => {
                console.log('ServiceWorker registration failed: ', err);
            });
    }

    window.addEventListener('load', createIcon);
});