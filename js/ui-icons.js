/* Beranda tanpa emoji: ganti dengan ikon garis */
(function () {
    const P = {
        note: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5"/>',
        tree: '<path d="M12 3l6 8h-3l4 6H5l4-6H6zM12 17v4"/>',
        camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
        spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
        cloud: '<path d="M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7z"/>',
        rain: '<path d="M7 15a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7M8 18l-1 3M13 18l-1 3M18 18l-1 3"/>',
        storm: '<path d="M7 15a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7M13 12l-3 5h4l-3 5"/>',
        fog: '<path d="M4 9h16M3 13h18M6 17h12"/>',
        wait: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        warn: '<path d="M12 3l10 18H2zM12 10v5M12 18h.01"/>',
        pin: '<path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
        bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',
        calendar: '<path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5"/>',
        drop: '<path d="M12 3s7 7.500 7 12a7 7 0 0 1-14 0c0-4.500 7-12 7-12z"/>',
        flask: '<path d="M9 3h6M10 3v6l-5 10a1.500 1.500 0 0 0 1.500 2h11a1.500 1.500 0 0 0 1.500-2L14 9V3M7.500 15h9"/>',
        fruit: '<path d="M12 8c-6-3-9 2-7 7s5 7 7 5c2 2 5 0 7-5s-1-10-7-7zM12 8c0-3 1-4 3-5"/>',
        wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>',
        cut: '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.500 8.500L20 18M8.500 15.500L20 6"/>',
        cross: '<path d="M6 6l12 12M18 6L6 18"/>',
        flame: '<path d="M12 3c1 5 7 6 7 12a7 7 0 0 1-14 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3 0-6 2-9z"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
        bot: '<rect x="4" y="8" width="16" height="12" rx="4"/><path d="M12 8V4M9 13v2M15 13v2"/>',
        moon: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
        text: '<path d="M4 7V5h16v2M12 5v14M9 19h6"/>',
        image: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="M5 18l5-5 4 4 2-2 4 4"/>',
        vibrate: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 8v8M20 8v8"/>',
        corner: '<rect x="4" y="4" width="16" height="16" rx="6"/>',
        tag: '<path d="M3 12V4h8l10 10-8 8zM7.5 8h.01"/>',
        glass: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
        palette: '<path d="M12 3a9 9 0 1 0 0 18c2 0 1-3 3-3h3c5-5 1-15-6-15zM7 11h.01M10 7h.01M15 7h.01"/>',
        backup: '<path d="M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7M12 20v-8M9 15l3-3 3 3"/>',
        folder: '<path d="M3 6h6l2 2h10v11H3z"/>',
        trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/>',
        leaf: '<path d="M5 19C5 9 11 5 20 4c0 10-5 16-14 15M5 19l8-8"/>'
    };
    const MAP = { '📝': 'note', '🌳': 'tree', '📸': 'camera', '📷': 'camera', '✨': 'spark', '🌤': 'sun', '☀': 'sun', '⛅': 'cloud', '🌫': 'fog',
        '🌧': 'rain', '🌦': 'rain', '⛈': 'storm', '⏳': 'wait', '⚠': 'warn', '📍': 'pin', '📌': 'pin', '🔔': 'bell', '📅': 'calendar',
        '💦': 'drop', '💧': 'drop', '🧪': 'flask', '🍎': 'fruit', '💨': 'wind', '✂': 'cut', '❌': 'cross', '🔥': 'flame',
        '👤': 'user', '🤖': 'bot', '🌙': 'moon', '🔠': 'text', '🖼': 'image', '🌱': 'leaf', '📳': 'vibrate', '🔲': 'corner', '🏷': 'tag',
        '🧊': 'glass', '🎨': 'palette', '☁': 'backup', '📂': 'folder', '🗑': 'trash' };
    const EMOJI = /(\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)/gu;
    const svg = (e) => {
        const span = document.createElement('span');
        span.className = 'ui-ic';
        span.setAttribute('aria-hidden', 'true');
        span.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${P[MAP[e.replace('\uFE0F', '')] || 'leaf']}</svg>`;
        return span;
    };
    // judul buatan aplikasi boleh berisi campuran; teks isian pengguna tidak disentuh
    const MIXED = 'h3, .cal-btn, header span, #header span';
    const roots = [document.getElementById('dashboard-content'), document.getElementById('settings-view'), document.getElementById('settings-btn').closest('header') || document.getElementById('settings-btn').parentElement.parentElement];
    function swap(root) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach((node) => {
            const parts = node.nodeValue.split(EMOJI);
            if (parts.length < 2) return;
            const only = parts.every((p, i) => i % 2 || !p.trim());
            if (!only && !(node.parentElement.closest(MIXED) || root === roots[2])) return;
            node.replaceWith(...parts.map((p, i) => i % 2 ? svg(p) : p).filter(Boolean));
        });
    }
    roots.forEach((root) => {
        if (!root) return;
        const watch = new MutationObserver(() => swap(root));
        watch.observe(root, { childList: true, subtree: true, characterData: true });
        swap(root);
    });
})();

/* popup "Berhasil" jadi notifikasi kecil, tidak perlu menekan Tutup */
(function () {
    const base = showCustomDialog;
    showCustomDialog = function (title, message, callback) {
        if (!callback && /^(Berhasil|Berhasil Dihapus|Berhasil Upload|Perubahan Berhasil)$/.test(title)) {
            const text = new DOMParser().parseFromString(String(message).replace(/\*\*/g, ''), 'text/html').body.textContent;
            return showToast('✓ ' + text, 2600);
        }
        return base.apply(this, arguments);
    };
})();

/* bar atas disembunyikan selama Pengaturan terbuka */
(function () {
    const view = document.getElementById('settings-view');
    let bar = document.getElementById('settings-btn');
    while (bar.parentElement && !bar.textContent.includes('Halo') && bar.parentElement !== document.body) bar = bar.parentElement;
    bar.classList.add('top-bar');
    const sync = () => document.body.classList.toggle('in-settings', getComputedStyle(view).display !== 'none');
    new MutationObserver(sync).observe(view, { attributes: true, attributeFilter: ['style', 'class'] });
    sync();
})();
