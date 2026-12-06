(function (global) {
    'use strict';

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    const MARKER_RE = /(?:==|\[\[|\]\]|\{\{|\}\}|\+\+)/;

    function stripHighlightMarkup(str) {
        return String(str || '').replace(/==|\[\[|\]\]|\{\{|\}\}|\+\+/g, '');
    }

    function formatRichText(str) {
        return escapeHtml(str)
            .replace(/==([\s\S]+?)==/g, '<mark class="hl-def">$1</mark>')
            .replace(/\[\[([\s\S]+?)\]\]/g, '<span class="hl-key">$1</span>')
            .replace(/\{\{([\s\S]+?)\}\}/g, '<strong class="hl-warn">$1</strong>')
            .replace(/\+\+([\s\S]+?)\+\+/g, '<span class="hl-ok">$1</span>');
    }

    const FONT_SCALES = {
        sm: 0.92,
        md: 1,
        lg: 1.13
    };

    function hasBalancedParens(str) {
        let depth = 0;
        for (const ch of str) {
            if (ch === '(') depth++;
            else if (ch === ')') depth--;
            if (depth < 0) return false;
        }
        return depth === 0;
    }

    function formatLeadText(text) {
        const raw = String(text);
        if (/^(?:==|\[\[|\{\{|\+\+)/.test(raw)) {
            return formatRichText(raw);
        }

        // 1. Заголовок перед двокрапкою (без розриву речень чи тире/лапок до двокрапки)
        const colonMatch = raw.match(/^([^;«»—]{3,66}):\s+(.+)$/);
        if (colonMatch && !MARKER_RE.test(colonMatch[1]) && hasBalancedParens(colonMatch[1]) && !/\.\s+[А-ЯІЇЄҐA-Z]/.test(colonMatch[1])) {
            return `<strong class="point-lead">${escapeHtml(colonMatch[1])}:</strong> ${formatRichText(colonMatch[2])}`;
        }

        // 2. Стрілка (наприклад, ст. 302: Офіцер → ...)
        const arrowMatch = raw.match(/^([^.;:«»—]{3,54})\s+→\s+(.+)$/);
        if (arrowMatch && !MARKER_RE.test(arrowMatch[1]) && hasBalancedParens(arrowMatch[1])) {
            return `<strong class="point-lead">${escapeHtml(arrowMatch[1])}</strong> <span class="point-arrow" aria-hidden="true">→</span> ${formatRichText(arrowMatch[2])}`;
        }

        // 3. Ключова умова перед довгим тире (наприклад, «При сигналі тривоги — ...»)
        const dashMatch = raw.match(/^([^.;:«»]{3,58})\s+—\s+(.+)$/);
        if (dashMatch && !MARKER_RE.test(dashMatch[1]) && hasBalancedParens(dashMatch[1])) {
            return `<strong class="point-lead">${escapeHtml(dashMatch[1])}</strong> — ${formatRichText(dashMatch[2])}`;
        }

        return formatRichText(raw);
    }

    function renderReadableList(items, options = {}) {
        const { className = 'read-list', highlightLeads = true } = options;
        const isLong = items.length >= 6;
        const listClasses = [className, 'read-list', isLong ? 'read-list-divided' : ''].filter(Boolean).join(' ');

        const rows = items.map(raw => {
            const str = String(raw);
            const numMatch = str.match(/^(\d+)\)\s+(.+)$/);
            if (numMatch) {
                const bodyHtml = highlightLeads ? formatLeadText(numMatch[2]) : formatRichText(numMatch[2]);
                return `<li class="read-item is-numbered"><span class="read-item-num">${escapeHtml(numMatch[1])}</span><span class="read-item-text">${bodyHtml}</span></li>`;
            }
            const bodyHtml = highlightLeads ? formatLeadText(str) : formatRichText(str);
            return `<li class="read-item"><span class="read-item-dot" aria-hidden="true"></span><span class="read-item-text">${bodyHtml}</span></li>`;
        }).join('');

        return `<ul class="${listClasses}" role="list">${rows}</ul>`;
    }

    function initHandbook() {
        const root = document.getElementById('handbook-root');
        const data = global.HANDBOOK_DATA;
        const svgApi = global.WEAPON_SVG;
        if (!root || !data || !svgApi) return;

        const reducedMotionQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
            ? window.matchMedia('(prefers-reduced-motion: reduce)')
            : { matches: false };

        const HB_SECTIONS = ['weapons', 'statute', 'leadership', 'trainer'];

        const state = {
            section: 'weapons', // 'weapons' | 'statute' | 'leadership' | 'trainer'
            weaponId: 'pm',     // 'pm' | 'aks74u'
            activePartId: 'pm-frame',
            statuteId: 'weaponsUse', // 'weaponsUse' | 'discipline' | 'dutyPart' | 'dutyAssistant' | 'dutyKpp'
            statuteMode: 'articles', // 'articles' | 'summary'
            statuteQuery: '',
            leadershipGroup: 'all',  // 'all' | 'state' | 'command' | 'branches' | 'forces'
            leadershipQuery: '',
            visiblePhotos: [],
            activePhotoIndex: -1,
            trainerTopic: 'all',     // 'all' | 'weapons' | 'weapon_law' | 'discipline' | 'duty'
            trainerDeck: [],
            trainerIndex: 0,
            trainerFlipped: false,
            knownIds: new Set(),
            fontSize: 'md'           // 'sm' | 'md' | 'lg'
        };

        try {
            const saved = JSON.parse(localStorage.getItem('handbook_known_cards') || '[]');
            if (Array.isArray(saved)) saved.forEach(id => state.knownIds.add(id));
            const savedFont = localStorage.getItem('handbook_font_size');
            if (savedFont && FONT_SCALES[savedFont]) {
                state.fontSize = savedFont;
            }
        } catch (_) {}

        function applyFontScale() {
            const scale = FONT_SCALES[state.fontSize] || 1;
            document.documentElement.style.setProperty('--read-scale', String(scale));
        }

        function saveFontSize() {
            try {
                localStorage.setItem('handbook_font_size', state.fontSize);
            } catch (_) {}
        }

        applyFontScale();

        function saveKnown() {
            try {
                localStorage.setItem('handbook_known_cards', JSON.stringify([...state.knownIds]));
            } catch (_) {}
        }

        function buildTrainerDeck(shuffle = false) {
            const pool = state.trainerTopic === 'all'
                ? [...data.FLASHCARDS]
                : data.FLASHCARDS.filter(c => c.topic === state.trainerTopic);

            if (shuffle) {
                for (let i = pool.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [pool[i], pool[j]] = [pool[j], pool[i]];
                }
            }
            state.trainerDeck = pool;
            state.trainerIndex = 0;
            state.trainerFlipped = false;
        }

        buildTrainerDeck(false);

        function renderFontSizeBar() {
            return `
                <div class="hb-read-bar" aria-label="Налаштування шрифту для читання">
                    <span class="hb-read-label">Розмір тексту</span>
                    <div class="font-size-group" role="group" aria-label="Розмір шрифту">
                        <button type="button" class="font-size-btn ${state.fontSize === 'sm' ? 'is-active' : ''}" data-font-size="sm" aria-pressed="${state.fontSize === 'sm'}" aria-label="Компактний шрифт" title="Компактний">А−</button>
                        <button type="button" class="font-size-btn ${state.fontSize === 'md' ? 'is-active' : ''}" data-font-size="md" aria-pressed="${state.fontSize === 'md'}" aria-label="Звичайний шрифт" title="Комфортний">А</button>
                        <button type="button" class="font-size-btn ${state.fontSize === 'lg' ? 'is-active' : ''}" data-font-size="lg" aria-pressed="${state.fontSize === 'lg'}" aria-label="Збільшений шрифт" title="Великий">А+</button>
                    </div>
                </div>
            `;
        }

        function renderWeaponsSection() {
            const weapon = data.WEAPONS[state.weaponId];
            if (!weapon.parts.some(p => p.id === state.activePartId)) {
                state.activePartId = weapon.parts[0].id;
            }
            const activePart = weapon.parts.find(p => p.id === state.activePartId) || weapon.parts[0];
            const svgMarkup = state.weaponId === 'pm' ? svgApi.getPmSvg() : svgApi.getAks74uSvg();

            return `
                <div class="hb-subbar" role="group" aria-label="Вибір зброї">
                    <button type="button" class="hb-pill ${state.weaponId === 'pm' ? 'is-active' : ''}" data-weapon="pm" aria-pressed="${state.weaponId === 'pm'}">
                        ПМ · 9 мм
                    </button>
                    <button type="button" class="hb-pill ${state.weaponId === 'aks74u' ? 'is-active' : ''}" data-weapon="aks74u" aria-pressed="${state.weaponId === 'aks74u'}">
                        АКС-74У · 5,45 мм
                    </button>
                </div>

                ${renderFontSizeBar()}

                <div class="weapon-header-block">
                    <h3 class="weapon-title">${escapeHtml(weapon.fullName)}</h3>
                    <p class="weapon-subtitle">${escapeHtml(weapon.subtitle)}</p>
                </div>

                <div class="weapon-specs-grid">
                    ${weapon.specs.map(s => `
                        <div class="spec-tile">
                            <span class="spec-label">${escapeHtml(s.label)}</span>
                            <span class="spec-val">${escapeHtml(s.value)}</span>
                        </div>
                    `).join('')}
                </div>

                <div class="blueprint-box" id="blueprint-box">
                    <div class="blueprint-hint">Натисніть на номер або вузол на схемі, щоб оглянути склад і призначення</div>
                    <div class="blueprint-stage">${svgMarkup}</div>
                </div>

                <div class="part-inspector" id="part-inspector" aria-live="polite">
                    <div class="inspector-head">
                        <span class="inspector-num">${activePart.number}</span>
                        <div class="inspector-titles">
                            <span class="inspector-kicker">Обраний вузол</span>
                            <h4 class="inspector-name">${escapeHtml(activePart.name)}</h4>
                        </div>
                    </div>
                    <p class="inspector-purpose">${formatRichText(activePart.purpose)}</p>
                    <div class="inspector-details-title">Склад і деталі вузла:</div>
                    ${renderReadableList(activePart.details, { className: 'inspector-details', highlightLeads: false })}
                    <div class="inspector-tip">
                        <span class="tip-label">Запам’ятати:</span> ${formatRichText(activePart.tip)}
                    </div>
                </div>

                <div class="parts-list-title">Усі основні частини (${weapon.parts.length}):</div>
                <div class="parts-accordion">
                    ${weapon.parts.map(p => `
                        <button type="button" class="part-row ${p.id === activePart.id ? 'is-selected' : ''}" data-select-part="${p.id}" aria-pressed="${p.id === activePart.id}">
                            <span class="part-row-num">${p.number}</span>
                            <span class="part-row-name">${escapeHtml(p.name)}</span>
                            <span class="part-row-count">${p.details.length} дет.</span>
                        </button>
                    `).join('')}
                </div>
            `;
        }

        function matchesQuery(text, q) {
            if (!q) return true;
            return stripHighlightMarkup(text).toLowerCase().includes(q.toLowerCase());
        }

        function buildStatuteFlowHtml(st, q) {
            if (!st.flowSteps || state.statuteMode !== 'summary' || q) return '';
            return `
                <div class="flow-steps">
                    ${st.flowSteps.map(fs => `
                        <div class="flow-card">
                            <span class="flow-step-num">${escapeHtml(fs.step)}</span>
                            <div class="flow-body">
                                <div class="flow-title">${escapeHtml(fs.title)}</div>
                                <div class="flow-text">${formatRichText(fs.text)}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        }

        function buildStatuteCardsHtml(st, q) {
            if (state.statuteMode === 'summary') {
                const cards = st.summaryCards.filter(card =>
                    matchesQuery(card.title + ' ' + card.badge + ' ' + card.items.join(' '), q)
                );
                return cards.length > 0 ? cards.map(card => `
                    <article class="study-card tone-${card.tone || 'blue'}">
                        <div class="study-card-top">
                            <span class="study-badge">${escapeHtml(card.badge)}</span>
                        </div>
                        <h4 class="study-title">${escapeHtml(card.title)}</h4>
                        ${renderReadableList(card.items, { className: 'study-list', highlightLeads: true })}
                    </article>
                `).join('') : '<div class="empty-state" role="status">За вашим запитом у конспекті нічого не знайдено.</div>';
            }

            const articles = st.articles.filter(art =>
                matchesQuery(art.num + ' ' + art.tag + ' ' + art.points.join(' '), q)
            );
            return articles.length > 0 ? articles.map(art => `
                <article class="article-card${art.tone ? ` tone-${art.tone}` : ''}">
                    <div class="article-head">
                        <span class="article-num">${escapeHtml(art.num)}</span>
                        <span class="article-tag">${escapeHtml(art.tag)}</span>
                    </div>
                    ${renderReadableList(art.points, { className: 'article-points', highlightLeads: true })}
                </article>
            `).join('') : '<div class="empty-state" role="status">За вашим запитом статей не знайдено.</div>';
        }

        function renderStatuteSection() {
            const st = data.STATUTES[state.statuteId];
            const q = state.statuteQuery.trim();
            const sourceUrl = st.sourceUrl || data.STATUTE_URL;
            const sourceLabel = st.sourceLabel || 'Офіційний текст Закону № 548-XIV (Верховна Рада України)';

            const topicButtons = Object.values(data.STATUTES).map(item => `
                <button type="button" class="hb-pill ${item.id === state.statuteId ? 'is-active' : ''}" data-statute="${item.id}" aria-pressed="${item.id === state.statuteId}">
                    ${escapeHtml(item.shortTitle)}
                </button>
            `).join('');

            const metaBlock = st.meta ? `
                <div class="statute-passport">
                    ${st.meta.map(m => `
                        <div class="passport-row">
                            <span class="passport-label">${escapeHtml(m.label)}</span>
                            <span class="passport-value">${formatRichText(m.value)}</span>
                        </div>
                    `).join('')}
                </div>
            ` : '';

            return `
                <div class="hb-subbar hb-subbar-scroll" role="group" aria-label="Теми Статуту ЗСУ">
                    ${topicButtons}
                </div>

                ${renderFontSizeBar()}

                <div class="statute-header">
                    <h3 class="weapon-title">${escapeHtml(st.title)}</h3>
                    <p class="weapon-subtitle">${escapeHtml(st.range)}</p>
                </div>

                <div class="statute-controls">
                    <div class="view-toggle" role="group" aria-label="Формат читання">
                        <button type="button" class="view-toggle-btn ${state.statuteMode === 'articles' ? 'is-active' : ''}" data-statute-mode="articles" aria-pressed="${state.statuteMode === 'articles'}">
                            Постатейно
                        </button>
                        <button type="button" class="view-toggle-btn ${state.statuteMode === 'summary' ? 'is-active' : ''}" data-statute-mode="summary" aria-pressed="${state.statuteMode === 'summary'}">
                            Швидкий конспект
                        </button>
                    </div>
                    <search class="statute-search-wrap">
                        <label for="statute-search" class="sr-only">Пошук по статтях та конспекту</label>
                        <input type="search" id="statute-search" class="statute-search"
                            placeholder="Пошук по розділу..." value="${escapeHtml(state.statuteQuery)}" autocomplete="off">
                    </search>
                </div>

                ${metaBlock}
                <div class="hl-legend" aria-label="Позначення кольорових виділень у тексті">
                    <span class="hl-legend-item"><mark class="hl-def">Визначення</mark></span>
                    <span class="hl-legend-item"><span class="hl-key">Важливе</span></span>
                    <span class="hl-legend-item"><strong class="hl-warn">Заборона / виняток</strong></span>
                    <span class="hl-legend-item"><span class="hl-ok">Захист / право</span></span>
                </div>
                <div id="statute-flow-wrap">${buildStatuteFlowHtml(st, q)}</div>
                <div class="statute-cards-stack" id="statute-cards-stack">
                    ${buildStatuteCardsHtml(st, q)}
                </div>

                <a class="official-source-link" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noopener noreferrer">
                    ${escapeHtml(sourceLabel)} ↗
                </a>
            `;
        }

        function getLeaderInitials(name, isUnannounced = false) {
            if (isUnannounced) return '—';
            const cleaned = String(name || '')
                .replace(/\([^)]*\)/g, '')
                .replace(/[«»"']/g, '')
                .trim();
            const parts = cleaned.split(/\s+/).filter(Boolean);
            if (parts.length === 0) return 'ЗС';
            if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
            return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
        }

        function renderLeaderAvatar(photo, name, variant, isUnannounced = false, photoIdx = -1) {
            const px = variant === 'sm' ? 48 : 76;
            if (photo && photoIdx >= 0) {
                const iconPx = variant === 'sm' ? 10 : 12;
                return `
                    <button type="button" class="leader-avatar is-${variant} is-zoomable"
                        data-photo-idx="${photoIdx}"
                        aria-label="Збільшити фото: ${escapeHtml(name)}"
                        title="Натисніть, щоб переглянути фото крупніше">
                        <img src="${escapeHtml(photo)}" alt="${escapeHtml(name)}"
                            width="${px}" height="${px}" loading="lazy" decoding="async" class="leader-avatar-img">
                        <span class="avatar-zoom-badge" aria-hidden="true">
                            <svg viewBox="0 0 24 24" width="${iconPx}" height="${iconPx}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="11" cy="11" r="7"></circle>
                                <line x1="20" y1="20" x2="16.2" y2="16.2"></line>
                                <line x1="11" y1="8" x2="11" y2="14"></line>
                                <line x1="8" y1="11" x2="14" y2="11"></line>
                            </svg>
                        </span>
                    </button>
                `;
            }
            if (photo) {
                return `
                    <div class="leader-avatar is-${variant}">
                        <img src="${escapeHtml(photo)}" alt="${escapeHtml(name)}"
                            width="${px}" height="${px}" loading="lazy" decoding="async" class="leader-avatar-img">
                    </div>
                `;
            }
            const initials = getLeaderInitials(name, isUnannounced);
            return `
                <div class="leader-avatar is-${variant} is-monogram ${isUnannounced ? 'is-muted' : ''}" aria-hidden="true">
                    <span>${escapeHtml(initials)}</span>
                </div>
            `;
        }

        function buildLeadershipCardsHtml(q) {
            const leadership = data.LEADERSHIP;
            if (!leadership || !Array.isArray(leadership.groups)) return '';

            state.visiblePhotos = [];

            const groups = leadership.groups.filter(g =>
                state.leadershipGroup === 'all' || g.id === state.leadershipGroup
            );

            const renderedGroups = groups.map(group => {
                const matchedItems = group.items.filter(item => {
                    if (!q) return true;
                    const deputiesText = Array.isArray(item.deputies)
                        ? item.deputies.map(d => `${d.name} ${d.rank || ''} ${d.role || ''}`).join(' ')
                        : '';
                    const haystack = [
                        group.title,
                        item.badge,
                        item.role,
                        item.name,
                        item.rank || '',
                        item.since || '',
                        deputiesText,
                        item.deputiesNote || ''
                    ].join(' ');
                    return matchesQuery(haystack, q);
                });

                if (matchedItems.length === 0) return '';

                const cardsHtml = matchedItems.map(item => {
                    let leaderPhotoIdx = -1;
                    if (item.photo) {
                        leaderPhotoIdx = state.visiblePhotos.length;
                        state.visiblePhotos.push({
                            photo: item.photo,
                            name: item.name,
                            rank: item.rank || '',
                            role: item.role,
                            badge: item.badge,
                            since: item.since || ''
                        });
                    }

                    const hasDeputies = Array.isArray(item.deputies) && item.deputies.length > 0;
                    const deputiesHtml = hasDeputies ? `
                        <div class="deputies-box">
                            <div class="deputies-title">${escapeHtml(item.deputiesTitle || 'Заступники')}</div>
                            <ul class="deputies-list" role="list">
                                ${item.deputies.map(dep => {
                                    let depPhotoIdx = -1;
                                    if (dep.photo) {
                                        depPhotoIdx = state.visiblePhotos.length;
                                        state.visiblePhotos.push({
                                            photo: dep.photo,
                                            name: dep.name,
                                            rank: dep.rank || '',
                                            role: dep.role,
                                            badge: item.badge,
                                            since: ''
                                        });
                                    }
                                    return `
                                        <li class="deputy-row">
                                            ${renderLeaderAvatar(dep.photo, dep.name, 'sm', false, depPhotoIdx)}
                                            <div class="deputy-info">
                                                <div class="deputy-head">
                                                    <span class="deputy-name">${escapeHtml(dep.name)}</span>
                                                    ${dep.rank ? `<span class="deputy-rank">${escapeHtml(dep.rank)}</span>` : ''}
                                                </div>
                                                <span class="deputy-role">${escapeHtml(dep.role)}</span>
                                            </div>
                                        </li>
                                    `;
                                }).join('')}
                            </ul>
                            ${item.deputiesNote ? `<p class="deputies-note">${escapeHtml(item.deputiesNote)}</p>` : ''}
                        </div>
                    ` : (item.deputiesNote ? `
                        <div class="deputies-box deputies-box-note">
                            <p class="deputies-note">${escapeHtml(item.deputiesNote)}</p>
                        </div>
                    ` : '');

                    return `
                        <article class="leader-card tone-${item.tone || 'blue'}">
                            <div class="leader-top">
                                <span class="study-badge">${escapeHtml(item.badge)}</span>
                                ${item.rank ? `<span class="leader-rank">${escapeHtml(item.rank)}</span>` : ''}
                            </div>
                            <div class="leader-profile">
                                ${renderLeaderAvatar(item.photo, item.name, 'lg', Boolean(item.isUnannounced), leaderPhotoIdx)}
                                <div class="leader-main">
                                    <div class="leader-role">${escapeHtml(item.role)}</div>
                                    <h5 class="leader-name ${item.isUnannounced ? 'is-muted' : ''}">${escapeHtml(item.name)}</h5>
                                    ${item.since ? `<p class="leader-since">${escapeHtml(item.since)}</p>` : ''}
                                </div>
                            </div>
                            ${deputiesHtml}
                        </article>
                    `;
                }).join('');

                return `
                    <section class="leadership-group" aria-label="${escapeHtml(group.title)}">
                        <h4 class="leadership-group-title">${escapeHtml(group.title)}</h4>
                        <div class="leadership-group-cards">
                            ${cardsHtml}
                        </div>
                    </section>
                `;
            }).filter(Boolean).join('');

            return renderedGroups || '<div class="empty-state" role="status">За вашим запитом у розділі «Керівництво» нічого не знайдено.</div>';
        }

        function renderLeadershipSection() {
            const leadership = data.LEADERSHIP;
            if (!leadership) return '';
            const q = state.leadershipQuery.trim();

            const filterButtons = [
                `<button type="button" class="hb-pill ${state.leadershipGroup === 'all' ? 'is-active' : ''}" data-leadership-group="all" aria-pressed="${state.leadershipGroup === 'all'}">Усі</button>`,
                ...leadership.groups.map(g => `
                    <button type="button" class="hb-pill ${state.leadershipGroup === g.id ? 'is-active' : ''}" data-leadership-group="${g.id}" aria-pressed="${state.leadershipGroup === g.id}">
                        ${escapeHtml(g.shortTitle)}
                    </button>
                `)
            ].join('');

            const sourcesHtml = Array.isArray(leadership.sources) && leadership.sources.length > 0 ? `
                <div class="leadership-sources">
                    <div class="leadership-sources-title">Офіційні відкриті джерела</div>
                    <div class="leadership-sources-grid">
                        ${leadership.sources.map(src => `
                            <a class="official-source-link leadership-source-link" href="${src.url}" target="_blank" rel="noopener noreferrer">
                                ${escapeHtml(src.label)} ↗
                            </a>
                        `).join('')}
                    </div>
                </div>
            ` : '';

            return `
                <div class="hb-subbar hb-subbar-scroll" role="group" aria-label="Категорії керівництва">
                    ${filterButtons}
                </div>

                ${renderFontSizeBar()}

                <div class="statute-header">
                    <h3 class="weapon-title">Керівництво держави та ЗСУ</h3>
                    <p class="weapon-subtitle">Відкриті офіційні відомості · станом на ${escapeHtml(leadership.updatedAt)}</p>
                </div>

                <search class="statute-search-wrap leadership-search-wrap">
                    <label for="leadership-search" class="sr-only">Пошук за прізвищем, посадою, званням або командуванням</label>
                    <input type="search" id="leadership-search" class="statute-search"
                        placeholder="Пошук за прізвищем, посадою, званням..." value="${escapeHtml(state.leadershipQuery)}" autocomplete="off">
                </search>

                <p class="leadership-notice">${escapeHtml(leadership.disclaimer)}</p>
                <p class="leadership-photo-hint">Натисніть на будь-яке фото, щоб переглянути портрет крупніше</p>

                <div class="statute-cards-stack" id="leadership-cards-stack">
                    ${buildLeadershipCardsHtml(q)}
                </div>

                ${sourcesHtml}
            `;
        }

        function renderTrainerSection() {
            const deck = state.trainerDeck;
            const totalInTopic = deck.length;
            const knownInTopic = deck.filter(c => state.knownIds.has(c.id)).length;
            const pct = totalInTopic > 0 ? Math.round((knownInTopic / totalInTopic) * 100) : 0;
            const card = deck[state.trainerIndex] || deck[0];

            return `
                <div class="hb-subbar" role="group" aria-label="Теми тренажера">
                    <button type="button" class="hb-pill ${state.trainerTopic === 'all' ? 'is-active' : ''}" data-topic="all" aria-pressed="${state.trainerTopic === 'all'}">Усі (${data.FLASHCARDS.length})</button>
                    <button type="button" class="hb-pill ${state.trainerTopic === 'weapons' ? 'is-active' : ''}" data-topic="weapons" aria-pressed="${state.trainerTopic === 'weapons'}">ПМ і АКС-74У</button>
                    <button type="button" class="hb-pill ${state.trainerTopic === 'weapon_law' ? 'is-active' : ''}" data-topic="weapon_law" aria-pressed="${state.trainerTopic === 'weapon_law'}">Ст. 20–25</button>
                    <button type="button" class="hb-pill ${state.trainerTopic === 'discipline' ? 'is-active' : ''}" data-topic="discipline" aria-pressed="${state.trainerTopic === 'discipline'}">Дисципліна</button>
                    <button type="button" class="hb-pill ${state.trainerTopic === 'duty' ? 'is-active' : ''}" data-topic="duty" aria-pressed="${state.trainerTopic === 'duty'}">Наряд</button>
                </div>

                ${renderFontSizeBar()}

                <div class="trainer-progress">
                    <div class="trainer-progress-top" aria-live="polite" aria-atomic="true">
                        <span>Засвоєно: <strong>${knownInTopic} / ${totalInTopic}</strong> (${pct}%)</span>
                        <span>Картка ${state.trainerIndex + 1} з ${totalInTopic}</span>
                    </div>
                    <div class="progress-track" aria-hidden="true">
                        <div class="progress-fill" style="width: ${pct}%"></div>
                    </div>
                </div>

                ${card ? `
                    <div class="flashcard-scene">
                        <button type="button" class="flashcard-inner ${state.trainerFlipped ? 'is-flipped' : ''}" id="flashcard-inner"
                            aria-pressed="${state.trainerFlipped}"
                            aria-label="${state.trainerFlipped ? 'Відповідь показано. Натисніть, щоб повернути питання' : 'Натисніть, щоб перевернути картку і побачити відповідь'}">
                            <span class="flashcard-face flashcard-front">
                                <span class="fc-top">
                                    <span class="study-badge">${escapeHtml(card.topicLabel)}</span>
                                    ${state.knownIds.has(card.id) ? '<span class="fc-known-tag">Засвоєно ✓</span>' : ''}
                                </span>
                                <span class="fc-question">${escapeHtml(card.question)}</span>
                                <span class="fc-hint">Натисніть на картку, щоб перевірити відповідь ↻</span>
                            </span>
                            <span class="flashcard-face flashcard-back">
                                <span class="fc-top">
                                    <span class="study-badge">${escapeHtml(card.ref)}</span>
                                </span>
                                <span class="fc-answer">${formatRichText(card.answer)}</span>
                                <span class="fc-hint">Оцініть, наскільки впевнено ви знаєте відповідь</span>
                            </span>
                        </button>
                    </div>

                    <div class="trainer-actions">
                        <button type="button" class="trainer-btn btn-repeat" data-trainer-action="repeat">
                            Повторити
                        </button>
                        <button type="button" class="trainer-btn btn-known" data-trainer-action="known">
                            Знаю ✓
                        </button>
                    </div>
                ` : ''}

                <div class="trainer-footer">
                    <button type="button" class="trainer-mini-btn" data-trainer-action="prev">← Назад</button>
                    <button type="button" class="trainer-mini-btn" data-trainer-action="next">Далі →</button>
                    <button type="button" class="trainer-mini-btn" data-trainer-action="shuffle">Перемішати</button>
                    <button type="button" class="trainer-mini-btn" data-trainer-action="reset">Скинути прогрес</button>
                </div>
            `;
        }

        function syncSvgHighlight() {
            const box = document.getElementById('blueprint-box');
            if (!box) return;
            box.querySelectorAll('.svg-part, .svg-pin').forEach(el => {
                const isActive = el.dataset.partId === state.activePartId;
                el.classList.toggle('is-active', isActive);
                if (el.classList.contains('svg-part')) {
                    el.setAttribute('aria-pressed', String(isActive));
                }
            });
        }

        const photoDialog = document.getElementById('photo-dialog');
        const photoDialogImg = document.getElementById('photo-dialog-img');
        const photoDialogBadge = document.getElementById('photo-dialog-badge');
        const photoDialogName = document.getElementById('photo-dialog-name');
        const photoDialogRank = document.getElementById('photo-dialog-rank');
        const photoDialogRole = document.getElementById('photo-dialog-role');
        const photoDialogSince = document.getElementById('photo-dialog-since');
        const photoDialogNav = document.getElementById('photo-dialog-nav');
        const photoDialogPrev = document.getElementById('photo-dialog-prev');
        const photoDialogNext = document.getElementById('photo-dialog-next');
        const photoDialogCounter = document.getElementById('photo-dialog-counter');
        const photoDialogStage = document.getElementById('photo-dialog-stage');

        function openPhotoModalSafely() {
            if (!photoDialog) return;
            if (global.APP_DIALOG && typeof global.APP_DIALOG.open === 'function') {
                global.APP_DIALOG.open(photoDialog);
            } else if (!photoDialog.open) {
                if (typeof photoDialog.showModal === 'function') photoDialog.showModal();
                else photoDialog.setAttribute('open', '');
            }
        }

        function showPhotoAt(index) {
            const list = state.visiblePhotos;
            if (!photoDialog || !Array.isArray(list) || list.length === 0) return;
            const len = list.length;
            const normIdx = ((index % len) + len) % len;
            state.activePhotoIndex = normIdx;
            const entry = list[normIdx];

            if (photoDialogImg) {
                photoDialogImg.src = entry.photo;
                photoDialogImg.alt = entry.name || '';
            }
            if (photoDialogBadge) {
                photoDialogBadge.textContent = entry.badge || 'Керівництво';
            }
            if (photoDialogName) {
                photoDialogName.textContent = entry.name || '';
            }
            if (photoDialogRank) {
                if (entry.rank) {
                    photoDialogRank.textContent = entry.rank;
                    photoDialogRank.hidden = false;
                } else {
                    photoDialogRank.textContent = '';
                    photoDialogRank.hidden = true;
                }
            }
            if (photoDialogRole) {
                photoDialogRole.textContent = entry.role || '';
            }
            if (photoDialogSince) {
                if (entry.since) {
                    photoDialogSince.textContent = entry.since;
                    photoDialogSince.hidden = false;
                } else {
                    photoDialogSince.textContent = '';
                    photoDialogSince.hidden = true;
                }
            }
            if (photoDialogCounter) {
                photoDialogCounter.textContent = `${normIdx + 1} / ${len}`;
            }
            if (photoDialogNav) {
                photoDialogNav.hidden = len <= 1;
            }
        }

        if (photoDialog) {
            if (global.APP_DIALOG && typeof global.APP_DIALOG.bindModal === 'function') {
                global.APP_DIALOG.bindModal(photoDialog);
            } else {
                photoDialog.addEventListener('click', (e) => {
                    if (e.target.closest('[data-close-dialog]')) {
                        if (typeof photoDialog.close === 'function') photoDialog.close();
                        else photoDialog.removeAttribute('open');
                    }
                });
            }

            if (photoDialogPrev) {
                photoDialogPrev.addEventListener('click', () => {
                    showPhotoAt(state.activePhotoIndex - 1);
                });
            }
            if (photoDialogNext) {
                photoDialogNext.addEventListener('click', () => {
                    showPhotoAt(state.activePhotoIndex + 1);
                });
            }

            photoDialog.addEventListener('keydown', (e) => {
                if (!photoDialog.open || state.visiblePhotos.length <= 1) return;
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    showPhotoAt(state.activePhotoIndex - 1);
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    showPhotoAt(state.activePhotoIndex + 1);
                }
            });

            if (photoDialogStage) {
                let touchStartX = 0;
                let touchStartY = 0;
                photoDialogStage.addEventListener('touchstart', (e) => {
                    if (e.touches && e.touches.length === 1) {
                        touchStartX = e.touches[0].clientX;
                        touchStartY = e.touches[0].clientY;
                    }
                }, { passive: true });
                photoDialogStage.addEventListener('touchend', (e) => {
                    if (!photoDialog.open || state.visiblePhotos.length <= 1) return;
                    if (!e.changedTouches || e.changedTouches.length !== 1) return;
                    const dx = e.changedTouches[0].clientX - touchStartX;
                    const dy = e.changedTouches[0].clientY - touchStartY;
                    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                        showPhotoAt(state.activePhotoIndex + (dx < 0 ? 1 : -1));
                    }
                }, { passive: true });
            }
        }

        function render(options = {}) {
            const { focusActiveTab = false } = options;
            let bodyHtml = '';
            if (state.section === 'weapons') {
                bodyHtml = renderWeaponsSection();
            } else if (state.section === 'statute') {
                bodyHtml = renderStatuteSection();
            } else if (state.section === 'leadership') {
                bodyHtml = renderLeadershipSection();
            } else {
                bodyHtml = renderTrainerSection();
            }

            root.innerHTML = `
                <div class="hb-nav" role="tablist" aria-label="Розділи довідника">
                    <button type="button" class="hb-nav-btn ${state.section === 'weapons' ? 'is-active' : ''}" id="hb-tab-weapons"
                        data-hb-section="weapons" role="tab" aria-selected="${state.section === 'weapons'}"
                        aria-controls="hb-scroll" tabindex="${state.section === 'weapons' ? '0' : '-1'}">
                        Зброя
                    </button>
                    <button type="button" class="hb-nav-btn ${state.section === 'statute' ? 'is-active' : ''}" id="hb-tab-statute"
                        data-hb-section="statute" role="tab" aria-selected="${state.section === 'statute'}"
                        aria-controls="hb-scroll" tabindex="${state.section === 'statute' ? '0' : '-1'}">
                        Статут ЗСУ
                    </button>
                    <button type="button" class="hb-nav-btn ${state.section === 'leadership' ? 'is-active' : ''}" id="hb-tab-leadership"
                        data-hb-section="leadership" role="tab" aria-selected="${state.section === 'leadership'}"
                        aria-controls="hb-scroll" tabindex="${state.section === 'leadership' ? '0' : '-1'}">
                        Керівництво
                    </button>
                    <button type="button" class="hb-nav-btn ${state.section === 'trainer' ? 'is-active' : ''}" id="hb-tab-trainer"
                        data-hb-section="trainer" role="tab" aria-selected="${state.section === 'trainer'}"
                        aria-controls="hb-scroll" tabindex="${state.section === 'trainer' ? '0' : '-1'}">
                        Тренажер
                    </button>
                </div>
                <div class="hb-scroll" id="hb-scroll" role="tabpanel" aria-labelledby="hb-tab-${state.section}">
                    ${bodyHtml}
                </div>
            `;

            if (state.section === 'weapons') {
                syncSvgHighlight();
            }
            if (focusActiveTab) {
                const activeTabBtn = document.getElementById(`hb-tab-${state.section}`);
                if (activeTabBtn) activeTabBtn.focus();
            }
        }

        function selectWeaponPart(partId, scrollToInspector = false) {
            if (!partId) return;
            state.activePartId = partId;
            const prevScroll = document.getElementById('hb-scroll')?.scrollTop || 0;
            render();
            const scrollEl = document.getElementById('hb-scroll');
            const scrollBehavior = reducedMotionQuery.matches ? 'auto' : 'smooth';
            if (scrollEl) {
                if (scrollToInspector) {
                    const inspector = document.getElementById('part-inspector');
                    if (inspector) {
                        inspector.scrollIntoView({ behavior: scrollBehavior, block: 'nearest' });
                    }
                } else {
                    scrollEl.scrollTop = prevScroll;
                }
            }
        }

        root.addEventListener('click', (e) => {
            const fontBtn = e.target.closest('[data-font-size]');
            if (fontBtn) {
                const nextSize = fontBtn.dataset.fontSize;
                if (FONT_SCALES[nextSize]) {
                    state.fontSize = nextSize;
                    applyFontScale();
                    saveFontSize();
                    root.querySelectorAll('[data-font-size]').forEach(btn => {
                        const active = btn.dataset.fontSize === state.fontSize;
                        btn.classList.toggle('is-active', active);
                        btn.setAttribute('aria-pressed', String(active));
                    });
                }
                return;
            }

            const secBtn = e.target.closest('[data-hb-section]');
            if (secBtn) {
                state.section = secBtn.dataset.hbSection;
                render();
                return;
            }

            const weaponBtn = e.target.closest('[data-weapon]');
            if (weaponBtn) {
                state.weaponId = weaponBtn.dataset.weapon;
                state.activePartId = data.WEAPONS[state.weaponId].parts[0].id;
                render();
                return;
            }

            const svgTarget = e.target.closest('[data-part-id]');
            if (svgTarget && state.section === 'weapons') {
                selectWeaponPart(svgTarget.dataset.partId, true);
                return;
            }

            const partRow = e.target.closest('[data-select-part]');
            if (partRow) {
                selectWeaponPart(partRow.dataset.selectPart, false);
                const bp = document.getElementById('blueprint-box');
                if (bp) {
                    bp.scrollIntoView({ behavior: reducedMotionQuery.matches ? 'auto' : 'smooth', block: 'nearest' });
                }
                return;
            }

            const statuteBtn = e.target.closest('[data-statute]');
            if (statuteBtn) {
                state.statuteId = statuteBtn.dataset.statute;
                state.statuteQuery = '';
                render();
                return;
            }

            const modeBtn = e.target.closest('[data-statute-mode]');
            if (modeBtn) {
                state.statuteMode = modeBtn.dataset.statuteMode;
                render();
                return;
            }

            const leadershipGroupBtn = e.target.closest('[data-leadership-group]');
            if (leadershipGroupBtn) {
                state.leadershipGroup = leadershipGroupBtn.dataset.leadershipGroup;
                render();
                return;
            }

            const photoBtn = e.target.closest('[data-photo-idx]');
            if (photoBtn) {
                const idx = Number.parseInt(photoBtn.dataset.photoIdx, 10);
                if (!Number.isNaN(idx)) {
                    showPhotoAt(idx);
                    openPhotoModalSafely();
                }
                return;
            }

            const topicBtn = e.target.closest('[data-topic]');
            if (topicBtn) {
                state.trainerTopic = topicBtn.dataset.topic;
                buildTrainerDeck(false);
                render();
                return;
            }

            const fc = e.target.closest('#flashcard-inner');
            if (fc) {
                state.trainerFlipped = !state.trainerFlipped;
                fc.classList.toggle('is-flipped', state.trainerFlipped);
                fc.setAttribute('aria-pressed', String(state.trainerFlipped));
                fc.setAttribute(
                    'aria-label',
                    state.trainerFlipped
                        ? 'Відповідь показано. Натисніть, щоб повернути питання'
                        : 'Натисніть, щоб перевернути картку і побачити відповідь'
                );
                return;
            }

            const actionBtn = e.target.closest('[data-trainer-action]');
            if (actionBtn) {
                const action = actionBtn.dataset.trainerAction;
                const currentCard = state.trainerDeck[state.trainerIndex];
                if (action === 'known' && currentCard) {
                    state.knownIds.add(currentCard.id);
                    saveKnown();
                    state.trainerIndex = (state.trainerIndex + 1) % state.trainerDeck.length;
                    state.trainerFlipped = false;
                } else if (action === 'repeat' && currentCard) {
                    state.knownIds.delete(currentCard.id);
                    saveKnown();
                    state.trainerIndex = (state.trainerIndex + 1) % state.trainerDeck.length;
                    state.trainerFlipped = false;
                } else if (action === 'next') {
                    state.trainerIndex = (state.trainerIndex + 1) % state.trainerDeck.length;
                    state.trainerFlipped = false;
                } else if (action === 'prev') {
                    state.trainerIndex = (state.trainerIndex - 1 + state.trainerDeck.length) % state.trainerDeck.length;
                    state.trainerFlipped = false;
                } else if (action === 'shuffle') {
                    buildTrainerDeck(true);
                } else if (action === 'reset') {
                    state.knownIds.clear();
                    saveKnown();
                    state.trainerIndex = 0;
                    state.trainerFlipped = false;
                }
                render();
            }
        });

        root.addEventListener('input', (e) => {
            if (e.target && e.target.id === 'statute-search') {
                state.statuteQuery = e.target.value;
                const st = data.STATUTES[state.statuteId];
                const q = state.statuteQuery.trim();
                const flowWrap = document.getElementById('statute-flow-wrap');
                const stackEl = document.getElementById('statute-cards-stack');
                if (flowWrap) flowWrap.innerHTML = buildStatuteFlowHtml(st, q);
                if (stackEl) stackEl.innerHTML = buildStatuteCardsHtml(st, q);
            } else if (e.target && e.target.id === 'leadership-search') {
                state.leadershipQuery = e.target.value;
                const q = state.leadershipQuery.trim();
                const stackEl = document.getElementById('leadership-cards-stack');
                if (stackEl) stackEl.innerHTML = buildLeadershipCardsHtml(q);
            }
        });

        root.addEventListener('keydown', (e) => {
            const hbTab = e.target.closest('.hb-nav-btn[data-hb-section]');
            if (hbTab) {
                const currentIndex = HB_SECTIONS.indexOf(hbTab.dataset.hbSection);
                let nextIndex = null;
                if (e.key === 'ArrowRight') {
                    nextIndex = (currentIndex + 1) % HB_SECTIONS.length;
                } else if (e.key === 'ArrowLeft') {
                    nextIndex = (currentIndex - 1 + HB_SECTIONS.length) % HB_SECTIONS.length;
                } else if (e.key === 'Home') {
                    nextIndex = 0;
                } else if (e.key === 'End') {
                    nextIndex = HB_SECTIONS.length - 1;
                }
                if (nextIndex !== null) {
                    e.preventDefault();
                    state.section = HB_SECTIONS[nextIndex];
                    render({ focusActiveTab: true });
                    return;
                }
            }

            const svgTarget = e.target.closest('[data-part-id]');
            if (svgTarget) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    selectWeaponPart(svgTarget.dataset.partId, true);
                } else if (e.key === ' ') {
                    e.preventDefault();
                }
            }
        });

        root.addEventListener('keyup', (e) => {
            if (e.key === ' ') {
                const svgTarget = e.target.closest('[data-part-id]');
                if (svgTarget) {
                    e.preventDefault();
                    selectWeaponPart(svgTarget.dataset.partId, true);
                }
            }
        });

        render();
    }

    if (global) {
        global.initHandbook = initHandbook;
    }
})(typeof window !== 'undefined' ? window : globalThis);
