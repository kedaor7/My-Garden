/* Editor foto galeri: potong, putar, teks */
(function () {
    const $ = (s, r) => (r || document).querySelector(s);
    const RATIOS = { Bebas: 0, '1:1': 1, '4:3': 4 / 3, '3:4': 3 / 4 };
    let ui, ctx, img, base, state, mode, drag, done, scale = 1, picked = -1;

    function build() {
        ui = document.createElement('div');
        ui.id = 'photo-editor';
        ui.hidden = true;
        ui.innerHTML = `
        <header><button type="button" data-a="cancel">Batal</button><b>Edit Foto</b><button type="button" data-a="save">Selesai</button></header>
        <div class="pe-stage"><canvas></canvas></div>
        <div class="pe-panel" data-p="crop">${Object.keys(RATIOS).map(k => `<button type="button" data-ratio="${k}">${k}</button>`).join('')}<button type="button" data-a="rotate">⟳ Putar</button></div>
        <div class="pe-panel" data-p="text">
            <button type="button" data-a="add">＋ Teks</button>
            <input type="text" class="pe-input" placeholder="Ketik teks" maxlength="80" aria-label="Isi teks">
            <div class="pe-row">${['#ffffff', '#000000', '#ffcc00', '#ff3b30', '#30d158', '#0a84ff'].map(c => `<button type="button" class="pe-dot" data-color="${c}" style="background:${c}" aria-label="Warna teks"></button>`).join('')}
            <input type="range" class="pe-size" min="3" max="16" value="8" aria-label="Ukuran teks"><button type="button" data-a="remove">Hapus</button></div>
        </div>
        <nav><button type="button" data-mode="crop">Potong</button><button type="button" data-mode="text">Teks</button></nav>`;
        document.body.appendChild(ui);
        const canvas = $('canvas', ui);
        ctx = canvas.getContext('2d');
        ui.addEventListener('click', onClick);
        $('.pe-input', ui).addEventListener('input', e => { if (state.texts[picked]) { state.texts[picked].value = e.target.value; draw(); } });
        $('.pe-size', ui).addEventListener('input', e => { if (state.texts[picked]) { state.texts[picked].size = e.target.value / 100; draw(); } });
        canvas.addEventListener('pointerdown', down);
        canvas.addEventListener('pointermove', move);
        ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { drag = null; }));
        window.addEventListener('resize', () => { if (!ui.hidden) fit(); });
    }

    // gambar dasar sudah diputar; teks dan potongan disimpan dalam piksel gambar ini
    function makeBase() {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height));
        const w = Math.round(img.width * k), h = Math.round(img.height * k), turned = state.turns % 2;
        base = document.createElement('canvas');
        base.width = turned ? h : w;
        base.height = turned ? w : h;
        const c = base.getContext('2d');
        c.fillStyle = '#fff';
        c.fillRect(0, 0, base.width, base.height);
        c.translate(base.width / 2, base.height / 2);
        c.rotate(state.turns * Math.PI / 2);
        c.drawImage(img, -w / 2, -h / 2, w, h);
    }
    const full = () => ({ x: 0, y: 0, w: base.width, h: base.height });

    function fit() {
        const stage = $('.pe-stage', ui), view = mode === 'crop' ? full() : state.crop;
        scale = Math.min((stage.clientWidth - 32) / view.w, (stage.clientHeight - 32) / view.h);
        const c = ctx.canvas;
        c.width = Math.round(view.w * scale * devicePixelRatio);
        c.height = Math.round(view.h * scale * devicePixelRatio);
        c.style.width = view.w * scale + 'px';
        c.style.height = view.h * scale + 'px';
        draw();
    }

    function paintTexts(c, mark) {
        state.texts.forEach((t, i) => {
            const px = t.size * Math.min(base.width, base.height);
            c.font = `700 ${px}px -apple-system, system-ui, sans-serif`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.lineJoin = 'round';
            c.lineWidth = px * 0.14;
            c.strokeStyle = t.color === '#000000' ? 'rgba(255,255,255,.8)' : 'rgba(0,0,0,.6)';
            c.strokeText(t.value, t.x, t.y);
            c.fillStyle = t.color;
            c.fillText(t.value, t.x, t.y);
            t.w = c.measureText(t.value).width;
            t.h = px;
            if (mark && i === picked) {
                c.lineWidth = 2 / scale;
                c.strokeStyle = '#ffcc00';
                c.strokeRect(t.x - t.w / 2 - 6, t.y - px / 2 - 6, t.w + 12, px + 12);
            }
        });
    }

    function draw() {
        const view = mode === 'crop' ? full() : state.crop, k = scale * devicePixelRatio;
        ctx.setTransform(k, 0, 0, k, -view.x * k, -view.y * k);
        ctx.drawImage(base, 0, 0);
        paintTexts(ctx, mode === 'text');
        if (mode !== 'crop') return;
        const r = state.crop;
        ctx.fillStyle = 'rgba(0,0,0,.6)';
        ctx.beginPath();
        ctx.rect(0, 0, base.width, base.height);
        ctx.rect(r.x, r.y, r.w, r.h);
        ctx.fill('evenodd');
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2 / scale;
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        // pegangan sudut berbentuk L, digambar ke arah dalam agar tidak terpotong
        const d = 22 / scale;
        ctx.lineWidth = 9 / scale;
        ctx.strokeStyle = '#ffcc00';
        [[r.x, r.y, 1, 1], [r.x + r.w, r.y, -1, 1], [r.x, r.y + r.h, 1, -1], [r.x + r.w, r.y + r.h, -1, -1]].forEach(([x, y, sx, sy]) => {
            ctx.beginPath(); ctx.moveTo(x, y + d * sy); ctx.lineTo(x, y); ctx.lineTo(x + d * sx, y); ctx.stroke();
        });
    }

    function point(e) {
        const b = ctx.canvas.getBoundingClientRect(), view = mode === 'crop' ? full() : state.crop;
        return { x: view.x + (e.clientX - b.left) / scale, y: view.y + (e.clientY - b.top) / scale };
    }
    function down(e) {
        const p = point(e);
        ctx.canvas.setPointerCapture(e.pointerId);
        if (mode === 'text') {
            picked = state.texts.findLastIndex(t => Math.abs(p.x - t.x) < t.w / 2 + 20 / scale && Math.abs(p.y - t.y) < t.h / 2 + 20 / scale);
            if (picked >= 0) drag = { dx: p.x - state.texts[picked].x, dy: p.y - state.texts[picked].y };
            sync(); draw();
            return;
        }
        const r = state.crop, near = 30 / scale;
        const left = Math.abs(p.x - r.x) < near, right = Math.abs(p.x - r.x - r.w) < near;
        const top = Math.abs(p.y - r.y) < near, bottom = Math.abs(p.y - r.y - r.h) < near;
        if ((left || right) && (top || bottom)) drag = { fixed: { x: left ? r.x + r.w : r.x, y: top ? r.y + r.h : r.y }, sx: left ? -1 : 1, sy: top ? -1 : 1 };
        else if (p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) drag = { dx: p.x - r.x, dy: p.y - r.y };
    }
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    function move(e) {
        if (!drag) return;
        const p = point(e);
        if (mode === 'text') {
            const t = state.texts[picked];
            t.x = clamp(p.x - drag.dx, state.crop.x, state.crop.x + state.crop.w);
            t.y = clamp(p.y - drag.dy, state.crop.y, state.crop.y + state.crop.h);
        } else if (drag.fixed) {
            const { fixed, sx, sy } = drag, ratio = RATIOS[state.ratio];
            const maxW = sx > 0 ? base.width - fixed.x : fixed.x, maxH = sy > 0 ? base.height - fixed.y : fixed.y;
            let w = clamp((p.x - fixed.x) * sx, Math.min(64, maxW), maxW);
            let h = clamp((p.y - fixed.y) * sy, Math.min(64, maxH), maxH);
            if (ratio) { w = Math.min(w, maxH * ratio); h = w / ratio; }
            state.crop = { x: sx > 0 ? fixed.x : fixed.x - w, y: sy > 0 ? fixed.y : fixed.y - h, w, h };
        } else {
            const r = state.crop;
            r.x = clamp(p.x - drag.dx, 0, base.width - r.w);
            r.y = clamp(p.y - drag.dy, 0, base.height - r.h);
        }
        draw();
    }

    function setRatio(name) {
        state.ratio = name;
        const ratio = RATIOS[name];
        let w = base.width, h = base.height;
        if (ratio) { w = Math.min(w, h * ratio); h = w / ratio; }
        state.crop = { x: (base.width - w) / 2, y: (base.height - h) / 2, w, h };
    }
    function sync() {
        const t = state.texts[picked], input = $('.pe-input', ui);
        input.value = t ? t.value : '';
        input.disabled = !t;
        if (t) $('.pe-size', ui).value = t.size * 100;
    }
    function setMode(next) {
        mode = next;
        ui.querySelectorAll('.pe-panel').forEach(p => { p.hidden = p.dataset.p !== mode; });
        ui.querySelectorAll('nav button').forEach(b => b.classList.toggle('is-on', b.dataset.mode === mode));
        ui.querySelectorAll('[data-ratio]').forEach(b => b.classList.toggle('is-on', b.dataset.ratio === state.ratio));
        sync(); fit();
    }
    function close() { ui.hidden = true; }

    function onClick(e) {
        const b = e.target.closest('button');
        if (!b) return;
        const { a, ratio, color } = b.dataset;
        if (b.dataset.mode) return setMode(b.dataset.mode);
        if (ratio) { setRatio(ratio); return setMode('crop'); }
        if (color && state.texts[picked]) state.texts[picked].color = color;
        if (a === 'rotate') { state.turns = (state.turns + 1) % 4; state.texts = []; picked = -1; makeBase(); setRatio(state.ratio); return fit(); }
        if (a === 'add') {
            const r = state.crop;
            state.texts.push({ value: 'Teks', x: r.x + r.w / 2, y: r.y + r.h / 2, size: 0.08, color: '#ffffff' });
            picked = state.texts.length - 1;
            sync(); draw();
            const input = $('.pe-input', ui);
            input.focus(); input.select();
            return;
        }
        if (a === 'remove' && picked >= 0) { state.texts.splice(picked, 1); picked = -1; sync(); }
        if (a === 'cancel') return close();
        if (a === 'save') {
            const r = state.crop, out = document.createElement('canvas');
            out.width = Math.round(r.w);
            out.height = Math.round(r.h);
            const c = out.getContext('2d');
            c.translate(-r.x, -r.y);
            c.drawImage(base, 0, 0);
            paintTexts(c, false);
            close();
            return done(out.toDataURL('image/jpeg', 0.9), state);
        }
        draw();
    }

    window.openPhotoEditor = function (src, saved, onDone) {
        if (!ui) build();
        img = new Image();
        if (!src.startsWith('data:') && !src.startsWith('blob:')) img.crossOrigin = 'anonymous';
        img.onload = () => {
            state = saved ? structuredClone(saved) : { turns: 0, texts: [], ratio: 'Bebas', crop: null };
            picked = -1;
            done = onDone;
            makeBase();
            if (!state.crop) state.crop = full();
            ui.hidden = false;
            setMode('crop');
        };
        img.onerror = () => showToast('Foto ini tidak bisa diedit');
        img.src = src;
    };

    /* --- sambungan ke galeri --- */
    const fileInput = $('#gallery-photo-file'), urlInput = $('#gallery-photo-url'), preview = $('#photo-preview-gallery');
    let original = null, edits = null;
    function editButton() {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pe-open';
        b.textContent = '✂️ Potong & tambah teks';
        b.onclick = () => openPhotoEditor(original, edits, apply);
        preview.appendChild(b);
    }
    function apply(data, next) {
        edits = structuredClone(next);
        fileInput.value = '';
        urlInput.value = data;
        updatePerawatanPhotoPreview(data, null, 'gallery');
        editButton();
    }
    fileInput.addEventListener('change', () => {
        const file = fileInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => { original = reader.result; edits = null; editButton(); openPhotoEditor(original, null, apply); };
        reader.readAsDataURL(file);
    });

    // edit foto lama: hasilnya disimpan sebagai salinan, foto asli tetap ada
    const previewBase = window.previewPhoto;
    window.previewPhoto = function (url) {
        previewBase.apply(this, arguments);
        const photo = galleryPhotos.find(p => p.photoUrl === url);
        if (!photo) return;
        const taken = new Date(photo.date + 'T00:00');
        if (!isNaN(taken)) {
            const label = document.createElement('p');
            label.className = 'photo-date';
            label.textContent = '📅 ' + taken.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
            $('#preview-content img').after(label);
        }
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pe-open';
        b.textContent = '✂️ Edit foto';
        b.onclick = () => openPhotoEditor(url, null, data => {
            galleryPhotos.unshift({ id: Date.now().toString(), plantName: photo.plantName, photoUrl: data, date: new Date().toISOString().slice(0, 10) });
            saveGalleryPhotos();
            closeModal('preview-modal');
            renderContent('Galeri Tanaman');
            showToast('Disimpan sebagai foto baru');
        });
        $('#preview-content .form-actions').before(b);
    };
})();
