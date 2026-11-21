(function (global) {
    'use strict';

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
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
        // 1. Заголовок перед двокрапкою (без розриву речень чи тире/лапок до двокрапки)
        const colonMatch = text.match(/^([^;«»—]{3,66}):\s+(.+)$/);
        if (colonMatch && hasBalancedParens(colonMatch[1]) && !/\.\s+[А-ЯІЇЄҐA-Z]/.test(colonMatch[1])) {
            return `<strong class="point-lead">${escapeHtml(colonMatch[1])}:</strong> ${escapeHtml(colonMatch[2])}`;
        }

        // 2. Стрілка (наприклад, ст. 302: Офіцер → ...)
        const arrowMatch = text.match(/^([^.;:«»—]{3,54})\s+→\s+(.+)$/);
        if (arrowMatch && hasBalancedParens(arrowMatch[1])) {
            return `<strong class="point-lead">${escapeHtml(arrowMatch[1])}</strong> <span class="point-arrow" aria-hidden="true">→</span> ${escapeHtml(arrowMatch[2])}`;
        }

        // 3. Ключова умова перед довгим тире (наприклад, «При сигналі тривоги — ...»)
        const dashMatch = text.match(/^([^.;:«»]{3,58})\s+—\s+(.+)$/);
        if (dashMatch && hasBalancedParens(dashMatch[1])) {
            return `<strong class="point-lead">${escapeHtml(dashMatch[1])}</strong> — ${escapeHtml(dashMatch[2])}`;
        }

        return escapeHtml(text);
    }

    function renderReadableList(items, options = {}) {
        const { className = 'read-list', highlightLeads = true } = options;
        const isLong = items.length >= 6;
        const listClasses = [className, 'read-list', isLong ? 'read-list-divided' : ''].filter(Boolean).join(' ');

        const rows = items.map(raw => {
            const str = String(raw);
            const numMatch = str.match(/^(\d+)\)\s+(.+)$/);
            if (numMatch) {
                const bodyHtml = highlightLeads ? formatLeadText(numMatch[2]) : escapeHtml(numMatch[2]);
                return `<li class="read-item is-numbered"><span class="read-item-num">${escapeHtml(numMatch[1])}</span><span class="read-item-text">${bodyHtml}</span></li>`;
            }
            const bodyHtml = highlightLeads ? formatLeadText(str) : escapeHtml(str);
            return `<li class="read-item"><span class="read-item-dot" aria-hidden="true"></span><span class="read-item-text">${bodyHtml}</span></li>`;
        }).join('');

        return `<ul class="${listClasses}">${rows}</ul>`;
    }

    function initHandbook() {
        const root = document.getElementById('handbook-root');
        const data = global.HANDBOOK_DATA;
        const svgApi = global.WEAPON_SVG;
        if (!root || !data || !svgApi) return;

        const state = {
            section: 'weapons', // 'weapons' | 'statute' | 'trainer'
            weaponId: 'pm',     // 'pm' | 'aks74u'
            activePartId: 'pm-frame',
            statuteId: 'weaponsUse', // 'weaponsUse' | 'dutyPart' | 'dutyAssistant' | 'dutyKpp'
            statuteMode: 'summary',  // 'summary' | 'articles'
            statuteQuery: '',
            trainerTopic: 'all',     // 'all' | 'weapons' | 'weapon_law' | 'duty'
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
                        <button type="button" class="font-size-btn ${state.fontSize === 'sm' ? 'is-active' : ''}" data-font-size="sm" aria-label="Компактний шрифт" title="Компактний">А−</button>
                        <button type="button" class="font-size-btn ${state.fontSize === 'md' ? 'is-active' : ''}" data-font-size="md" aria-label="Звичайний шрифт" title="Комфортний">А</button>
                        <button type="button" class="font-size-btn ${state.fontSize === 'lg' ? 'is-active' : ''}" data-font-size="lg" aria-label="Збільшений шрифт" title="Великий">А+</button>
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
                <div class="hb-subbar">
                    <button type="button" class="hb-pill ${state.weaponId === 'pm' ? 'is-active' : ''}" data-weapon="pm">
                        ПМ · 9 мм
                    </button>
                    <button type="button" class="hb-pill ${state.weaponId === 'aks74u' ? 'is-active' : ''}" data-weapon="aks74u">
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

                <div class="part-inspector" id="part-inspector">
                    <div class="inspector-head">
                        <span class="inspector-num">${activePart.number}</span>
                        <div class="inspector-titles">
                            <span class="inspector-kicker">Обраний вузол</span>
                            <h4 class="inspector-name">${escapeHtml(activePart.name)}</h4>
                        </div>
                    </div>
                    <p class="inspector-purpose">${escapeHtml(activePart.purpose)}</p>
                    <div class="inspector-details-title">Склад і деталі вузла:</div>
                    ${renderReadableList(activePart.details, { className: 'inspector-details', highlightLeads: false })}
                    <div class="inspector-tip">
                        <span class="tip-label">Запам’ятати:</span> ${escapeHtml(activePart.tip)}
                    </div>
                </div>

                <div class="parts-list-title">Усі основні частини (${weapon.parts.length}):</div>
                <div class="parts-accordion">
                    ${weapon.parts.map(p => `
                        <button type="button" class="part-row ${p.id === activePart.id ? 'is-selected' : ''}" data-select-part="${p.id}">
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
            return text.toLowerCase().includes(q.toLowerCase());
        }

        function renderStatuteSection() {
            const st = data.STATUTES[state.statuteId];
            const q = state.statuteQuery.trim();

            const topicButtons = Object.values(data.STATUTES).map(item => `
                <button type="button" class="hb-pill ${item.id === state.statuteId ? 'is-active' : ''}" data-statute="${item.id}">
                    ${escapeHtml(item.shortTitle)}
                </button>
            `).join('');

            const metaBlock = st.meta ? `
                <div class="statute-passport">
                    ${st.meta.map(m => `
                        <div class="passport-row">
                            <span class="passport-label">${escapeHtml(m.label)}</span>
                            <span class="passport-value">${escapeHtml(m.value)}</span>
                        </div>
                    `).join('')}
                </div>
            ` : '';

            const flowBlock = (st.flowSteps && state.statuteMode === 'summary' && !q) ? `
                <div class="flow-steps">
                    ${st.flowSteps.map(fs => `
                        <div class="flow-card">
                            <span class="flow-step-num">${escapeHtml(fs.step)}</span>
                            <div class="flow-body">
                                <div class="flow-title">${escapeHtml(fs.title)}</div>
                                <div class="flow-text">${escapeHtml(fs.text)}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : '';

            let contentHtml = '';
            if (state.statuteMode === 'summary') {
                const cards = st.summaryCards.filter(card =>
                    matchesQuery(card.title + ' ' + card.badge + ' ' + card.items.join(' '), q)
                );
                contentHtml = cards.length > 0 ? cards.map(card => `
                    <article class="study-card tone-${card.tone || 'blue'}">
                        <div class="study-card-top">
                            <span class="study-badge">${escapeHtml(card.badge)}</span>
                        </div>
                        <h4 class="study-title">${escapeHtml(card.title)}</h4>
                        ${renderReadableList(card.items, { className: 'study-list', highlightLeads: true })}
                    </article>
                `).join('') : '<div class="empty-state">За вашим запитом у конспекті нічого не знайдено.</div>';
            } else {
                const articles = st.articles.filter(art =>
                    matchesQuery(art.num + ' ' + art.tag + ' ' + art.points.join(' '), q)
                );
                contentHtml = articles.length > 0 ? articles.map(art => `
                    <article class="article-card">
                        <div class="article-head">
                            <span class="article-num">${escapeHtml(art.num)}</span>
                            <span class="article-tag">${escapeHtml(art.tag)}</span>
                        </div>
                        ${renderReadableList(art.points, { className: 'article-points', highlightLeads: true })}
                    </article>
                `).join('') : '<div class="empty-state">За вашим запитом статей не знайдено.</div>';
            }

            return `
                <div class="hb-subbar hb-subbar-scroll">
                    ${topicButtons}
                </div>

                ${renderFontSizeBar()}

                <div class="statute-header">
                    <h3 class="weapon-title">${escapeHtml(st.title)}</h3>
                    <p class="weapon-subtitle">${escapeHtml(st.range)}</p>
                </div>

                <div class="statute-controls">
                    <div class="view-toggle" role="group" aria-label="Формат читання">
                        <button type="button" class="view-toggle-btn ${state.statuteMode === 'summary' ? 'is-active' : ''}" data-statute-mode="summary">
                            Швидкий конспект
                        </button>
                        <button type="button" class="view-toggle-btn ${state.statuteMode === 'articles' ? 'is-active' : ''}" data-statute-mode="articles">
                            Постатейно
                        </button>
                    </div>
                    <input type="search" id="statute-search" class="statute-search"
                        placeholder="Пошук по розділу..." value="${escapeHtml(state.statuteQuery)}"
                        aria-label="Пошук по статтях">
                </div>

                ${metaBlock}
                ${flowBlock}
                <div class="statute-cards-stack">
                    ${contentHtml}
                </div>

                <a class="official-source-link" href="${data.STATUTE_URL}" target="_blank" rel="noopener noreferrer">
                    Офіційний текст Закону № 548-XIV (Верховна Рада України) ↗
                </a>
            `;
        }

        function renderTrainerSection() {
            const deck = state.trainerDeck;
            const totalInTopic = deck.length;
            const knownInTopic = deck.filter(c => state.knownIds.has(c.id)).length;
            const pct = totalInTopic > 0 ? Math.round((knownInTopic / totalInTopic) * 100) : 0;
            const card = deck[state.trainerIndex] || deck[0];

            return `
                <div class="hb-subbar">
                    <button type="button" class="hb-pill ${state.trainerTopic === 'all' ? 'is-active' : ''}" data-topic="all">Усі (${data.FLASHCARDS.length})</button>
                    <button type="button" class="hb-pill ${state.trainerTopic === 'weapons' ? 'is-active' : ''}" data-topic="weapons">ПМ і АКС-74У</button>
                    <button type="button" class="hb-pill ${state.trainerTopic === 'weapon_law' ? 'is-active' : ''}" data-topic="weapon_law">Ст. 20–25</button>
                    <button type="button" class="hb-pill ${state.trainerTopic === 'duty' ? 'is-active' : ''}" data-topic="duty">Наряд</button>
                </div>

                ${renderFontSizeBar()}

                <div class="trainer-progress">
                    <div class="trainer-progress-top">
                        <span>Засвоєно: <strong>${knownInTopic} / ${totalInTopic}</strong> (${pct}%)</span>
                        <span>Картка ${state.trainerIndex + 1} з ${totalInTopic}</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width: ${pct}%"></div>
                    </div>
                </div>

                ${card ? `
                    <div class="flashcard-scene">
                        <div class="flashcard-inner ${state.trainerFlipped ? 'is-flipped' : ''}" id="flashcard-inner" role="button" tabindex="0" aria-label="Натисніть, щоб перевернути картку">
                            <div class="flashcard-face flashcard-front">
                                <div class="fc-top">
                                    <span class="study-badge">${escapeHtml(card.topicLabel)}</span>
                                    ${state.knownIds.has(card.id) ? '<span class="fc-known-tag">Засвоєно ✓</span>' : ''}
                                </div>
                                <div class="fc-question">${escapeHtml(card.question)}</div>
                                <div class="fc-hint">Натисніть на картку, щоб перевірити відповідь ↻</div>
                            </div>
                            <div class="flashcard-face flashcard-back">
                                <div class="fc-top">
                                    <span class="study-badge">${escapeHtml(card.ref)}</span>
                                </div>
                                <div class="fc-answer">${escapeHtml(card.answer)}</div>
                                <div class="fc-hint">Оцініть, наскільки впевнено ви знаєте відповідь</div>
                            </div>
                        </div>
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
                    <button type="button" class="trainer-mini-btn" data-trainer-action="shuffle">Перемішати</button>
                    <button type="button" class="trainer-mini-btn" data-trainer-action="reset">Скинути прогрес</button>
                    <button type="button" class="trainer-mini-btn" data-trainer-action="next">Далі →</button>
                </div>
            `;
        }

        function syncSvgHighlight() {
            const box = document.getElementById('blueprint-box');
            if (!box) return;
            box.querySelectorAll('.svg-part, .svg-pin').forEach(el => {
                el.classList.toggle('is-active', el.dataset.partId === state.activePartId);
            });
        }

        function render() {
            let bodyHtml = '';
            if (state.section === 'weapons') {
                bodyHtml = renderWeaponsSection();
            } else if (state.section === 'statute') {
                bodyHtml = renderStatuteSection();
            } else {
                bodyHtml = renderTrainerSection();
            }

            root.innerHTML = `
                <div class="hb-nav" role="tablist" aria-label="Розділи довідника">
                    <button type="button" class="hb-nav-btn ${state.section === 'weapons' ? 'is-active' : ''}" data-hb-section="weapons" role="tab" aria-selected="${state.section === 'weapons'}">
                        Зброя
                    </button>
                    <button type="button" class="hb-nav-btn ${state.section === 'statute' ? 'is-active' : ''}" data-hb-section="statute" role="tab" aria-selected="${state.section === 'statute'}">
                        Статут ЗСУ
                    </button>
                    <button type="button" class="hb-nav-btn ${state.section === 'trainer' ? 'is-active' : ''}" data-hb-section="trainer" role="tab" aria-selected="${state.section === 'trainer'}">
                        Тренажер
                    </button>
                </div>
                <div class="hb-scroll" id="hb-scroll">
                    ${bodyHtml}
                </div>
            `;

            if (state.section === 'weapons') {
                syncSvgHighlight();
            }
        }

        function selectWeaponPart(partId, scrollToInspector = false) {
            if (!partId) return;
            state.activePartId = partId;
            const prevScroll = document.getElementById('hb-scroll')?.scrollTop || 0;
            render();
            const scrollEl = document.getElementById('hb-scroll');
            if (scrollEl) {
                if (scrollToInspector) {
                    const inspector = document.getElementById('part-inspector');
                    if (inspector) {
                        inspector.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
                        btn.classList.toggle('is-active', btn.dataset.fontSize === state.fontSize);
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
                if (bp) bp.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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
                const cursor = e.target.selectionStart;
                render();
                const input = document.getElementById('statute-search');
                if (input) {
                    input.focus();
                    try { input.setSelectionRange(cursor, cursor); } catch (_) {}
                }
            }
        });

        root.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                const svgTarget = e.target.closest('[data-part-id]');
                if (svgTarget) {
                    e.preventDefault();
                    selectWeaponPart(svgTarget.dataset.partId, true);
                    return;
                }
                const fc = e.target.closest('#flashcard-inner');
                if (fc) {
                    e.preventDefault();
                    state.trainerFlipped = !state.trainerFlipped;
                    fc.classList.toggle('is-flipped', state.trainerFlipped);
                }
            }
        });

        render();
    }

    if (global) {
        global.initHandbook = initHandbook;
    }
})(typeof window !== 'undefined' ? window : globalThis);
