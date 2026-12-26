/* Halaman "Tampilan": kontrol yang sama, dipindah dari Pengaturan dan dikelompokkan */
(function () {
    const view = document.getElementById('settings-view');
    const item = (selector) => view && view.querySelector(selector)?.closest('.setting-item');
    const groups = [
        ['Mode', ['#mode-toggle-switch']],
        ['Warna & Latar', ['#accent-row', '[data-pref="bg"]']],
        ['Teks & Bentuk', ['[data-pref="text"]', '[data-pref="corner"]', '[data-pref="tabs"]']],
        ['Efek', ['[data-pref="glass"]', '[data-pref="motion"]']],
        ['Lainnya', ['[data-pref="splash"]', '[data-pref="haptic"]']]
    ];
    const first = item('#mode-toggle-switch');
    if (!first) return;
    const source = first.closest('.settings-group');
    const chevron = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

    const page = document.createElement('div');
    page.id = 'look-page';
    page.hidden = true;
    page.innerHTML = `<header><button type="button" class="cr-back"><span>${chevron}</span>Pengaturan</button></header><h2>Tampilan</h2>`;
    groups.forEach(([title, selectors]) => {
        const rows = selectors.map(item).filter(Boolean);
        if (!rows.length) return;
        const section = document.createElement('section');
        section.innerHTML = `<h3>${title}</h3><div class="settings-list"></div>`;
        rows.forEach(row => section.lastElementChild.appendChild(row));
        page.appendChild(section);
    });
    document.body.appendChild(page);

    const close = () => {
        if (page.hidden) return false;
        page.hidden = true;
        return true;
    };
    window.closeAppearance = close;
    page.querySelector('.cr-back').onclick = close;

    source.innerHTML = `<h3>Tampilan</h3><div class="settings-list">
        <button type="button" class="cr-row"><i style="background:linear-gradient(135deg,#AF52DE,#FF2D55)"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c2 0 1-3 3-3h3c5-5 1-15-6-15zM7 11h.01M10 7h.01M15 7h.01"/></svg></i>
        <div><b>Tampilan</b><small>Tema, warna, teks, dan efek</small></div><em>${chevron}</em></button></div>`;
    source.classList.add('credits');
    source.querySelector('button').onclick = () => { page.hidden = false; page.scrollTop = 0; };

    const layerBase = appCloseTopLayer;
    appCloseTopLayer = function () { return close() || layerBase.apply(this, arguments); };
})();
