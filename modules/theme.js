// modules/theme.js
window.Midnight = window.Midnight || {};

window.Midnight.Theme = {
    // YENİ TEMALAR LİSTEYE EKLENDİ
    list: [
        // --- 1. EN AÇIK & BEYAZ TEMALAR (Lightest) ---
        { id: 'theme-polar', name: 'Polar (Light)', image: 'images/polar.webp' },
        { id: 'theme-paper', name: 'Paper', image: 'images/paper.webp' },

        // --- 2. PASTEL & YUMUŞAK RENKLER (Soft Light) ---
        { id: 'theme-sky', name: 'Cloudy Sky', image: 'images/sky.webp' },
        { id: 'theme-mint', name: 'Mint Sorbet', image: 'images/mint.webp' },
        { id: 'theme-sakura', name: 'Sakura Pink', image: 'images/sakura.webp' },
        { id: 'theme-lilac', name: 'Soft Lilac', image: 'images/lilac.webp' },

        // --- 3. GEÇİŞ TONLARI (Mid-Tones) ---
        { id: 'theme-nord', name: 'Nord', image: 'images/nord.webp' },         // Soğuk Grimsi
        { id: 'theme-sunset', name: 'Sunset', image: 'images/sunset.webp' },   // Turuncu Akşamüstü

        // --- 4. KOYU RENKLİLER (Dark Colors) ---
        { id: 'theme-ocean', name: 'Deep Ocean', image: 'images/ocean.webp' }, // Koyu Mavi
        { id: 'theme-forest', name: 'Forest', image: 'images/forest.webp' },   // Koyu Yeşil
        { id: 'theme-coffee', name: 'Coffee', image: 'images/coffee.webp' },   // Koyu Kahve
        { id: 'theme-crimson', name: 'Crimson', image: 'images/crimson.webp' },// Koyu Kırmızı
        { id: 'theme-amber', name: 'Retro Amber', image: 'images/amber.webp' },// Siyah/Turuncu

        // --- 5. DERİN KARANLIK & NEON (Deep Dark / High Contrast) ---
        { id: 'theme-dracula', name: 'Dracula', image: 'images/dracula.webp' },
        { id: 'theme-nebula', name: 'Nebula', image: 'images/nebula.webp' },
        { id: 'theme-bloom', name: 'Midnight Bloom', image: 'images/midnight.webp' },
        { id: 'theme-cyberpunk', name: 'Cyberpunk', image: 'images/cyberpunk.webp' },
        { id: 'theme-2077', name: '2077 (Night City)', image: 'images/2077.webp' },
        { id: 'theme-matrix', name: 'The Matrix', image: 'images/matrix.webp' },
        { id: 'theme-obsidian', name: 'Obsidian', image: 'images/obsidian.webp' } // En Koyu (Simsiyah)
    ],

    // Açık (light) temalar. Bu temalarda Google'ın kendi bileşenleri de
    // açık modda kalmalı; aksi halde menüler, hover durumları ve
    // "aşağı kaydır" butonu koyu yüzey + koyu yazı olarak okunamaz hale geliyor.
    lightThemes: [
        'theme-polar',
        'theme-paper',
        'theme-sky',
        'theme-mint',
        'theme-sakura',
        'theme-lilac'
    ],

    isLightTheme: function (themeId) {
        return this.lightThemes.includes(themeId);
    },

    // --- AUTO (SYSTEM) THEME ---
    // The user picks up to one light and one dark theme. With both selected the
    // active theme follows the operating system's light/dark appearance; with a
    // single selection that theme is always used.
    DEFAULT_LIGHT_THEME: 'theme-polar',
    DEFAULT_DARK_THEME: 'theme-nord',
    LIGHT_THEME_KEY: 'midnight-theme-light',
    DARK_THEME_KEY: 'midnight-theme-dark',

    schemeOf: function (themeId) {
        return this.isLightTheme(themeId) ? 'light' : 'dark';
    },

    isValidTheme: function (themeId) {
        return this.list.some(t => t.id === themeId);
    },

    prefersDark: function () {
        return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    },

    getSelection: function () {
        const light = localStorage.getItem(this.LIGHT_THEME_KEY);
        const dark = localStorage.getItem(this.DARK_THEME_KEY);
        return {
            light: this.isValidTheme(light) ? light : null,
            dark: this.isValidTheme(dark) ? dark : null
        };
    },

    saveSelection: function (selection) {
        if (selection.light) localStorage.setItem(this.LIGHT_THEME_KEY, selection.light);
        else localStorage.removeItem(this.LIGHT_THEME_KEY);

        if (selection.dark) localStorage.setItem(this.DARK_THEME_KEY, selection.dark);
        else localStorage.removeItem(this.DARK_THEME_KEY);
    },

    // First run / upgrade: keep the theme the user was already using and pair it
    // with the default of the opposite scheme.
    ensureSelection: function () {
        const selection = this.getSelection();
        if (selection.light || selection.dark) return selection;

        const current = localStorage.getItem('midnight-active-theme');
        if (this.isValidTheme(current)) {
            const scheme = this.schemeOf(current);
            selection[scheme] = current;
            selection[scheme === 'light' ? 'dark' : 'light'] =
                scheme === 'light' ? this.DEFAULT_DARK_THEME : this.DEFAULT_LIGHT_THEME;
        } else {
            selection.light = this.DEFAULT_LIGHT_THEME;
            selection.dark = this.DEFAULT_DARK_THEME;
        }

        this.saveSelection(selection);
        return selection;
    },

    resolveTheme: function () {
        const selection = this.ensureSelection();
        if (selection.light && selection.dark) {
            return this.prefersDark() ? selection.dark : selection.light;
        }
        return selection.light || selection.dark ||
            (this.prefersDark() ? this.DEFAULT_DARK_THEME : this.DEFAULT_LIGHT_THEME);
    },

    applyTheme: function (themeId) {
        if (!this.isValidTheme(themeId)) return null;

        this.list.forEach(t => document.body.classList.remove(t.id));
        document.body.classList.add(themeId);
        this.applyColorScheme(themeId);
        localStorage.setItem('midnight-active-theme', themeId);
        return themeId;
    },

    applyResolved: function () {
        return this.applyTheme(this.resolveTheme());
    },

    watchSystem: function () {
        if (this.systemWatcher) return;

        const query = window.matchMedia('(prefers-color-scheme: dark)');
        if (!query) return;

        const sync = () => {
            const themeId = this.resolveTheme();
            if (themeId && !document.body.classList.contains(themeId)) {
                this.applyTheme(themeId);
            }
        };

        if (query.addEventListener) query.addEventListener('change', sync);
        else if (query.addListener) query.addListener(sync);

        // A change event can be missed (background tabs, DevTools emulation),
        // so re-check the pair cheaply as a fallback.
        this.systemWatcher = query;
        this.systemTimer = window.setInterval(sync, 3000);
    },

    applyColorScheme: function (themeId) {
        const body = document.body;
        if (!body) return;

        const isLight = this.isLightTheme(themeId);

        body.classList.toggle('light-theme', isLight);
        body.classList.toggle('dark-theme', !isLight);

        // Tarayıcının yerel arayüzleri (scrollbar, form kontrolleri vb.)
        // da seçilen temayla uyumlu olsun.
        const root = document.documentElement;
        const scheme = isLight ? 'light' : 'dark';
        if (root && root.style.colorScheme !== scheme) {
            root.style.setProperty('color-scheme', scheme);
        }
    },

    forceDark: function () {
        this.applyColorScheme('theme-cyberpunk');
    },

    cleanUp: function () {
        const garbageSelectors = ['.blur-bg', '.gradient-container', '.top-gradient', '.bottom-gradient'];
        garbageSelectors.forEach(sel => {
            document.querySelectorAll(sel).forEach(el => {
                if (!el.querySelector('.input-area') && !el.classList.contains('input-area')) {
                    el.remove();
                }
            });
        });

        document.querySelectorAll('.input-gradient').forEach(el => el.classList.remove('input-gradient'));

        const inputBox = document.querySelector('.input-area');
        const inputContainer = document.querySelector('.input-area-container');

        if (inputBox) {
            inputBox.style.setProperty('box-shadow', 'none', 'important');
            inputBox.style.setProperty('outline', 'none', 'important');
        }
        if (inputContainer) {
            inputContainer.style.setProperty('background', 'transparent', 'important');
            inputContainer.style.setProperty('box-shadow', 'none', 'important');
        }
        document.documentElement.style.setProperty('--bard-color-synthetic--chat-window-surface', 'transparent', 'important');
    },

    loadSaved: function () {
        return this.applyTheme(this.resolveTheme());
    }
};