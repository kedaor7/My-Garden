/* Galeri: geser antar foto, cubit untuk memperbesar, ketuk dua kali */
(function () {
    const base = window.previewPhoto;
    let viewer = null, tapTimer = null;
    const icon = (d) => `<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const close = () => { clearTimeout(tapTimer); if (viewer) viewer.remove(); viewer = null; };
    window.closePhotoViewer = () => { if (!viewer) return false; close(); return true; };

    window.previewPhoto = function (url) {
        const photo = galleryPhotos.find(p => p.photoUrl === url);
        if (!photo) return base.apply(this, arguments);
        const bare = viewer && viewer.classList.contains('bare');
        close();
        viewer = document.createElement('div');
        viewer.id = 'photo-viewer';
        if (bare) viewer.className = 'bare';
        const date = new Date(photo.date + 'T00:00');
        viewer.innerHTML = `
        <header><button type="button" data-a="close" aria-label="Kembali">${icon('<path d="M15 5l-7 7 7 7"/>')}</button>
            <div><b>${mapEscape(photo.plantName)}</b><small>${isNaN(date) ? '' : date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</small></div></header>
        <img alt="${mapEscape(photo.plantName)}">
        <footer><button type="button" data-a="share">${icon('<path d="M12 15V4M8 8l4-4 4 4M5 12v7h14v-7"/>')}<span>Bagikan</span></button>
            <button type="button" data-a="edit">${icon('<path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16z"/>')}<span>Edit</span></button>
            <button type="button" data-a="delete">${icon('<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/>')}<span>Hapus</span></button></footer>`;
        document.body.appendChild(viewer);
        const img = viewer.querySelector('img');
        img.src = url;
        attach(img, url);
        viewer.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;
            const action = button.dataset.a;
            if (action === 'close') close();
            if (action === 'share') handleShareImage(url, 'Foto Galeri');
            if (action === 'delete') { close(); deleteGalleryPhoto(photo.id); }
            if (action === 'edit') openPhotoEditor(url, null, (data) => {
                galleryPhotos.unshift({ id: Date.now().toString(), plantName: photo.plantName, photoUrl: data, date: new Date().toLocaleDateString('en-CA') });
                saveGalleryPhotos();
                close();
                renderContent('Galeri Tanaman');
                showToast('Disimpan sebagai foto baru');
            });
        });
    };

    const closeLayerBase = appCloseTopLayer;
    appCloseTopLayer = function () {
        const editor = document.querySelector('#photo-editor:not([hidden])');
        if (editor) { editor.hidden = true; return true; }
        return window.closePhotoViewer() || closeLayerBase.apply(this, arguments);
    };

    function attach(img, url) {
        const list = [...document.querySelectorAll('#gallery-grid img')].map(i => i.getAttribute('src'));
        const at = list.indexOf(url);
        const box = document.createElement('div');
        box.className = 'pz';
        img.before(box);
        box.appendChild(img);
        if (at >= 0 && list.length > 1) {
            const count = document.createElement('span');
            count.textContent = `${at + 1} / ${list.length}`;
            box.appendChild(count);
        }

        const fingers = new Map();
        let scale = 1, x = 0, y = 0, start = null, lastTap = 0, moved = false, pinched = false;
        const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
        const paint = () => { img.style.transform = `translate(${x}px, ${y}px) scale(${scale})`; };
        const limit = () => {
            const mx = box.clientWidth * (scale - 1) / 2, my = box.clientHeight * (scale - 1) / 2;
            x = clamp(x, -mx, mx);
            y = clamp(y, -my, my);
        };
        // posisi dihitung dari tengah bingkai
        const middle = () => {
            const r = box.getBoundingClientRect(), p = [...fingers.values()];
            return {
                x: p.reduce((s, f) => s + f.x, 0) / p.length - r.left - r.width / 2,
                y: p.reduce((s, f) => s + f.y, 0) / p.length - r.top - r.height / 2,
                d: p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0
            };
        };
        const begin = () => { start = { ...middle(), scale, tx: x, ty: y }; img.style.transition = 'none'; };

        box.addEventListener('pointerdown', (e) => {
            try { box.setPointerCapture(e.pointerId); } catch (err) {}
            fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
            if (fingers.size === 1) moved = pinched = false;
            else pinched = true;
            begin();
        });
        box.addEventListener('pointermove', (e) => {
            if (!fingers.has(e.pointerId)) return;
            fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
            const m = middle();
            if (Math.hypot(m.x - start.x, m.y - start.y) > 8 || fingers.size > 1) moved = true;
            if (fingers.size > 1 && start.d) {
                scale = clamp(start.scale * m.d / start.d, 1, 4);
                const k = scale / start.scale;
                x = m.x - (start.x - start.tx) * k;
                y = m.y - (start.y - start.ty) * k;
                limit();
            } else if (scale > 1) {
                x = start.tx + m.x - start.x;
                y = start.ty + m.y - start.y;
                limit();
            } else if (!pinched) {
                x = m.x - start.x;
                y = 0;
            }
            paint();
        });
        const end = (e) => {
            if (!fingers.delete(e.pointerId)) return;
            if (fingers.size) return begin();
            img.style.transition = 'transform .25s';
            if (scale === 1) {
                if (!pinched && e.type === 'pointerup' && Math.abs(x) > 60 && at >= 0) {
                    const next = list[at + (x < 0 ? 1 : -1)];
                    const photo = galleryPhotos.find(p => p.photoUrl === next);
                    if (photo) return window.previewPhoto(next, mapEscape(photo.plantName));
                }
                x = y = 0;
            }
            if (!moved && e.type === 'pointerup') {
                if (Date.now() - lastTap < 300) {
                    scale = scale > 1 ? 1 : 2.5;
                    x = y = 0;
                    lastTap = 0;
                    clearTimeout(tapTimer);
                } else {
                    lastTap = Date.now();
                    // satu ketukan: sembunyikan atau tampilkan tombol
                    tapTimer = setTimeout(() => { if (viewer) viewer.classList.toggle('bare'); }, 320);
                }
            }
            paint();
        };
        box.addEventListener('pointerup', end);
        box.addEventListener('pointercancel', end);
        // jangan sampai ikut memicu gestur "kembali" atau tutup lembar
        ['touchstart', 'touchmove', 'touchend'].forEach(t => box.addEventListener(t, e => e.stopPropagation(), { passive: true }));
    }
})();
