// modules/ui.js
// v3.2 - Added Snow Settings (Density & Speed)

window.Midnight = window.Midnight || {};

window.Midnight.UI = {
    inject: function () {
        if (document.getElementById('midnight-settings-btn')) return;

        // --- 1. AYARLAR BUTONU ---
        const btn = document.createElement('div');
        btn.id = 'midnight-settings-btn';
        btn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`;
        document.body.appendChild(btn);

        // --- 2. MODAL ---
        const modal = document.createElement('div');
        modal.id = 'midnight-settings-modal';

        // Theme grid: one light + one dark selection, both follow the system theme.
        // Slot icons from Lucide (https://lucide.dev) - ISC License, Lucide Contributors.
        const SUN_ICON = '<svg class="lucide lucide-sun" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
        const MOON_ICON = '<svg class="lucide lucide-moon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/></svg>';
        const selection = window.Midnight.Theme.ensureSelection();
        const currentTheme = localStorage.getItem('midnight-active-theme');
        let themeCardsHTML = '';
        window.Midnight.Theme.list.forEach(theme => {
            const scheme = window.Midnight.Theme.schemeOf(theme.id);
            const isSelected = selection[scheme] === theme.id;
            const isCurrent = isSelected && theme.id === currentTheme;
            const imgUrl = chrome.runtime.getURL(theme.image);
            themeCardsHTML += `
                <div class="theme-card ${isSelected ? 'active' : ''} ${isCurrent ? 'is-current' : ''}"
                     data-theme-id="${theme.id}" data-scheme="${scheme}">
                    <img src="${imgUrl}" class="theme-preview" alt="${theme.name}">
                    <div class="theme-name">${theme.name}</div>
                    <span class="theme-slot-badge" aria-hidden="true">${scheme === 'light' ? SUN_ICON : MOON_ICON}</span>
                </div>`;
        });

        // Hava Durumu Kayıtlı Veri
        const isSnow = localStorage.getItem('weather-snow') === 'true' ? 'checked' : '';
        const isRain = localStorage.getItem('weather-rain') === 'true' ? 'checked' : '';
        const isFirefly = localStorage.getItem('weather-firefly') === 'true' ? 'checked' : '';
        const isSakura = localStorage.getItem('weather-sakura') === 'true' ? 'checked' : '';

        // Slider Değerleri (Yoksa varsayılan)
        const snowDensity = localStorage.getItem('snow-density') || 200;
        const snowSpeed = localStorage.getItem('snow-speed') || 1;

        // HTML Yapısı
        modal.innerHTML = `
            <div class="midnight-header-wrapper">
                <div class="midnight-top-row">
                    <h2>Refined Settings</h2>
                    <button id="midnight-close-btn">&times;</button>
                </div>
                <div class="midnight-tabs">
                    <button class="midnight-tab-btn active" data-target="tab-themes">Themes</button>
                    <button class="midnight-tab-btn" data-target="tab-atmosphere">Atmosphere</button>
                </div>
            </div>

            <div class="midnight-content-area">
                <div id="tab-themes" class="midnight-tab-content active">
                    <div class="midnight-theme-hint">Pick one light and one dark theme &mdash; the active one follows your system appearance. Select only one to keep it always.</div>
                    <div class="midnight-theme-grid">${themeCardsHTML}</div>
                </div>

                <div id="tab-atmosphere" class="midnight-tab-content">
                    
                    <div class="atmosphere-group">
                        <div class="atmosphere-item">
                            <div class="atmosphere-info"><span class="atmosphere-icon">❄️</span><span class="atmosphere-name">Snow Effect</span></div>
                            <label class="switch"><input type="checkbox" class="weather-toggle" data-effect="snow" ${isSnow}><span class="slider round"></span></label>
                        </div>
                        
                        <div class="atmosphere-settings" id="snow-settings" style="display: ${isSnow === 'checked' ? 'block' : 'none'};">
                            <div class="setting-row">
                                <span class="setting-label">Density</span>
                                <input type="range" id="snow-density-slider" min="50" max="500" step="50" value="${snowDensity}">
                            </div>
                            <div class="setting-row">
                                <span class="setting-label">Speed</span>
                                <input type="range" id="snow-speed-slider" min="0.5" max="3" step="0.5" value="${snowSpeed}">
                            </div>
                        </div>
                    </div>

                    <div class="atmosphere-item">
                        <div class="atmosphere-info"><span class="atmosphere-icon">🌧️</span><span class="atmosphere-name">Rain Effect</span></div>
                        <label class="switch"><input type="checkbox" class="weather-toggle" data-effect="rain" ${isRain}><span class="slider round"></span></label>
                    </div>
                    <div class="atmosphere-item">
                        <div class="atmosphere-info"><span class="atmosphere-icon">✨</span><span class="atmosphere-name">Fireflies</span></div>
                        <label class="switch"><input type="checkbox" class="weather-toggle" data-effect="firefly" ${isFirefly}><span class="slider round"></span></label>
                    </div>
                    <div class="atmosphere-item">
                        <div class="atmosphere-info">
                            <span class="atmosphere-icon">🌸</span>
                            <span class="atmosphere-name">Sakura</span>
                        </div>
                        <label class="switch">
                            <input type="checkbox" class="weather-toggle" data-effect="sakura" ${isSakura}>
                            <span class="slider round"></span>
                        </label>
                    </div>
                </div>
            </div>

            <div class="midnight-footer">
                <div class="midnight-btn-group">
                    <button id="midnight-pdf-btn">Save PDF</button>
                    <a href="https://buymeacoffee.com/yusufcodes" target="_blank" id="midnight-coffee-btn">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>
                        Buy Me a Coffee
                    </a>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // --- 3. DRAGGABLE SETTINGS BUTTON ---
        const SETTINGS_POS_KEY = 'midnight-settings-pos';
        const SETTINGS_EDGE_MARGIN = 15;
        const SETTINGS_DEFAULT_TOP = 75;
        const SETTINGS_DRAG_THRESHOLD = 4;
        const SETTINGS_EDGE_SNAP = 8;

        function getSettingsButtonSize() {
            return { w: btn.offsetWidth || 42, h: btn.offsetHeight || 42 };
        }

        function clampSettingsButtonPosition(x, y) {
            const { w, h } = getSettingsButtonSize();
            return {
                x: Math.min(Math.max(x, -w / 2), window.innerWidth - w / 2),
                y: Math.min(Math.max(y, -h / 2), window.innerHeight - h / 2)
            };
        }

        function setSettingsButtonPosition(x, y) {
            const pos = clampSettingsButtonPosition(x, y);
            btn.style.left = `${pos.x}px`;
            btn.style.top = `${pos.y}px`;
            btn.style.right = 'auto';
            btn.style.bottom = 'auto';
            return pos;
        }

        function getSettingsButtonPosition() {
            return {
                x: parseFloat(btn.style.left) || 0,
                y: parseFloat(btn.style.top) || 0
            };
        }

        function saveSettingsButtonPosition() {
            try {
                localStorage.setItem(SETTINGS_POS_KEY, JSON.stringify(getSettingsButtonPosition()));
            } catch (e) {
                // localStorage may be unavailable
            }
        }

        function restoreSettingsButtonPosition() {
            const { w } = getSettingsButtonSize();
            let saved = null;
            try {
                saved = JSON.parse(localStorage.getItem(SETTINGS_POS_KEY) || 'null');
            } catch (e) {
                // Ignore invalid saved data
            }

            if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
                setSettingsButtonPosition(saved.x, saved.y);
            } else {
                setSettingsButtonPosition(window.innerWidth - SETTINGS_EDGE_MARGIN - w, SETTINGS_DEFAULT_TOP);
            }
        }

        function snapSettingsButtonToEdge() {
            const { w, h } = getSettingsButtonSize();
            const { x, y } = getSettingsButtonPosition();
            let nextX = x;
            let nextY = y;

            if (x <= SETTINGS_EDGE_SNAP) nextX = -w / 2;
            else if (x + w >= window.innerWidth - SETTINGS_EDGE_SNAP) nextX = window.innerWidth - w / 2;

            if (y <= SETTINGS_EDGE_SNAP) nextY = -h / 2;
            else if (y + h >= window.innerHeight - SETTINGS_EDGE_SNAP) nextY = window.innerHeight - h / 2;

            setSettingsButtonPosition(nextX, nextY);
        }

        function positionSettingsModal() {
            if (modal.style.display !== 'block') return;

            const margin = 10;
            const rect = btn.getBoundingClientRect();
            const modalWidth = modal.offsetWidth || 340;
            const modalHeight = modal.offsetHeight || 0;
            const vw = window.innerWidth;
            const vh = window.innerHeight;

            let left = rect.left < vw / 2 ? rect.left : rect.right - modalWidth;
            left = Math.max(margin, Math.min(left, vw - modalWidth - margin));

            let top = rect.bottom + 8;
            if (top + modalHeight > vh - margin) top = rect.top - modalHeight - 8;
            top = Math.max(margin, Math.min(top, vh - modalHeight - margin));

            modal.style.left = `${Math.round(left)}px`;
            modal.style.top = `${Math.round(top)}px`;
            modal.style.right = 'auto';
            modal.style.bottom = 'auto';
            modal.style.transformOrigin = left < vw / 2 ? 'top left' : 'top right';
        }

        function toggleSettingsModal() {
            if (modal.style.display === 'block') {
                modal.style.display = 'none';
            } else {
                modal.style.display = 'block';
                positionSettingsModal();
            }
        }

        function setupSettingsButtonDrag() {
            restoreSettingsButtonPosition();

            let drag = null;
            let suppressClick = false;

            btn.addEventListener('pointerdown', (event) => {
                if (event.pointerType === 'mouse' && event.button !== 0) return;
                const pos = getSettingsButtonPosition();
                drag = {
                    pointerId: event.pointerId,
                    startX: event.clientX,
                    startY: event.clientY,
                    originX: pos.x,
                    originY: pos.y,
                    moved: false
                };
                try {
                    if (btn.setPointerCapture) btn.setPointerCapture(event.pointerId);
                } catch (e) {
                    // Pointer capture is best-effort
                }
            });

            btn.addEventListener('pointermove', (event) => {
                if (!drag || event.pointerId !== drag.pointerId) return;
                const dx = event.clientX - drag.startX;
                const dy = event.clientY - drag.startY;
                if (!drag.moved && Math.hypot(dx, dy) < SETTINGS_DRAG_THRESHOLD) return;

                if (!drag.moved) {
                    drag.moved = true;
                    btn.classList.add('midnight-dragging');
                }
                event.preventDefault();
                setSettingsButtonPosition(drag.originX + dx, drag.originY + dy);
                positionSettingsModal();
            });

            function finishDrag(event) {
                if (!drag || (event && event.pointerId !== drag.pointerId)) return;
                const moved = drag.moved;
                try {
                    if (btn.hasPointerCapture && btn.hasPointerCapture(drag.pointerId)) {
                        btn.releasePointerCapture(drag.pointerId);
                    }
                } catch (e) {
                    // Ignore release errors
                }
                drag = null;
                btn.classList.remove('midnight-dragging');
                if (moved) {
                    snapSettingsButtonToEdge();
                    saveSettingsButtonPosition();
                    if (modal.style.display === 'block') positionSettingsModal();
                    suppressClick = true;
                    setTimeout(() => { suppressClick = false; }, 250);
                }
            }

            btn.addEventListener('pointerup', finishDrag);
            btn.addEventListener('pointercancel', finishDrag);
            btn.addEventListener('click', (event) => {
                if (suppressClick) {
                    event.preventDefault();
                    event.stopPropagation();
                    return;
                }
                toggleSettingsModal();
            });

            window.addEventListener('resize', () => {
                const pos = getSettingsButtonPosition();
                setSettingsButtonPosition(pos.x, pos.y);
                positionSettingsModal();
            });
        }

        setupSettingsButtonDrag();

        // --- 4. EVENT LISTENERS ---
        document.getElementById('midnight-close-btn').addEventListener('click', () => { modal.style.display = 'none'; });

        // Tablar
        const tabBtns = modal.querySelectorAll('.midnight-tab-btn');
        tabBtns.forEach(t => t.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            modal.querySelectorAll('.midnight-tab-content').forEach(c => c.classList.remove('active'));
            t.classList.add('active');
            document.getElementById(t.getAttribute('data-target')).classList.add('active');
        }));

        // Theme selection: max one light + one dark, both follow the system theme.
        function refreshThemeCards() {
            const nextSelection = window.Midnight.Theme.getSelection();
            const activeTheme = localStorage.getItem('midnight-active-theme');

            modal.querySelectorAll('.theme-card').forEach(card => {
                const themeId = card.getAttribute('data-theme-id');
                const scheme = card.getAttribute('data-scheme');
                const isSelected = nextSelection[scheme] === themeId;
                card.classList.toggle('active', isSelected);
                card.classList.toggle('is-current', isSelected && themeId === activeTheme);
            });
        }

        modal.querySelectorAll('.theme-card').forEach(card => {
            card.addEventListener('click', () => {
                const themeId = card.getAttribute('data-theme-id');
                const scheme = card.getAttribute('data-scheme');
                const nextSelection = window.Midnight.Theme.getSelection();

                // Clicking the selected theme removes it; one theme per scheme max.
                if (nextSelection[scheme] === themeId) {
                    nextSelection[scheme] = null;
                } else {
                    nextSelection[scheme] = themeId;
                }

                // Never leave the user with no theme at all: fall back to the pair.
                if (!nextSelection.light && !nextSelection.dark) {
                    nextSelection.light = window.Midnight.Theme.DEFAULT_LIGHT_THEME;
                    nextSelection.dark = window.Midnight.Theme.DEFAULT_DARK_THEME;
                }

                window.Midnight.Theme.saveSelection(nextSelection);
                window.Midnight.Theme.applyResolved();
                refreshThemeCards();
            });
        });

        refreshThemeCards();

        // Keep the "current" marker in sync when the system appearance changes.
        const themeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        if (themeQuery && themeQuery.addEventListener) {
            themeQuery.addEventListener('change', refreshThemeCards);
        }

        // Modüler Hava Durumu Kontrolü (Manager) + Slider Gizleme Mantığı
        const weatherToggles = modal.querySelectorAll('.weather-toggle');
        const snowSettings = document.getElementById('snow-settings');

        weatherToggles.forEach(toggle => {
            toggle.addEventListener('change', (e) => {
                const currentEffect = e.target.getAttribute('data-effect');
                const isTurningOn = e.target.checked;

                if (isTurningOn) {
                    weatherToggles.forEach(otherToggle => {
                        if (otherToggle !== e.target) {
                            otherToggle.checked = false;
                            const otherEffect = otherToggle.getAttribute('data-effect');
                            localStorage.setItem(`weather-${otherEffect}`, 'false');
                            window.Midnight.AtmosphereManager.toggle(otherEffect, false);

                            // Eğer kapanan şey karsa, ayar menüsünü de gizle
                            if (otherEffect === 'snow') {
                                snowSettings.style.display = 'none';
                            }
                        }
                    });
                }

                // Eğer açılan şey karsa, ayar menüsünü göster
                if (currentEffect === 'snow') {
                    snowSettings.style.display = isTurningOn ? 'block' : 'none';
                }

                localStorage.setItem(`weather-${currentEffect}`, isTurningOn);
                window.Midnight.AtmosphereManager.toggle(currentEffect, isTurningOn);
            });
        });

        // --- SNOW SLIDER LOGIC ---
        const densitySlider = document.getElementById('snow-density-slider');
        const speedSlider = document.getElementById('snow-speed-slider');

        function updateSnow() {
            localStorage.setItem('snow-density', densitySlider.value);
            localStorage.setItem('snow-speed', speedSlider.value);

            if (localStorage.getItem('weather-snow') === 'true') {
                // Efekti anlık yenile (Sil ve tekrar oluştur)
                window.Midnight.AtmosphereManager.toggle('snow', false);
                setTimeout(() => {
                    window.Midnight.AtmosphereManager.toggle('snow', true);
                }, 10);
            }
        }

        densitySlider.addEventListener('input', updateSnow);
        speedSlider.addEventListener('input', updateSnow);

        // PDF
        document.getElementById('midnight-pdf-btn').addEventListener('click', () => {
            modal.style.display = 'none';
            window.Midnight.PDF.export();
        });

        // Dışarı Tıklama
        document.addEventListener('click', (e) => {
            if (modal.style.display === 'block' && !modal.contains(e.target) && !btn.contains(e.target)) modal.style.display = 'none';
        });

        // Başlangıç Kontrolü
        const effects = ['snow', 'rain', 'firefly', 'sakura'];
        let activeFound = false;

        effects.reverse().forEach(effect => {
            if (localStorage.getItem(`weather-${effect}`) === 'true') {
                if (!activeFound) {
                    window.Midnight.AtmosphereManager.toggle(effect, true);
                    activeFound = true;
                } else {
                    localStorage.setItem(`weather-${effect}`, 'false');
                }
            }
        });
    }
};