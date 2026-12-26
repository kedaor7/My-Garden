/* Coretan peta: spidol, garis, kotak, batas tanah. Disimpan di activeMap.drawings (ikut backup). */
(function () {
    const NS = 'http://www.w3.org/2000/svg';
    const TOOLS = { pen: 'Spidol', line: 'Garis', rect: 'Kotak', area: 'Batas', erase: 'Hapus' };
    const COLORS = ['#ffffff', '#ffd60a', '#ff453a', '#0a84ff', '#000000'];
    let tool = 'pen', color = COLORS[0], width = 6, draft = null, pad = null, bar = null, gesture = null;
    const fingers = new Map();
    const histories = new WeakMap(); // riwayat per peta, untuk Urungkan
    const history = () => histories.get(activeMap) || histories.set(activeMap, []).get(activeMap);
    const $ = (id) => document.getElementById(id);
    const list = () => (activeMap.drawings = activeMap.drawings || []);
    const path = (s) => 'M' + s.points.map(p => p.join(' ')).join(' L ') + (s.closed ? ' Z' : '') + (s.points.length === 1 ? ' l 0.1 0' : '');

    function render() {
        const inner = $('map-inner');
        let svg = $('map-drawings');
        if (svg) svg.remove();
        if (!activeMap) return;
        svg = document.createElementNS(NS, 'svg');
        svg.id = 'map-drawings';
        svg.setAttribute('width', 2000);
        svg.setAttribute('height', 1200);
        svg.style.cssText = 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none';
        [...(activeMap.drawings || []), draft].filter(Boolean).forEach((s) => {
            const el = document.createElementNS(NS, 'path');
            const attrs = { d: path(s), stroke: s.color, 'stroke-width': s.width, fill: s.closed ? s.color : 'none',
                'fill-opacity': 0.14, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
            Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
            svg.appendChild(el);
        });
        inner.prepend(svg);
    }
    const commit = () => {
        if (draft && draft.points.length > (draft.closed ? 2 : 0)) { list().push(draft); history().push({ stroke: draft }); saveMaps(); }
        draft = null;
        render();
        paintBar();
    };
    const point = (e) => {
        const r = $('map-viewport').getBoundingClientRect();
        return [Math.round((e.clientX - r.left) / mapScale), Math.round((e.clientY - r.top) / mapScale)];
    };
    // jarak titik ke coretan, untuk penghapus
    function near(s, [x, y]) {
        const pts = s.closed ? [...s.points, s.points[0]] : s.points;
        return pts.some((a, i) => {
            const b = pts[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy;
            const t = len ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / len)) : 0;
            return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) < s.width / 2 + 18 / mapScale;
        });
    }
    function twoFingers() {
        const [a, b] = [...fingers.values()];
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
    }

    function down(e) {
        e.preventDefault();
        e.stopPropagation();
        try { pad.setPointerCapture(e.pointerId); } catch (err) {}
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (fingers.size === 2) {
            // dua jari: geser dan perbesar peta, goresan yang baru dimulai dibatalkan
            if (tool !== 'area') draft = null;
            const r = $('map-viewport').getBoundingClientRect(), m = twoFingers();
            gesture = { ...m, scale: mapScale, px: (m.x - r.left) / mapScale, py: (m.y - r.top) / mapScale,
                ox: r.left - mapTranslate.x, oy: r.top - mapTranslate.y };
            return render();
        }
        const p = point(e);
        if (tool === 'erase') {
            const i = list().findLastIndex(s => near(s, p));
            if (i >= 0) { history().push({ stroke: list().splice(i, 1)[0], at: i }); saveMaps(); render(); paintBar(); }
        } else if (tool === 'area') {
            draft = draft || { points: [], color, width, closed: true };
            draft.points.push(p);
            render(); paintBar();
        } else {
            draft = { points: [p], color, width, start: p };
            render();
        }
    }
    function move(e) {
        e.stopPropagation();
        if (!fingers.has(e.pointerId)) return;
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (gesture) {
            if (fingers.size < 2) return;
            const m = twoFingers();
            mapScale = Math.min(4, Math.max(0.2, gesture.scale * m.d / gesture.d));
            mapTranslate = { x: m.x - gesture.ox - gesture.px * mapScale, y: m.y - gesture.oy - gesture.py * mapScale };
            return applyMapTransform();
        }
        if (!draft || tool === 'area' || tool === 'erase') return;
        const p = point(e), [x, y] = draft.start;
        if (tool === 'pen') draft.points.push(p);
        if (tool === 'line') draft.points = [draft.start, p];
        if (tool === 'rect') { draft.points = [draft.start, [p[0], y], p, [x, p[1]]]; draft.closed = true; }
        render();
    }
    function up(e) {
        e.stopPropagation();
        if (!fingers.delete(e.pointerId)) return;
        if (gesture) { if (!fingers.size) gesture = null; return; }
        if (draft && tool !== 'area') { delete draft.start; commit(); }
    }

    function paintBar() {
        if (!bar) return;
        bar.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('is-on', b.dataset.tool === tool));
        bar.querySelectorAll('[data-color]').forEach(b => b.classList.toggle('is-on', b.dataset.color === color));
        bar.querySelectorAll('[data-width]').forEach(b => b.classList.toggle('is-on', Number(b.dataset.width) === width));
        bar.querySelector('[data-a="close-area"]').hidden = !(tool === 'area' && draft && draft.points.length > 2);
        bar.querySelector('p').textContent = tool === 'area' ? 'Ketuk tiap sudut tanah, lalu "Tutup batas".' : tool === 'erase' ? 'Ketuk coretan yang mau dihapus.' : 'Satu jari menggambar, dua jari menggeser peta.';
    }
    function exit() {
        if (!pad) return false;
        if (draft && draft.closed && tool === 'area') commit();
        draft = gesture = null;
        fingers.clear();
        pad.remove(); bar.remove();
        pad = bar = null;
        return true;
    }
    window.closeMapDraw = exit;
    window.toggleMapDraw = function () {
        if (exit() || !activeMap) return;
        cancelMultiSelect();
        pad = document.createElement('div');
        pad.id = 'draw-pad';
        pad.addEventListener('pointerdown', down);
        pad.addEventListener('pointermove', move);
        pad.addEventListener('pointerup', up);
        pad.addEventListener('pointercancel', up);
        ['touchstart', 'touchmove', 'touchend', 'mousedown', 'mousemove', 'wheel', 'click'].forEach(t => pad.addEventListener(t, e => e.stopPropagation()));
        $('map-canvas-area').appendChild(pad);
        bar = document.createElement('div');
        bar.id = 'draw-bar';
        bar.innerHTML = `<p></p>
            <div>${Object.entries(TOOLS).map(([k, v]) => `<button type="button" data-tool="${k}">${v}</button>`).join('')}</div>
            <div>${COLORS.map(c => `<button type="button" class="dot" data-color="${c}" style="background:${c}" aria-label="Warna"></button>`).join('')}
                ${[[3, 'Tipis'], [6, 'Sedang'], [14, 'Tebal']].map(([w, n]) => `<button type="button" data-width="${w}">${n}</button>`).join('')}</div>
            <div><button type="button" data-a="undo">Urungkan</button><button type="button" data-a="close-area" hidden>Tutup batas</button><button type="button" data-a="done">Selesai</button></div>`;
        bar.addEventListener('click', (e) => {
            const b = e.target.closest('button');
            if (!b) return;
            const d = b.dataset;
            if (d.tool) { if (tool === 'area' && draft) commit(); tool = d.tool; }
            if (d.color) color = d.color;
            if (d.width) width = Number(d.width);
            if (draft) Object.assign(draft, { color, width });
            if (d.a === 'close-area') commit();
            if (d.a === 'undo') {
                if (draft) { draft.points.pop(); if (!draft.points.length) draft = null; }
                else if (history().length) {
                    const last = history().pop();
                    if ('at' in last) list().splice(last.at, 0, last.stroke); // kembalikan yang dihapus
                    else if (list().includes(last.stroke)) list().splice(list().indexOf(last.stroke), 1);
                    saveMaps();
                } else if (list().length) { list().pop(); saveMaps(); }
            }
            if (d.a === 'done') return exit();
            render(); paintBar();
        });
        document.body.appendChild(bar);
        paintBar();
    };

    const openBase = openMap;
    openMap = async function () { exit(); await openBase.apply(this, arguments); render(); };
    const closeBase = closeMapView;
    closeMapView = function () { exit(); return closeBase.apply(this, arguments); };
    const layerBase = appCloseTopLayer;
    appCloseTopLayer = function () { return exit() || layerBase.apply(this, arguments); };
})();
