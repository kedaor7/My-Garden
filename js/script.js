/* ============================================================
 * FITUR: WIDGET WAKTU / JAM
 * SOURCE: 01-time-widget.js
 * ============================================================ *
/* ===== ORIGINAL SCRIPT BLOCK 1 ===== */



// --- JAVASCRIPT LOGIC START --
// =========================================
// WIDGET JAM & TANGGAL REALTIME 2.2.3
// =========================================
function updateDateTimeWidget() {
    const timeEl = document.getElementById('live-time');
    const dayEl = document.getElementById('live-day');
    const dateEl = document.getElementById('live-date');
    
    if (!timeEl || !dayEl || !dateEl) return;

    const now = new Date();
    
    // Format Jam (HH:MM)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    timeEl.textContent = `${hours}:${minutes}`;

    // Format Hari & Tanggal
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    
    dayEl.textContent = days[now.getDay()];
    dateEl.textContent = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

// Jalankan fungsi setiap detik
setInterval(updateDateTimeWidget, 1000);

// Panggil sekali saat aplikasi dimuat
document.addEventListener('DOMContentLoaded', () => {
    updateDateTimeWidget();
});

/* ========================== END FITUR: WIDGET WAKTU / JAM ========================== */


/* ============================================================
 * FITUR: BUKU KEUANGAN
 * SOURCE: 02-finance-books.js
 * ============================================================ */

// --- LOGIKA BUKU KEUANGAN ---

function openFinanceBookModal(id = null) {
    document.getElementById('finance-book-form').reset();
    document.getElementById('finance-book-id').value = '';
    document.getElementById('finance-book-modal-title').textContent = 'Tambah Buku Keuangan';

    if (id) {
        const book = financeBooks.find(b => b.id === id);
        if (book) {
            document.getElementById('finance-book-modal-title').textContent = 'Edit Judul Buku';
            document.getElementById('finance-book-id').value = book.id;
            document.getElementById('finance-book-title').value = book.title;
        }
    }
    openModal('finance-book-modal');
}

function handleFinanceBookSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('finance-book-id').value || Date.now().toString();
    const title = document.getElementById('finance-book-title').value.trim();

    const newBook = { id, title, createdAt: new Date().toISOString() };
    const existingIndex = financeBooks.findIndex(b => b.id === id);
    
    if (existingIndex > -1) {
        financeBooks[existingIndex].title = title;
    } else {
        financeBooks.unshift(newBook);
    }

    saveFinanceBooks();
    closeModal('finance-book-modal');
    renderFinanceBookList();
    showToast('Buku keuangan tersimpan');
}

function deleteFinanceBook(id) {
    showConfirmDialog('Hapus Buku', 'Yakin ingin menghapus buku ini? Semua catatan transaksi di dalamnya akan ikut terhapus permanen!', () => {
        financeBooks = financeBooks.filter(b => b.id !== id);
        // Hapus juga transaksi yang terikat dengan buku ini
        finances = finances.filter(f => f.bookId !== id);
        
        saveFinanceBooks();
        saveFinances();
        renderFinanceBookList();
        showToast('Buku dihapus');
    }, null, 'danger');
}

function renderFinanceBookList() {
    const container = document.getElementById('finance-book-container');
    container.innerHTML = '';

    if (financeBooks.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:50px; color:var(--secondary-text-color);">
            <div style="font-size:50px; margin-bottom:10px;">📓</div>
            Belum ada buku keuangan. Buat baru!
        </div>`;
        return;
    }

    financeBooks.forEach((book, index) => {
        // Hitung total saldo khusus buku ini untuk preview
        const bookFinances = finances.filter(f => f.bookId === book.id);
        const income = bookFinances.filter(f => f.type === 'pemasukan').reduce((sum, item) => sum + (parseInt(item.price)||0), 0);
        const expense = bookFinances.filter(f => f.type !== 'pemasukan').reduce((sum, item) => sum + (parseInt(item.price)||0), 0);
        const saldo = income - expense;
        const colorVal = saldo >= 0 ? 'var(--accent-green)' : 'var(--accent-red)';

        const div = document.createElement('div');
        div.className = 'record-card item-animate';
        div.style.animationDelay = `${index * 0.05}s`;
        div.onclick = () => openFinanceBook(book.id, book.title);
        
        div.innerHTML = `
            <div style="flex:1;">
                <h3 style="margin: 0; font-size: 18px; color: var(--text-color);">📓 ${book.title}</h3>
                <p style="margin: 5px 0 0; font-size: 13px; color: var(--secondary-text-color);">Total Transaksi: ${bookFinances.length}</p>
                <p style="margin: 2px 0 0; font-size: 14px; font-weight: 700; color: ${colorVal};">Saldo: Rp ${saldo.toLocaleString('id-ID')}</p>
            </div>
            <div style="display:flex; gap:10px;">
                <button onclick="event.stopPropagation(); openFinanceBookModal('${book.id}')" style="background:var(--secondary-bg); color:var(--primary-color); border:none; padding:8px; border-radius:10px; cursor:pointer;">✏️</button>
                <button onclick="event.stopPropagation(); deleteFinanceBook('${book.id}')" style="background:var(--secondary-bg); color:var(--accent-red); border:none; padding:8px; border-radius:10px; cursor:pointer;">🗑️</button>
            </div>
        `;
        container.appendChild(div);
    });
}

function openFinanceBook(id, title) {
    currentFinanceBookId = id;
    document.getElementById('current-book-title').textContent = title;
    
    // Transisi antar view
    document.getElementById('finance-book-list-view').style.display = 'none';
    document.getElementById('finance-transaction-view').style.display = 'block';
    document.getElementById('finance-transaction-view').classList.add('page-animate');
    
    // Reset filter ke 'all' saat buku dibuka
    const chips = document.querySelectorAll('#finance-transaction-view .ios-chip');
    chips.forEach(chip => chip.classList.remove('active'));
    if(chips[0]) chips[0].classList.add('active');
    currentFinanceFilter = 'all';

    renderFinanceList();
}

function closeFinanceBook() {
    currentFinanceBookId = null;
    document.getElementById('finance-transaction-view').style.display = 'none';
    document.getElementById('finance-book-list-view').style.display = 'block';
    renderFinanceBookList();
}

/* ========================== END FITUR: BUKU KEUANGAN ========================== */


/* ============================================================
 * FITUR: CUACA / WEATHER
 * SOURCE: 03-weather.js
 * ============================================================ */

async function loadWeather() {
    const weatherDescEl = document.getElementById('weather-desc');
    const weatherTempEl = document.getElementById('weather-temp');
    const weatherLocEl = document.getElementById('weather-location');
    const weatherIconEl = document.getElementById('weather-icon');
    const widgetEl = document.getElementById('weather-widget');
    
    if (!weatherDescEl || !widgetEl) return;

    // UI Feedback saat loading (UX iOS style)
    weatherLocEl.textContent = "Mencari Lokasi...";
    weatherDescEl.textContent = "Mengambil data satelit...";
    weatherIconEl.textContent = "⏳";
    if (navigator.vibrate) navigator.vibrate(20); // Haptic feedback tipis

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            try {
                // 1. Ambil nama kota otomatis (Reverse Geocoding API Gratis)
                let city = "Area Kebun";
                try {
                    const geoRes = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=id`);
                    const geoData = await geoRes.json();
                    city = geoData.city || geoData.locality || "Area Kebun";
                } catch(e) { console.warn("Geocoding lambat, menggunakan fallback."); }

                weatherLocEl.textContent = city;

                // 2. Fetch Cuaca Akurat (Open-Meteo)
                const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
                const data = await res.json();
                
                const temp = Math.round(data.current_weather.temperature);
                const wind = data.current_weather.windspeed;
                const code = data.current_weather.weathercode;
                
                weatherTempEl.textContent = `${temp}°`;
                
                // 3. Logika UX Dinamis: Ikon, Pesan, dan Gradien Warna ala Apple Weather
                let icon = "🌤️";
                let desc = "Cerah berawan.";
                let bgGradient = "linear-gradient(135deg, #4A90E2 0%, #50E3C2 100%)"; 
                
                if (code === 0) { 
                    icon = "☀️"; desc = `Cerah. Angin ${wind}km/j. Bagus untuk nyemprot.`; 
                    bgGradient = "linear-gradient(135deg, #56CCF2 0%, #2F80ED 100%)"; 
                }
                else if (code >= 1 && code <= 3) { 
                    icon = "⛅"; desc = `Berawan tebal. Angin ${wind}km/j.`; 
                    bgGradient = "linear-gradient(135deg, #757F9A 0%, #D7DDE8 100%)"; 
                }
                else if (code >= 45 && code <= 48) { 
                    icon = "🌫️"; desc = "Berkabut. Jarak pandang terbatas."; 
                    bgGradient = "linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)"; 
                }
                else if (code >= 51 && code <= 67) { 
                    icon = "🌧️"; desc = "Hujan Ringan/Sedang. Tunda penyemprotan racun!"; 
                    bgGradient = "linear-gradient(135deg, #373B44 0%, #4286f4 100%)"; 
                }
                else if (code >= 80 && code <= 82) { 
                    icon = "🌦️"; desc = "Hujan Deras! Hentikan aktivitas kebun."; 
                    bgGradient = "linear-gradient(135deg, #141E30 0%, #243B55 100%)"; 
                }
                else if (code >= 95 && code <= 99) { 
                    icon = "⛈️"; desc = "Badai Petir! Segera berlindung."; 
                    bgGradient = "linear-gradient(135deg, #0F2027 0%, #203A43 50%, #2C5364 100%)"; 
                }
                
                weatherDescEl.textContent = desc;
                weatherIconEl.textContent = icon;
                
                // Menerapkan UI Tema gelap/terang otomatis pada widget
                if (document.body.classList.contains('dark-mode')) {
                     widgetEl.style.background = "linear-gradient(135deg, #1C2541 0%, #0B132B 100%)";
                } else {
                     widgetEl.style.background = bgGradient;
                }

            } catch (err) {
                weatherDescEl.textContent = "Gagal sinkronisasi data cuaca.";
                weatherIconEl.textContent = "⚠️";
                weatherTempEl.textContent = "--°";
            }
        }, (error) => {
            weatherLocEl.textContent = "Akses Lokasi Diblokir";
            weatherDescEl.textContent = "Tap di sini untuk izinkan GPS dan coba lagi.";
            weatherIconEl.textContent = "📍";
            weatherTempEl.textContent = "--°";
            widgetEl.style.background = "linear-gradient(135deg, #FF416C 0%, #FF4B2B 100%)"; // Peringatan merah iOS
        });
    } else {
        weatherDescEl.textContent = "Perangkat tidak mendukung pelacakan lokasi.";
    }
}

// Panggil fitur cuaca secara otomatis saat aplikasi siap (beri delay agar animasi rendering app selesai dulu)
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        loadWeather();
    }, 1200);
});

/* ========================== END FITUR: CUACA / WEATHER ========================== */


/* ============================================================
 * FITUR: EDITOR & SHARE
 * SOURCE: 04-editor-share.js
 * ============================================================ */

function insertTimestamp() {
    const now = new Date();
    const timeString = `[${now.toLocaleDateString()} ${now.getHours()}:${now.getMinutes()}] `;
    document.execCommand('insertText', false, timeString);
}


function formatText(command, value = null) {
    // 1. Simpan posisi scroll modal saat ini biar gak lari
    const modalContent = document.querySelector('#record-modal .modal-content');
    const currentScrollTop = modalContent ? modalContent.scrollTop : 0;

    if (command === 'hiliteColor') {
        const currentColor = document.queryCommandValue('backColor');
        
        const hasColor = isHighlight(currentColor);

        if (hasColor) {
            if (!leaveHighlight()) document.execCommand('backColor', false, 'transparent');
            showToast('Stabilo Mati');
        } else {
            document.execCommand('backColor', false, '#fff2a8');
            showToast('Stabilo Aktif');
        }
    } else {
        document.execCommand(command, false, value);

        if (command === 'insertUnorderedList') {
            showToast(document.queryCommandState('insertUnorderedList') ? 'Checklist Aktif' : 'Checklist Mati');
        } else if (command === 'strikeThrough') {
            showToast(document.queryCommandState('strikeThrough') ? 'Coretan Aktif' : 'Coretan Mati');
        } else if (command === 'bold') {
            showToast(document.queryCommandState('bold') ? 'Tebal Aktif' : 'Tebal Mati');
        }
    }
    
    // 2. Kembalikan fokus tapi larang browser buat auto-scroll
    document.getElementById('rich-notes-editor').focus({ preventScroll: true });
    updateToolbarState();

    // 3. Paksa posisi scroll balik ke tempat lu liat tadi secara instan
    if (modalContent) {
        modalContent.scrollTop = currentScrollTop;
    }
}


// warna asli stabilo ATAU warna tampilannya (CSS)
function isHighlight(color) {
    return /255, 242, 168|255, 204, 0/.test(color || '');
}

// Kursor tanpa seleksi di dalam stabilo: pindahkan ke luar span supaya ketikan berikutnya polos
function leaveHighlight() {
    const sel = getSelection();
    if (!sel.rangeCount || !sel.isCollapsed) return false;
    const node = sel.anchorNode;
    const mark = (node.nodeType === 1 ? node : node.parentElement).closest('#rich-notes-editor [style*="background-color"]');
    if (!mark || !isHighlight(mark.style.backgroundColor)) return false;
    const rest = sel.getRangeAt(0).cloneRange();
    rest.setEndAfter(mark);
    const tail = rest.extractContents();
    const gap = document.createTextNode('\u200B');
    mark.after(gap);
    if (tail.textContent) gap.after(tail);
    sel.collapse(gap, 1);
    return true;
}

function updateToolbarState() {
    const buttons = document.querySelectorAll('.format-btn');
    
    buttons.forEach(btn => {
        const cmd = btn.getAttribute('data-cmd');
        const val = btn.getAttribute('data-val');
        let isActive = false;

        if (cmd === 'hiliteColor') {
            const bg = document.queryCommandValue('backColor');
            // Cek spesifik: Aktif HANYA jika ada warna dan BUKAN transparan/putih/null
            isActive = isHighlight(bg);
        } else if (val) {
            isActive = document.queryCommandValue(cmd) === val;
        } else {
            isActive = document.queryCommandState(cmd);
        }

        if (isActive) {
            btn.style.background = 'var(--primary-color)';
            btn.style.color = 'white';
            btn.style.borderColor = 'var(--primary-color)';
        } else {
            btn.style.background = 'transparent';
            btn.style.color = 'var(--text-color)';
            btn.style.borderColor = 'var(--border-color)';
        }
    });
}


let targetImageToDelete = null; // Variabel sementara

window.handleImageContextMenu = function(e) {
    if (e.target.tagName === 'IMG') {
        e.preventDefault();
        
        // --- SOLUSI KEYBOARD ---
        // Paksa editor kehilangan fokus agar keyboard menutup di HP
        document.getElementById('rich-notes-editor').blur(); 
        // -----------------------

        targetImageToDelete = e.target;
        targetImageToDelete.style.outline = "3px solid var(--accent-red)";
        targetImageToDelete.style.borderRadius = "12px";
        
        if (navigator.vibrate) navigator.vibrate(50);

        showConfirmDialog(
            "Hapus Foto?", 
            "Yakin ingin menghapus foto ini dari catatan?", 
            () => { 
                if (targetImageToDelete) {
                    targetImageToDelete.remove();
                    targetImageToDelete = null;
                    showToast("Foto dihapus");
                }
            }, 
            () => {
                if (targetImageToDelete) {
                    targetImageToDelete.style.outline = "none";
                    targetImageToDelete = null;
                }
            }, 
            "danger"
        );
    }
};


// Pastikan fungsi long press memanggil handleImageContextMenu
let touchTimer;
document.addEventListener('touchstart', (e) => {
    if (e.target.closest('#rich-notes-editor') && e.target.tagName === 'IMG') {
        touchTimer = setTimeout(() => {
            handleImageContextMenu(e);
        }, 600); 
    }
}, {passive: true});

document.addEventListener('touchend', () => {
    clearTimeout(touchTimer);
});


window.insertImageToNoteEditor = function(input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
        const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        const editor = document.getElementById('rich-notes-editor');
        editor.focus();
        const sel = getSelection();
        if (noteRange) { sel.removeAllRanges(); sel.addRange(noteRange); }
        document.execCommand('insertHTML', false, `<img src="${canvas.toDataURL('image/jpeg', 0.82)}" style="max-width:100%;border-radius:12px;display:block;margin:10px 0"><br>`);
        updateNoteCount();
    };
    img.onerror = () => { URL.revokeObjectURL(url); showToast('Foto tidak bisa dibaca'); };
    img.src = url;
};


// --- HELPER BARU: SHARE TO DRIVE / SYSTEM SHARE ---

// 1. Konversi Base64 ke File Object
function dataURLtoFile(dataurl, filename) {
    var arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)[1],
        bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

// 2. Fungsi Eksekusi Share (Tanpa Token)
async function shareContentToDrive(fileObj, title, text) {
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [fileObj] })) {
        try {
            await navigator.share({
                files: [fileObj],
                title: title,
                text: text
            });
            showToast("✅ Berhasil membuka menu Share");
        } catch (error) {
            console.log('Share dibatalkan atau error:', error);
            // Fallback jika user membatalkan atau browser tidak support penuh
            if(error.name !== 'AbortError') {
                 showToast("⚠️ Browser ini membatasi fitur Share file.");
                 // Download manual sebagai cadangan
                 const a = document.createElement('a');
                 a.href = URL.createObjectURL(fileObj);
                 a.download = fileObj.name;
                 a.click();
            }
        }
    } else {
        // Fallback untuk Desktop / Browser lama
        showToast("⬇️ Share tidak support, mengunduh file...");
        const a = document.createElement('a');
        a.href = URL.createObjectURL(fileObj);
        a.download = fileObj.name;
        a.click();
    }
}

/* ========================== END FITUR: EDITOR & SHARE ========================== */


/* ============================================================
 * FITUR: PETA — CASTRATION / PENANDA POHON
 * SOURCE: 05-map-castration.js
 * ============================================================ */

// --- PERBAIKAN FITUR PETA KASTRASI ---

function viewRecordMap(recordId) {
    const record = records.find(r => r.id === recordId);
    if (!record || !record.selectedTreeIds) {
        showToast("Data pohon tidak ditemukan.");
        return;
    }

    // Cari Peta berdasarkan referensi kebun di catatan
    const map = maps.find(m => m.gardenId === record.gardenIdReference);
    if (!map) {
        showCustomDialog("Peta Tidak Ada", "Peta untuk kebun ini tidak ditemukan.", null, "OK");
        return;
    }

    // 1. SET GLOBAL ACTIVE MAP (KUNCI AGAR BISA DIGESER/PANNING)
    // Tanpa baris ini, event listener di 'map-canvas-area' akan return false.
    activeMap = map; 

    // 2. Tutup modal preview agar tidak menghalangi
    closeModal('preview-modal');
    
    // 3. Sembunyikan semua menu konten utama
    ['dashboard-content', 'garden-list', 'fertilizer-list', 'record-list', 'gallery-view', 'finance-view', 'settings-view'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.style.display = 'none';
    });

    // 4. Tampilkan Area Peta
    document.getElementById('map-view').style.display = 'block';
    document.getElementById('map-menu-container').style.display = 'block';
    document.getElementById('map-canvas-area').style.display = 'block';
    
    // Aktifkan class editor agar kursor grab aktif
    document.body.classList.add('editor-active');

    // 5. SEMBUNYIKAN KONTROL PETA BAWAAN (Edit, Tambah, Select Mode, dll)
    const defaultControls = document.getElementById('default-map-controls');
    if(defaultControls) defaultControls.style.display = 'none';

    // 6. BUAT KONTROL KHUSUS KASTRASI (Zoom & Tutup Saja)
    let kastrasiControls = document.getElementById('kastrasi-map-controls');
    if (!kastrasiControls) {
        kastrasiControls = document.createElement('div');
        kastrasiControls.id = 'kastrasi-map-controls';
        // Style mirip tombol peta asli tapi khusus
        kastrasiControls.style.cssText = "position:fixed; top:20px; right:20px; z-index:999999; display:flex; flex-direction:column; gap:10px; align-items:flex-end;";
        document.body.appendChild(kastrasiControls);
    }
    
    // Isi tombol khusus (Zoom In, Zoom Out, Tutup Merah)
    kastrasiControls.innerHTML = `
    <div style="position: fixed; top: 15px; left: 0; right: 0; display: flex; justify-content: center; align-items: center; gap: 8px; padding: 0 15px; pointer-events: none;">
        <div style="display: flex; background: rgba(255, 255, 255, 0.95); padding: 4px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); backdrop-filter: blur(5px); pointer-events: auto; border: 1px solid rgba(0,0,0,0.05);">
            <button onclick="zoomMap(1.2)" style="width: 36px; height: 36px; background: none; border: none; font-size: 18px; color: #333; display: flex; align-items: center; justify-content: center;">＋</button>
            <div style="width: 1px; height: 20px; background: #ddd; margin: 8px 2px;"></div>
            <button onclick="zoomMap(0.8)" style="width: 36px; height: 36px; background: none; border: none; font-size: 18px; color: #333; display: flex; align-items: center; justify-content: center;">－</button>
        </div>
        <button onclick="closeRecordMapView('${recordId}')" style="pointer-events: auto; background: #FF3B30; color: white; border: none; padding: 0 15px; height: 44px; border-radius: 10px; font-weight: 600; font-size: 13px; display: flex; align-items: center; gap: 6px; box-shadow: 0 4px 12px rgba(255, 59, 48, 0.25);">
            <span style="font-size: 14px;">✕</span> Tutup Peta
        </button>
    </div>
`;
kastrasiControls.style.display = 'block';


    // 7. Render Peta & Pohon
    const mapViewport = document.getElementById('map-viewport');
    const mapInner = document.getElementById('map-inner');
    
    // Reset Zoom ke posisi default
    mapScale = 0.8; 
    mapTranslate = {x: 0, y: 0};
    mapViewport.style.transform = `translate(0px, 0px) scale(${mapScale})`;
    
    mapInner.innerHTML = '';
    
    map.trees.forEach(tree => {
        const isCastrated = record.selectedTreeIds.includes(tree.id);
        const el = document.createElement('div');
        
        // Render visual: Merah Besar (Kastrasi), Hijau Transparan (Normal)
        el.style.cssText = `
            position: absolute; left: ${tree.x}px; top: ${tree.y}px;
            width: 50px; height: 50px; border-radius: 50%;
            background: ${isCastrated ? '#FF3B30' : 'rgba(52,199,89,0.15)'};
            display: flex; align-items: center; justify-content: center;
            font-size: 22px;
            box-shadow: none; 
            border: ${isCastrated ? '4px solid #FF3B30' : '1px solid rgba(255,255,255,0.1)'};
            z-index: ${isCastrated ? 100 : 1};
            border: ${isCastrated ? '3px solid white' : '1px solid rgba(255,255,255,0.1)'};
            transform: scale(${isCastrated ? 1.2 : 0.8});
            pointer-events: none; /* Biar tidak mengganggu drag peta */
        `;
        
        el.innerHTML = isCastrated ? '✂️' : '🌳';
        mapInner.appendChild(el);
    });

    // Render teks juga agar peta lengkap (opsional, visual only)
    if(map.texts) {
        map.texts.forEach(t => {
            const el = document.createElement('div');
            el.innerText = t.content;
            el.style.cssText = `position:absolute; left:${t.x}px; top:${t.y}px; color:${t.color}; font-size:${t.fontSize}px; font-weight:bold; pointer-events:none; text-shadow:2px 2px 4px black;`;
            mapInner.appendChild(el);
        });
    }
}

function closeRecordMapView(recordId) {
    // 1. Matikan Active Map & Bersihkan State Editor
    activeMap = null; 
    document.body.classList.remove('editor-active');
    
    // 2. Sembunyikan Area Peta
    document.getElementById('map-canvas-area').style.display = 'none';
    document.getElementById('map-view').style.display = 'none';
    
    // 3. Hapus Kontrol Khusus Kastrasi
    const kastrasiControls = document.getElementById('kastrasi-map-controls');
    if(kastrasiControls) kastrasiControls.remove();

    // 4. Munculkan Kembali Kontrol Peta Bawaan (Reset State untuk Peta Biasa)
    const defaultControls = document.getElementById('default-map-controls');
    if(defaultControls) defaultControls.style.display = 'flex';
    
    // 5. KUNCI PERBAIKAN NAVIGASI (FIX BLANK SCREEN)
    // Jangan hanya memunculkan 'record-list', tapi panggil renderContent
    // agar sistem mengecek kita sedang di tab mana (Dashboard, Kebun, atau Catatan)
    // dan memunculkan halaman yang benar.
    if (typeof renderContent === 'function') {
        renderContent(currentRecordType || 'Dashboard');
    } else {
        // Fallback jika terjadi error
        document.getElementById('dashboard-content').style.display = 'block';
    }
    
    // 6. Buka kembali modal detail catatan (UX yang baik)
    if(recordId) {
        setTimeout(() => {
            previewRecord(recordId);
        }, 100);
    }
}

function closeRecordMapView(recordId) {
    // 1. Reset State Peta
    activeMap = null; 
    document.body.classList.remove('editor-active');
    
    // 2. Sembunyikan Area Peta & Container Peta Utama
    document.getElementById('map-canvas-area').style.display = 'none';
    document.getElementById('map-view').style.display = 'none'; // PENTING: Ini yang menutupi dashboard
    
    // 3. HAPUS KONTROL KASTRASI (FIX TOMBOL NYANGKUT)
    const kastrasiControls = document.getElementById('kastrasi-map-controls');
    if(kastrasiControls) {
        kastrasiControls.remove(); // Kita hapus dari DOM, bukan cuma hide
    }

    // 4. RESTORE KONTROL PETA BAWAAN (Agar normal saat buka menu Peta nanti)
    const defaultControls = document.getElementById('default-map-controls');
    if(defaultControls) defaultControls.style.display = 'flex';
    
    // 5. RESTORE TAMPILAN DASHBOARD (FIX DASHBOARD HILANG)
    // Kita paksa render ulang halaman terakhir yang dibuka.
    // Jika tidak ada history, paksa ke 'Dashboard'.
    const targetPage = currentRecordType && currentRecordType !== 'Peta' ? currentRecordType : 'Dashboard';
    
    // Panggil fungsi render utama aplikasi untuk menampilkan kembali div yang sesuai
    if (typeof renderContent === 'function') {
        renderContent(targetPage);
    } else {
        // Fallback manual jika renderContent error
        document.getElementById('dashboard-content').style.display = 'block';
        document.getElementById('app').style.display = 'block';
    }
    
    // 6. Buka kembali modal detail catatan (UX)
    if(recordId) {
        setTimeout(() => {
            const modal = document.getElementById('preview-modal');
            if(modal) {
                modal.style.display = 'flex';
                setTimeout(() => modal.classList.add('active'), 10);
                // Kita panggil previewRecord lagi untuk memastikan data fresh
                previewRecord(recordId);
            }
        }, 100);
    }
}



// --- LOGIKA SELEKSI POHON UNTUK KASTRASI ---
let isRecordSelectMode = false;
let tempRecordTreeIds = [];

function openTreeSelectorForRecord() {
    const gardenId = document.getElementById('garden-id-reference').value;
    
    // Validasi Kebun
    if (!gardenId) {
        showToast("Pilih nama Kebun terlebih dahulu di kolom paling atas!");
        return;
    }

    // Cari peta berdasarkan ID Kebun
    const map = maps.find(m => m.gardenId === gardenId);
    
    if (!map) {
        showCustomDialog("Peta Tidak Ditemukan", "Kebun ini belum memiliki peta. Silakan buat peta baru di menu 'Peta' terlebih dahulu.", null, "OK");
        return;
    }

    // Persiapkan Data Seleksi
    const currentIds = document.getElementById('selected-tree-ids').value;
    tempRecordTreeIds = currentIds ? JSON.parse(currentIds) : [];
    
    // Set Map Aktif
    activeMap = map;
    isRecordSelectMode = true; 
    
    // Sembunyikan Modal Record Sementara (Biar gak nutupin peta)
    document.getElementById('record-modal').style.display = 'none';
    
    // --- PERBAIKAN DISPLAY DISINI ---
    // 1. Sembunyikan konten lain di background (Dashboard, List, dll)
    ['dashboard-content', 'garden-list', 'fertilizer-list', 'record-list', 'gallery-view', 'finance-view', 'settings-view'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.style.display = 'none';
    });

    // 2. Tampilkan Container Utama Peta (#map-view) DULUAN
    document.getElementById('map-view').style.display = 'block'; 

    // 3. Di dalam map-view, sembunyikan menu list, tampilkan kanvas
    document.getElementById('map-menu-container').style.display = 'none';
    document.getElementById('map-canvas-area').style.display = 'block';
    // --------------------------------

    document.body.classList.add('editor-active');
    
    // Reset Zoom & Pan agar peta pas di tengah
    mapScale = 1; 
    mapTranslate = {x: 0, y: 0};
    const mapViewport = document.getElementById('map-viewport');
    const mapInner = document.getElementById('map-inner');
    
    if(mapViewport) mapViewport.style.transform = `translate(0px, 0px) scale(1)`;
    
    // Render Pohon Mode Seleksi
    if(mapInner) {
        mapInner.innerHTML = '';
        if (activeMap.trees) {
            activeMap.trees.forEach(t => renderTreeForSelection(t));
        }
    }

    // Tampilkan Floating Bar
    showSelectionFloatingBar();
}

function showSelectionFloatingBar() {
    // Buat UI Bar melayang
    let bar = document.getElementById('record-select-bar');
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'record-select-bar';
        bar.style.cssText = "position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:rgba(0,0,0,0.85); padding:10px 20px; border-radius:30px; display:flex; gap:15px; align-items:center; z-index:99999; backdrop-filter:blur(5px); box-shadow:0 10px 30px rgba(0,0,0,0.5);";
        document.body.appendChild(bar);
    }
    
    updateSelectionBarUI();
}

function updateSelectionBarUI() {
    const defaultControls = document.getElementById('default-map-controls');
    if(defaultControls) defaultControls.style.display = 'none';
    const bar = document.getElementById('record-select-bar');
    if(bar) {
        bar.innerHTML = `
            <span style="color:white; font-weight:bold;">${tempRecordTreeIds.length} Dipilih</span>
            <button onclick="confirmTreeSelection()" style="background:#34C759; border:none; color:white; padding:8px 16px; border-radius:20px; font-weight:bold; cursor:pointer;">✅ Selesai</button>
            <button onclick="cancelTreeSelection()" style="background:rgba(255,255,255,0.2); border:none; color:white; padding:8px 12px; border-radius:20px; font-size:12px; cursor:pointer;">Batal</button>
        `;
        bar.style.display = 'flex';
    }
}

// Render Pohon Khusus Mode Seleksi (Beda dengan renderTreeElement biasa)
function renderTreeForSelection(tree) {
    const mapInner = document.getElementById('map-inner');
    const el = document.createElement('div');
    const isSelected = tempRecordTreeIds.includes(tree.id);

    el.className = 'map-tree-select';
    el.style.cssText = `
        position: absolute; left: ${tree.x}px; top: ${tree.y}px;
        width: 48px; height: 48px; border-radius: 50%;
        background: ${isSelected ? '#FF3B30' : 'rgba(52,199,89,0.5)'};
        border: ${isSelected ? '3px solid white' : 'none'};
        box-shadow: ${isSelected ? '0 0 15px rgba(255, 59, 48, 0.8)' : 'none'};
        display: flex; align-items: center; justify-content: center;
        font-size: 20px; cursor: pointer; user-select: none;
        transform: scale(${isSelected ? 1.2 : 1});
        transition: all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    `;
    
    el.innerHTML = isSelected ? '✂️' : '🌳';

    // Click Event: Toggle Seleksi
    el.onclick = (e) => {
        e.stopPropagation();
        const idx = tempRecordTreeIds.indexOf(tree.id);
        if (idx > -1) {
            tempRecordTreeIds.splice(idx, 1); // Unselect
            el.style.background = 'rgba(52,199,89,0.5)';
            el.style.border = 'none';
            el.style.transform = 'scale(1)';
            el.innerHTML = '🌳';
            el.style.boxShadow = 'none';
        } else {
            tempRecordTreeIds.push(tree.id); // Select
            el.style.background = '#FF3B30';
            el.style.border = '3px solid white';
            el.style.transform = 'scale(1.2)';
            el.innerHTML = '✂️';
            el.style.boxShadow = '0 0 15px rgba(255, 59, 48, 0.8)';
        }
        updateSelectionBarUI();
    };

    mapInner.appendChild(el);
}

function confirmTreeSelection() {
    // Simpan ke Hidden Input Form
    document.getElementById('selected-tree-ids').value = JSON.stringify(tempRecordTreeIds);
    
    // Update Teks di Form
    const countLabel = document.getElementById('tree-selection-count');
    if(countLabel) countLabel.innerText = `${tempRecordTreeIds.length} Pohon Dipilih`;
    
    closeSelectionMode();
}

function cancelTreeSelection() {
    closeSelectionMode();
}

function closeSelectionMode() {
    isRecordSelectMode = false;
    
    // --- PERBAIKAN DISPLAY DISINI ---
    // 1. Sembunyikan Area Kanvas
    document.getElementById('map-canvas-area').style.display = 'none';
    
    // 2. Sembunyikan Container Utama Peta (#map-view) juga
    document.getElementById('map-view').style.display = 'none';
    
    // 3. Kembalikan Menu List Peta (untuk jaga-jaga saat buka menu Peta nanti)
    document.getElementById('map-menu-container').style.display = 'block';
    // --------------------------------

    document.body.classList.remove('editor-active');
    
    const bar = document.getElementById('record-select-bar');
    if(bar) bar.style.display = 'none';
    
    // Tampilkan kembali Modal Record
    const recordModal = document.getElementById('record-modal');
    recordModal.style.display = 'flex';
    
    // Render ulang konten di belakang modal (misal: Daftar Catatan) agar tidak blank hitam
    // Cek variabel global currentRecordType
    if (typeof currentRecordType !== 'undefined' && currentRecordType) {
        // Kita panggil renderContent secara manual tapi jangan reset modal
        // Cukup tampilkan div backgroundnya saja
        const bgIdMap = {
            'Dashboard': 'dashboard-content',
            'Daftar Kebun': 'garden-list',
            'Daftar Catatan': 'record-list',
            'Daftar Pupuk': 'fertilizer-list',
            'Daftar Racun': 'poison-list',
            'Keuangan': 'finance-view',
            'Galeri Tanaman': 'gallery-view'
        };
        const bgId = bgIdMap[currentRecordType];
        if(bgId && document.getElementById(bgId)) {
            document.getElementById(bgId).style.display = 'block';
        }
    }
}

/* ========================== END FITUR: PETA — CASTRATION / PENANDA POHON ========================== */


/*///////////////////////FITUR ARCHIVE POISON & FERTILIZER*/////////////////
function toggleArchivePoison(id) {
    const p = poison.find(x => x.id === id);
    if (!p) return;

    p.isArchived = !p.isArchived;
    savePoison(); // Pastikan lu punya fungsi savePoison() yang simpan ke dbHelper/localStorage
    
    // Cek tab mana yang lagi aktif buat refresh UI
    const isArchivedTab = document.querySelector('#view-archived-btn')?.classList.contains('active') || false;
    renderPoisonList(p.isArchived ? false : true); 
    
    showToast(p.isArchived ? 'Racun diarsipkan.' : 'Racun dipulihkan.');
}


function toggleArchiveFertilizer(id) {
    const f = fertilizers.find(x => x.id === id);
    if (!f) return;

    // Toggle status arsip (true/false)
    f.isArchived = !f.isArchived;
    
    saveFertilizers();
    
    // Refresh tampilan sesuai tab yang sedang aktif
    if (document.getElementById('view-archived-btn').classList.contains('active')) {
        renderFertilizerList(true); // Render list arsip
    } else {
        renderFertilizerList(false); // Render list aktif
    }

    const msg = f.isArchived ? 'Pupuk diarsipkan (Sembunyi).' : 'Pupuk dikembalikan ke Stok Aktif.';
    showToast(msg);
}



function toggleFertilizerMode() {
    const mode = document.getElementById('pupuk-input-mode').value;
    const mainContainer = document.getElementById('fertilizer-main-inputs');
    const detailInputs = document.getElementById('pupuk-detail-inputs');
    const displayField = document.getElementById('pupuk-total-display');
    const manualInput = document.getElementById('pupuk-total-input-manual');
    
    // Target input yang bikin masalah
    const doseInput = document.getElementById('pupuk-dose');
    const qtyInput = document.getElementById('pupuk-quantity');

    if (!mode) {
        if (mainContainer) mainContainer.style.display = 'none';
        return;
    }

    if (mainContainer) mainContainer.style.display = 'block';

    if (mode === 'quick') {
        if (detailInputs) detailInputs.style.display = 'none';
        if (displayField) displayField.style.display = 'none';
        if (manualInput) {
            manualInput.style.display = 'block';
            manualInput.required = true;
        }
        
        // MATIKAN REQUIRED (Biar bisa simpan walau kosong)
        if (doseInput) doseInput.required = false;
        if (qtyInput) qtyInput.required = false;

    } else if (mode === 'detail') {
        if (detailInputs) detailInputs.style.display = 'block';
        if (displayField) displayField.style.display = 'block';
        if (manualInput) {
            manualInput.style.display = 'none';
            manualInput.required = false;
        }

        // HIDUPKAN REQUIRED (Karena menu detail wajib isi ini)
        if (doseInput) doseInput.required = true;
        if (qtyInput) qtyInput.required = true;
        
        if (typeof calculatePupukTotal === 'function') calculatePupukTotal(); 
    }
}

function syncQuickTotal() {
    const val = document.getElementById('pupuk-total-input-manual').value;
    document.getElementById('pupuk-total-value').value = val;
}
///////////////////////*END FITUR ARCHIVE POISON AND FERTILIZER*/////////////////////////////


/* ============================================================
 * FITUR: KEUANGAN
 * SOURCE: 06-finance.js
 * ============================================================ */
function formatFinanceCurrency(el) {
    let val = el.value.replace(/[^0-9]/g, '');
    if (!val) {
        document.getElementById('finance-price-value').value = 0;
        el.value = '';
        return;
    }
    const numVal = parseInt(val, 10);
    document.getElementById('finance-price-value').value = numVal;
    el.value = numVal.toLocaleString('id-ID');
}

function openFinanceModal(id) {
    document.getElementById('finance-form').reset();
    document.getElementById('finance-id').value = '';
    document.getElementById('finance-price-value').value = 0;
    document.getElementById('finance-type').value = 'pengeluaran'; // Default pengeluaran
    document.getElementById('finance-modal-title').textContent = 'Catat Transaksi';
    document.getElementById('finance-date').valueAsDate = new Date();

    if (id) {
        const item = finances.find(f => f.id === id);
        if (item) {
            document.getElementById('finance-modal-title').textContent = 'Edit Transaksi';
            document.getElementById('finance-id').value = item.id;
            document.getElementById('finance-type').value = item.type || 'pengeluaran'; // Fallback buat data lama
            document.getElementById('finance-name').value = item.name;
            document.getElementById('finance-date').value = item.date;
            document.getElementById('finance-price-value').value = item.price;
            document.getElementById('finance-price-display').value = parseInt(item.price).toLocaleString('id-ID');
            document.getElementById('finance-notes').value = item.notes || '';
        }
    }
    openModal('finance-modal');
}

function handleFinanceSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('finance-id').value || Date.now().toString();
    const type = document.getElementById('finance-type').value; 
    const name = document.getElementById('finance-name').value.trim();
    const date = document.getElementById('finance-date').value;
    const price = parseInt(document.getElementById('finance-price-value').value) || 0;
    const notes = document.getElementById('finance-notes').value.trim();

    // Pastikan terikat pada buku yang sedang terbuka
    if (!currentFinanceBookId) {
        showToast("Error: Tidak ada buku yang dipilih.");
        return;
    }

    const newItem = { id, bookId: currentFinanceBookId, type, name, date, price, notes };
    const idx = finances.findIndex(f => f.id === id);
    
    if (idx > -1) finances[idx] = newItem;
    else finances.unshift(newItem);

    saveFinances();
    // Update data buku untuk trigger render ulang saldo di depan
    saveFinanceBooks(); 
    closeModal('finance-modal');
    renderFinanceList();
    showToast('Data tersimpan');
}


function renderFinanceList() {
    const container = document.getElementById('finance-list-container');
    if(!container) return;
    container.innerHTML = '';

    // FILTER KHUSUS BUKU INI SAJA
    let filtered = finances.filter(f => f.bookId === currentFinanceBookId);
    
    const now = new Date();
    let labelText = "Semua Waktu";

    if (currentFinanceFilter === 'week') {
        const d = new Date();
        const monday = new Date(d.setDate(d.getDate() - d.getDay() + (d.getDay() === 0 ? -6 : 1)));
        monday.setHours(0,0,0,0);
        filtered = filtered.filter(f => new Date(f.date) >= monday);
        labelText = "Minggu Ini";
    } else if (currentFinanceFilter === 'month') {
        filtered = filtered.filter(f => {
            const d = new Date(f.date);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
        labelText = "Bulan Ini";
    } else if (currentFinanceFilter === 'year') {
        filtered = filtered.filter(f => new Date(f.date).getFullYear() === now.getFullYear());
        labelText = "Tahun Ini";
    } else if (currentFinanceFilter === 'custom') {
        const start = document.getElementById('filter-start-date').value;
        const end = document.getElementById('filter-end-date').value;
        if(start && end) {
            filtered = filtered.filter(f => f.date >= start && f.date <= end);
            labelText = "Periode Kustom";
        }
    }

    filtered.sort((a,b) => new Date(b.date) - new Date(a.date));
    
    // Perhitungan Total
    const totalPemasukan = filtered.filter(f => f.type === 'pemasukan').reduce((sum, item) => sum + (parseInt(item.price)||0), 0);
    const totalPengeluaran = filtered.filter(f => f.type !== 'pemasukan').reduce((sum, item) => sum + (parseInt(item.price)||0), 0);
    const saldoAkhir = totalPemasukan - totalPengeluaran;
    
    // Update UI Card Saldo
    document.getElementById('finance-income-display').textContent = `Rp ${totalPemasukan.toLocaleString('id-ID')}`;
    document.getElementById('finance-expense-display').textContent = `Rp ${totalPengeluaran.toLocaleString('id-ID')}`;
    document.getElementById('finance-total-display').textContent = `Rp ${saldoAkhir.toLocaleString('id-ID')}`;
    document.getElementById('finance-filter-label').textContent = labelText;

    if (filtered.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:50px; color:#8e8e93; font-weight:500;">
            <div style="font-size:50px; margin-bottom:10px;">🍃</div>
            Tidak ada transaksi di periode ini
        </div>`;
        return;
    }

    filtered.forEach((item, index) => {
        const isIncome = item.type === 'pemasukan';
        const colorVal = isIncome ? 'var(--accent-green)' : 'var(--accent-red)';
        const iconVal = isIncome ? '📈' : '🛒';
        const signVal = isIncome ? '+' : '-';

        const div = document.createElement('div');
        div.className = 'finance-item-card item-animate';
        div.style.animationDelay = `${index * 0.05}s`;
        
        div.onclick = () => showFinanceDetail(item.id);
        div.innerHTML = `
            <div style="display:flex; align-items:center; gap:12px;">
                <div class="icon-box">${iconVal}</div>
                <div>
                    <div style="font-weight:700; color:var(--text-color);">${item.name}</div>
                    <div style="font-size:11px; color:var(--secondary-text-color);">${item.date}</div>
                </div>
            </div>
            <div class="price-text" style="color:${colorVal};">${signVal} Rp ${parseInt(item.price).toLocaleString('id-ID')}</div>
        `;
        container.appendChild(div);
    });
}


function setFinanceFilter(filter, btn) {
    currentFinanceFilter = filter;
    const chips = document.querySelectorAll('#finance-view .ios-chip');
    chips.forEach(chip => chip.classList.remove('active'));
    if (btn) {
        btn.classList.add('active');
    }
    const customArea = document.getElementById('custom-date-filter');
    if (customArea) customArea.style.display = 'none';
    renderFinanceList();
}

function openCustomDateFilter(e) {
    const chips = document.querySelectorAll('#finance-view .ios-chip');
    chips.forEach(chip => chip.classList.remove('active'));
    e.currentTarget.classList.add('active');

    const customArea = document.getElementById('custom-date-filter');
    if (customArea) {
        customArea.style.display = 'block';
        customArea.style.animation = 'popupUp 0.5s ease-out';
    }
}


function applyCustomFilter() {
    const start = document.getElementById('filter-start-date').value;
    const end = document.getElementById('filter-end-date').value;
    if(!start || !end) {
        showToast('Pilih tanggal mulai dan akhir');
        return;
    }
    currentFinanceFilter = 'custom';
    renderFinanceList();
}

function showFinanceDetail(id) {
    const item = finances.find(f => f.id === id);
    if (!item) return;

    const content = document.getElementById('preview-content');
    const detailContainer = document.getElementById('garden-detail-content');
    if(detailContainer) detailContainer.style.display = 'none';
    
    const isIncome = item.type === 'pemasukan';
    const typeLabel = isIncome ? '📈 Pemasukan' : '📉 Pengeluaran';
    const colorVal = isIncome ? 'var(--accent-green)' : 'var(--accent-red)';
    const signVal = isIncome ? '+' : '-';

    content.style.display = 'block';
    document.getElementById('preview-title').textContent = "Detail Transaksi";

    content.innerHTML = `
        <div class="detail-group" style="background: var(--secondary-bg); border-radius: 12px; padding: 15px;">
            <div class="detail-row" style="margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center;">
                <span class="detail-label" style="opacity: 0.7; font-size: 13px;">Jenis</span>
                <span class="detail-value" style="font-weight:bold; color:${colorVal}; background: rgba(255,255,255,0.05); padding: 4px 10px; border-radius: 8px;">${typeLabel}</span>
            </div>
            <div class="detail-row" style="margin-bottom: 12px; display: flex; justify-content: space-between;">
                <span class="detail-label" style="opacity: 0.7; font-size: 13px;">Keperluan</span>
                <span class="detail-value" style="font-weight:600; text-align: right;">${item.name}</span>
            </div>
            <div class="detail-row" style="margin-bottom: 12px; display: flex; justify-content: space-between;">
                <span class="detail-label" style="opacity: 0.7; font-size: 13px;">Tanggal</span>
                <span class="detail-value">${item.date}</span>
            </div>
            <div class="detail-row" style="margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 15px;">
                <span class="detail-label" style="opacity: 0.7; font-size: 13px;">Nominal</span>
                <span class="detail-value" style="color:${colorVal}; font-weight:800; font-size:18px;">${signVal} Rp ${parseInt(item.price).toLocaleString('id-ID')}</span>
            </div>
            
            <div style="margin-top: 5px;">
                <div style="font-size: 11px; font-weight: 700; color: var(--primary-color); text-transform: uppercase; margin-bottom: 8px; letter-spacing: 0.5px;">📝 Catatan:</div>
                <div style="background: rgba(0,0,0,0.2); padding: 12px; border-radius: 8px; font-size: 14px; line-height: 1.6; color: var(--text-color); white-space: pre-wrap; min-height: 50px; border-left: 3px solid var(--primary-color);">
                    ${item.notes && item.notes.trim() !== "" ? item.notes : '<span style="opacity:0.4; font-style:italic;">Tidak ada catatan tambahan</span>'}
                </div>
            </div>
        </div>

        <div class="form-actions" style="margin-top: 20px; display: flex; gap: 10px;">
            <button class="primary-action" style="flex: 1;" onclick="openFinanceModal('${item.id}'); closeModal('preview-modal');">✏️ Edit</button>
            <button class="danger-btn" style="flex: 1;" onclick="deleteFinance('${item.id}')">🗑️ Hapus</button>
        </div>
        <button type="button" class="cancel-btn" style="width: 100%; margin-top: 10px;" onclick="closeModal('preview-modal')">Tutup</button>
    `;
    document.getElementById('preview-modal').classList.remove('is-note'); openModal('preview-modal');
}


function deleteFinance(id) {
    showConfirmDialog('Hapus Data', 'Yakin ingin menghapus catatan ini?', () => {
        finances = finances.filter(f => f.id !== id);
        saveFinances();
        closeModal('preview-modal');
        renderFinanceList();
        showToast('Data dihapus');
    }, null, 'danger');
}

/* ========================== END FITUR: KEUANGAN ========================== */


/* ============================================================
 * FITUR: PETA — EDIT & SELECTION
 * SOURCE: 07-map-edit-selection.js
 * ============================================================ */

async function openEditTreeModal(tree, el) {
    if (!activeMap) { showCustomDialog('Error', 'Buka peta dulu.'); return; }
    
    // Gunakan tanggal yang sudah ada, atau default hari ini jika belum ada
    const currentDate = tree.datePlanted || new Date().toISOString().split('T')[0];

    const fields = `
        <div class="form-group">
            <label>Nama Pohon</label>
            <input id="sheet-tree-name" value="${tree.name || ''}" placeholder="Contoh: Durian Musang King">
        </div>
        <div class="form-group">
            <label>Tanggal Tanam</label>
            <input type="date" id="sheet-tree-date" value="${currentDate}">
        </div>
        <div class="form-group">
            <label>Deskripsi (opsional)</label>
            <textarea id="sheet-tree-desc" rows="3">${tree.desc || ''}</textarea>
        </div>
    `;

    const res = await showInputSheet('Edit Data Pohon', fields);
    if (!res) return;

    const name = res['sheet-tree-name'] && res['sheet-tree-name'].trim();
    const datePlanted = res['sheet-tree-date'];
    const desc = res['sheet-tree-desc'] || '';

    if (!name) { showNotify('Nama pohon tidak boleh kosong'); return; }

    // --- PROSES UPDATE (Bukan Create) ---
    // Update data pada objek tree yang asli
    tree.name = name;
    tree.datePlanted = datePlanted;
    tree.desc = desc;

    // Simpan ke database/localStorage
    saveMaps();

    // Update tampilan label di peta secara langsung tanpa render ulang semua
    if (el) {
        const label = el.querySelector('div');
        if (label) label.textContent = name;
    }

    showNotify('Data pohon berhasil diperbarui! 🌱');
    
    // Tutup dialog detail jika sedang terbuka agar info terbaru muncul saat diklik lagi
    const backdrop = document.querySelector('.custom-dialog-backdrop');
    if(backdrop) backdrop.remove();
}



let isTextLocked = false; // Variabel bantuan sementara di dialog

function toggleTextLock() {
    isTextLocked = !isTextLocked;
    const btn = document.getElementById('btn-lock-text');
    
    // Update visual tombol
    btn.innerText = isTextLocked ? "🔒" : "🔓";
    btn.style.opacity = isTextLocked ? "1" : "0.5";

    // Munculkan toast sesuai status
    if (isTextLocked) {
        showToast("Posisi Terkunci 🔒");
    } else {
        showToast("Kunci Dibuka 🔓");
    }
}


function showCustomConfirm(message, onConfirm, isAlert = false) {
    const overlay = document.getElementById('confirm-dialog-overlay');
    const msgEl = document.getElementById('confirm-message');
    const btnOk = document.getElementById('btn-confirm-ok');
    const btnCancel = document.getElementById('btn-confirm-cancel');

    msgEl.innerText = message;
    overlay.style.display = 'flex';

    // Jika cuma Alert (peringatan), sembunyikan tombol Batal
    btnCancel.style.display = isAlert ? 'none' : 'block';

    btnOk.onclick = () => {
        overlay.style.display = 'none';
        if (onConfirm) onConfirm();
    };
}

function closeCustomConfirm() {
    document.getElementById('confirm-dialog-overlay').style.display = 'none';
}


function setDialogColor(hex) {
    document.getElementById('dialog-color-input').value = hex;
    
    // Kasih feedback visual dikit biar tau warna mana yang aktif
    const presets = document.querySelectorAll('[onclick^="setDialogColor"]');
    presets.forEach(p => p.style.outline = "none");
    event.target.style.outline = "2px solid #4f46e5";
}

function addNewText() {
    window.currentEditingId = null; // WAJIB: biar dianggap teks baru
    isTextLocked = false; 
    document.getElementById('dialog-text-input').value = "";
    document.getElementById('text-dialog-overlay').style.display = 'flex';
}


function confirmTextDialog() {
    // 1. Pastikan objek texts ada di activeMap biar gak error 'find'
    if (!activeMap.texts) {
        activeMap.texts = [];
    }

    const content = document.getElementById('dialog-text-input').value;
    const color = document.getElementById('dialog-color-input').value;
    const size = document.getElementById('dialog-size-input').value;

    if (!content) {
        showToast("Teks tidak boleh kosong!");
        return;
    }

    // 2. Cari data berdasarkan ID yang di-set saat klik (window.currentEditingId)
    let textObj = activeMap.texts.find(t => t.id === window.currentEditingId);

    if (textObj) {
        // MODE EDIT
        textObj.content = content;
        textObj.color = color;
        textObj.fontSize = parseInt(size);
        textObj.locked = isTextLocked;
    } else {
        // MODE TAMBAH BARU
        const newText = {
            id: 'text_' + Date.now(),
            content: content,
            color: color,
            fontSize: parseInt(size),
            x: 150, // Muncul di koordinat awal
            y: 150,
            locked: isTextLocked
        };
        activeMap.texts.push(newText);
    }

    // 3. Simpan ke IndexedDB lewat fungsi bawaan lu
    saveMaps(); 
    
    // 4. Refresh tampilan: Hapus semua div teks lama dan render ulang dari data terbaru
    document.querySelectorAll('.text-element').forEach(el => el.remove());
    activeMap.texts.forEach(t => renderTextElement(t));

    closeTextDialog();
    showToast("Teks disimpan!");
}


// 3. Fungsi Hapus (Dipanggil dari tombol Hapus di Dialog)
function deleteTextAction() {
    if (!window.currentEditingId) return;
    
    showCustomConfirm("Hapus teks ini secara permanen?", () => {
        activeMap.texts = activeMap.texts.filter(x => x.id !== window.currentEditingId);
        const el = document.getElementById(window.currentEditingId);
        if (el) el.remove();
        
        if (typeof saveMaps === 'function') saveMaps();
        closeTextDialog();
        showToast("Teks dihapus!");
    });
}

// 4. Fungsi Menutup Dialog
function closeTextDialog() {
    document.getElementById('text-dialog-overlay').style.display = 'none';
    window.currentEditingId = null;
}

// 5. Fungsi Render Elemen (Menampilkan di Peta)
function renderTextElement(t) {
    const canvas = document.getElementById('map-inner') || document.getElementById('map-canvas-area');
    if (!canvas) return;

    const el = document.createElement('div');
    el.id = t.id;
    el.classList.add('text-element'); // <--- TAMBAHKAN INI COY
    el.innerText = t.content;
    
    // ... sisa kode style lu tetap sama ...

    
    Object.assign(el.style, {
        position: 'absolute',
        left: t.x + 'px',
        top: t.y + 'px',
        color: t.color || '#ffffff',
        fontSize: (t.fontSize || 25) + 'px',
        fontWeight: 'bold',
        textShadow: '3px 3px 6px rgba(0,0,0,0.9)',
        zIndex: '1000',
        cursor: t.locked ? 'default' : 'move', // Cursor berubah kalau lock
        touchAction: 'none',
        whiteSpace: 'nowrap',
        padding: '10px',
        opacity: t.locked ? '0.8' : '1' // Kasih visual dikit kalau lock
    });

    let isMoving = false;
    let hasMoved = false;

    el.onpointerdown = (e) => {
        if (t.locked) return; // JIKA LOCK, BERHENTI DI SINI
        isMoving = true;
        hasMoved = false;
        el.setPointerCapture(e.pointerId);
        e.stopPropagation();
    };

    el.onpointermove = (e) => {
        if (!isMoving) return;
        hasMoved = true;
        let s = window.mapScale || 1;
        t.x += e.movementX / s;
        t.y += e.movementY / s;
        el.style.left = t.x + 'px';
        el.style.top = t.y + 'px';
    };

    el.onpointerup = () => {
        isMoving = false;
        if (typeof saveMaps === 'function') saveMaps();
    };

    el.onclick = (e) => {
        if (hasMoved) return; 
        e.stopPropagation();
        window.currentEditingId = t.id; 
        
        // Load data ke dialog
        document.getElementById('dialog-text-input').value = t.content;
        document.getElementById('dialog-color-input').value = t.color || '#ffffff';
        document.getElementById('dialog-size-input').value = t.fontSize || 25;
        
        // Load status lock ke dialog
        isTextLocked = t.locked || false;
        const btn = document.getElementById('btn-lock-text');
        btn.innerText = isTextLocked ? "🔒" : "🔓";
        
        document.getElementById('btn-delete-text').style.display = 'block';
        document.getElementById('text-dialog-overlay').style.display = 'flex';
    };

    canvas.appendChild(el);
}


function lockSelectedTrees() {
    if (selectedTrees.length === 0) return;

    // 1. Logika Pintar: 
    // Jika ada salah satu pohon terpilih yang posisinya terbuka (tidak dikunci), maka aksi ini akan MENGUNCI semua.
    // Jika semua pohon terpilih sudah terkunci, maka aksi ini akan MEMBUKA KUNCI semua.
    
    // Ambil object pohon asli dari activeMap berdasarkan ID yang dipilih
    const targetTrees = activeMap.trees.filter(t => selectedTrees.includes(t.id));
    
    // Cek apakah ada yang belum dikunci?
    const shouldLock = targetTrees.some(t => !t.isLocked);

    // 2. Update Status Data
    targetTrees.forEach(t => {
        t.isLocked = shouldLock;
    });
    
    // Simpan ke database
    saveMaps();

    // 3. Update Visual (Render Ulang Element)
    // Kita harus menghapus dan membuat ulang elemen agar event drag-nya dimatikan/dinyalakan
    targetTrees.forEach(t => {
        const oldEl = document.querySelector(`.map-tree[data-id="${t.id}"]`);
        if (oldEl) oldEl.remove(); // Hapus elemen lama
        renderTreeElement(t);      // Render ulang dengan status baru
    });

    // 4. Feedback & Reset
    const statusMsg = shouldLock ? "Dikunci 🔒" : "Terbuka 🔓";
    showToast(`${targetTrees.length} Pohon Berhasil ${statusMsg}`);
    
    // Keluar dari mode multiple select setelah aksi selesai
    cancelMultiSelect();
}


let isMultiSelectMode = false;
let selectedTrees = [];

function toggleMultiSelect() {
    isMultiSelectMode = !isMultiSelectMode;
    const btn = document.getElementById('btn-select-mode');
    const bar = document.getElementById('multi-select-bar');

    if(isMultiSelectMode) {
        // Reset data setiap kali mode baru diaktifkan
        selectedTrees = []; 
        document.getElementById('select-count').textContent = "0 Terpilih";
        
        btn.style.background = "#007AFF";
        btn.style.color = "#fff";
        bar.style.display = 'flex';
        showToast("Mode Pilih Aktif");
    } else {
        cancelMultiSelect();
    }
}

function cancelMultiSelect() {
    isMultiSelectMode = false;
    // KUNCI PERBAIKAN: Reset array jadi kosong
    selectedTrees = []; 
    
    // Update tampilan teks jadi 0
    const selectCountEl = document.getElementById('select-count');
    if(selectCountEl) selectCountEl.textContent = "0 Terpilih";

    const btn = document.getElementById('btn-select-mode');
    if(btn) {
        btn.style.background = "";
        btn.style.color = "";
    }
    
    const bar = document.getElementById('multi-select-bar');
    if(bar) bar.style.display = 'none';
    
    // Hilangkan semua garis biru (outline) di pohon
    document.querySelectorAll('.map-tree').forEach(el => {
        el.style.outline = "none";
        el.style.transform = "scale(1)";
    });
}

function handleTreeClick(treeId, element) {
    if (!isMultiSelectMode) return;
    const index = selectedTrees.indexOf(treeId);
    if (index === -1) {
        selectedTrees.push(treeId);
        element.style.outline = "4px solid #007AFF";
        element.style.transform = "scale(1.1)";
    } else {
        selectedTrees.splice(index, 1);
        element.style.outline = "none";
        element.style.transform = "scale(1)";
    }
    document.getElementById('select-count').textContent = selectedTrees.length + " Terpilih";
}

function copySelectedTrees() {
    if (selectedTrees.length === 0) return;
    const groupId = "group_" + Date.now();
    selectedTrees.forEach(id => {
        const t = activeMap.trees.find(x => x.id === id);
        if(t) {
            const copy = JSON.parse(JSON.stringify(t));
            copy.id = Date.now().toString() + Math.random();
            copy.groupId = groupId;
            copy.x += 50;
            copy.y += 50;
            copy.isLocked = false;
            activeMap.trees.push(copy);
            renderTreeElement(copy);
        }
    });
    saveMaps();
    showToast("Copy Berhasil! Pohon kini tertaut.");
    cancelMultiSelect();
}

function deleteSelectedTrees() {
    if (selectedTrees.length === 0) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.style.cssText = "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.7); display:flex; align-items:center; justify-content:center; z-index:2000; backdrop-filter:blur(4px);";

    const dialog = document.createElement('div');
    dialog.style.cssText = "background:#1c1c1e; width:90%; max-width:320px; padding:25px; border-radius:20px; text-align:center; color:white; box-shadow:0 20px 40px rgba(0,0,0,0.5); border:1px solid rgba(255,255,255,0.1);";
    
    dialog.innerHTML = `
        <div style="font-size: 40px; margin-bottom: 10px;">⚠️</div>
        <h3 style="margin:0 0 10px 0; font-size:20px;">Hapus Pohon?</h3>
        <p style="color: rgba(255,255,255,0.6); margin-bottom: 25px; font-size:14px; line-height:1.5;">
            Yakin mau menghapus <b>${selectedTrees.length}</b> pohon yang dipilih? Data tidak bisa dikembalikan.
        </p>
    `;

    const btnHapus = document.createElement('button');
    btnHapus.textContent = "Ya, Hapus Semua";
    btnHapus.style.cssText = "width:100%; background:#FF3B30; color:white; border:none; padding:14px; border-radius:12px; font-weight:bold; font-size:16px; margin-bottom:10px; cursor:pointer;";
    btnHapus.onclick = () => {
        activeMap.trees = activeMap.trees.filter(t => !selectedTrees.includes(t.id));
        selectedTrees.forEach(id => {
            const el = document.querySelector(`.map-tree[data-id="${id}"]`);
            if (el) el.remove();
        });
        saveMaps();
        showToast(`${selectedTrees.length} pohon dihapus.`);
        cancelMultiSelect();
        backdrop.remove();
    };

    const btnBatal = document.createElement('button');
    btnBatal.textContent = "Batal";
    btnBatal.style.cssText = "width:100%; background:rgba(255,255,255,0.1); color:white; border:none; padding:14px; border-radius:12px; font-size:16px; cursor:pointer;";
    btnBatal.onclick = () => {
        backdrop.remove();
    };

    dialog.appendChild(btnHapus);
    dialog.appendChild(btnBatal);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);
}


async function exportMapToImage() {
    const mapCanvasArea = document.getElementById('map-canvas-area');
    const mapInner = document.getElementById('map-inner');

    if (!mapCanvasArea || !mapInner) return showToast("Gagal menemukan area peta");

    showToast("📸 Memproses gambar HD...");

    const rect = mapCanvasArea.getBoundingClientRect();
    const stage = document.createElement('div');
    stage.style.cssText = `position:fixed; left:0; top:0; width:${rect.width}px; height:${rect.height}px; overflow:hidden; z-index:-9999; background-color:#086f3e;`;

    const clone = mapInner.cloneNode(true);
    clone.style.transform = `translate(${mapTranslate.x}px, ${mapTranslate.y}px) scale(${mapScale})`;
    clone.style.transformOrigin = '0 0';
    
    stage.appendChild(clone);
    document.body.appendChild(stage);

    try {
        const canvas = await html2canvas(stage, {
            useCORS: true,
            scale: 2, 
            backgroundColor: "#086f3e",
            logging: false,
            width: rect.width,
            height: rect.height,
        });

        // --- MODERNISASI SHARE ---
        const mapName = (typeof activeMap !== 'undefined' && activeMap.title) ? activeMap.title : 'Kebun';
        const now = new Date();
        const timeStr = `${now.getHours()}${now.getMinutes()}`;
        const fileName = `Peta_${mapName}_${timeStr}.png`;

        // Ubah canvas ke Blob lalu ke File
        canvas.toBlob(async (blob) => {
            const file = new File([blob], fileName, { type: "image/png" });
            
            await shareContentToDrive(file, "Export Peta", `Peta Kebun: ${mapName}`);
            
            // Hapus wadah sementara
            document.body.removeChild(stage);
        }, 'image/png');

    } catch (err) {
        console.error(err);
        showToast("❌ Gagal: " + err.message);
        document.body.removeChild(stage);
    }
}

/* ========================== END FITUR: PETA — EDIT & SELECTION ========================== */


/* ============================================================
 * FITUR: NOTIFIKASI
 * SOURCE: 08-notifications.js
 * ============================================================ */

async function initNotifServiceWorker() {
    if ('serviceWorker' in navigator) {
        try {
            await navigator.serviceWorker.register('sw.js');
            console.log("SW Aktif untuk Notifikasi");
        } catch (e) {
            console.error("Gagal daftar SW:", e);
        }
    }
}

async function sendMobileNotification(title, message, tag) {
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;

    const reg = await navigator.serviceWorker.ready;

    reg.showNotification(title, {
        body: message,

        // ICON LANGSUNG DI ROOT
        icon: 'icon-192.png',   // icon besar notif
        badge: 'icon-96.png',   // icon kecil status bar

        // FEEL ANDROID
        vibrate: [120, 60, 120, 60, 200],
        requireInteraction: false,

        // BEHAVIOR
        tag: tag || 'jadwal-pemupukan',
        renotify: true,

        // DATA SAAT DIKLIK
        data: {
            url: '/'
        }
    });
}
// 3. Scanner Jadwal (Cek setiap 1 menit)
function startReminderScanner() {
    console.log("Sistem Pengingat Aktif...");
    
    setInterval(() => {
        const todayStr = new Date().toLocaleDateString('en-CA'); 

        if (typeof reminders !== 'undefined' && reminders.length > 0) {
            // AMBIL NAMA USER DARI STORAGE
            const savedName = localStorage.getItem('userName') || 'Bos';

            reminders.forEach(rem => {
                const remDate = new Date(rem.dateDue).toLocaleDateString('en-CA');

                if (new Date(rem.dateDue) <= new Date() && !rem.hasNotified && 'Notification' in window && Notification.permission === 'granted') {
                    const garden = typeof gardens !== 'undefined' ? gardens.find(g => g.id === rem.gardenIdReference) : null;
                    const gardenName = garden ? garden.title : "Kebun";

                    // RAKIT PESAN PERSONAL
                    const personalMessage = `Halo, ${savedName}! Waktunya Pemupukan.\nLokasi: ${gardenName}`;

                    sendMobileNotification(
                        "Jadwal " + rem.title,
                        personalMessage,
                        'pupuk-' + rem.id
                    );

                    rem.hasNotified = true;
                    if (typeof saveReminders === 'function') saveReminders(); 
                }
            });
        }
    }, 60000);
}

// 4. Jalankan saat Start
window.addEventListener('load', () => {
    initNotifServiceWorker(); // Daftar SW dulu
    
    // Minta izin
    if ("Notification" in window && Notification.permission === "default") {
        Notification.requestPermission();
    }

    setTimeout(startReminderScanner, 4000);
});

/* ========================== END FITUR: NOTIFIKASI ========================== */


/* ============================================================
 * FITUR: DATABASE / INDEXEDDB
 * SOURCE: 09-database.js
 * ============================================================ */

const DB_CONFIG = {
    name: 'TanamanAppDB',
    version: 1,
    storeName: 'appData' // Kita menggunakan Key-Value store sederhana agar mirip localStorage
};

const dbHelper = {
    db: null,

    open: function() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_CONFIG.name, DB_CONFIG.version);

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(DB_CONFIG.storeName)) {
                    db.createObjectStore(DB_CONFIG.storeName);
                }
            };

            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve(this.db);
            };

            request.onerror = (e) => {
                console.error("IndexedDB Error:", e.target.error);
                reject(e.target.error);
            };
        });
    },

    get: function(key) {
        return new Promise((resolve, reject) => {
            if (!this.db) return resolve(null);
            const tx = this.db.transaction([DB_CONFIG.storeName], 'readonly');
            const store = tx.objectStore(DB_CONFIG.storeName);
            const request = store.get(key);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    },

    set: function(key, value) {
        return new Promise((resolve, reject) => {
            if (!this.db) return reject("DB not open");
            const tx = this.db.transaction([DB_CONFIG.storeName], 'readwrite');
            const store = tx.objectStore(DB_CONFIG.storeName);
            const request = store.put(value, key);

            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    },

    delete: function(key) {
        return new Promise((resolve, reject) => {
            if (!this.db) return reject("DB not open");
            const tx = this.db.transaction([DB_CONFIG.storeName], 'readwrite');
            const store = tx.objectStore(DB_CONFIG.storeName);
            const request = store.delete(key);

            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    },

    // Fitur untuk memindahkan data dari LocalStorage ke IndexedDB sekali jalan
    migrateFromLocalStorage: async function() {
        const migrated = localStorage.getItem('idb_migrated');
        if (migrated) return;

        console.log("Migrating data from LocalStorage to IndexedDB...");
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            // Jangan migrasi flag sistem tertentu jika tidak perlu
            if (key === 'darkMode') continue; 
            
            try {
                const value = localStorage.getItem(key);
                // Coba parse JSON, jika gagal simpan string aslinya
                try {
                    const parsed = JSON.parse(value);
                    await this.set(key, parsed);
                } catch (e) {
                    await this.set(key, value);
                }
            } catch (err) {
                console.error(`Failed to migrate key: ${key}`, err);
            }
        }
        localStorage.setItem('idb_migrated', 'true');
        // Opsional: Bersihkan localStorage untuk hemat memori setelah migrasi sukses
        // localStorage.clear(); (Hati-hati, biarkan dulu untuk keamanan)
    }
};

/* ========================== END FITUR: DATABASE / INDEXEDDB ========================== */


/* ============================================================
 * FITUR: UI UTILITIES
 * SOURCE: 10-ui-utils.js
 * ============================================================ */

function handleCancelRegistration() {
    closeModal('register-modal');
    openModal('login-screen');
}


function showToast(message, duration = 2000) {
    document.querySelectorAll('.app-toast').forEach(toast => toast.remove());

    const toast = document.createElement('div');
    toast.className = 'app-toast ios-toast';
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    // Hanya posisi & animasi di sini; tampilan (kaca, warna, bentuk) ada di ios27-dialogs.css
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';

    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        toast.style.opacity = '1';
        toast.style.transform = 'translateX(-50%) translateY(-10px)';
    });

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(10px)';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}


function previewTreePhoto(url) {
    const html = `
        <img src="${url}" style="width:100%; border-radius:12px; margin-bottom:15px;">
    `;

    showCustomDialog("Foto Pohon", html, null, null);
}

function showImageLightbox(imageUrl) {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    // UPDATE: Menambahkan z-index tertinggi dan !important
    backdrop.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background-color: rgba(0,0,0,0.95);
        z-index: 2147483647 !important; /* LAYER TERTINGGI */
        display: flex; align-items: center; justify-content: center;
        cursor: zoom-out;
        transition: opacity 0.2s ease-out;
        opacity: 0;
    `;

    const img = document.createElement('img');
    img.src = imageUrl;
    img.style.cssText = `
        max-width: 95vw; max-height: 90vh;
        object-fit: contain; border-radius: 8px;
        box-shadow: 0 0 20px rgba(0,0,0,0.5);
        transform: scale(0.95); transition: transform 0.2s;
    `;

    // Tutup saat diklik
    backdrop.onclick = () => {
        backdrop.style.opacity = '0';
        img.style.transform = 'scale(0.95)';
        setTimeout(() => backdrop.remove(), 200);
    };

    backdrop.appendChild(img);
    document.body.appendChild(backdrop);

    // Animasi masuk
    requestAnimationFrame(() => {
        backdrop.style.opacity = '1';
        img.style.transform = 'scale(1)';
    });
}


function getTreeAgeString(dateString) {
    if (!dateString) return 'Belum diset';
    
    const start = new Date(dateString);
    const now = new Date();
    
    // Set jam ke 0 biar hitungan hari akurat
    start.setHours(0,0,0,0);
    now.setHours(0,0,0,0);
    
    if (start > now) return 'Belum Tanam';

    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();

    // Koreksi jika hari minus (berarti belum sebulan penuh dari bulan lalu)
    if (days < 0) {
        months--;
        // Ambil jumlah hari di bulan sebelumnya
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        days += prevMonth;
    }

    // Koreksi jika bulan minus (berarti belum setahun penuh)
    if (months < 0) {
        years--;
        months += 12;
    }

    // Susun string output
    let result = [];
    if (years > 0) result.push(`${years} Thn`);
    if (months > 0) result.push(`${months} Bln`);
    if (days > 0) result.push(`${days} Hr`);
    
    if (result.length === 0) return 'Hari Ini';
    return result.join(' ');
}


function showCustomAlert(message, title = 'Perhatian') {
    const backdrop = document.createElement('div');
    backdrop.className = 'ios-alert-backdrop';

    const box = document.createElement('div');
    box.className = 'ios-alert-box';
    box.setAttribute('role', 'alertdialog');

    const titleEl = document.createElement('h3');
    titleEl.className = 'ios-alert-title';
    titleEl.textContent = title;

    const msgEl = document.createElement('p');
    msgEl.className = 'ios-alert-msg';
    msgEl.textContent = message;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ios-alert-btn';
    btn.textContent = 'OK';

    const close = () => {
        backdrop.classList.remove('is-open');
        setTimeout(() => backdrop.remove(), 250);
    };
    btn.onclick = close;
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });

    box.appendChild(titleEl);
    box.appendChild(msgEl);
    box.appendChild(btn);
    backdrop.appendChild(box);
    document.body.appendChild(backdrop);

    requestAnimationFrame(() => backdrop.classList.add('is-open'));
}

/* ========================== END FITUR: UI UTILITIES ========================== */


/* ============================================================
 * FITUR: STATE / VARIABEL GLOBAL
 * SOURCE: 11-state.js
 * ============================================================ */

let records = []; 
let galleryPhotos = []; 
let gardens = []; 
let reminders = []; 
let fertilizers = []; 
let maps = [];
let poison = [];
let finances = [];
let currentFinanceFilter = 'all';
let financeBooks = []; 
let currentFinanceBookId = null;

// DAFTAR VARIABEL FILTER (WAJIB ADA BIAR GAK ERROR)
window.listFilterType = localStorage.getItem('listFilterType') || 'Semua';
window.listFilterDate = localStorage.getItem('listFilterDate') || 'Semua';
window.customDateStart = localStorage.getItem('customDateStart') || '';
window.customDateEnd = localStorage.getItem('customDateEnd') || '';


let registeredUsers = [{ username: 'user', password: '123' }]; 

let currentRecordType = 'Dashboard'; 
let loggedInUsername = localStorage.getItem('loggedInUsername') || ''; // Session tetap di localStorage agar cepat
let isSettingsOpen = false; 

let listFilterType = localStorage.getItem('listFilterType') || 'Semua';
let listFilterDate = localStorage.getItem('listFilterDate') || 'Semua'; 
let listSortBy = localStorage.getItem('listSortBy') || 'dateDesc'; 

const loadingIndicator = document.getElementById('loading-indicator');
const loginScreen = document.getElementById('login-screen');
const app = document.getElementById('app');
const searchInput = document.getElementById('search-input');
const recordList = document.getElementById('record-list');
const dashboardContent = document.getElementById('dashboard-content');
const settingsView = document.getElementById('settings-view');
const galleryView = document.getElementById('gallery-view'); 
const gardenList = document.getElementById('garden-list');
const fertilizerList = document.getElementById('fertilizer-list'); 
const poisonList = document.getElementById('poison-list'); 
const financeList = document.getElementById('finance-view');
const mapList = document.getElementById('map-list-container');
const tabButtons = document.querySelectorAll('.tab-button');

// --- DATA MANAGEMENT FUNCTIONS (ASYNC NOW) ---

/* ========================== END FITUR: STATE / VARIABEL GLOBAL ========================== */


/* ============================================================
 * FITUR: DATA & PENGATURAN
 * SOURCE: 12-data-settings.js
 * ============================================================ */

async function saveRegisteredUsers() {
     await dbHelper.set('registeredUsers', registeredUsers);
}

async function loadUserData(username) {
    try {
        // Load All Data Asynchronously
        records = (await dbHelper.get(`records_${username}`)) || [];
        galleryPhotos = (await dbHelper.get(`gallery_${username}`)) || [];
        gardens = (await dbHelper.get(`gardens_${username}`)) || []; 
        reminders = (await dbHelper.get(`reminders_${username}`)) || [];
        fertilizers = (await dbHelper.get(`fertilizers_${username}`)) || []; 
        maps = (await dbHelper.get(`maps_${username}`)) || [];
        poison = (await dbHelper.get(`poison_${username}`)) || [];
        finances = (await dbHelper.get(`finances_${username}`)) || [];
        financeBooks = (await dbHelper.get(`financeBooks_${username}`)) || [];

        
        // Load Registered Users Global
        const users = await dbHelper.get('registeredUsers');
        if (users) registeredUsers = users;
        
    } catch (e) {
         console.error("Gagal memuat data Database:", e);
         records = []; galleryPhotos = []; gardens = []; reminders = []; fertilizers = []; maps = []; poison = []; finances = [];
    }
}

async function saveFinances() {
    if (loggedInUsername) await dbHelper.set(`finances_${loggedInUsername}`, finances);
}


async function saveFinanceBooks() {
    if (loggedInUsername) await dbHelper.set(`financeBooks_${loggedInUsername}`, financeBooks);
}


async function savePoison() {
    if (loggedInUsername) {
        await dbHelper.set(`poison_${loggedInUsername}`, poison);
    }
}

async function saveRecords() {
    if (loggedInUsername) {
        await dbHelper.set(`records_${loggedInUsername}`, records);
    }
    await saveReminders(); 
    await saveFertilizers();
}

async function saveGalleryPhotos() {
    if (loggedInUsername) {
        await dbHelper.set(`gallery_${loggedInUsername}`, galleryPhotos);
    }
}

async function saveGardens() {
    if (loggedInUsername) {
        await dbHelper.set(`gardens_${loggedInUsername}`, gardens);
    }
}

async function saveReminders() {
    if (loggedInUsername) {
        await dbHelper.set(`reminders_${loggedInUsername}`, reminders);
    }
}

async function saveFertilizers() {
    if (loggedInUsername) {
        await dbHelper.set(`fertilizers_${loggedInUsername}`, fertilizers);
    }
}

async function saveMaps() {
    if (loggedInUsername) {
        await dbHelper.set(`maps_${loggedInUsername}`, maps);
    }
}
// ** INJEKSI MODAL RECORD **
document.getElementById('record-modal').querySelector('.modal-content').innerHTML = `
    <h2 id="record-modal-title">Tambah Catatan Baru</h2>
    <form id="record-form" onsubmit="handleFormSubmit(event)">
        <input type="hidden" id="record-id">
        <input type="hidden" id="record-type">
        <input type="hidden" id="garden-id-reference"> 
        
        <div class="form-group"><label for="plant-name">Nama Tanaman / Kebun <span style="color: var(--accent-red);">*</span></label>
            <input type="text" id="plant-name" list="garden-plants-list" required>
            <datalist id="garden-plants-list">
                </datalist>
        </div>
        
        <div class="form-group"><label for="record-date">Tanggal <span style="color: var(--accent-red);">*</span></label><input type="date" id="record-date" required></div>

        <div id="perawatan-fields" style="display: none;"><div class="form-group"><label for="perawatan-notes">Catatan Perawatan</label><textarea id="perawatan-notes" rows="3"></textarea></div><div class="form-group"><label for="perawatan-photo-file">Foto Perawatan (File)</label><input type="file" id="perawatan-photo-file" accept="image/*" style="margin-bottom: 10px;" onchange="updatePerawatanPhotoPreview(null, this.files[0], 'perawatan')"><label for="perawatan-photo-url">Atau URL Foto</label><input type="text" id="perawatan-photo-url" placeholder="Masukkan URL Foto" oninput="previewPerawatanPhoto('perawatan')"><div class="image-preview" id="photo-preview-perawatan"></div></div></div>
        
<div id="pemupukan-fields" style="display: none;">
    <div class="form-group">
        <label>Mode Input <span style="color: var(--accent-red);">*</span></label>
        <select id="pupuk-input-mode" onchange="toggleFertilizerMode()" style="background: var(--secondary-bg); font-weight: bold; color: var(--primary-color);">
            <option value="" disabled selected>-- Pilih Mode Input --</option>
            <option value="detail">📝 Menu Detail (Hitung Dosis)</option>
            <option value="quick">⚡ Menu Cepat (Langsung Total)</option>
        </select>
    </div>

    <div id="fertilizer-main-inputs" style="display: none;">
        
        <div class="form-group">
            <label for="pupuk-id-select">Pilih Pupuk (Dari Stok) <span style="color: var(--accent-red);">*</span></label>
            <select id="pupuk-id-select" required onchange="updateFertilizerInfo()">
                <option value="">-- Pilih Pupuk --</option>
            </select>
            <input type="text" id="pupuk-manual-name" placeholder="Masukkan Nama Pupuk" style="display:none; margin-top:10px;">
            <p id="fertilizer-stock-info" style="font-size: 12px; color: var(--accent-green); margin-top: 5px; display: none;">Stok tersedia: 0 kg</p>
        </div>

        <div id="pupuk-detail-inputs" style="display: none;">
            <div class="form-group">
                <label for="pupuk-dose">Dosis Pupuk per Pohon (gram) <span style="color: var(--accent-red);">*</span></label>
                <input type="number" id="pupuk-dose" step="0.1" min="0" oninput="calculatePupukTotal()">
            </div>
            <div class="form-group">
                <label for="pupuk-quantity">Jumlah Pohon/Aplikasi <span style="color: var(--accent-red);">*</span></label>
                <input type="number" id="pupuk-quantity" min="1" oninput="calculatePupukTotal()">
            </div>
        </div>

        <div class="form-group">
            <label id="label-total-pupuk">Total Penggunaan Pupuk (kg)</label>
            <input type="number" id="pupuk-total-input-manual" step="0.001" placeholder="Masukkan total kg" style="display: none;" oninput="syncQuickTotal()">
            <input type="text" id="pupuk-total-display" readonly disabled style="display: none; font-weight: bold; background: rgba(255,255,255,0.05);">
            <input type="hidden" id="pupuk-total-value">
        </div>
        
        <div class="form-group">
            <label for="pupuk-cost-display">Biaya Estimasi (Rp)</label>
            <input type="text" id="pupuk-cost-display" placeholder="Contoh: 80.000" oninput="formatCostInput(this, 'pupuk-cost')" inputmode="numeric">
            <input type="hidden" id="pupuk-cost">
        </div>

        <div class="form-group"><label for="pupuk-notes">Catatan Pemupukan</label><textarea id="pupuk-notes" rows="3"></textarea></div>
        
        <div class="form-group">
            <label>Jadwal Pengingat Selanjutnya (Opsional)</label>
            <div class="reminder-inputs">
                <div><input type="date" id="pupuk-reminder-date" title="Tanggal Pengingat"></div>
                <div><input type="time" id="pupuk-reminder-time" title="Waktu Pengingat"></div>
            </div>
                <label for="pupuk-reminder-every">Ulangi</label>
                <select id="pupuk-reminder-every"><option value="0">Tidak diulang</option><option value="7">Tiap 7 hari</option><option value="10">Tiap 10 hari</option><option value="14">Tiap 14 hari</option><option value="30">Tiap 30 hari</option></select>
        </div>
    </div>
</div>

<div id="notes-fields" style="display: none;">
    <div class="form-group" style="margin-bottom: 5px;">
        <input type="text" id="note-custom-title" placeholder="Judul Catatan..." style="font-size: 22px !important; font-weight: 700; padding: 10px 0 !important; border-bottom: 1px solid rgba(125,125,125,0.2) !important; border-radius: 0 !important; background: transparent !important; margin-bottom: 15px; width: 100%;">
        
<div id="notes-toolbar" role="toolbar" aria-label="Format catatan">
<button type="button" class="format-btn" data-cmd="insertUnorderedList" aria-label="Daftar centang" title="Daftar centang" onclick="toggleNoteChecklist()"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5l2 2 3.5-4"/><path d="M3 17l2 2 3.5-4"/><path d="M12 7h9M12 17h9"/></svg></button>
<button type="button" class="format-btn" data-cmd="bold" aria-label="Tebal" title="Tebal" onclick="formatText('bold')"><b>B</b></button>
<button type="button" class="format-btn" data-cmd="italic" aria-label="Miring" title="Miring" onclick="formatText('italic')"><i>I</i></button>
<button type="button" class="format-btn" data-cmd="strikeThrough" aria-label="Coret" title="Coret" onclick="formatText('strikeThrough')"><s>S</s></button>
<button type="button" class="format-btn" data-cmd="hiliteColor" aria-label="Stabilo" title="Stabilo" onclick="formatText('hiliteColor')">🖍️</button>
<button type="button" class="format-btn" data-cmd="fontSize" data-val="7" aria-label="Judul besar" title="Judul besar" onclick="formatText('fontSize', '7')">H1</button>
<button type="button" class="format-btn" data-cmd="fontSize" data-val="5" aria-label="Subjudul" title="Subjudul" onclick="formatText('fontSize', '5')">H2</button>
<button type="button" class="format-btn" data-cmd="fontSize" data-val="3" aria-label="Teks normal" title="Teks normal" onclick="formatText('fontSize', '3')">Aa</button>
<button type="button" class="format-btn" data-cmd="justifyLeft" aria-label="Rata kiri" title="Rata kiri" onclick="formatText('justifyLeft')">⇤</button>
<button type="button" class="format-btn" data-cmd="justifyCenter" aria-label="Rata tengah" title="Rata tengah" onclick="formatText('justifyCenter')">↔︎</button>
<button type="button" class="format-btn" data-cmd="justifyRight" aria-label="Rata kanan" title="Rata kanan" onclick="formatText('justifyRight')">⇥</button>
<button type="button" aria-label="Sisipkan waktu" title="Sisipkan waktu" onclick="insertTimestamp()">🕒</button>
<button type="button" aria-label="Sisipkan foto" title="Sisipkan foto" onclick="document.getElementById('note-image-input').click()">📷</button>
</div>
<input type="file" id="note-image-input" accept="image/*" hidden onchange="insertImageToNoteEditor(this)">
<p id="note-count" aria-live="polite"></p>
        <div id="rich-notes-editor" contenteditable="true" placeholder="Mulai mengetik catatanmu..." style="min-height: 250px; background: transparent; color: var(--text-color); padding: 5px 0; border: none; outline: none; word-wrap: break-word; overflow-y: auto; font-size: 16px; line-height: 1.6;" onkeyup="updateToolbarState()" onmouseup="updateToolbarState()" ontouchend="updateToolbarState()" oninput="updateToolbarState()"></div>
    </div>
</div>

        
        
        <div id="panen-fields" style="display: none;"><div class="form-group"><label for="harvest-quantity">Kuantitas Panen (kg) <span style="color: var(--accent-red);">*</span></label><input type="number" id="harvest-quantity" step="0.01" min="0" required></div><div class="form-group"><label for="harvest-notes">Catatan Panen</label><textarea id="harvest-notes" rows="3"></textarea></div></div>
        
<input type="hidden" id="selected-tree-ids"> 

<div id="sawit-fields" style="display: none;">
    <div class="form-group">
        <label for="sawit-activity-type">Jenis Kegiatan <span style="color: var(--accent-red);">*</span></label>
        <select id="sawit-activity-type" onchange="toggleSawitFields()" required>
            <option value="">Pilih Jenis Kegiatan</option>
            <option value="Penyemprotan">Penyemprotan</option>
            <option value="Pruning">Pruning (Pemotongan Pelepah)</option>
            <option value="Kastrasi">Kastrasi (Buang Bunga/Buah)</option>
        </select>
    </div>

    <div id="tree-selection-ui" style="display:none; margin-bottom:15px; padding:10px; background:var(--card-bg-alt); border:1px dashed var(--border-color); border-radius:10px;">
        <label style="display:block; margin-bottom:8px;">Target Pohon (Opsional)</label>
        <div style="display:flex; justify-content:space-between; align-items:center;">
            <span id="tree-selection-count" style="font-weight:bold; color:var(--primary-color);">0 Pohon Dipilih</span>
            <button type="button" class="secondary-action" onclick="openTreeSelectorForRecord()" style="padding:8px 12px; font-size:12px;">🗺️ Pilih dari Peta</button>
        </div>
        <p style="font-size:10px; color:var(--secondary-text-color); margin-top:5px;">Pastikan Anda sudah memilih "Kebun" di atas dan Kebun tersebut memiliki Peta.</p>
    </div>
    
<div id="spraying-fields" style="display: none; padding: 10px; border: 1px solid var(--border-color); border-radius: 8px; margin-bottom: 15px;">
    <h4 style="margin-top: 0; color: var(--secondary-text-color);">Detail Aplikasi Racun</h4>
    
    <div class="form-group">
        <label for="spraying-target">Target Sasaran <span style="color: var(--accent-red);">*</span></label>
        <select id="spraying-target">
            <option value="">-- Pilih Target --</option>
            <option value="Gulma (Rumput)">Gulma (Rumput)</option>
            <option value="Hama (Ulat/Kumbang)">Hama (Ulat/Kumbang)</option>
            <option value="Jamur">Fungisida (Jamur)</option>
            <option value="Lainnya">Lainnya</option>
        </select>
    </div>

    <div class="form-group">
        <label for="poison-id-select">Pilih Racun (Dari Gudang) <span style="color: var(--accent-red);">*</span></label>
        <select id="poison-id-select" onchange="updatePoisonInfo()">
            <option value="">-- Pilih Racun --</option>
        </select>
        <input type="text" id="poison-manual-name" placeholder="Nama Racun (Manual)" style="display:none; margin-top:10px;">
        <p id="poison-stock-info" style="font-size: 12px; color: var(--accent-green); margin-top: 5px; display: none;">Stok tersedia: 0 Liter</p>
    </div>

    <div class="form-group">
        <label for="poison-dose">Dosis (ml) per Tangki/Liter Air <span style="color: var(--accent-red);">*</span></label>
        <input type="number" id="poison-dose" step="0.1" min="0" placeholder="Contoh: 50 ml" oninput="calculatePoisonTotal()">
    </div>

    <div class="form-group">
        <label for="poison-quantity">Jumlah Tangki / Volume Air (Liter) <span style="color: var(--accent-red);">*</span></label>
        <input type="number" id="poison-quantity" min="1" placeholder="Contoh: 10 Tangki" oninput="calculatePoisonTotal()">
    </div>

    <div class="form-group">
        <label>Total Racun Terpakai (Liter)</label>
        <input type="text" id="poison-total-display" readonly disabled style="font-weight: bold; background: #00000 !important;">
        <input type="hidden" id="poison-total-value"> </div>

    <div class="form-group">
        <label for="poison-cost-display">Biaya Estimasi (Rp)</label>
        <input type="text" id="poison-cost-display" placeholder="Contoh: 50.000" oninput="formatCostInput(this, 'poison-cost')" inputmode="numeric">
        <input type="hidden" id="poison-cost">
    </div>
</div>

            <div class="form-group"><label for="sawit-notes">Catatan Kegiatan Sawit</label><textarea id="sawit-notes" rows="3"></textarea></div>
        </div>
        <div class="form-actions">
            <button type="button" class="cancel-btn" onclick="closeModal('record-modal')">Batal</button>
            <button type="submit" class="save-btn" id="save-btn">Simpan</button>
        </div>
    </form>
`;

// ** INJEKSI SETTINGS **
// GANTI BAGIAN HTML SETTINGS DENGAN INI (Hanya bagian DATA & PRIVASI yang berubah signifikan)
settingsView.innerHTML = `
    <div class="ios-page-head set-title"><h1>Pengaturan</h1></div>

    <div class="set-hero" onclick="openAvatarMenu()">
        <div class="set-hero-avatar" id="set-hero-avatar"></div>
        <div class="set-hero-text">
            <div class="set-hero-name"><span id="display-username"></span></div>
            <div class="set-hero-sub" id="set-hero-sub">My Garden</div>
        </div>
        <span class="set-chev">›</span>
    </div>

    <div class="settings-group">
        <h3>Akun</h3>
        <div class="settings-list">
            <div class="setting-item" onclick="openChangeProfileModal()">
                <span class="set-ico bg-blue">👤</span>
                <label>Ubah Nama & Password</label>
                <div class="setting-action"><span class="set-chev">›</span></div>
            </div>
            <div class="setting-item" onclick="openAvatarMenu()">
                <span class="set-ico bg-green">📷</span>
                <label>Ubah Foto Profil</label>
                <div class="setting-action"><span class="set-chev">›</span></div>
            </div>
        </div>
    </div>

    <div class="settings-group">
        <h3>Bantuan</h3>
        <div class="settings-list">
            <div class="setting-item" onclick="openAiAssistantModal()">
                <span class="set-ico bg-purple">🤖</span>
                <label>Asisten AI Tanaman</label>
                <div class="setting-action"><span class="set-chev-text">Chat</span><span class="set-chev">›</span></div>
            </div>
        </div>
    </div>

    <div class="settings-group">
        <h3>Tampilan</h3>
        <div class="settings-list">
            <div class="setting-item">
                <span class="set-ico bg-indigo">🌙</span>
                <label for="mode-toggle-switch">Mode Gelap</label>
                <label class="switch">
                    <input type="checkbox" id="mode-toggle-switch">
                    <span class="slider"></span>
                </label>
            </div>
            <div class="setting-item set-accent-item">
                <span class="set-ico bg-green">🔠</span>
                <div class="set-accent-body">
                    <label>Ukuran Teks</label>
                    <div class="pref-seg" data-pref="text"><button type="button" data-v="small">Kecil</button><button type="button" data-v="">Normal</button><button type="button" data-v="large">Besar</button></div>
                </div>
            </div>
            <div class="setting-item set-accent-item">
                <span class="set-ico bg-green">🖼️</span>
                <div class="set-accent-body">
                    <label>Latar Aplikasi</label>
                    <div class="pref-seg" data-pref="bg"><button type="button" data-v="">Bawaan</button><button type="button" data-v="daun">Daun</button><button type="button" data-v="senja">Senja</button><button type="button" data-v="laut">Laut</button><button type="button" data-v="anggur">Anggur</button><button type="button" data-v="sawah">Sawah</button><button type="button" data-v="tanah">Tanah</button></div>
                </div>
            </div>
            <div class="setting-item set-accent-item">
                <span class="set-ico bg-green">🌱</span>
                <div class="set-accent-body">
                    <label>Animasi Pembuka</label>
                    <div class="pref-seg" data-pref="splash"><button type="button" data-v="">Nyala</button><button type="button" data-v="off">Mati</button></div>
                </div>
            </div>
            <div class="setting-item set-accent-item">
                <span class="set-ico bg-green">📳</span>
                <div class="set-accent-body">
                    <label>Getaran</label>
                    <div class="pref-seg" data-pref="haptic"><button type="button" data-v="">Nyala</button><button type="button" data-v="off">Mati</button></div>
                </div>
            </div>
            <div class="setting-item set-accent-item">
                <span class="set-ico bg-green">🔲</span>
                <div class="set-accent-body">
                    <label>Sudut Kartu</label>
                    <div class="pref-seg" data-pref="corner"><button type="button" data-v="">Bulat</button><button type="button" data-v="sharp">Tegas</button></div>
                </div>
            </div>
            <div class="setting-item set-accent-item">
                <span class="set-ico bg-green">🏷️</span>
                <div class="set-accent-body">
                    <label>Label Menu Bawah</label>
                    <div class="pref-seg" data-pref="tabs"><button type="button" data-v="">Tampil</button><button type="button" data-v="off">Sembunyi</button></div>
                </div>
            </div>
            <div class="setting-item set-accent-item">
                <span class="set-ico bg-green">🧊</span>
                <div class="set-accent-body">
                    <label>Efek Kaca</label>
                    <div class="pref-seg" data-pref="glass"><button type="button" data-v="">Nyala</button><button type="button" data-v="off">Mati</button></div>
                </div>
            </div>
            <div class="setting-item set-accent-item">
                <span class="set-ico bg-green">✨</span>
                <div class="set-accent-body">
                    <label>Gerak & Transisi</label>
                    <div class="pref-seg" data-pref="motion"><button type="button" data-v="">Normal</button><button type="button" data-v="off">Dikurangi</button></div>
                </div>
            </div>
            <div class="setting-item set-accent-item">
                <span class="set-ico bg-pink">🎨</span>
                <div class="set-accent-body">
                    <label>Warna Aksen</label>
                    <div class="accent-row" id="accent-row"></div>
                </div>
            </div>
        </div>
    </div>

    <div class="settings-group">
        <h3>Data & Cadangan</h3>
        <div class="settings-list">
            <div class="setting-item" onclick="exportData()">
                <span class="set-ico bg-blue">☁️</span>
                <label>Cadangkan Data</label>
                <div class="setting-action">
                    <span style="color: var(--primary-color);">Ekspor</span><span class="set-chev">›</span>
                </div>
            </div>
            <div class="setting-item" onclick="document.getElementById('import-file').click()">
                <span class="set-ico bg-orange">📂</span>
                <label>Pulihkan Data</label>
                <div class="setting-action">
                    <span style="color: var(--primary-color);">Impor</span><span class="set-chev">›</span>
                    <input type="file" id="import-file" style="display: none;" accept=".zip,.json">
                </div>
            </div>
        </div>
    </div>

    <div class="settings-group">
        <h3 style="color: var(--accent-red);">Zona Berbahaya</h3>
        <div class="settings-list">
            <div class="setting-item" onclick="confirmDeleteAccount()">
                <span class="set-ico bg-red">🗑️</span>
                <label style="color: var(--accent-red);">Hapus Akun</label>
                <div class="setting-action"><span class="set-chev">›</span></div>
            </div>
        </div>
    </div>

    <div class="logout-action" style="padding: 0 15px;">
        <button id="logout-btn" class="danger-btn" style="width: 100%;" onclick="showConfirmDialog('Logout', 'Anda yakin ingin keluar dari aplikasi?', handleLogout, null, 'danger')">Keluar</button>
    </div>

    <div style="text-align: center; margin-top: 30px; margin-bottom: 20px; opacity: 0.6;">
        <p style="font-size: 12px; color: var(--secondary-text-color); margin: 0; font-weight: 500;">
            My Garden v3.1.1 · Developed by Randa ©2025
        </p>
    </div>
`;

// ** Re-bind mode toggle switch **
const newModeToggleSwitch = document.getElementById('mode-toggle-switch');
if(newModeToggleSwitch) {
    newModeToggleSwitch.addEventListener('change', () => {
        if (newModeToggleSwitch.checked) {
            localStorage.setItem('darkMode', 'enabled');
        } else {
            localStorage.setItem('darkMode', 'disabled');
        }
        checkDarkMode();
    });
}

// ** Re-bind Import File Listener **
// --- IMPORT DATA (Versi IndexedDB) ---
// Pastikan kode ini menggantikan event listener import yang lama
// --- IMPORT DATA (Versi Custom Dialog & IndexedDB) ---
// --- UPDATE LOGIKA IMPORT DATA (PUPUK & RACUN ARCHIVE SUPPORT) ---
const importFileInput = document.getElementById('import-file');
if (importFileInput) {
    importFileInput.replaceWith(importFileInput.cloneNode(true));
    document.getElementById('import-file').addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        showConfirmDialog(
            'Konfirmasi Impor',
            'Data saat ini akan ditimpa dengan data dari file backup. Lanjutkan?',
            async () => {
                const bar = backupProgress('Memulihkan data');
                try {
                    await bar.set(2, 'Membaca file…');
                    const bytes = await readWithProgress(file, (done) => bar.paint(2 + done * 28, 'Membaca file…'));
                    let importedData;

                    if (/\.zip$/i.test(file.name) || file.type === 'application/zip') {
                        if (typeof JSZip === 'undefined') throw new Error('Pembaca ZIP belum tersedia. Periksa koneksi internet lalu coba lagi.');
                        const zip = await JSZip.loadAsync(bytes);
                        const total = Object.values(zip.files).filter(f => !f.dir).length || 1;
                        let opened = 0;
                        const readJson = async (name) => {
                            const entry = zip.file(name);
                            if (!entry) return null;
                            const text = await entry.async('text', (meta) => bar.paint(30 + (opened + meta.percent / 100) / total * 45, 'Membuka isi backup…'));
                            opened = Math.min(total, opened + 1);
                            await bar.set(30 + opened / total * 45, 'Membuka isi backup…');
                            return JSON.parse(text);
                        };
                        // Format ZIP baru: tiap fitur punya file JSON sendiri.
                        importedData = {
                            records: await readJson('catatan.json') || [],
                            galleryPhotos: await readJson('galeri.json') || [],
                            gardens: await readJson('kebun.json') || [],
                            reminders: await readJson('pengingat.json') || [],
                            maps: await readJson('peta.json') || [],
                            fertilizers: await readJson('pupuk.json') || [],
                            poison: await readJson('racun.json') || [],
                            avatar: await readJson('profil.json'),
                            financeBooks: await readJson('keuangan/buku.json') || [],
                            finances: await readJson('keuangan/transaksi-lainnya.json') || [],
                            exportDate: null
                        };

                        // Setiap buku keuangan punya file sendiri. Nama file disimpan di manifest
                        // agar nama buku yang mengandung karakter khusus tetap bisa dipulihkan.
                        const manifest = await readJson('manifest.json');
                        if (manifest && Array.isArray(manifest.financeFiles)) {
                            for (const item of manifest.financeFiles) {
                                const payload = await readJson(item.path);
                                if (!payload) continue;
                                if (Array.isArray(payload.records)) importedData.finances.push(...payload.records);
                                else if (Array.isArray(payload)) importedData.finances.push(...payload);
                            }
                        } else {
                            // Kompatibilitas ZIP sederhana tanpa manifest.
                            for (const path of Object.keys(zip.files)) {
                                if (!/^keuangan\/.+\.json$/i.test(path) ||
                                    path === 'keuangan/buku.json' ||
                                    path === 'keuangan/transaksi-lainnya.json') continue;
                                const payload = await readJson(path);
                                if (payload && Array.isArray(payload.records)) importedData.finances.push(...payload.records);
                                else if (Array.isArray(payload)) importedData.finances.push(...payload);
                            }
                        }
                    } else {
                        // Kompatibilitas dengan backup JSON versi lama.
                        importedData = JSON.parse(new TextDecoder().decode(bytes));
                        await bar.set(75, 'Membuka isi backup…');
                    }

                    if (!importedData || (!('records' in importedData) && !('gardens' in importedData) &&
                        !('galleryPhotos' in importedData) && !('financeBooks' in importedData))) {
                        throw new Error("Format backup tidak valid atau file penting tidak ditemukan.");
                    }

                    records = importedData.records || [];
                    galleryPhotos = importedData.galleryPhotos || [];
                    gardens = importedData.gardens || [];
                    reminders = importedData.reminders || [];
                    maps = importedData.maps || [];
                    finances = importedData.finances || [];
                    financeBooks = importedData.financeBooks || [];
                    avatar = importedData.avatar ?? null;
                    fertilizers = (importedData.fertilizers || []).map(f => ({ ...f, isArchived: f.isArchived === true }));
                    poison = (importedData.poison || []).map(p => ({ ...p, isArchived: p.isArchived === true }));

                    await bar.set(76, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`records_${loggedInUsername}`, records);
                    await bar.set(78, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`gallery_${loggedInUsername}`, galleryPhotos);
                    await bar.set(81, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`gardens_${loggedInUsername}`, gardens);
                    await bar.set(83, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`reminders_${loggedInUsername}`, reminders);
                    await bar.set(85, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`fertilizers_${loggedInUsername}`, fertilizers);
                    await bar.set(88, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`poison_${loggedInUsername}`, poison);
                    await bar.set(90, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`maps_${loggedInUsername}`, maps);
                    await bar.set(92, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`finances_${loggedInUsername}`, finances);
                    await bar.set(94, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`financeBooks_${loggedInUsername}`, financeBooks);
                    await bar.set(97, 'Menyimpan ke perangkat…');
                    await dbHelper.set(`avatar_${loggedInUsername}`, avatar);
                    await bar.finish('Data dipulihkan');


                    document.querySelectorAll('.app-toast').forEach(t => t.remove());
                    showCustomDialog('Impor Berhasil', 'Backup berhasil dipulihkan. File ZIP terpisah dan backup JSON lama didukung.');
                    if (typeof renderContent === 'function') renderContent(currentRecordType);
                    else location.reload();
                } catch (error) {
                    document.querySelectorAll('.app-toast').forEach(t => t.remove());
                    bar.close();
                    showCustomDialog('Impor Gagal', 'Error: ' + error.message);
                } finally {
                    event.target.value = '';
                }
            },
            () => { event.target.value = ''; },
            'danger'
        );
    });
}

// --- MODAL CONTROLS ---

/* ========================== END FITUR: DATA & PENGATURAN ========================== */


/* ============================================================
 * FITUR: PUPUK & AI
 * SOURCE: 13-fertilizer-ai.js
 * ============================================================ */

function openModal(id) { 
    const modal = document.getElementById(id);
    clearTimeout(modal._hideTimer); // batalkan penyembunyian dari closeModal yang masih tertunda
    modal.style.display = 'flex'; 
    setTimeout(() => {
         modal.classList.add('active');
         if (id === 'ai-assistant-modal') {
             const chatMessages = document.getElementById('chat-messages');
             chatMessages.scrollTop = chatMessages.scrollHeight;
         }
    }, 10);
}

function openFormModal(type, gardenTitle, gardenId) { 
     closeModal('add-options-modal');
     document.getElementById('record-form').reset();
     document.getElementById('record-id').value = '';
     document.getElementById('perawatan-photo-file').value = '';
     document.getElementById('perawatan-photo-url').value = '';
     document.getElementById('photo-preview-perawatan').innerHTML = ''; 
     
     document.getElementById('pupuk-cost-display').value = '';
     document.getElementById('pupuk-cost').value = '0';
     
     document.getElementById('pupuk-reminder-date').value = ''; 
     document.getElementById('pupuk-reminder-time').value = ''; 
     document.getElementById('selected-tree-ids').value = '';
     const countLabel = document.getElementById('tree-selection-count');
     if(countLabel) countLabel.innerText = "0 Pohon Dipilih";
     if(document.getElementById('poison-cost-display')) {
         document.getElementById('poison-cost-display').value = '';
         document.getElementById('poison-cost').value = '0';
         document.getElementById('poison-total-display').value = '';
     }
     if(document.getElementById('note-custom-title')) document.getElementById('note-custom-title').value = '';
     // Reset form khusus Notes biar nggak nyangkut bug kosong/terbawa sesi lama
     if(document.getElementById('note-custom-title')) document.getElementById('note-custom-title').value = '';
     if(document.getElementById('rich-notes-editor')) {
         document.getElementById('rich-notes-editor').innerHTML = '';
         updateToolbarState(); // Reset warna tombol ke mati
     }

     // AMBIL ELEMENT INPUTNYA
     const plantInput = document.getElementById('plant-name');
     const datalist = document.getElementById('garden-plants-list');

     if (gardenTitle) {
        plantInput.value = gardenTitle;
        plantInput.disabled = true; 
        document.getElementById('garden-id-reference').value = gardenId || ''; 
        
        // KALO ADA KEBUN: Pasang atribut list biar dropdown muncul (kalo perlu)
        // Atau biarkan disabled, toh user ga bisa ngetik.
        plantInput.setAttribute('list', 'garden-plants-list');
     } else {
        plantInput.value = '';
        plantInput.disabled = false;
        document.getElementById('garden-id-reference').value = '';

        // INI KUNCINYA: Buat "Tanpa Kebun", hapus atribut list-nya biar dropdown GA MUNCUL
        plantInput.removeAttribute('list');
     }

     // ISI DATALIST (Hanya isi jika memang mau ada dropdown)
     if (gardenTitle) {
        datalist.innerHTML = gardens.map(g => `<option value="${g.title}"></option>`).join('');
     } else {
        datalist.innerHTML = ''; // Kosongkan kalo tanpa kebun
     }

     document.getElementById('record-modal-title').textContent = `Tambah Catatan ${type}`;
     document.getElementById('record-type').value = type;
     toggleFormFields(type);
     
     if (type === 'Pemupukan') {
         populateFertilizerDropdown();
         updateFertilizerInfo(); 
     }
     
     calculatePupukTotal(); 
     if (type === 'Penyemprotan') {
         populatePoisonDropdown();
         updatePoisonInfo();
     }
     openModal('record-modal');
}

function populateFertilizerDropdown(forceIncludeId = null) {
    const select = document.getElementById('pupuk-id-select');
    if (!select) return;

    select.innerHTML = '<option value="">-- Pilih Pupuk --</option>';
    
    // Sortir: Pupuk yang stoknya ada di atas
    const sortedFertilizers = [...fertilizers].sort((a, b) => b.currentWeight - a.currentWeight);

    sortedFertilizers.forEach(f => {
        // LOGIKA: Tampilkan jika (Stok > 0 DAN Tidak Diarsipkan) ATAU (Ini adalah pupuk yang sedang diedit)
        const isAvailable = (f.currentWeight > 0 && !f.isArchived);
        const isTheOneBeingEdited = (forceIncludeId && f.id === forceIncludeId);

        if (isAvailable || isTheOneBeingEdited) {
            const opt = document.createElement('option');
            opt.value = f.id;
            
            // Tambahkan tanda visual jika stok habis tapi muncul karena sedang diedit
            let stockLabel = `(Sisa: ${f.currentWeight} kg)`;
            if (f.currentWeight <= 0) stockLabel = `(HABIS - ${f.currentWeight} kg)`;
            if (f.isArchived) stockLabel += ` [Diarsipkan]`;

            opt.textContent = `${f.name} ${stockLabel}`;
            select.appendChild(opt);
        }
    });
    
    const manualOpt = document.createElement('option');
    manualOpt.value = "MANUAL";
    manualOpt.textContent = "Lainnya / Manual";
    select.appendChild(manualOpt);
}

function updateFertilizerInfo() {
    const id = document.getElementById('pupuk-id-select').value;
    const info = document.getElementById('fertilizer-stock-info');
    const manualInput = document.getElementById('pupuk-manual-name');
    
    if (id === "MANUAL") {
        info.style.display = 'none';
        manualInput.style.display = 'block';
        manualInput.required = true;
    } else if (id) {
        const f = fertilizers.find(x => x.id === id);
        if (f) {
            info.textContent = `Stok tersedia: ${f.currentWeight} kg`;
            info.style.display = 'block';
        }
        manualInput.style.display = 'none';
        manualInput.required = false;
    } else {
        info.style.display = 'none';
        manualInput.style.display = 'none';
        manualInput.required = false;
    }
}

function showAddRecordOptions() {
     renderGardenSelection();
     openModal('add-options-modal');
}

function closeModal(id) { 
    const modal = document.getElementById(id);
    modal.classList.remove('active'); 
    clearTimeout(modal._hideTimer);
    modal._hideTimer = setTimeout(() => {
        modal.style.display = 'none';
    }, 300);
}

function showCustomDialog(title, message, callback, actionText, actionType) {
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('dialog-message').innerHTML = message;
    const actions = document.getElementById('dialog-actions');
    actions.innerHTML = `<button type="button" class="cancel-btn" onclick="closeModal('custom-dialog')">Tutup</button>`;

    if (callback) {
        const actionBtn = document.createElement('button');
        actionBtn.textContent = actionText || 'Ya, Lakukan';
        actionBtn.className = actionType === 'danger' ? 'danger-btn' : 'save-btn';
        actionBtn.onclick = () => {
            closeModal('custom-dialog');
            callback();
        };
        actions.prepend(actionBtn); 
    }
    openModal('custom-dialog');
}

function showConfirmDialog(title, message, confirmCallback, cancelCallback, actionType) {
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('dialog-message').innerHTML = message;
    const actions = document.getElementById('dialog-actions');
    
    // Kosongkan isi actions sebelumnya
    actions.innerHTML = ''; 
    
    // 1. Buat tombol Konfirmasi (Ya)
    const confirmBtn = document.createElement('button');
    confirmBtn.textContent = 'Ya, Lanjutkan';
    confirmBtn.className = actionType === 'danger' ? 'danger-btn' : 'save-btn';
    confirmBtn.addEventListener('click', () => {
        closeModal('custom-dialog');
        if (typeof confirmCallback === 'function') {
            confirmCallback();
        }
    });

    // 2. Buat tombol Batal
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'cancel-btn';
    cancelBtn.textContent = 'Batal';
    cancelBtn.addEventListener('click', () => {
        closeModal('custom-dialog');
        if (typeof cancelCallback === 'function') {
            cancelCallback();
        }
    });
    actions.appendChild(confirmBtn);
    actions.appendChild(cancelBtn);
    
    openModal('custom-dialog');
}


// --- AI ASSISTANT FUNCTION ---
function openAiAssistantModal() {
    closeModal('custom-dialog');
    openModal('ai-assistant-modal');
    const chatMessages = document.getElementById('chat-messages');
    if (chatMessages.children.length === 0) {
         addAiMessage("Halo! Saya Asisten AI Tanaman.");
         addAiMessage(`Ketik <b>/fitur</b> untuk melihat fitur yang ada.`);
    }
}

// Tambahkan fungsi formatTime dan Ganti addChatMessage yang lama:
function formatTime() {
    const now = new Date();
    // Format waktu menjadi HH:mm (misalnya 16:05)
    return now.getHours().toString().padStart(2, '0') + ':' + 
           now.getMinutes().toString().padStart(2, '0');
}

function addChatMessage(message, sender) { 
    const chatMessages = document.getElementById('chat-messages'); 
    const messageDiv = document.createElement('div'); 
    messageDiv.className = `chat-message ${sender}`; 
    
    // Panggil fungsi formatTime() yang baru
    const timestampHTML = `<span class="chat-timestamp">${formatTime()}</span>`;
    
    // Ganti baris messageDiv.innerHTML agar ada timestamp
    messageDiv.innerHTML = `
        <div class="chat-bubble">
            ${message}
            ${timestampHTML} 
        </div>
    `;

    chatMessages.appendChild(messageDiv); 
    chatMessages.scrollTop = chatMessages.scrollHeight; 
} 

function addUserMessage(message) { addChatMessage(message, 'user'); } 
function addAiMessage(message) { addChatMessage(message, 'ai'); } 


function addUserMessage(message) { addChatMessage(message, 'user'); }
function addAiMessage(message) { addChatMessage(message, 'ai'); }

function sendChatMessage() {
    const input = document.getElementById('chat-input');
    const message = input.value.trim();
    if (!message) return;
    addUserMessage(message);
    input.value = '';
    setTimeout(() => {
        const aiResponse = getAiResponse(message);
        addAiMessage(aiResponse);
    }, 800);
}

document.getElementById('chat-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        sendChatMessage();
        e.preventDefault(); 
    }
});

/* =========================================
   🧠 EINSTEIN OFFLINE AI ENGINE (VERSION 3.0)
   ========================================= */

// Helper untuk mendapatkan nilai harvest mentah (non-formatted)
function getRawTotalHarvest() {
    if (typeof records === 'undefined' || !Array.isArray(records)) return 0; 
    return records
        .filter(r => r.type === 'Panen')
        .reduce((sum, r) => sum + (parseFloat(r.quantity) || 0), 0);
}

// Helper: Total Biaya Pupuk Historis (RP)
function getRawTotalFertilizerCost() {
    if (typeof fertilizers === 'undefined' || !Array.isArray(fertilizers)) return 0;
    
    // Menghitung (Harga per kg * Berat Awal (kg)) untuk semua item
    const totalCost = fertilizers.reduce((sum, f) => {
        const price = parseFloat(f.price) || 0; 
        const initialWeight = parseFloat(f.initialWeight) || 0;
        return sum + (price * initialWeight);
    }, 0);
    
    return totalCost;
}

// Helper: Rata-rata Panen (AVG Harvest per catatan)
function getRawAverageHarvest() {
    if (typeof records === 'undefined' || !Array.isArray(records)) return 0;
    const harvestRecords = records.filter(r => r.type === 'Panen');
    if (harvestRecords.length === 0) return 0;
    const total = harvestRecords.reduce((sum, r) => sum + (parseFloat(r.quantity) || 0), 0);
    return total / harvestRecords.length;
}

// Helper: Hari Sejak Pemupukan Terakhir
function getDaysSinceLastFertilization() {
    if (typeof records === 'undefined' || !Array.isArray(records)) return null;
    const lastFertilizer = records.find(r => r.type === 'Pemupukan');
    if (!lastFertilizer) return null; // No record found

    const lastDate = new Date(lastFertilizer.date);
    const today = new Date();
    // Hitung perbedaan waktu dalam milidetik dan konversi ke hari
    const diffTime = Math.abs(today.getTime() - lastDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays;
}

// Helper: Raw Harvest Productivity per Tree (kg/pokok historis)
function getRawProductivityPerTree() {
    const totalHarvest = getRawTotalHarvest(); 
    const totalTrees = gardens.reduce((sum, g) => sum + (parseInt(g.plantCount) || 0), 0);
    if (totalTrees === 0) return 0;
    return totalHarvest / totalTrees;
}


const aiAnalytics = {
    getTotalHarvest: () => {
        const total = getRawTotalHarvest(); 
        return total > 0 
            ? `Total panen yang tercatat di sistem sampai saat ini adalah **${total.toLocaleString('id-ID')} kg**.` 
            : "Belum ada data panen yang tercatat, Bos.";
    },
    getLastFertilizer: () => {
        const last = records.find(r => r.type === 'Pemupukan'); 
        if (!last) return "Sepertinya belum ada catatan pemupukan sama sekali.";
        return `Terakhir kali memupuk tanggal **${last.date}**. Pakai pupuk **${last.pupukType || 'Tidak Tercatat'}** dosis ${last.dose || 'Tidak Tercatat'}g/pohon.`;
    },
    countTrees: () => {
        const total = gardens.reduce((sum, g) => sum + (parseInt(g.plantCount) || 0), 0);
        return `Total populasi tanaman di semua kebun tercatat ada **${total} pokok**.`;
    },
    checkStock: (keyword) => {
        const items = fertilizers.filter(f => f.name.toLowerCase().includes(keyword));
        if (items.length === 0) return `Stok pupuk "${keyword}" kosong di gudang.`;
        return items.map(f => `- **${f.name}**: Sisa ${f.currentWeight} kg`).join('\n');
    },
    
    // FITUR V4.0: Rekomendasi Dosis Pupuk
    getFertilizerRecs: (ageType) => {
        const recs = {
            'tbm1': "Usia 1 Tahun (TBM 1):\n- Urea: 0.5 kg/pokok/tahun\n- RP/TSP: 0.5 kg/pokok/tahun\n- MOP: 0.25 kg/pokok/tahun\n- Kieserite: 0.25 kg/pokok/tahun\n**Diberikan 3-4 kali aplikasi per tahun.**",
            'tbm3': "Usia 3 Tahun (TBM 3):\n- Urea: 1.5 kg/pokok/tahun\n- RP/TSP: 1.0 kg/pokok/tahun\n- MOP: 2.0 kg/pokok/tahun\n- Kieserite: 1.5 kg/pokok/tahun\n**Diberikan 2-3 kali aplikasi per tahun.**",
            'tm': "Usia 4 Tahun ke atas (TM):\n- Urea: 2.5 kg/pokok/tahun\n- RP/TSP: 1.5 kg/pokok/tahun\n- MOP: 4.0 kg/pokok/tahun\n- Kieserite: 2.0 kg/pokok/tahun\n**Diberikan 2 kali aplikasi per tahun.**"
        };
        
        let key = ageType.includes('tm') || ageType.includes('4') ? 'tm' : 
                  ageType.includes('3') ? 'tbm3' : 'tbm1';
                  
        return `🗓️ **Rekomendasi Pupuk ${key.toUpperCase()} (Standard):**\n${recs[key]}`;
    },
    
    // FITUR V5.0 REVISI: Total Biaya Pupuk
    getTotalFertilizerCost: () => {
        const cost = getRawTotalFertilizerCost();
        
        if (cost === 0) return "Belum ada data harga/berat awal pupuk yang tercatat.";
        
        return `💰 **TOTAL BIAYA PUPUK HISTORIS**\nTotal Uang yang dikeluarkan untuk pembelian pupuk tercatat: **Rp ${cost.toLocaleString('id-ID', { maximumFractionDigits: 0 })}**`;
    },
    
    // FITUR V6.0: Analisis Tren Panen
    getHarvestTrend: () => {
        const harvestRecords = records.filter(r => r.type === 'Panen');
        if (harvestRecords.length < 2) return "Perlu minimal 2 catatan panen untuk menganalisis tren.";

        const lastHarvest = parseFloat(harvestRecords[0].quantity) || 0;
        const avgHarvest = getRawAverageHarvest();
        const diff = lastHarvest - avgHarvest;
        
        let trendText = "";
        
        if (diff > (avgHarvest * 0.1)) { 
            trendText = `📈 **MENINGKAT PESAT!** Panen terakhir (${lastHarvest.toLocaleString('id-ID')} kg) **${((diff/avgHarvest)*100).toFixed(1)}%** lebih tinggi dari rata-rata historis (${avgHarvest.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg).`;
        } else if (diff > 0) {
            trendText = `⬆️ **MENINGKAT.** Panen terakhir (${lastHarvest.toLocaleString('id-ID')} kg) sedikit di atas rata-rata (${avgHarvest.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg). Pertahankan!`;
        } else if (diff < (avgHarvest * -0.1)) { 
            trendText = `📉 **MENURUN DRASTIS!** Panen terakhir (${lastHarvest.toLocaleString('id-ID')} kg) **${((diff/avgHarvest)*-100).toFixed(1)}%** di bawah rata-rata historis (${avgHarvest.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg). Perlu dievaluasi.`;
        } else if (diff < 0) {
            trendText = `⬇️ **MENURUN.** Panen terakhir (${lastHarvest.toLocaleString('id-ID')} kg) sedikit di bawah rata-rata (${avgHarvest.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg).`;
        } else {
            trendText = "↔️ **STABIL.** Hasil panen terakhir sama persis dengan rata-rata historis.";
        }
        
        return `✅ **ANALISIS TREN PANEN**\n${trendText}`;
    },
    
    // FITUR V7.0: Peringatan Stok Pupuk Rendah
    checkLowStock: () => {
        if (typeof fertilizers === 'undefined' || fertilizers.length === 0) return "Belum ada pupuk yang terdaftar di stok, Bos.";
        
        const lowStockItems = fertilizers.filter(f => {
            const initial = parseFloat(f.initialWeight) || 0;
            const current = parseFloat(f.currentWeight) || 0;
            // Warning if current stock is less than 10% of initial stock AND current stock is less than 50kg
            return initial > 0 && current < (initial * 0.1) && current < 50; 
        });

        if (lowStockItems.length === 0) {
            return "✅ Semua stok pupuk dalam kondisi AMAN dan di atas batas minimal. Tidak ada yang perlu dibeli segera.";
        }
        
        let response = "🚨 **PERINGATAN STOK RENDAH!**\nBeberapa pupuk mendekati habis (<10% sisa atau <50kg):\n";
        response += lowStockItems.map(f => 
            `- **${f.name}**: Sisa **${f.currentWeight.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg** (AWAL: ${f.initialWeight} kg)`
        ).join('\n');
        response += "\n\nMohon segera lakukan pembelian ulang.";
        
        return response;
    },
    
    // FITUR V8.0: Analisis Biaya Pupuk per Kg Panen
    getCostPerKgHarvest: () => {
        const totalCost = getRawTotalFertilizerCost();
        const totalHarvest = getRawTotalHarvest();
    
        if (totalHarvest === 0) return "Belum ada data panen yang tercatat. Analisis tidak bisa dihitung.";
        if (totalCost === 0) return "Belum ada data harga/berat awal pupuk yang tercatat untuk menghitung total biaya.";
    
        const costPerKg = totalCost / totalHarvest;
        let commentary;
        
        if (costPerKg < 500) {
            commentary = "🚀 **FANTASTIS!** Biaya pupuk Anda sangat rendah per kg panen. Efisiensi luar biasa!";
        } else if (costPerKg < 1000) {
            commentary = "👍 **SANGAT BAIK.** Biaya pupuk per kg panen berada di level kompetitif.";
        } else if (costPerKg < 1500) {
            commentary = "⚠️ **PERLU PERHATIAN.** Biaya pupuk per kg panen mulai tinggi. Cek ulang dosis, jenis pupuk, dan kemungkinan panen tidak optimal.";
        } else {
            commentary = "🚨 **TINGGI!** Biaya pupuk Anda mahal dibandingkan hasil panen. Harus segera dievaluasi atau profit akan tergerus.";
        }
    
        return `💲 **ANALISIS BIAYA PUPUK / KG PANEN**\nTotal Biaya Pupuk Historis: Rp ${totalCost.toLocaleString('id-ID', { maximumFractionDigits: 0 })}\nTotal Panen Historis: ${totalHarvest.toLocaleString('id-ID')} kg\n-------------------\n**Biaya Pupuk per Kg TBS: Rp ${costPerKg.toLocaleString('id-ID', { maximumFractionDigits: 0 })}**\n\n*Komentar AI:* ${commentary}`;
    },
    
    // FITUR V9.0: Peringatan Jadwal Pemupukan Ulang
    checkFertilizationSchedule: () => {
        const days = getDaysSinceLastFertilization();
        const thresholdDays = 90; // Siklus ideal 3 bulan (90 hari)

        if (days === null) return "❌ **JADWAL KOSONG.** Belum ada catatan pemupukan sama sekali. Kapan mau mulai, Bos?";
        
        if (days > thresholdDays) {
            const overDue = days - thresholdDays;
            return `⏰ **JADWAL TERLAMBAT!**\nTerakhir memupuk **${days} hari** yang lalu. Sudah terlambat **${overDue} hari** dari jadwal ideal 3 bulanan. Segera lakukan pemupukan ulang!`;
        } else if (days > thresholdDays - 30) { // 30 hari sebelum deadline
            const daysLeft = thresholdDays - days;
            return `🔔 **PERSIAPAN PUPUK.**\nTerakhir memupuk **${days} hari** yang lalu. Tinggal **${daysLeft} hari** lagi menuju jadwal ideal (90 hari). Mulai siapkan stok sekarang.`;
        } else {
            return `✅ **JADWAL AMAN.** Terakhir memupuk ${days} hari yang lalu. Masih ada waktu cukup sebelum pemupukan selanjutnya (90 hari).`;
        }
    },
    
    // FITUR V10.0: Analisis Produktivitas Panen per Pohon
    getHarvestProductivity: () => {
        const totalHarvest = getRawTotalHarvest();
        const totalTrees = gardens.reduce((sum, g) => sum + (parseInt(g.plantCount) || 0), 0);
        const productivity = getRawProductivityPerTree();

        if (totalTrees === 0) return "Belum ada kebun yang terdaftar (Jumlah Pohon 0). Tidak bisa menghitung produktivitas per pohon.";
        if (totalHarvest === 0) return "Belum ada data panen yang tercatat. Produktivitas per pohon masih nol.";

        let commentary;
        
        // Komentar didasarkan pada total hasil historis/pokok, bukan per tahun.
        if (productivity > 150) {
            commentary = "🚀 **PERFORMANS SANGAT KUAT!** Rata-rata hasil historis per pohon menunjukkan manajemen kebun yang efektif dan sehat.";
        } else if (productivity > 80) {
            commentary = "👍 **CUKUP BAIK.** Produktivitas di atas rata-rata dasar. Pertahankan pemupukan dan perawatan.";
        } else if (productivity > 30) {
            commentary = "⚠️ **SEDANG.** Produktivitas masih rendah atau data panen masih sedikit. Jika kebun sudah TM, perlu evaluasi intensif.";
        } else {
            commentary = "🚨 **SANGAT RENDAH.** Produktivitas sangat minim. Ini wajar jika kebun masih TBM atau baru mulai panen.";
        }

        return `🌳 **PRODUKTIVITAS PANEN PER POHON (HISTORIS)**\nTotal Panen: ${totalHarvest.toLocaleString('id-ID')} kg\nTotal Pohon: ${totalTrees.toLocaleString('id-ID')} pokok\n-------------------\n**Rata-rata Hasil per Pohon: ${productivity.toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg/pokok**\n\n*Komentar AI:* ${commentary}`;
    },
    
    // FITUR V11.0: Analisis Margin Profit per Kg TBS
    getProfitMarginPerKg: (price) => {
        const totalCost = getRawTotalFertilizerCost();
        const totalHarvest = getRawTotalHarvest();

        if (totalHarvest === 0) return "Belum ada data panen yang tercatat. Analisis Margin Profit tidak bisa dihitung.";
        if (totalCost === 0) return "Belum ada data harga/berat awal pupuk yang tercatat untuk menghitung biaya per kg.";

        const costPerKg = totalCost / totalHarvest;
        const margin = price - costPerKg;
        
        let commentary;
        
        if (margin < 0) {
            commentary = "🛑 **RUGI!** Margin negatif. Total biaya pupuk melebihi harga jual TBS. HARUS EVALUASI BIAYA PUPUK!";
        } else if (margin < price * 0.2) { // Margin is less than 20% of selling price
            commentary = "⚠️ **MARGIN RENDAH.** Margin profit per kg kecil. Perlu meningkatkan efisiensi biaya lain atau meningkatkan hasil panen.";
        } else {
            commentary = "💰 **MARGIN SEHAT.** Margin profit per kg sangat baik. Pertahankan efisiensi biaya dan produktivitas kebun.";
        }

        return `📈 **ANALISIS MARGIN PROFIT PER KG TBS**\n> Harga Jual TBS (Input): Rp ${price.toLocaleString('id-ID', { maximumFractionDigits: 0 })}/kg\n> Biaya Pupuk Historis per Kg TBS: Rp ${costPerKg.toLocaleString('id-ID', { maximumFractionDigits: 0 })}/kg\n-------------------\n**MARGIN PROFIT BERSIH per Kg: Rp ${margin.toLocaleString('id-ID', { maximumFractionDigits: 0 })}**\n\n*Komentar AI:* ${commentary}`;
    }
};

// 2. BASIS PENGETAHUAN MENDALAM (DEEP KNOWLEDGE)
const aiKnowledge = {
    sawit: {
        keywords: ['sawit', 'kelapa sawit', 'tbs'],
        facts: [
            "Jarak tanam sawit **9m x 9m x 9m** (segitiga sama sisi) menghasilkan populasi **143 pohon/hektar**.",
            "Standar panen: Minimal 2 brondolan lepas alami di piringan. Jangan panen buah mentah, rendemen minyaknya rendah!",
            "Kastrasi (buang bunga) dilakukan umur 12-20 bulan. Tujuannya biar batang besar & seragam dulu, jangan nafsu buah pasir.",
            "Piringan (bokoran) harus bersih radius 1.5 - 2 meter agar pupuk tidak dimakan gulma, tapi jangan sampai tanah gundul total (erosi).",
            "Tunas pasir (sanitasi) dilakukan sebelum panen perdana. Buang pelepah kering dan bunga jantan."
        ],
        hama: {
            'ulat': "Ulat Api/Kantong: Semprot **Deltametrin** (Decis) atau **Sipermetrin** (Ripcord). Kalau serangan dikit, kutip manual aja pake sarung tangan.",
            'kumbang': "Kumbang Tanduk (Oryctes): Serang TBM. Pake **Feromon** (Pherotrap) buat jebak, atau tabur **Karbofuran** di pucuk (hati-hati racun).",
            'tikus': "Tikus makan buah/bunga: Pake racun antikoagulan (Ratgone) di ketiak pelepah. Musuh alaminya Burung Hantu."
        }
    },
    pupuk: {
        defisiensi: {
            kuning: "Daun menguning bisa berkaitan dengan kekurangan unsur hara, drainase, akar, atau penyakit. Periksa pola daun yang terdampak, umur tanaman, kondisi tanah, dan riwayat pemupukan sebelum menentukan tindakan.",
            bintik: "Bintik oranye atau cokelat dapat disebabkan gangguan hara, jamur, atau kerusakan daun. Amati apakah bercak menyebar, muncul di daun tua/muda, dan apakah ada gejala lain. Foto serta pemeriksaan lapangan diperlukan untuk memastikan penyebab.",
            putih: "Daun pucat atau keriting tidak menunjuk pada satu penyebab pasti. Periksa hama, kondisi pucuk, akar, air, dan riwayat penggunaan herbisida. Hindari memberi pupuk atau pestisida secara spekulatif.",
            ungu: "Warna keunguan dapat berkaitan dengan stres tanaman atau ketidakseimbangan hara, tetapi bukan diagnosis pasti. Periksa umur daun, kondisi akar, kelembapan tanah, dan pola gejala pada beberapa tanaman."
        }
    },
    racun: {
        herbisida: {
            'kuning': "**Glifosat** (sistemik): Mati sampai akar, tapi lama (7-10 hari). Bagus buat ilalang/teki. Jangan kena daun sawit muda!",
            'biru': "**Paraquat** (kontak): Mati cepat (bakar), tapi akarnya hidup lagi. Bagus buat piringan (bokoran) biar akar sawit aman.",
            'kayu': "**Triklopir** (Garlon) atau **Metsulfuron** (Ally): Spesialis anak kayu, pakis, dan keladi liar."
        },
        fungisida: {
            'ganoderma': "Ganoderma (Jamur Akar): Belum ada obat paten. Pencegahan pake **Trichoderma** saat tanam. Isolasi parit gajah kalo ada yang kena.",
            'bercak': "Bercak Daun (Curvularia): Semprot **Mankozeb** atau **Difenokonazol**."
        }
    }
};

// 3. LOGIKA HUMANIS & KONTEKSTUAL
const aiPersona = {
    Toxic: ["Maaf, bahasa seperti itu tidak saya tanggapi. Yuk kita fokus ke kebunmu, tanya soal pupuk, panen, atau biaya ya.", "Saya lebih nyaman membahas kebun. Ada data pupuk, panen, atau catatan yang mau dicek?", "Coba pakai bahasa yang lebih sopan ya. Saya siap bantu soal tanaman dan keuangan kebun."],
    greetings: ["Halo Bos! Siap bantu urus kebun.", "Hadir. Gimana kondisi kebun hari ini?", "Oi Bos, ada yang bisa dibantu?", "Halo, Asisten siap 86."],
    agrees: ["Siap laksanakan!", "Copy that, beres.", "Oke, data diamankan.", "Mantap, udah dieksekusi."],
    confused: ["Waduh, gagal paham saya.", "Bisa pake bahasa lain Bos?", "Maksudnya gimana tuh?", "Otak saya belum nyampe situ Bos, coba lebih simpel."],
    encouragement: ["Semangat, Bos! Kebun yang bagus itu hasil kerja keras yang konsisten.", "Gas pol, jangan kasih kendor! Panen raya di depan mata.", "Istirahat dulu kalau capek, Bos. Biar besok makin fresh ngurus kebunnya."],
    status: ["Lancar jaya Bos! Saya siap 24 jam.", "Saya mah bagus-bagus aja Bos, tergantung data yang masuk. Ada yang seru hari ini?", "Siap! Semua sistem hijau, data aman."],
    fallback: ["Maaf Bos, pertanyaan itu di luar area sawit saya. Coba fokus ke pupuk, panen, atau biaya ya.", "Hmm, saya belum terprogram untuk menjawab itu. Mau coba tanya soal biaya pupuk per kg panen?", "Saya bingung, Bos. Coba tanyakan hal lain yang berhubungan dengan kebun."]
};
function getRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// 4. ACTION HANDLERS (AI YANG BEKERJA)

function aiActionAddStock(text) {
    // Regex pintar: deteksi angka desimal, kg/sak/karung
    let qtyMatch = text.match(/(\d+[\.,]?\d*)\s*(kg|sak|karung|zak)/i) || text.match(/(\d+[\.,]?\d*)/);
    let nameClean = text.replace(/tambah|beli|stok|pupuk|kg|sak|karung|zak|rp|harga/gi, "").replace(/\d+/g, "").trim();
    
    if (nameClean.length < 2) nameClean = "Pupuk Baru";
    let weight = qtyMatch ? parseFloat(qtyMatch[1].replace(',', '.')) : 0;
    
    // Auto-convert Sak ke KG (Asumsi 1 sak = 50kg)
    if (text.match(/sak|karung|zak/i)) {
        weight *= 50;
        nameClean += " (ex-Sak)";
    }

    if (weight > 0) {
        const newFert = {
            id: Date.now().toString(),
            name: nameClean.charAt(0).toUpperCase() + nameClean.slice(1),
            dateBuy: new Date().toISOString().slice(0, 10),
            price: 0,
            currentWeight: weight,
            initialWeight: weight
        };
        fertilizers.unshift(newFert);
        saveFertilizers();
        if(currentRecordType === 'Daftar Pupuk') renderFertilizerList();
        return `${getRandom(aiPersona.agrees)} Stok **${newFert.name}** sebanyak **${weight} kg** berhasil ditambahkan!`;
    }
    return "Berapa banyak stoknya? Sebutin angkanya. Contoh: 'tambah stok KCL 2 sak' atau 'beli urea 50kg'.";
}

function aiActionAddGarden(text) {
    let name = text.replace(/buat|bikin|tambah|kebun|lahan|baru/gi, "").trim();
    if(name.length < 3) return "Kebun apa namanya Bos? Contoh: 'Buat kebun Sawit Blok C'";
    
    let variety = "-";
    if(name.toLowerCase().includes('sawit')) variety = "Kelapa Sawit";
    if(name.toLowerCase().includes('durian')) variety = "Durian";

    const newGarden = {
        id: Date.now().toString(),
        title: name.charAt(0).toUpperCase() + name.slice(1),
        dateTanam: new Date().toISOString().slice(0, 10),
        plantCount: 0,
        varieties: variety,
        area: 0
    };
    gardens.unshift(newGarden);
    saveGardens();
    if(currentRecordType === 'Daftar Kebun') renderGardenList();
    return `${getRandom(aiPersona.agrees)} Kebun **${newGarden.title}** sudah dibuat.`;
}

function aiActionAddNote(text) {
    let type = 'Perawatan';
    if (text.match(/panen|petik/i)) type = 'Panen';
    else if (text.match(/pupuk|cor|tabur/i)) type = 'Pemupukan';
    else if (text.match(/semprot|spray/i)) type = 'Penyemprotan';
    else if (text.match(/pruning|tunas/i)) type = 'Pruning';
    else if (text.match(/kastrasi|bunga/i)) type = 'Kastrasi';
    
    let amountMatch = text.match(/(\d+[\.,]?\d*)/);
    let amount = amountMatch ? parseFloat(amountMatch[1].replace(',', '.')) : 0;
    let notes = text.replace(/catat|tulis|input|data|panen|pupuk|kg|gram|batang|pokok/gi, "").trim();

    const newRecord = {
        id: Date.now().toString(),
        type: type,
        plantName: "Catatan AI",
        date: new Date().toISOString().slice(0, 10),
        notes: `Via AI: ${notes}`,
        quantity: amount,
        totalUsed: (type === 'Pemupukan' ? amount * 1000 : 0) // asumsi input kg
    };
    
    records.unshift(newRecord);
    saveRecords();
    if(currentRecordType === 'Dashboard' || currentRecordType === 'Daftar Catatan') {
        renderRecordList(); renderDashboard();
    }
    return `${getRandom(aiPersona.agrees)} Catatan **${type}** disimpan.`;
}

// 5. OTAK UTAMA (MAIN BRAIN CONTROLLER)
function getAiResponseLegacy(message) {
    const msg = message.toLowerCase();
    
    if (msg.trim() === '/fitur' || msg.trim() === 'fitur') {
        const featureList = `
🤖 **Daftar Fitur Asisten (OFFLINE V4.0)**
━━━━━━━━━━━━━━━━━━━━━━━━

💰 **[1]. Analisis Finansial**
 • Margin Profit/Kg ➔ *"Margin profit harga 2500"*
 • Biaya per Kg Panen ➔ *"Biaya pupuk per kg"*
 • Total Pengeluaran ➔ *"Total biaya pupuk"*

📈 **[2]. Kinerja & Produktivitas**
 • Analisis Tren Panen ➔ *"Tren panen"*
 • Produktivitas Pohon ➔ *"Rata-rata hasil per pokok"*
 • Hitung Populasi ➔ *"Populasi 10 hektar"*

📦 **[3]. Perencanaan & Stok**
 • Jadwal Pemupukan ➔ *"Cek jadwal pupuk ulang"*
 • Peringatan Stok ➔ *"Kondisi stok pupuk"*
 • Cek Stok Spesifik ➔ *"Cek stok MOP"*

⚡ **[4]. Input Data Cepat**
 • Catat Panen ➔ *"Catat panen 4 ton"*
 • Tambah Stok ➔ *"Tambah stok Urea 2 sak"*
 • Buat Kebun Baru ➔ *"Buat kebun Blok C"*

🌱 **[5]. Konsultasi Teknis**
 • Rekomendasi Dosis ➔ *"Dosis pupuk TBM 3 tahun"*
 • Diagnosa Defisiensi ➔ *"Daun kuning kenapa?"*
 • Info Hama/Racun ➔ *"Cara basmi kumbang tanduk"*

🔄 **[6]. Konversi Satuan**
 • Konversi Berat ➔ *"Konversi 500 kg ke gram"*
 • Konversi Luas ➔ *"Konversi 500 m2 ke hektar"*

🧠 **[7]. Einstein Offline Intelligence V5.0**
 • Memahami variasi bahasa sehari-hari dan beberapa typo umum
 • Analisis intent berbasis frasa dan konteks percakapan
 • Ringkasan cerdas lintas data kebun, panen, dan inventaris
 • Insight kualitas data dan tindak lanjut berdasarkan data aktual
 • Memori percakapan sementara selama sesi aktif
 • Semua pemrosesan berlangsung lokal; tanpa API dan internet
`;
        return featureList;
    }



    // --- A. INTENT: ANALISIS DATA USER ---
    if (msg.includes('total panen') || msg.includes('dapat berapa')) return aiAnalytics.getTotalHarvest();
    if (msg.includes('terakhir') && (msg.includes('pupuk') || msg.includes('makan'))) return aiAnalytics.getLastFertilizer();
    if (msg.includes('jumlah pohon') || msg.includes('berapa batang')) return aiAnalytics.countTrees();
    if (msg.includes('cek stok') || msg.includes('sisa pupuk')) {
        const keyword = msg.replace('cek stok', '').replace('sisa pupuk', '').trim();
        return keyword ? aiAnalytics.checkStock(keyword) : "Mau cek stok pupuk apa? Sebut namanya.";
    }
    
    // FITUR V11.0: ANALISIS MARGIN PROFIT PER KG
    if (msg.includes('margin profit') || msg.includes('untung per kg') || msg.includes('selisih harga')) {
        // Regex untuk mencari angka di dekat kata 'harga', 'rp', atau 'jual'
        const priceMatch = msg.match(/harga\s*(\d{3,}(?:\.?\d{3})*)/i) || msg.match(/(\d{3,}(?:\.?\d{3})*)/);
        let price = priceMatch ? parseInt(priceMatch[1].replace(/\./g, '')) : 0;
        
        if (price === 0) {
            return `Berapa harga jual TBS per kg saat ini, Bos? (Contoh: Hitung margin harga 2300)`;
        }
        
        return aiAnalytics.getProfitMarginPerKg(price);
    }

    // FITUR V10.0: PRODUKTIVITAS PANEN PER POHON
    if (msg.includes('produktivitas per pohon') || msg.includes('rata-rata hasil per pohon') || msg.includes('hasil per pokok')) {
        return aiAnalytics.getHarvestProductivity();
    }

    // FITUR V9.0: PERINGATAN JADWAL PUPUK ULANG
    if (msg.includes('jadwal pupuk ulang') || msg.includes('kapan pupuk lagi') || msg.includes('cek pemupukan')) {
        return aiAnalytics.checkFertilizationSchedule();
    }
    
    // FITUR V8.0: ANALISIS BIAYA PUPUK PER KG PANEN
    if (msg.includes('biaya pupuk per kg') || msg.includes('cost per kg') || msg.includes('analisis cost')) {
        return aiAnalytics.getCostPerKgHarvest();
    }

    // FITUR V7.0: PERINGATAN STOK RENDAH
    if (msg.includes('kondisi stok') || msg.includes('stok harus dibeli') || msg.includes('stok kurang')) {
        return aiAnalytics.checkLowStock();
    }

    // FITUR V6.0: ANALISIS TREN PANEN
    if (msg.includes('tren panen') || msg.includes('analisis panen') || msg.includes('kinerja panen')) {
        return aiAnalytics.getHarvestTrend();
    }

    // FITUR V5.0 REVISI: TOTAL BIAYA PUPUK HISTORIS
    if (msg.includes('total biaya pupuk') || msg.includes('pengeluaran pupuk') || msg.includes('modal pupuk')) {
        return aiAnalytics.getTotalFertilizerCost();
    }

    // FITUR V4.0: PROFIT CALCULATION (Gross Revenue)
    if (msg.includes('hitung profit') || msg.includes('untung panen') || msg.includes('harga jual')) {
        const rawHarvest = getRawTotalHarvest();
        if (rawHarvest === 0) return "Data panen masih kosong, Bos. Silakan catat panen dulu.";
        
        // Regex untuk mencari angka di dekat kata 'harga', 'rp', atau 'jual'
        const priceMatch = msg.match(/harga\s*(\d{3,}(?:\.?\d{3})*)/i) || msg.match(/(\d{3,}(?:\.?\d{3})*)/);
        let price = priceMatch ? parseInt(priceMatch[1].replace(/\./g, '')) : 0;

        if (price === 0) {
            return `Total panen Anda **${rawHarvest.toLocaleString('id-ID')} kg**. Berapa harga jual TBS per kg saat ini? (Contoh: Hitung profit harga 2300)`;
        }

        const profit = rawHarvest * price;
        return `💵 **ESTIMASI PENDAPATAN KOTOR**\nTotal Panen: ${rawHarvest.toLocaleString('id-ID')} kg\nHarga Jual: Rp ${price.toLocaleString('id-ID')}/kg\n-------------------\n**Total Profit: Rp ${profit.toLocaleString('id-ID')}**`;
    }
    
    // FITUR V4.0: FERTILIZER DOSAGE REC
    if (msg.includes('rekomendasi pupuk') || msg.includes('dosis pupuk') || msg.includes('jadwal pupuk')) {
        let age = msg.match(/tbm|tm|\d+\s*tahun|umur\s*\d+/);
        age = age ? age[0] : 'tbm1'; // Default ke TBM 1
        return aiAnalytics.getFertilizerRecs(age);
    }
    
    // --- B. INTENT: ACTION ---
    if (msg.match(/tambah stok|beli pupuk/)) return aiActionAddStock(msg);
    if (msg.match(/buat kebun|tambah kebun/)) return aiActionAddGarden(msg);
    if (msg.match(/catat|tulis/)) return aiActionAddNote(msg);
    
    // --- C. INTENT: KONTEKS CUACA ---
    if (msg.includes('hujan')) return "Lagi hujan Bos? 🌧️ **Jangan memupuk** dulu ya, nanti hanyut. Kalau nyemprot juga percuma luntur. Ngopi dulu aja.";
    if (msg.includes('panas')) return "Cuaca panas? ☀️ Waktu yang pas buat nyemprot herbisida sistemik (racun kuning) biar serapannya mantap.";

    // --- D. INTENT: KNOWLEDGE SAWIT ---
    if (aiKnowledge.sawit.keywords.some(k => msg.includes(k))) {
        // Hama
        if (msg.includes('ulat')) return aiKnowledge.sawit.hama.ulat;
        if (msg.includes('kumbang') || msg.includes('tanduk')) return aiKnowledge.sawit.hama.kumbang;
        if (msg.includes('tikus')) return aiKnowledge.sawit.hama.tikus;
        
        // Teknis
        if (msg.includes('jarak')) return aiKnowledge.sawit.facts[0];
        if (msg.includes('panen')) return aiKnowledge.sawit.facts[1];
        if (msg.includes('kastrasi') || msg.includes('bunga')) return aiKnowledge.sawit.facts[2];
        if (msg.includes('piringan') || msg.includes('semak')) return aiKnowledge.sawit.facts[3];
        return `Fakta Sawit: ${getRandom(aiKnowledge.sawit.facts)}`;
    }

    // --- E. INTENT: DIAGNOSA & RACUN ---
    if (msg.includes('daun') || msg.includes('kuning') || msg.includes('bintik')) {
        if (msg.includes('kuning')) return aiKnowledge.pupuk.defisiensi.kuning;
        if (msg.includes('bintik') || msg.includes('oranye')) return aiKnowledge.pupuk.defisiensi.bintik;
        if (msg.includes('putih') || msg.includes('keriting')) return aiKnowledge.pupuk.defisiensi.putih;
        if (msg.includes('ungu')) return aiKnowledge.pupuk.defisiensi.ungu;
    }
    
    if (msg.includes('racun') || msg.includes('obat') || msg.includes('basmi')) {
        if (msg.includes('ilalang') || msg.includes('kuning')) return aiKnowledge.racun.herbisida.kuning;
        if (msg.includes('bakar') || msg.includes('cepat')) return aiKnowledge.racun.herbisida.biru;
        if (msg.includes('kayu') || msg.includes('pakis')) return aiKnowledge.racun.herbisida.kayu;
        if (msg.includes('jamur') || msg.includes('ganoderma')) return aiKnowledge.racun.fungisida.ganoderma;
        return "Mau basmi apa? Rumput, Anak kayu, atau Jamur?";
    }

    // --- F. INTENT: KALKULATOR POPULASI ---
    // Regex: "populasi 2 hektar"
    const popMatch = msg.match(/populasi\s+(\d+[\.,]?\d*)\s*(ha|hektar)/);
    if (popMatch) {
        const ha = parseFloat(popMatch[1].replace(',', '.'));
        const trees = Math.round(ha * 143); // Standar 143 SPH
        return `🧮 Untuk lahan **${ha} Hektar** dengan jarak tanam 9x9m (Mata Lima), populasi standarnya adalah sekitar **${trees} pohon** (+/-).`;
    }

    // --- G. INTENT: KONVERSI ---
    const conv = msg.match(/(konversi|ubah|berapa)\s+([\d\.]+)\s*([a-z0-9]+)\s+(ke|menjadi)\s*([a-z0-9]+)/);
    if (conv) {
        const val = parseFloat(conv[2]);
        const from = conv[3];
        const to = conv[5];
        if (from.includes('m') && to.includes('hektar')) return `📟 ${val} m² = **${val/10000} Hektar**.`;
        if (from.includes('hektar') && to.includes('m')) return `📟 ${val} Ha = **${(val*10000).toLocaleString('id-ID')} m²**.`;
        if (from === 'kg' && to === 'gram') return `📟 ${val} kg = **${(val*1000).toLocaleString('id-ID')} gram**.`;
        if (from === 'ton' && to === 'kg') return `📟 ${val} Ton = **${(val*1000).toLocaleString('id-ID')} kg**.`;
    }

    // --- H. FALLBACK & GENERAL CHAT ---
    if (msg.includes('halo') || msg.includes('hai') || msg.includes('pagi') || msg.includes('siang') || msg.includes('malam')) return getRandom(aiPersona.greetings);
    if (msg.includes('makasih') || msg.includes('terima kasih') || msg.includes('thanks')) return "Sama-sama Bos! Jangan lupa ngopi ☕";
    if (msg.includes('siapa pencipta lu?') || msg.includes('siapa pencipta lu')) return "Saya diciptakan oleh bos Randa 😎";
    if (msg.includes('assalamualaikum')) return "Waalaikumsalam";
    
    // New Human-like responses
    if (msg.includes('gimana') || msg.includes('apa kabar') || msg.includes('bagus') || msg.includes('baik')) return getRandom(aiPersona.status);
    if (msg.includes('semangat') || msg.includes('capek') || msg.includes('lelah') || msg.includes('istirahat')) return getRandom(aiPersona.encouragement);
    
    // Toxic/Naughty words
    if (msg.includes('memek') || msg.includes('kontol') || msg.includes('anjing') || msg.includes('tolol')) return getRandom(aiPersona.Toxic);
    
    // Final Fallback
    return getRandom(aiPersona.fallback);
}


/* ============================================================
 * FITUR AI: OFFLINE INTELLIGENCE LAYER V4.0
 * - Normalisasi bahasa Indonesia dan variasi penulisan
 * - Konteks percakapan singkat selama sesi aktif
 * - Intent aliases dan follow-up yang lebih natural
 * - Tidak memakai API, internet, atau mengirim data keluar
 * ============================================================ */

const aiSessionMemory = {
    turns: [],
    lastTopic: null,
    lastResponse: null,
    lastSmartIntent: null,
    remember(userText, assistantText, topic) {
        this.turns.push({ user: userText, assistant: assistantText, topic: topic || null, at: Date.now() });
        if (this.turns.length > 12) this.turns.shift();
        if (topic) this.lastTopic = topic;
        this.lastResponse = assistantText;
    },
    clear() { this.turns = []; this.lastTopic = null; this.lastResponse = null; this.lastSmartIntent = null; }
};

function aiNormalizeText(value) {
    return String(value || '')
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[’‘]/g, "'")
        .replace(/\b(gk|ga|ngga|enggak|gak)\b/g, 'tidak')
        .replace(/\b(pngen|pengen)\b/g, 'ingin')
        .replace(/\b(pokok|pohon)\b/g, 'pohon')
        .replace(/\b(kg-an|kilo|kiloan)\b/g, 'kg')
        .replace(/\b(pemupukan|pemupukan)\b/g, 'pupuk')
        .replace(/\s+/g, ' ').trim();
}

function aiDetectTopic(text) {
    const t = aiNormalizeText(text);
    if (/panen|hasil|produktivitas|tbs/.test(t)) return 'panen';
    if (/pupuk|pemupukan|urea|mop|kcl|kieserite|stok/.test(t)) return 'pupuk';
    if (/kebun|pohon|pokok|hektar|lahan/.test(t)) return 'kebun';
    if (/biaya|modal|profit|untung|harga|keuangan/.test(t)) return 'finansial';
    if (/daun|hama|penyakit|jamur|ulat|kumbang/.test(t)) return 'tanaman';
    return null;
}

function aiExpandNaturalLanguage(text) {
    let t = aiNormalizeText(text);
    const aliases = [
        [/^(hasil|hasil panen|panen saya|berapa panen|total hasil)$/, 'total panen'],
        [/(berapa|jumlah).*(pohon|pokok|tanaman)/, 'jumlah pohon'],
        [/(stok|persediaan).*(pupuk)|pupuk.*(stok|persediaan)/, 'kondisi stok pupuk'],
        [/(biaya|pengeluaran).*(pupuk).*(kg|panen)|(cost).*(kg)/, 'biaya pupuk per kg'],
        [/(rata rata|rerata).*(panen|hasil).*(pohon|pokok)/, 'hasil per pokok'],
        [/(kapan|jadwal).*(pupuk|pemupukan)/, 'jadwal pupuk ulang'],
        [/(tren|perkembangan).*(panen|hasil)/, 'tren panen'],
        [/(buat|bikin|tambah).*(kebun|lahan)/, 'buat kebun ' + t],
        [/(tambah|beli).*(stok|pupuk)/, 'tambah stok ' + t]
    ];
    for (const [pattern, replacement] of aliases) {
        if (pattern.test(t)) { t = t.replace(pattern, replacement); break; }
    }
    // Follow-up pendek memakai topik terakhir, tanpa menebak angka atau mengubah data.
    if (/^(berapa|berapa ya|terus|lalu|gimana|bagaimana|jelasin|detailnya|lebih detail|kok bisa)\??$/.test(t) && aiSessionMemory.lastTopic) {
        const followups = {
            panen: 'total panen', pupuk: 'kondisi stok pupuk', kebun: 'jumlah pohon',
            finansial: 'total biaya pupuk', tanaman: 'daun tanaman'
        };
        return followups[aiSessionMemory.lastTopic] || t;
    }
    return t;
}

/* ============================================================
 * FITUR AI: INTELLIGENCE LAYER V5.0
 * - Intent scoring berbasis frasa, bukan satu kata pemicu saja
 * - Ringkasan lintas modul berbasis data aktual aplikasi
 * - Pemeriksaan kualitas data dan rekomendasi yang terukur
 * - Tidak melakukan perubahan data tanpa perintah aksi eksplisit
 * ============================================================ */

function aiCountByType(type) {
    if (typeof records === 'undefined' || !Array.isArray(records)) return 0;
    return records.filter(r => String(r.type || '').toLowerCase() === String(type).toLowerCase()).length;
}

function aiGetSmartOverview() {
    const treeCount = (typeof gardens !== 'undefined' && Array.isArray(gardens))
        ? gardens.reduce((sum, g) => sum + (parseInt(g.plantCount, 10) || 0), 0) : 0;
    const gardenCount = (typeof gardens !== 'undefined' && Array.isArray(gardens)) ? gardens.length : 0;
    const harvestCount = aiCountByType('Panen');
    const harvestTotal = getRawTotalHarvest();
    const fertilizerCount = (typeof fertilizers !== 'undefined' && Array.isArray(fertilizers)) ? fertilizers.length : 0;
    const stockWarnings = fertilizerCount ? fertilizers.filter(f => {
        const current = Number(f.currentWeight) || 0;
        const initial = Number(f.initialWeight) || 0;
        return current <= 0 || (initial > 0 && current / initial <= 0.15);
    }) : [];

    let out = '🌿 **RINGKASAN CERDAS MY GARDEN**\n';
    out += `• Kebun terdaftar: **${gardenCount}**\n• Populasi tercatat: **${treeCount.toLocaleString('id-ID')} pokok**\n`;
    out += `• Catatan panen: **${harvestCount}** (${harvestTotal.toLocaleString('id-ID')} kg tercatat)\n`;
    out += `• Jenis pupuk di inventaris: **${fertilizerCount}**\n`;
    out += `• Stok yang perlu diperiksa: **${stockWarnings.length} item**\n\n`;

    const notes = [];
    if (!gardenCount) notes.push('Belum ada kebun yang terdaftar. Tambahkan data kebun agar analisis per pokok bisa dilakukan.');
    if (!harvestCount) notes.push('Belum ada catatan panen. Tren dan produktivitas belum dapat dihitung.');
    if (gardenCount && treeCount === 0) notes.push('Data kebun tersedia, tetapi jumlah pokok belum diisi atau bernilai nol.');
    if (stockWarnings.length) notes.push('Periksa stok: ' + stockWarnings.map(f => `${f.name || 'Pupuk'} (${Number(f.currentWeight) || 0} kg)`).join(', ') + '.');
    if (!notes.length) notes.push('Data utama sudah tersedia. Coba analisis tren panen, produktivitas per pokok, atau biaya pupuk per kg.');
    out += '**INSIGHT & LANGKAH BERIKUTNYA**\n' + notes.map((n, i) => `${i + 1}. ${n}`).join('\n');
    out += '\n\n<small>Ringkasan dihitung dari data yang tersimpan di aplikasi; bukan prediksi hasil panen.</small>';
    return out;
}

function aiClassifyIntent(text) {
    const t = aiNormalizeText(text);
    const groups = [
        { id: 'overview', phrases: ['ringkasan kebun','ringkas kebun','kondisi kebun','analisis keseluruhan','laporan kebun','gambaran kebun','analisis semua data'] },
        { id: 'harvest', phrases: ['total panen','hasil panen','jumlah panen','panen saya','panen gua','berapa hasil','hasil kebun'] },
        { id: 'productivity', phrases: ['produktivitas','hasil per pohon','hasil per pokok','rata rata per pohon','rata rata per pokok'] },
        { id: 'stock', phrases: ['stok pupuk','persediaan pupuk','inventaris pupuk','pupuk tersisa','stok yang menipis','stok rendah'] },
        { id: 'fertilizer_cost', phrases: ['biaya pupuk','pengeluaran pupuk','modal pupuk','biaya per kg panen','cost per kg'] },
        { id: 'harvest_trend', phrases: ['tren panen','trend panen','perkembangan panen','panen meningkat','panen menurun'] },
        { id: 'tree_count', phrases: ['jumlah pohon','jumlah pokok','populasi tanaman','total tanaman','berapa tanaman'] },
        { id: 'last_fertilizer', phrases: ['pemupukan terakhir','terakhir memupuk','terakhir kasih pupuk','kapan terakhir pupuk'] }
    ];
    let best = { id: null, score: 0 };
    for (const group of groups) {
        let score = 0;
        for (const phrase of group.phrases) {
            if (t.includes(phrase)) score = Math.max(score, phrase.split(' ').length + 1);
        }
        if (score > best.score) best = { id: group.id, score };
    }
    return best.score >= 3 ? best.id : null;
}

function aiResolveSmartIntent(text) {
    const t = aiNormalizeText(text);
    const intent = aiClassifyIntent(t);
    if (intent) {
        aiSessionMemory.lastSmartIntent = intent;
        const answers = {
            overview: () => aiGetSmartOverview(),
            harvest: () => aiAnalytics.getTotalHarvest(),
            productivity: () => aiAnalytics.getHarvestProductivity(),
            stock: () => aiAnalytics.checkLowStock(),
            fertilizer_cost: () => aiAnalytics.getCostPerKgHarvest(),
            harvest_trend: () => aiAnalytics.getHarvestTrend(),
            tree_count: () => aiAnalytics.countTrees(),
            last_fertilizer: () => aiAnalytics.getLastFertilizer()
        };
        return answers[intent]();
    }

    // Tindak lanjut singkat: arahkan ke analisis terakhir tanpa mengarang data.
    if (/^(jelasin|jelaskan|detail|lebih detail|kok bisa|kenapa|terus|lanjut|uraikan)\??$/.test(t)) {
        const previous = aiSessionMemory.lastSmartIntent;
        if (previous === 'overview') return aiGetSmartOverview();
        if (previous === 'harvest') return aiAnalytics.getHarvestTrend();
        if (previous === 'stock') return aiAnalytics.checkLowStock();
        if (previous === 'productivity') return aiAnalytics.getHarvestProductivity();
        if (previous === 'fertilizer_cost') return aiAnalytics.getCostPerKgHarvest();
        if (previous === 'harvest_trend') return aiAnalytics.getHarvestTrend();
        if (previous === 'tree_count') return aiAnalytics.countTrees();
        if (previous === 'last_fertilizer') return aiAnalytics.getLastFertilizer();
    }
    return null;
}

function getAiResponse(message) {
    const expanded = aiExpandNaturalLanguage(message);
    const topic = aiDetectTopic(expanded) || aiDetectTopic(message);
    let response;
    try {
        response = aiResolveSmartIntent(message);
        if (response === null) response = getAiResponseLegacy(expanded);
    } catch (error) {
        console.error('Offline AI engine error:', error);
        response = 'Maaf, ada bagian analisis yang belum bisa saya proses. Data kebun tidak saya ubah. Coba gunakan perintah yang lebih spesifik, atau ketik **/fitur**.';
    }
    if (!response || typeof response !== 'string') {
        response = 'Saya belum menemukan jawaban yang cukup akurat. Coba sebutkan nama fitur atau data yang ingin diperiksa.';
    }
    aiSessionMemory.remember(message, response, topic);
    return response;
}


/* ============================================================
 * EINSTEIN OFFLINE AI V6.0 - V10.0
 * Smart reasoning berbasis data lokal My Garden.
 * Seluruh analisis bersifat read-only; tidak mengubah data.
 * ============================================================ */

// V6: Utilitas data yang konsisten dan tahan terhadap tanggal/angka kosong.
function aiSafeNumber(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
    const parsed = parseFloat(String(value == null ? '' : value).replace(',', '.'));
    return Number.isFinite(parsed) ? parsed : 0;
}

function aiParseDate(value) {
    if (!value) return null;
    const raw = String(value).trim();
    let date = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        const parts = raw.split('-').map(Number);
        date = new Date(parts[0], parts[1] - 1, parts[2]);
    } else {
        date = new Date(raw);
    }
    return date && !Number.isNaN(date.getTime()) ? date : null;
}

function aiSortedRecords(type) {
    const source = Array.isArray(records) ? records : [];
    return source.filter(r => !type || String(r.type || '').toLowerCase() === String(type).toLowerCase())
        .map(r => ({ record: r, date: aiParseDate(r.date) }))
        .sort((a, b) => (b.date ? b.date.getTime() : 0) - (a.date ? a.date.getTime() : 0));
}

// V7: Analisis panen berbasis periode kalender, bukan urutan array.
function aiGetPeriodHarvestInsights() {
    const now = new Date();
    const startCurrent = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
    const startPrevious = new Date(startCurrent);
    startPrevious.setDate(startPrevious.getDate() - 30);
    const rows = aiSortedRecords('Panen');
    const currentRows = rows.filter(x => x.date && x.date >= startCurrent && x.date <= now);
    const previousRows = rows.filter(x => x.date && x.date >= startPrevious && x.date < startCurrent);
    const sum = list => list.reduce((n, x) => n + Math.max(0, aiSafeNumber(x.record.quantity)), 0);
    const current = sum(currentRows), previous = sum(previousRows);
    const fmt = n => n.toLocaleString('id-ID', { maximumFractionDigits: 1 });
    let comparison = 'Belum cukup data pada dua periode berurutan untuk membandingkan perubahan.';
    if (previous > 0) {
        const pct = ((current - previous) / previous) * 100;
        comparison = `${pct > 0 ? 'Naik' : pct < 0 ? 'Turun' : 'Stabil'} ${Math.abs(pct).toFixed(1)}% dibanding 30 hari sebelumnya.`;
    } else if (current > 0) {
        comparison = 'Ada panen pada 30 hari terakhir, tetapi belum ada data pembanding pada 30 hari sebelumnya.';
    }
    return `📊 **ANALISIS PANEN 30 HARI**\n• 30 hari terakhir: **${fmt(current)} kg** dari ${currentRows.length} catatan\n• 30 hari sebelumnya: **${fmt(previous)} kg** dari ${previousRows.length} catatan\n• Perbandingan: ${comparison}\n\nCatatan: perbandingan ini hanya memakai catatan bertanggal valid; bukan prediksi hasil panen.`;
}

// V8: Analisis per kebun memakai referensi gardenIdReference yang tersedia.
function aiGetGardenBreakdown() {
    const list = Array.isArray(gardens) ? gardens : [];
    if (!list.length) return 'Belum ada kebun terdaftar. Tambahkan kebun terlebih dahulu agar analisis per kebun tersedia.';
    const harvest = (Array.isArray(records) ? records : []).filter(r => r.type === 'Panen');
    const lines = list.map(g => {
        const related = harvest.filter(r => r.gardenIdReference && r.gardenIdReference === g.id);
        const total = related.reduce((n, r) => n + Math.max(0, aiSafeNumber(r.quantity)), 0);
        const trees = Math.max(0, aiSafeNumber(g.plantCount));
        const perTree = trees ? total / trees : null;
        return { title: g.title || g.name || 'Kebun tanpa nama', total, trees, perTree, count: related.length };
    }).sort((a, b) => b.total - a.total);
    return '🌳 **RINGKASAN PER KEBUN**\n' + lines.map((x, i) =>
        `${i + 1}. **${x.title}** — ${x.total.toLocaleString('id-ID')} kg (${x.count} catatan); ${x.trees.toLocaleString('id-ID')} pokok; ${x.perTree === null ? 'produktivitas/pokok belum bisa dihitung' : `${x.perTree.toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg/pokok secara historis`}`
    ).join('\n') + '\n\nCatatan: panen tanpa referensi kebun tidak dimasukkan ke rincian per kebun.';
}

// V9: Audit kualitas data agar AI transparan tentang keterbatasan data.
function aiGetDataQualityReport() {
    const recs = Array.isArray(records) ? records : [];
    const invalidDates = recs.filter(r => !aiParseDate(r.date)).length;
    const invalidHarvest = recs.filter(r => r.type === 'Panen' && aiSafeNumber(r.quantity) <= 0).length;
    const orphanGardenRefs = recs.filter(r => r.gardenIdReference && !(Array.isArray(gardens) ? gardens : []).some(g => g.id === r.gardenIdReference)).length;
    const missingTreeCounts = (Array.isArray(gardens) ? gardens : []).filter(g => aiSafeNumber(g.plantCount) <= 0).length;
    const emptyFertilizerNames = (Array.isArray(fertilizers) ? fertilizers : []).filter(f => !String(f.name || '').trim()).length;
    const issues = [
        ['Tanggal catatan tidak valid', invalidDates],
        ['Catatan panen tanpa jumlah positif', invalidHarvest],
        ['Catatan dengan referensi kebun tidak ditemukan', orphanGardenRefs],
        ['Kebun tanpa jumlah pohon valid', missingTreeCounts],
        ['Item pupuk tanpa nama', emptyFertilizerNames]
    ];
    const total = issues.reduce((n, x) => n + x[1], 0);
    return `🧾 **AUDIT KUALITAS DATA**\n${issues.map(x => `• ${x[0]}: **${x[1]}**`).join('\n')}\n\n${total ? `Ditemukan ${total} hal yang layak diperiksa. Ini hanya laporan; tidak ada data yang diubah.` : 'Tidak ditemukan masalah dasar pada pemeriksaan ini.'}\n\nAudit ini memeriksa kelengkapan dan konsistensi sederhana, bukan memvalidasi kebenaran data lapangan.`;
}

// V10: Diagnosis bertahap. AI tidak menetapkan penyakit atau dosis pestisida dari satu gejala.
function aiStartPlantTriage(text) {
    const t = aiNormalizeText(text);
    const symptom = /kuning|menguning/.test(t) ? 'daun menguning' :
        /bercak|bintik|oranye|cokelat/.test(t) ? 'bercak atau bintik pada daun' :
        /keriting|menggulung/.test(t) ? 'daun keriting' :
        /layu/.test(t) ? 'tanaman layu' : 'gejala tanaman';
    aiSessionMemory.lastTopic = 'diagnosis';
    aiSessionMemory.lastSmartIntent = 'plant_triage';
    return `🌱 **PEMERIKSAAN AWAL: ${symptom.toUpperCase()}**\nGejala ini belum cukup untuk memastikan penyebabnya. Biar analisis lebih terarah, jawab beberapa hal berikut:\n1. Gejala muncul pada daun tua, daun muda, atau seluruh bagian?\n2. Terjadi pada satu tanaman atau banyak tanaman dalam satu area?\n3. Sejak kapan terlihat, dan apakah menyebar?\n4. Ada perubahan drainase, genangan, pemupukan, atau penyemprotan baru-baru ini?\n\nSementara itu, dokumentasikan gejala dan bandingkan beberapa tanaman. Jangan menentukan pestisida atau dosis hanya dari gejala ini; pemeriksaan lapangan diperlukan untuk memastikan penyebab.`;
}

function aiResolveV10Intent(message) {
    const t = aiNormalizeText(message);
    if (/audit data|kualitas data|cek data|data bermasalah|validasi data/.test(t)) return aiGetDataQualityReport();
    if (/per kebun|tiap kebun|masing masing kebun|rincian kebun|panen kebun mana/.test(t)) return aiGetGardenBreakdown();
    if (/panen 30 hari|panen bulan ini|panen bulan lalu|perbandingan panen|bandingkan panen/.test(t)) return aiGetPeriodHarvestInsights();
    if (/diagnosa|diagnosis|daun menguning|daun kuning|bercak daun|bintik daun|daun keriting|tanaman layu/.test(t)) return aiStartPlantTriage(message);
    if (aiSessionMemory.lastSmartIntent === 'plant_triage' && /^(daun tua|daun muda|seluruh|satu tanaman|banyak tanaman|baru|lama|menyebar|tidak menyebar|ada genangan|tidak ada genangan|habis pupuk|baru disemprot)/.test(t)) {
        return 'Terima kasih, informasi itu membantu mempersempit kemungkinan, tetapi belum cukup untuk memastikan diagnosis. Sebutkan juga lokasi gejala (daun bawah/atas/pucuk), jumlah tanaman terdampak, dan foto kondisi bila tersedia. Hindari tindakan kimia sebelum penyebabnya lebih jelas.';
    }
    return null;
}

// Koreksi pemilihan catatan pemupukan terakhir: gunakan tanggal terbaru yang valid.
function getDaysSinceLastFertilization() {
    const latest = aiSortedRecords('Pemupukan').find(x => x.date);
    if (!latest) return null;
    const today = new Date();
    const a = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const b = new Date(latest.date.getFullYear(), latest.date.getMonth(), latest.date.getDate());
    return Math.max(0, Math.floor((a.getTime() - b.getTime()) / 86400000));
}

// Koreksi tren: ambil catatan panen terbaru berdasarkan tanggal, bukan posisi array.
aiAnalytics.getHarvestTrend = () => {
    const sorted = aiSortedRecords('Panen');
    if (sorted.length < 2) return 'Perlu minimal 2 catatan panen bertanggal valid untuk menganalisis tren.';
    const latest = Math.max(0, aiSafeNumber(sorted[0].record.quantity));
    const avg = sorted.reduce((n, x) => n + Math.max(0, aiSafeNumber(x.record.quantity)), 0) / sorted.length;
    if (!avg) return 'Belum ada jumlah panen positif yang dapat dianalisis.';
    const pct = ((latest - avg) / avg) * 100;
    const label = pct > 10 ? 'di atas' : pct < -10 ? 'di bawah' : 'dekat dengan';
    return `📈 **TREN PANEN HISTORIS**\nCatatan terbaru (${sorted[0].date.toLocaleDateString('id-ID')}) adalah **${latest.toLocaleString('id-ID')} kg**, ${label} rata-rata seluruh catatan (**${avg.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg**) sebesar **${Math.abs(pct).toFixed(1)}%**.\n\nIni membandingkan satu catatan terbaru dengan rata-rata catatan, bukan membandingkan periode yang setara.`;
};

// Router V10 mempertahankan seluruh kemampuan engine sebelumnya sebagai fallback.
function getAiResponse(message) {
    const expanded = aiExpandNaturalLanguage(message);
    const topic = aiDetectTopic(expanded) || aiDetectTopic(message);
    let response = null;
    try {
        response = aiResolveV10Intent(message);
        if (response === null) response = aiResolveSmartIntent(message);
        if (response === null) response = getAiResponseLegacy(expanded);
    } catch (error) {
        console.error('Einstein Offline AI V10 error:', error);
        response = 'Maaf, analisis ini belum bisa diproses. Data My Garden tidak saya ubah. Coba gunakan pertanyaan yang lebih spesifik.';
    }
    if (!response || typeof response !== 'string') response = 'Saya belum menemukan jawaban yang cukup akurat. Coba sebutkan data atau fitur yang ingin dianalisis.';
    aiSessionMemory.remember(message, response, topic);
    return response;
}

/* ======================== END EINSTEIN OFFLINE AI V10 ======================== */

/* ============================================================
 * EINSTEIN OFFLINE AI V20.0 - SMART FARM ASSISTANT
 * V11-V20: analisis multi-periode, ranking, finansial, stok,
 * deteksi duplikasi, kalender panen, konteks percakapan,
 * intent matching, bantuan penggunaan, dan guardrail.
 * Semua analisis read-only; tidak memanggil API eksternal.
 * ============================================================ */

const aiV20 = {
    version: '30.0',
    lastAnalysis: null,
    safeArray(value) { return Array.isArray(value) ? value : []; },
    money(value) { return 'Rp ' + aiSafeNumber(value).toLocaleString('id-ID', { maximumFractionDigits: 0 }); },
    dateLabel(date) { return date ? date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : 'tanggal tidak valid'; },
    harvests() { return aiSortedRecords('Panen').filter(x => aiSafeNumber(x.record.quantity) > 0); },
    sum(list, getter) { return list.reduce((total, item) => total + aiSafeNumber(getter(item)), 0); },
    periodDays(message) {
        const t = aiNormalizeText(message);
        const m = t.match(/(7|14|30|60|90|180|365)\s*hari/);
        if (m) return Number(m[1]);
        if (/minggu ini|7 hari terakhir/.test(t)) return 7;
        if (/bulan ini|30 hari terakhir/.test(t)) return 30;
        if (/3 bulan|kuartal/.test(t)) return 90;
        if (/6 bulan/.test(t)) return 180;
        return 30;
    },
    harvestPeriod(days) {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
        const items = this.harvests().filter(x => x.date >= start && x.date <= now);
        const total = this.sum(items, x => x.record.quantity);
        const avg = items.length ? total / items.length : 0;
        const daily = total / days;
        const max = items.reduce((best, x) => !best || aiSafeNumber(x.record.quantity) > aiSafeNumber(best.record.quantity) ? x : best, null);
        const min = items.reduce((best, x) => !best || aiSafeNumber(x.record.quantity) < aiSafeNumber(best.record.quantity) ? x : best, null);
        this.lastAnalysis = { type: 'period', days, total, count: items.length };
        if (!items.length) return `📅 **ANALISIS PANEN ${days} HARI**\nBelum ada catatan panen bertanggal valid dalam periode ${days} hari terakhir. Pastikan tanggal dan data panen sudah dicatat.`;
        return `📅 **ANALISIS PANEN ${days} HARI TERAKHIR**\n• Total: **${total.toLocaleString('id-ID')} kg**\n• Jumlah catatan: **${items.length}**\n• Rata-rata per catatan: **${avg.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg**\n• Rata-rata per hari kalender: **${daily.toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg/hari**\n• Tertinggi: **${aiSafeNumber(max.record.quantity).toLocaleString('id-ID')} kg** (${this.dateLabel(max.date)})\n• Terendah: **${aiSafeNumber(min.record.quantity).toLocaleString('id-ID')} kg** (${this.dateLabel(min.date)})\n\nRata-rata harian membagi total dengan seluruh hari kalender, bukan hanya hari panen.`;
    },
    monthlyHarvest() {
        const now = new Date();
        const months = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
            const items = this.harvests().filter(x => `${x.date.getFullYear()}-${String(x.date.getMonth()+1).padStart(2,'0')}` === key);
            months.push({ label: d.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }), total: this.sum(items, x => x.record.quantity), count: items.length });
        }
        const populated = months.filter(x => x.count);
        if (!populated.length) return 'Belum ada catatan panen bertanggal valid untuk enam bulan terakhir.';
        return '📊 **REKAP PANEN 6 BULAN**\n' + months.map(x => `• ${x.label}: **${x.total.toLocaleString('id-ID')} kg** (${x.count} catatan)`).join('\n') + '\n\nRekap mengikuti bulan kalender dan hanya memakai tanggal valid.';
    },
    gardenRanking() {
        const rows = this.safeArray(gardens).map(g => {
            const items = this.harvests().filter(x => x.record.gardenIdReference === g.id);
            return { name: g.title || 'Kebun tanpa nama', total: this.sum(items, x => x.record.quantity), count: items.length, trees: aiSafeNumber(g.plantCount) };
        }).filter(x => x.count);
        if (!rows.length) return 'Belum ada catatan panen yang terhubung ke kebun. Hubungkan catatan panen dengan kebun agar peringkat bisa dihitung.';
        rows.sort((a,b) => b.total-a.total);
        return '🏆 **PERINGKAT PANEN PER KEBUN**\n' + rows.map((x,i) => `${i+1}. **${x.name}** — ${x.total.toLocaleString('id-ID')} kg (${x.count} catatan; ${x.trees} pokok tercatat)`).join('\n') + '\n\nPeringkat berdasarkan total catatan historis, bukan produktivitas yang sudah dinormalisasi terhadap luas dan umur tanaman.';
    },
    financeSummary() {
        const items = this.safeArray(finances).filter(x => aiParseDate(x.date));
        if (!items.length) return 'Belum ada transaksi keuangan bertanggal valid yang bisa dianalisis.';
        const income = this.sum(items.filter(x => String(x.type).toLowerCase() === 'pemasukan'), x => x.price);
        const expenses = this.sum(items.filter(x => String(x.type).toLowerCase() !== 'pemasukan'), x => x.price);
        const net = income - expenses;
        const byName = {};
        items.filter(x => String(x.type).toLowerCase() !== 'pemasukan').forEach(x => {
            const key = String(x.name || 'Pengeluaran lain').trim();
            byName[key] = (byName[key] || 0) + aiSafeNumber(x.price);
        });
        const top = Object.entries(byName).sort((a,b) => b[1]-a[1]).slice(0,5);
        this.lastAnalysis = { type: 'finance', income, expenses, net };
        return `💰 **RINGKASAN KEUANGAN**\n• Pemasukan: **${this.money(income)}**\n• Pengeluaran: **${this.money(expenses)}**\n• Selisih: **${this.money(net)}**\n• Transaksi dianalisis: **${items.length}**\n\n**Pengeluaran terbesar berdasarkan nama transaksi**\n${top.length ? top.map((x,i)=>`${i+1}. ${x[0]} — ${this.money(x[1])}`).join('\n') : 'Belum ada pengeluaran.'}\n\nCatatan: ini menjumlahkan transaksi yang tersimpan di seluruh buku keuangan. Selisih bukan laba bersih usaha karena biaya/pendapatan yang belum dicatat tidak ikut dihitung.`;
    },
    stockReport() {
        const items = this.safeArray(fertilizers);
        if (!items.length) return 'Inventaris pupuk masih kosong.';
        const rows = items.map(f => ({ name: f.name || 'Tanpa nama', current: aiSafeNumber(f.currentWeight), initial: aiSafeNumber(f.initialWeight) }));
        const total = this.sum(rows, x => x.current);
        const low = rows.filter(x => x.current <= 0 || (x.initial > 0 && x.current / x.initial <= .15));
        return `📦 **LAPORAN INVENTARIS PUPUK**\n• Jenis/item tercatat: **${rows.length}**\n• Total berat stok saat ini: **${total.toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg**\n• Item kosong/menipis (≤15% dari stok awal): **${low.length}**\n\n${rows.map(x=>`• ${x.name}: ${x.current.toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg${x.initial > 0 ? ` dari ${x.initial} kg awal` : ''}`).join('\n')}\n\nPeringatan stok hanya indikator inventaris, bukan rekomendasi dosis pemupukan.`;
    },
    duplicateAudit() {
        const seen = new Map();
        const duplicates = [];
        this.safeArray(records).forEach(r => {
            const key = [r.type, r.date, r.quantity, r.gardenIdReference, r.pupukType, r.plantName].map(x=>String(x || '').trim().toLowerCase()).join('|');
            if (seen.has(key)) duplicates.push(r); else seen.set(key, r);
        });
        return duplicates.length ? `🔎 **PEMERIKSAAN CATATAN MIRIP**\nDitemukan **${duplicates.length}** catatan dengan kombinasi jenis, tanggal, jumlah, kebun, dan detail yang sama. Periksa secara manual sebelum menghapus apa pun. AI tidak menghapus atau mengubah catatan.\n\nCatatan ini bisa saja transaksi/panen yang memang kebetulan sama.` : '✅ Tidak ditemukan catatan dengan kombinasi data identik pada pemeriksaan sederhana ini.';
    },
    weekdayAnalysis() {
        const buckets = Array.from({length:7},()=>({count:0,total:0}));
        this.harvests().forEach(x=>{ const b=buckets[x.date.getDay()]; b.count++; b.total+=aiSafeNumber(x.record.quantity); });
        const names=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
        const rows=buckets.map((x,i)=>({name:names[i],...x})).filter(x=>x.count).sort((a,b)=>(b.total/b.count)-(a.total/a.count));
        if (!rows.length) return 'Belum ada data panen bertanggal valid untuk analisis hari.';
        return '🗓️ **POLA PANEN BERDASARKAN HARI**\n' + rows.map(x=>`• ${x.name}: rata-rata ${ (x.total/x.count).toLocaleString('id-ID',{maximumFractionDigits:1}) } kg/catatan (${x.count} catatan)`).join('\n') + '\n\nIni hanya pola dari catatan yang ada; bukan bukti bahwa hari tertentu menyebabkan hasil lebih tinggi.';
    },
    help() {
        return `🤖 **EINSTEIN OFFLINE AI V30.0**\nSaya bisa membantu membaca dan menganalisis data My Garden yang tersimpan di perangkat ini. Saya bukan GPT online: saya tidak punya pengetahuan umum seluas model besar, tidak mencari internet, dan tidak otomatis mengetahui kondisi lapangan.\n\n**Coba tanyakan:**\n• Ringkasan kebun / total panen / jumlah pohon\n• Analisis panen 7, 30, 90, atau 180 hari\n• Rekap panen 6 bulan\n• Kebun mana panennya paling tinggi\n• Pola panen berdasarkan hari\n• Ringkasan keuangan / pengeluaran terbesar\n• Laporan stok pupuk\n• Audit kualitas data / cek catatan ganda\n• Bandingkan panen dengan periode sebelumnya\n• Analisis keuangan berdasarkan periode\n• Riwayat penggunaan pupuk\n• Ringkasan pengingat dan jadwal\n• Detail kebun berdasarkan nama\n• Ringkasan jumlah seluruh data\n• Diagnosis awal tanaman (bertahap, bukan diagnosis pasti)\n• Ringkasan kebun (**ringkasan kebun**)\n• Kalkulator cepat (**/hitung 250 * 0.05 kg**)\n• Konversi satuan (**/konversi 2 ha ke m2**)\n• Populasi tanam (**/populasi 100x50 jarak 3x3**)\n• Laba rugi (**/laba 5000000 3000000**)\n• Kebutuhan pupuk (**/dosis 120 pohon 0.25 kg harga 15000**)\n• Umur kebun (**umur kebun**)\n• Bagikan jawaban terakhir (**/bagikan**) dan bersihkan obrolan (**/hapus chat**)\n\n**Privasi & keamanan:** analisis ini berjalan lokal dan hanya membaca data. Saya tidak menyimpan perubahan ke data kebun. Untuk tindakan penting, periksa kembali hasilnya di modul terkait.`;
    },
    guardrail(message, response) {
        const t = aiNormalizeText(message);
        if (/racun|pestisida|herbisida|insektisida|fungisida|dosis semprot|campur obat/.test(t)) {
            return `Saya bisa membantu memahami gejala dan langkah pemeriksaan yang aman, tetapi tidak akan menebak jenis racun, dosis, atau campuran bahan kimia dari chat saja.\n\nIdentifikasi organisme dan baca label resmi produk bersama orang dewasa/tenaga pertanian yang kompeten. Ikuti aturan keselamatan dan jangan mencampur produk tanpa petunjuk label. Jika kamu jelaskan gejalanya, lokasi, dan seberapa luas terdampak, saya bantu susun pemeriksaan awal.`;
        }
        return response;
    }
};


/* ============================================================
 * EINSTEIN OFFLINE AI V30.0 - ANALISIS LANJUTAN
 * V21-V30: perbandingan periode, analisis kebun terpilih,
 * keuangan periodik, penggunaan pupuk, jadwal pengingat,
 * pencarian data, dan konteks analisis yang lebih konsisten.
 * Seluruh fungsi di bawah hanya membaca data lokal.
 * ============================================================ */
const aiV30 = {
    dateRange(days, offsetDays = 0) {
        const end = new Date(); end.setHours(23,59,59,999); end.setDate(end.getDate() - offsetDays);
        const start = new Date(end); start.setHours(0,0,0,0); start.setDate(start.getDate() - days + 1);
        return { start, end };
    },
    inRange(value, range) { const d = aiParseDate(value); return !!d && d >= range.start && d <= range.end; },
    compareHarvest(days) {
        const current = aiV20.harvests().filter(x => x.date >= this.dateRange(days).start && x.date <= this.dateRange(days).end);
        const prevRange = this.dateRange(days, days);
        const previous = aiV20.harvests().filter(x => x.date >= prevRange.start && x.date <= prevRange.end);
        const sum = list => aiV20.sum(list, x => x.record.quantity);
        const a = sum(current), b = sum(previous), diff = a-b;
        const pct = b > 0 ? (diff/b)*100 : null;
        aiV20.lastAnalysis = { type:'harvest-compare', days };
        const trend = pct === null ? (a > 0 ? 'Periode sebelumnya belum memiliki data pembanding.' : 'Belum ada data panen pada kedua periode.') : `${diff >= 0 ? 'Naik' : 'Turun'} ${Math.abs(pct).toLocaleString('id-ID',{maximumFractionDigits:1})}% dibanding periode sebelumnya.`;
        return `📈 **PERBANDINGAN PANEN ${days} HARI**\n• Periode terbaru: **${a.toLocaleString('id-ID')} kg** (${current.length} catatan)\n• Periode sebelumnya: **${b.toLocaleString('id-ID')} kg** (${previous.length} catatan)\n• Selisih: **${diff >= 0 ? '+' : ''}${diff.toLocaleString('id-ID')} kg**\n• Perubahan: **${trend}**\n\nPerbandingan memakai dua rentang kalender berurutan dengan panjang sama. Perubahan tidak otomatis menunjukkan penyebab tertentu.`;
    },
    gardenDetail(message) {
        const q = aiNormalizeText(message).replace(/(berapa|analisis|detail|data|panen|kebun|untuk|di|tentang|produksi)/g,' ').replace(/\s+/g,' ').trim();
        const candidates = (Array.isArray(gardens) ? gardens : []).map(g=>({g, name:aiNormalizeText(g.title || '')})).filter(x=>x.name && (q.includes(x.name) || x.name.split(' ').some(w=>w.length>2 && q.includes(w))));
        if (!candidates.length) return null;
        if (candidates.length > 1) return `Ada beberapa nama kebun yang cocok: ${candidates.map(x=>`**${x.g.title}**`).join(', ')}. Sebutkan nama kebun yang lebih lengkap agar tidak salah memilih.`;
        const g = candidates[0].g;
        const harvest = aiV20.harvests().filter(x=>x.record.gardenIdReference===g.id);
        const fertilizing = aiSortedRecords('Pemupukan').filter(x=>x.record.gardenIdReference===g.id);
        const total = aiV20.sum(harvest,x=>x.record.quantity);
        const recent = harvest[0];
        aiV20.lastAnalysis = { type:'garden', gardenId:g.id, gardenName:g.title };
        return `🌱 **DETAIL KEBUN: ${g.title || 'Tanpa nama'}**\n• Jumlah pohon tercatat: **${aiSafeNumber(g.plantCount)}**\n• Total panen historis: **${total.toLocaleString('id-ID')} kg**\n• Catatan panen: **${harvest.length}**\n• Catatan pemupukan: **${fertilizing.length}**\n• Panen terakhir tercatat: **${recent ? `${aiSafeNumber(recent.record.quantity).toLocaleString('id-ID')} kg pada ${aiV20.dateLabel(recent.date)}` : 'Belum ada'}**\n\nTotal historis bukan ukuran produktivitas per hektare atau per musim.`;
    },
    financePeriod(message) {
        const days = aiV20.periodDays(message);
        const range = this.dateRange(days);
        const items = (Array.isArray(finances)?finances:[]).filter(x=>this.inRange(x.date,range));
        const income = aiV20.sum(items.filter(x=>String(x.type).toLowerCase()==='pemasukan'),x=>x.price);
        const expense = aiV20.sum(items.filter(x=>String(x.type).toLowerCase()!=='pemasukan'),x=>x.price);
        aiV20.lastAnalysis = { type:'finance-period', days };
        if (!items.length) return `Belum ada transaksi keuangan bertanggal valid dalam ${days} hari terakhir.`;
        return `💳 **KEUANGAN ${days} HARI TERAKHIR**\n• Pemasukan: **${aiV20.money(income)}**\n• Pengeluaran: **${aiV20.money(expense)}**\n• Selisih tercatat: **${aiV20.money(income-expense)}**\n• Jumlah transaksi: **${items.length}**\n\nHanya transaksi yang tanggalnya berada dalam periode tersebut yang dihitung. Ini bukan laporan laba rugi lengkap jika masih ada transaksi yang belum dicatat.`;
    },
    fertilizerUsage() {
        const rows = (Array.isArray(records)?records:[]).filter(r=>r.type==='Pemupukan');
        if (!rows.length) return 'Belum ada catatan pemupukan untuk dianalisis.';
        const byName = {};
        rows.forEach(r=>{ const name=String(r.pupukType||'Tidak tercatat').trim(); const entry=byName[name]||(byName[name]={count:0,kg:0}); entry.count++; entry.kg+=aiSafeNumber(r.usedAmountKg); });
        const sorted=Object.entries(byName).sort((a,b)=>b[1].kg-a[1].kg);
        return `🧪 **RIWAYAT PENGGUNAAN PUPUK**\n• Catatan pemupukan: **${rows.length}**\n• Total penggunaan yang tercatat: **${aiV20.sum(rows,r=>r.usedAmountKg).toLocaleString('id-ID',{maximumFractionDigits:3})} kg**\n\n${sorted.map(([name,v])=>`• ${name}: ${v.kg.toLocaleString('id-ID',{maximumFractionDigits:3})} kg (${v.count} catatan)`).join('\n')}\n\nAngka mengikuti kolom penggunaan yang tersimpan; data kosong atau format lama mungkin tidak tercakup. Ini bukan rekomendasi dosis.`;
    },
    reminderReport() {
        const list=Array.isArray(reminders)?reminders:[];
        if (!list.length) return 'Belum ada pengingat yang tersimpan.';
        const today=new Date(); today.setHours(0,0,0,0);
        const dated=list.map(r=>({...r,_date:aiParseDate(r.dateDue)})).filter(r=>r._date).sort((a,b)=>a._date-b._date);
        const overdue=dated.filter(r=>r._date<today), upcoming=dated.filter(r=>r._date>=today).slice(0,8);
        const line=r=>`• ${r.title||r.type||'Pengingat'} — ${aiV20.dateLabel(r._date)}`;
        aiV20.lastAnalysis={type:'reminders'};
        return `⏰ **RINGKASAN PENGINGAT**\n• Total pengingat: **${list.length}**\n• Terlewat berdasarkan tanggal: **${overdue.length}**\n• Jadwal mendatang: **${dated.length-overdue.length}**\n\n**Terlewat**\n${overdue.length?overdue.slice(0,8).map(line).join('\n'):'Tidak ada'}\n\n**Berikutnya**\n${upcoming.length?upcoming.map(line).join('\n'):'Tidak ada jadwal bertanggal valid.'}\n\nPeriksa status pengingat di aplikasi; laporan ini hanya membaca tanggal yang tersimpan.`;
    },
    dataOverview() {
        const gs=Array.isArray(gardens)?gardens:[], rs=Array.isArray(records)?records:[], fs=Array.isArray(finances)?finances:[], fert=Array.isArray(fertilizers)?fertilizers:[], rem=Array.isArray(reminders)?reminders:[];
        return `🧾 **RINGKASAN SELURUH DATA**\n• Kebun: **${gs.length}**\n• Catatan aktivitas: **${rs.length}**\n• Catatan panen: **${rs.filter(r=>r.type==='Panen').length}**\n• Catatan pemupukan: **${rs.filter(r=>r.type==='Pemupukan').length}**\n• Transaksi keuangan: **${fs.length}**\n• Item inventaris pupuk: **${fert.length}**\n• Pengingat: **${rem.length}**\n\nRingkasan jumlah item, bukan penilaian kualitas atau kelengkapan seluruh data.`;
    }
};

function aiResolveV30Intent(message) {
    const t=aiNormalizeText(message);
    if (/bandingkan panen|perbandingan panen|panen dibanding|dibanding periode|naik atau turun.*panen/.test(t)) return aiV30.compareHarvest(aiV20.periodDays(t));
    if (/keuangan.*(hari|minggu|bulan)|transaksi.*(hari|minggu|bulan)|pengeluaran.*(hari|minggu|bulan)|pemasukan.*(hari|minggu|bulan)/.test(t)) return aiV30.financePeriod(message);
    if (/penggunaan pupuk|riwayat pupuk|total pupuk terpakai|berapa pupuk.*terpakai/.test(t)) return aiV30.fertilizerUsage();
    if (/pengingat|jadwal.*pemupukan|pengingat terlewat|reminder/.test(t)) return aiV30.reminderReport();
    if (/ringkasan seluruh data|statistik seluruh data|berapa banyak data|jumlah seluruh data/.test(t)) return aiV30.dataOverview();
    if (/detail kebun|analisis kebun|data kebun|panen kebun/.test(t)) { const result=aiV30.gardenDetail(message); if(result) return result; }
    if (/^(jelasin|jelaskan|lebih detail|detailnya|kenapa|kok bisa|lanjut)\??$/.test(t) && aiV20.lastAnalysis?.type==='harvest-compare') return aiV30.compareHarvest(aiV20.lastAnalysis.days);
    if (/^(jelasin|jelaskan|lebih detail|detailnya|kenapa|kok bisa|lanjut)\??$/.test(t) && aiV20.lastAnalysis?.type==='finance-period') return aiV30.financePeriod(`${aiV20.lastAnalysis.days} hari`);
    return null;
}

function aiResolveV20Intent(message) {
    const t = aiNormalizeText(message);
    if (/bantuan ai|help ai|fitur ai|apa yang bisa kamu|kemampuan kamu|cara pakai ai|perintah ai/.test(t)) return aiV20.help();
    if (/ringkasan keuangan|laporan keuangan|rekap keuangan|pengeluaran terbesar|pemasukan dan pengeluaran|saldo keseluruhan/.test(t)) return aiV20.financeSummary();
    if (/laporan stok|inventaris pupuk|semua stok pupuk|total stok pupuk|rincian stok pupuk/.test(t)) return aiV20.stockReport();
    if (/catatan ganda|data duplikat|catatan duplikat|cek duplikasi|catatan kembar/.test(t)) return aiV20.duplicateAudit();
    if (/hari apa.*panen|pola panen.*hari|panen berdasarkan hari|hari panen terbanyak/.test(t)) return aiV20.weekdayAnalysis();
    if (/peringkat kebun|kebun paling produktif|kebun panen tertinggi|panen peringkat|kebun mana.*panen/.test(t)) return aiV20.gardenRanking();
    if (/rekap panen 6 bulan|panen per bulan|panen bulanan|rekap bulanan/.test(t)) return aiV20.monthlyHarvest();
    if (/panen.*(hari|minggu|bulan)|analisis panen.*(hari|minggu|bulan)|hasil panen.*(hari|minggu|bulan)/.test(t)) return aiV20.harvestPeriod(aiV20.periodDays(t));
    if (/kemampuan|apakah kamu.*gpt|kamu gpt|siapa kamu/.test(t)) return aiV20.help();
    if (/^(jelasin|jelaskan|lebih detail|detailnya|kenapa|kok bisa|lanjut)\??$/.test(t) && aiV20.lastAnalysis?.type === 'period') return aiV20.harvestPeriod(aiV20.lastAnalysis.days);
    if (/^(jelasin|jelaskan|lebih detail|detailnya|kenapa|kok bisa|lanjut)\??$/.test(t) && aiV20.lastAnalysis?.type === 'finance') return aiV20.financeSummary();
    return null;
}

/* ============================================================
 * EINSTEIN V40: KALKULATOR CEPAT & RINGKASAN KEBUN
 * Read-only. Kalkulator hanya menerima angka dan operator dasar.
 * ============================================================ */
function aiV40SafeCalc(raw) {
    let expr = String(raw || '')
        .toLowerCase()
        .replace(/[×x]/g, '*')
        .replace(/:/g, '/')
        .replace(/\b(kg|m2|m²|rp|liter|l|pohon|batang)\b/g, ' ')
        .replace(/(\d),(\d)/g, '$1.$2')
        .replace(/\s+/g, '');
    if (!expr || !/\d/.test(expr)) return null;
    // Hanya angka, titik, dan operator aritmetika dasar yang diizinkan.
    if (!/^[0-9.+\-*/()]+$/.test(expr)) return null;
    if (/[+\-*/.]{2,}/.test(expr.replace(/\*\*/g, '*'))) return null;
    try {
        const value = Function('"use strict"; return (' + expr + ');')();
        if (typeof value !== 'number' || !isFinite(value)) return null;
        return { expr, value };
    } catch (e) {
        return null;
    }
}

function aiV40FormatNumber(n) {
    const rounded = Math.round(n * 10000) / 10000;
    return rounded.toLocaleString('id-ID', { maximumFractionDigits: 4 });
}

function aiV40Summary() {
    if (!gardens || gardens.length === 0) {
        return 'Belum ada kebun yang tercatat. Tambahkan kebun di tab **Kebun** dulu ya.';
    }
    const totalPlants = gardens.reduce((sum, g) => sum + (Number(g.plantCount) || 0), 0);
    const totalArea = gardens.reduce((sum, g) => sum + (Number(g.area) || 0), 0);
    const withoutArea = gardens.filter(g => !(Number(g.area) > 0)).length;
    const lines = gardens.map(g => {
        const area = Number(g.area) > 0 ? `${aiV40FormatNumber(Number(g.area))} m²` : 'luas belum diisi';
        const plants = Number(g.plantCount) || 0;
        return `• **${mapEscape(g.title)}**: ${plants.toLocaleString('id-ID')} tanaman, ${area}`;
    });
    let out = `🌿 **Ringkasan ${gardens.length} kebun**\n`;
    out += `Total tanaman: **${totalPlants.toLocaleString('id-ID')}**\n`;
    out += `Total luas tercatat: **${aiV40FormatNumber(totalArea)} m²**\n\n`;
    out += lines.join('\n');
    if (withoutArea > 0) out += `\n\nCatatan: ${withoutArea} kebun belum punya luas lahan, jadi total luas bisa kurang lengkap.`;
    return out;
}

function aiResolveV40Intent(message) {
    const raw = String(message || '').trim();
    const t = aiNormalizeText(raw);
    if (/^\/?(ringkasan kebun|ringkas kebun|rangkum kebun)\??$/.test(t)) return aiV40Summary();
    const calcMatch = raw.match(/^\/?(hitung|kalkulator|kalkulasi)\s+(.+)$/i);
    if (calcMatch) {
        const result = aiV40SafeCalc(calcMatch[2]);
        if (!result) return 'Format hitungan belum saya pahami. Contoh: **/hitung 250 * 0.05 kg** atau **/hitung (120 + 80) / 4**.';
        return `🧮 ${calcMatch[2].trim()} = **${aiV40FormatNumber(result.value)}**`;
    }
    return aiResolveV50Intent(message);
}

// Router final V20: V20 -> V10 -> V5 -> basis pengetahuan lama.
function getAiResponse(message) {
    const expanded = aiExpandNaturalLanguage(message);
    const topic = aiDetectTopic(expanded) || aiDetectTopic(message);
    let response = null;
    try {
        response = aiResolveV40Intent(message);
        if (response === null) response = aiResolveV30Intent(message);
        if (response === null) response = aiResolveV20Intent(message);
        if (response === null) response = aiResolveV10Intent(message);
        if (response === null) response = aiResolveSmartIntent(message);
        if (response === null) response = getAiResponseLegacy(expanded);
        response = aiV20.guardrail(message, response);
    } catch (error) {
        console.error('Einstein Offline AI V30 error:', error);
        response = 'Maaf, analisis ini belum bisa diproses. Data My Garden tidak saya ubah. Coba pertanyaan lebih spesifik atau ketik **bantuan AI**.';
    }
    if (!response || typeof response !== 'string') response = 'Saya belum menemukan jawaban yang cukup akurat. Ketik **bantuan AI** untuk melihat contoh pertanyaan.';
    aiSessionMemory.remember(message, response, topic);
    return response;
}

// Hindari input pengguna dieksekusi sebagai HTML saat ditampilkan di gelembung chat.
(function aiV20SecureChatRendering() {
    const originalAddChatMessage = addChatMessage;
    window.addChatMessage = function(message, sender) {
        const chatMessages = document.getElementById('chat-messages');
        if (!chatMessages) return originalAddChatMessage(message, sender);
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}`;
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';
        if (sender === 'user') bubble.textContent = String(message ?? '');
        else bubble.innerHTML = String(message ?? '');
        const timestamp = document.createElement('span');
        timestamp.className = 'chat-timestamp';
        timestamp.textContent = formatTime();
        bubble.appendChild(timestamp);
        messageDiv.appendChild(bubble);
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };
})();

/* ======================== END EINSTEIN OFFLINE AI V30 ======================== */


// --- AUTHENTICATION & PROFIL MANAGEMENT ---

/* ========================== END FITUR: PUPUK & AI ========================== */


/* ============================================================
 * FITUR: AKUN / AUTH & PROFIL
 * SOURCE: 14-auth-profile.js
 * ============================================================ */

function openRegisterModal() {
    closeModal('login-screen');
    document.getElementById('register-form').reset();
    openModal('register-modal');
}

async function handleRegister(e) {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value.trim();

    if (!username || !password) {
        showCustomDialog('Error', 'Username dan Password tidak boleh kosong.');
        return;
    }

    if (registeredUsers.some(u => u.username === username)) {
        showCustomDialog('Error', `Username <b>${mapEscape(username)}</b> sudah terdaftar.`);
        return;
    }

    const account = { username };
    await setPassword(account, password);
    registeredUsers.push(account);
    await saveRegisteredUsers(); // Await IDB save
    closeModal('register-modal');

    document.getElementById('username').value = username;
    document.getElementById('password').value = password;

    setTimeout(() => {
        showCustomDialog(
            'Pendaftaran Berhasil',
            `Akun <b>${mapEscape(username)}</b> berhasil didaftar. Silakan Login.`,
            () => {
                closeModal('custom-dialog');handleLogin(); 
    },
    'Login Sekarang'
);

                
    



// Paksa tombol tutup (Batal) untuk ke login screen juga
const closeBtn = document.querySelector('#custom-dialog .cancel-btn');
if(closeBtn) {
    closeBtn.onclick = () => {
        closeModal('custom-dialog');
        document.getElementById('login-screen').style.display = 'flex';
    };
}
}, 350);
}


/* v2.10 — password disimpan sebagai hash PBKDF2; akun lama (teks biasa) tetap bisa masuk */
async function derivePassword(password, salt) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bytes = Uint8Array.from(atob(salt), c => c.charCodeAt(0));
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: bytes, iterations: 150000, hash: 'SHA-256' }, key, 256);
    return btoa(String.fromCharCode(...new Uint8Array(bits)));
}
async function setPassword(account, password) {
    if (!window.crypto || !crypto.subtle) { account.password = password; delete account.salt; delete account.hash; return; }
    const salt = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
    account.hash = await derivePassword(password, salt);
    account.salt = salt;
    delete account.password;
}
async function checkPassword(account, password) {
    if (!account.hash) return account.password === password;
    return !!(window.crypto && crypto.subtle) && await derivePassword(password, account.salt) === account.hash;
}

async function handleLogin() {
    if (typeof closeAvatarMenu === 'function') {
        closeAvatarMenu(); 
    }
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value.trim();
    const loginError = document.getElementById('login-error');
    loginError.style.display = 'none';
    
    const userFound = registeredUsers.find(u => u.username === user);
    const button = document.querySelector('#login-screen .auth-primary');
    if (button.disabled) return;
    button.disabled = true;
    button.textContent = 'Memeriksa…';
    let valid = false;
    try {
        valid = !!userFound && await checkPassword(userFound, pass);
        if (valid && !userFound.hash) { await setPassword(userFound, pass); await saveRegisteredUsers(); }
    } catch (err) {
        console.error('Gagal memeriksa password:', err);
    } finally {
        button.disabled = false;
        button.textContent = 'Masuk';
    }

    if (valid) {
        loggedInUsername = user;
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('loggedInUsername', loggedInUsername);
        
        loginScreen.style.display = 'none';
        loadingIndicator.style.display = 'flex'; 
        
        // Panggil init ulang atau load data manual
        setTimeout(async () => {
            await loadUserData(loggedInUsername);
            await loadUserAvatar(); // Load avatar from IDB
            
            const capitalizedUser = user.charAt(0).toUpperCase() + user.slice(1);
            document.getElementById('header-username').textContent = `Halo, ${capitalizedUser}!`;
            
            loadingIndicator.style.display = 'none'; 
            app.style.display = 'block';
            checkDarkMode();
            renderContent('Dashboard');
        }, 1000); 

    } else {
        loginError.textContent = 'Username atau Password salah.';
        loginError.style.display = 'block';
    }
}

function handleLogout() {
    closeAvatarMenu();
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('loggedInUsername');
    records = []; galleryPhotos = []; gardens = []; reminders = []; fertilizers = []; maps = [];
    window.location.reload();
}

// ** FITUR HAPUS AKUN **
// Hapus seluruh data akun dari IndexedDB dan LocalStorage.
async function performAccountDeletion() {
    if (!loggedInUsername) {
        showCustomDialog('Error', 'Tidak ada akun yang sedang login.');
        return;
    }

    const usernameToDelete = loggedInUsername;
    const accountDataKeys = [
        'records', 'gallery', 'gardens', 'reminders',
        'fertilizers', 'poison', 'maps', 'avatar',
        'finances', 'financeBooks'
    ];

    try {
        // Data utama aplikasi disimpan di IndexedDB.
        // Hapus juga LocalStorage untuk membersihkan sisa data versi lama/migrasi.
        for (const prefix of accountDataKeys) {
            const key = `${prefix}_${usernameToDelete}`;
            await dbHelper.delete(key);
            localStorage.removeItem(key);
        }

        // Pastikan daftar akun tersimpan setelah akun dihapus.
        registeredUsers = registeredUsers.filter(
            user => user.username !== usernameToDelete
        );
        await saveRegisteredUsers();

        // Bersihkan sesi dan muat ulang aplikasi.
        handleLogout();
    } catch (error) {
        console.error('Gagal menghapus seluruh data akun:', error);
        showCustomDialog(
            'Penghapusan Gagal',
            'Sebagian data akun gagal dihapus. Periksa koneksi penyimpanan lokal lalu coba lagi.'
        );
    }
}

function confirmDeleteAccount() {
    showConfirmDialog(
        'Hapus Akun?',
        'PERINGATAN: Tindakan ini tidak bisa dibatalkan. Semua data catatan, kebun, foto, keuangan, dan data akun lainnya akan dihapus permanen. Yakin?',
        performAccountDeletion,
        null,
        'danger'
    );
}

function openChangeProfileModal() {
    document.getElementById('change-profile-form').reset();
    document.getElementById('new-username').value = loggedInUsername;
    document.getElementById('profile-error-message').textContent = ''; 
    document.getElementById('profile-error-message').style.display = 'none'; 
    closeModal('custom-dialog');
    openModal('change-profile-modal');
}

async function handleChangeProfile(e) {
    e.preventDefault();
    const newUsername = document.getElementById('new-username').value.trim();
    const currentPassword = document.getElementById('current-password').value.trim();
    const newPassword = document.getElementById('new-password').value.trim(); 
    const errorMessageEl = document.getElementById('profile-error-message'); 
    
    errorMessageEl.style.display = 'none'; 
    
    const userIndex = registeredUsers.findIndex(u => u.username === loggedInUsername);
    if (userIndex === -1) { showCustomDialog('Error', 'Sesi login tidak valid.'); return; }
    const currentUser = registeredUsers[userIndex];
    
    if (!(await checkPassword(currentUser, currentPassword))) {
         errorMessageEl.textContent = 'Password Saat Ini salah.';
         errorMessageEl.style.display = 'block';
         return; 
    }
    
    if (newUsername !== loggedInUsername && registeredUsers.some((u, i) => u.username === newUsername && i !== userIndex)) {
        showCustomDialog('Error', `Username **${newUsername}** sudah digunakan.`);
        return;
    }

    const oldUsername = loggedInUsername;
    currentUser.username = newUsername;
    if (newPassword || !currentUser.hash) { await setPassword(currentUser, newPassword || currentPassword); }
    
    registeredUsers[userIndex] = currentUser;
    await saveRegisteredUsers();
    
    if (newUsername !== oldUsername) {
        // Migrasi Data Akun di IDB
        const oldRecords = await dbHelper.get(`records_${oldUsername}`) || [];
        const oldGallery = await dbHelper.get(`gallery_${oldUsername}`) || [];
        const oldGardens = await dbHelper.get(`gardens_${oldUsername}`) || [];
        const oldReminders = await dbHelper.get(`reminders_${oldUsername}`) || [];
        const oldFertilizers = await dbHelper.get(`fertilizers_${oldUsername}`) || [];
        const oldPoison = await dbHelper.get(`poison_${oldUsername}`) || [];
        const oldMaps = await dbHelper.get(`maps_${oldUsername}`) || [];
        const oldFinanceBooks = await dbHelper.get(`financeBooks_${oldUsername}`) || [];
        const oldFinances = await dbHelper.get(`finances_${oldUsername}`) || [];
        const oldAvatar = await dbHelper.get(`avatar_${oldUsername}`);

        // Set ke Key Baru
        await dbHelper.set(`records_${newUsername}`, oldRecords);
        await dbHelper.set(`gallery_${newUsername}`, oldGallery);
        await dbHelper.set(`gardens_${newUsername}`, oldGardens);
        await dbHelper.set(`reminders_${newUsername}`, oldReminders);
        await dbHelper.set(`poison_${newUsername}`, oldPoison);
        await dbHelper.set(`fertilizers_${newUsername}`, oldFertilizers);
        await dbHelper.set(`maps_${newUsername}`, oldMaps);
        await dbHelper.set(`financeBooks_${newUsername}`, oldFinanceBooks);
        await dbHelper.set(`finances_${newUsername}`, oldFinances);
        if(oldAvatar) await dbHelper.set(`avatar_${newUsername}`, oldAvatar);
        
        // Hapus Key Lama
        await dbHelper.delete(`records_${oldUsername}`);
        await dbHelper.delete(`gallery_${oldUsername}`);
        await dbHelper.delete(`gardens_${oldUsername}`);
        await dbHelper.delete(`reminders_${oldUsername}`);
        await dbHelper.delete(`poison_${oldUsername}`);
        await dbHelper.delete(`fertilizers_${oldUsername}`);
        await dbHelper.delete(`maps_${oldUsername}`);
        await dbHelper.delete(`avatar_${oldUsername}`);
        await dbHelper.delete(`financeBooks_${oldUsername}`);
        await dbHelper.delete(`finances_${oldUsername}`);
        
        loggedInUsername = newUsername;
        localStorage.setItem('loggedInUsername', newUsername);
        document.getElementById('header-username').textContent = `Halo, ${newUsername.charAt(0).toUpperCase() + newUsername.slice(1)}!`;
    }

    closeModal('change-profile-modal');
    showCustomDialog('Perubahan Berhasil', 'Profil Anda telah berhasil diperbarui.');
    toggleSettings(); 
}

async function exportData() {
    if (!loggedInUsername) {
        showCustomDialog('Error', 'Login diperlukan.');
        return;
    }
    if (typeof JSZip === 'undefined') {
        showCustomDialog('Export Gagal', 'Library ZIP belum tersedia. Periksa koneksi internet lalu coba lagi.');
        return;
    }

    const bar = backupProgress('Mencadangkan data');
    try {
        await bar.set(5, 'Mengumpulkan data…');
        await new Promise(resolve => setTimeout(resolve, 150));
        const zip = new JSZip();
        const savedAvatar = await dbHelper.get(`avatar_${loggedInUsername}`);
        const timestamp = new Date().toISOString().slice(0, 10);
        const json = (value) => JSON.stringify(value ?? null, null, 2);
        const addJson = (path, value) => zip.file(path, json(value));

        // File JSON dipisahkan per fitur agar mudah diperiksa atau dipulihkan.
        addJson('profil.json', savedAvatar ?? null);
        addJson('galeri.json', galleryPhotos || []);
        addJson('catatan.json', records || []);
        addJson('kebun.json', gardens || []);
        addJson('peta.json', maps || []);
        addJson('pengingat.json', reminders || []);
        addJson('pupuk.json', fertilizers || []);
        addJson('racun.json', poison || []);
        addJson('keuangan/buku.json', financeBooks || []);

        // Transaksi dikelompokkan per buku berdasarkan properti relasi yang tersedia.
        // Transaksi yang tidak cocok dengan buku mana pun tetap masuk ke file khusus.
        const allTransactions = finances || [];
        const assigned = new Set();
        const financeFiles = [];
        const safeFilePart = (value) => String(value || 'Buku').replace(/[<>:"/\\|?*\x00-\x1F]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 90) || 'Buku';

        (financeBooks || []).forEach((book, index) => {
            const bookName = book.name || book.title || book.nama || book.bookName || `Buku ${index + 1}`;
            const bookId = book.id ?? book.bookId ?? book._id;
            const matches = allTransactions.filter((transaction) => {
                const transactionBookId = transaction.bookId ?? transaction.financeBookId ?? transaction.book_id ?? transaction.bookID;
                const transactionBookName = transaction.bookName ?? transaction.financeBookName ?? transaction.book_name;
                const match = (bookId != null && transactionBookId != null && String(transactionBookId) === String(bookId)) ||
                    (transactionBookName != null && String(transactionBookName) === String(bookName));
                if (match) assigned.add(transaction);
                return match;
            });
            const path = `keuangan/${String(index + 1).padStart(2, '0')}-${safeFilePart(bookName)}.json`;
            addJson(path, { book, records: matches });
            financeFiles.push({ path, bookName });
        });

        const unassigned = allTransactions.filter(transaction => !assigned.has(transaction));
        addJson('keuangan/transaksi-lainnya.json', unassigned);
        await bar.set(20, 'Menyusun file…');
        addJson('manifest.json', {
            format: 'my-garden-backup',
            formatVersion: 1,
            exportDate: new Date().toISOString(),
            appVersion: '3.1.1',
            username: loggedInUsername,
            financeFiles
        });

        const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } },
            (meta) => bar.paint(20 + meta.percent * 0.7, 'Mengompres data…'));
        await bar.set(95, 'Menyimpan file…');
        // bar ditutup dulu supaya tidak menutupi menu bagikan/simpan
        await bar.finish('Backup siap');
        const fileName = `Backup_GreenLog_${loggedInUsername}_${timestamp}.zip`;
        const file = new File([blob], fileName, { type: 'application/zip' });

        if (typeof shareContentToDrive === 'function') {
            await shareContentToDrive(file, 'Backup GreenLog', 'Simpan file ZIP backup ini ke tempat yang aman.');
        } else {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1500);
        }
        document.querySelectorAll('.app-toast').forEach(t => t.remove());
        localStorage.setItem(`lastBackup_${loggedInUsername}`, Date.now());
    } catch (e) {
        console.error("Export Error:", e);
        document.querySelectorAll('.app-toast').forEach(t => t.remove());
        bar.close();
        showCustomDialog('Export Gagal', 'Terjadi kesalahan sistem: ' + e.message);
    }
}

/* ========================== END FITUR: AKUN / AUTH & PROFIL ========================== */


/* ============================================================
 * FITUR: GENERAL UTILITIES
 * SOURCE: 15-general-utils.js
 * ============================================================ */

function checkDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'enabled';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        const switchElement = document.getElementById('mode-toggle-switch');
        if(switchElement) switchElement.checked = true;
    } else {
        document.body.classList.remove('dark-mode');
        const switchElement = document.getElementById('mode-toggle-switch');
        if(switchElement) switchElement.checked = false;
    }
}

// --- UTILS ---
function highlightText(text, keyword) {
    if (!keyword || keyword.length === 0) return text;
    const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); 
    const regex = new RegExp(`(${escapedKeyword})`, 'gi');
    const highlightColor = document.body.classList.contains('dark-mode') ? 'rgba(48, 209, 88, 0.5)' : 'rgba(52, 199, 89, 0.3)';
    return text.replace(regex, `<span style="background-color: ${highlightColor}; border-radius: 2px;">$1</span>`);
}

function calculateAge(startDateString) {
    if (!startDateString) { return 'N/A'; }
    const start = new Date(startDateString);
    const today = new Date();
    start.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    if (start > today) { return 'Belum Mulai'; }

    let years = today.getFullYear() - start.getFullYear();
    let months = today.getMonth() - start.getMonth();
    let days = today.getDate() - start.getDate();

    if (days < 0) { months--; const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0).getDate(); days += prevMonth; }
    if (months < 0) { years--; months += 12; }
    const yearStr = years > 0 ? `${years} Thn` : '';
    const monthStr = months > 0 ? `${months} Bln` : '';
    const dayStr = days > 0 ? `${days} Hr` : '';

    return `${yearStr} ${monthStr} ${dayStr}`.trim() || 'Hari Ini';
}

function formatDateTime(isoString) {
     if (!isoString) return 'N/A';
     const date = new Date(isoString);
     return date.toLocaleDateString('id-ID', {
         year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
     });
}

function getReminderStatus(dateDueISO) {
    if (!dateDueISO) return { text: 'N/A', color: 'var(--secondary-text-color)' };
    const today = new Date();
    const dueDate = new Date(dateDueISO);
    today.setHours(0, 0, 0, 0); 
    dueDate.setHours(0, 0, 0, 0);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return { text: '🚨 HARI INI!', color: 'var(--accent-red)' };
    else if (diffDays < 0) return { text: `🚨 TERLAMBAT ${Math.abs(diffDays)} Hari!`, color: 'var(--accent-red)' };
    else if (diffDays === 1) return { text: 'Besok', color: 'var(--accent-green)' };
    else return { text: `${diffDays} Hari Lagi`, color: 'var(--primary-color)' };
}

function getRecordIcon(type) {
    switch(type) {
        case 'Notes': return '📝'; // <--- Tambahan ikon
        case 'Perawatan': return '💦'; case 'Pemupukan': return '🧪'; case 'Panen': return '🍎';
        case 'Penyemprotan': return '💨'; case 'Pruning': return '✂️'; case 'Kastrasi': return '❌'; default: return '📝';
    }
}



function toggleSawitFields() {
    const activityType = document.getElementById('sawit-activity-type').value;
    const sprayingFields = document.getElementById('spraying-fields');
    const targetSelect = document.getElementById('spraying-target');
    const treeSelectUI = document.getElementById('tree-selection-ui'); // Elemen baru
    
    // Reset tampilan
    if (sprayingFields) sprayingFields.style.display = 'none';
    if (targetSelect) targetSelect.required = false;
    if (treeSelectUI) treeSelectUI.style.display = 'none';

    if (activityType === 'Penyemprotan') { 
        if (sprayingFields) sprayingFields.style.display = 'block'; 
        if (targetSelect) targetSelect.required = true; 
    } 
    else if (activityType === 'Kastrasi') {
        // Tampilkan tombol pilih pohon jika Kastrasi
        if (treeSelectUI) treeSelectUI.style.display = 'block';
    }
}


function toggleFormFields(type) {
    const plantNameInput = document.getElementById('plant-name').value.toLowerCase();
    const isSawit = plantNameInput.includes('sawit') || plantNameInput.includes('kelapa sawit'); 
    
    // Sembunyikan semua dulu
    document.getElementById('notes-fields').style.display = 'none'; 
    document.getElementById('perawatan-fields').style.display = 'none';
    document.getElementById('pemupukan-fields').style.display = 'none';
    document.getElementById('panen-fields').style.display = 'none';
    document.getElementById('sawit-fields').style.display = 'none';
    document.getElementById('sawit-activity-type').value = '';

    // --- LOGIKA BARU ---
    // Jika tipe adalah Penyemprotan (Universal) ATAU (Tipe khusus sawit DAN memang tanaman sawit)
    if (type === 'Penyemprotan' || (isSawit && ['Pruning', 'Kastrasi'].includes(type))) {
        document.getElementById('sawit-fields').style.display = 'block';
        document.getElementById('sawit-activity-type').value = type;
        
        // Ubah label agar tidak bingung jika bukan sawit
        const labelKegiatan = document.querySelector('label[for="sawit-activity-type"]');
        if(labelKegiatan) labelKegiatan.innerHTML = type === 'Penyemprotan' ? 'Detail Aplikasi' : 'Jenis Kegiatan Sawit <span style="color: var(--accent-red);">*</span>';

        toggleSawitFields();
    } else {
        // Logika standar lainnya
        if (type === 'Perawatan') document.getElementById('perawatan-fields').style.display = 'block';
        else if (type === 'Notes') document.getElementById('notes-fields').style.display = 'block'; 
        else if (type === 'Pemupukan') document.getElementById('pemupukan-fields').style.display = 'block';
        else if (type === 'Panen') document.getElementById('panen-fields').style.display = 'block';
        toggleSawitFields(); 
    }
    
    // Atur field yang wajib diisi (Required)
    const requiredFields = {
        'Perawatan': [], 
        'Pemupukan': ['pupuk-id-select', 'pupuk-dose', 'pupuk-quantity'],
        'Panen': ['harvest-quantity'], 
        'Penyemprotan': ['sawit-activity-type'], // Penyemprotan butuh ini
        'Pruning': ['sawit-activity-type'], 
        'Kastrasi': ['sawit-activity-type']
    };
    
    // Catatan bebas tidak wajib terikat tanaman
    document.getElementById('plant-name').required = type !== 'Notes';
    const plantLabel = document.querySelector('label[for="plant-name"]');
    if (plantLabel) {
        plantLabel.dataset.base = plantLabel.dataset.base || plantLabel.innerHTML;
        plantLabel.innerHTML = type === 'Notes' ? 'Nama Tanaman / Kebun (opsional)' : plantLabel.dataset.base;
    }

    // Reset required attributes
    document.querySelectorAll('#record-form [required]').forEach(el => {
         if (el.id !== 'plant-name' && el.id !== 'record-date') el.required = false;
    });

    // Set required attributes baru
    if (requiredFields[type]) {
        requiredFields[type].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.required = true;
        });
    }
    
    // Validasi tambahan khusus penyemprotan
    if (type === 'Penyemprotan') {
         const currentActivity = document.getElementById('sawit-activity-type').value;
         const targetSelect = document.getElementById('spraying-target');
         if(currentActivity === 'Penyemprotan' && targetSelect) targetSelect.required = true;
    }
}


function calculatePupukTotal() {
    const dose = parseFloat(document.getElementById('pupuk-dose').value) || 0;
    const quantity = parseInt(document.getElementById('pupuk-quantity').value) || 0;
    const total_g = dose * quantity; 
    const total_kg = total_g / 1000;
    document.getElementById('pupuk-total-display').value = parseFloat(total_kg.toFixed(3)).toString() + ' kg';
    document.getElementById('pupuk-total-value').value = total_g;
}

function formatCostInput(inputElement, hiddenId) {
    let cleanValue = inputElement.value.replace(/[^0-9]/g, ''); 
    if (!cleanValue) { document.getElementById(hiddenId).value = 0; inputElement.value = ''; return; }
    const numberValue = parseInt(cleanValue, 10);
    document.getElementById(hiddenId).value = numberValue;
    inputElement.value = numberValue.toLocaleString('id-ID');
}

// --- CRUD GARDEN LOGIC ---

/* ========================== END FITUR: GENERAL UTILITIES ========================== */


/* ============================================================
 * FITUR: KEBUN & INVENTORI
 * SOURCE: 16-garden-inventory.js
 * ============================================================ */

function openGardenModal(id) {
    document.getElementById('garden-form').reset();
    document.getElementById('garden-id').value = '';
    document.getElementById('garden-modal-title').textContent = 'Tambah Kebun Baru';
    document.getElementById('garden-date-tanam').value = ''; 

    if (id) {
        const garden = gardens.find(g => g.id === id);
        if (!garden) return;
        document.getElementById('garden-modal-title').textContent = `Edit Kebun: ${garden.title}`;
        document.getElementById('garden-id').value = garden.id;
        document.getElementById('garden-title').value = garden.title;
        document.getElementById('garden-date-tanam').value = garden.dateTanam || ''; 
        document.getElementById('garden-plant-count').value = garden.plantCount;
        document.getElementById('garden-varieties').value = garden.varieties;
        document.getElementById('garden-area').value = garden.area;
    }
    openModal('garden-modal');
}

function handleGardenSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('garden-id').value || Date.now().toString();
    const title = document.getElementById('garden-title').value.trim();
    const dateTanam = document.getElementById('garden-date-tanam').value.trim(); 
    const plantCount = parseInt(document.getElementById('garden-plant-count').value) || 0;
    const varieties = document.getElementById('garden-varieties').value.trim();
    const area = parseFloat(document.getElementById('garden-area').value) || 0;

    if (!title) { showCustomDialog('Error', 'Judul Kebun wajib diisi.'); return; }
    
    const newGarden = { id, title, dateTanam, plantCount, varieties, area }; 
    const existingIndex = gardens.findIndex(g => g.id === id);
    if (existingIndex > -1) {
        gardens[existingIndex] = newGarden;
        showCustomDialog('Berhasil', 'Data kebun berhasil diperbarui!');
    } else {
        gardens.unshift(newGarden); 
        showCustomDialog('Berhasil', 'Kebun baru berhasil disimpan!');
    }
    saveGardens();
    closeModal('garden-modal');
    if (currentRecordType === 'Daftar Kebun') renderContent('Daftar Kebun');
}

function deleteGarden(id) {
    const garden = gardens.find(g => g.id === id);
    if (!garden) return;
    const confirmDelete = () => {
        gardens = gardens.filter(g => g.id !== id);
        records = records.filter(r => r.gardenIdReference !== id);
        reminders = reminders.filter(r => r.gardenIdReference !== id);
        saveGardens(); saveRecords(); saveReminders();
        renderContent('Daftar Kebun');
        showCustomDialog('Berhasil Dihapus', `Kebun **${garden.title}** telah dihapus beserta catatan terkait.`);
    };
    showConfirmDialog('Hapus Kebun', `Yakin ingin menghapus kebun **${garden.title}**?`, confirmDelete, null, 'danger');
}

// --- LOGIKA HELPER RACUN (NEW) ---

function populatePoisonDropdown(forceIncludeId = null) {
    const select = document.getElementById('poison-id-select');
    if (!select) return;

    select.innerHTML = '<option value="">-- Pilih Racun --</option>';
    
    // Urutkan: Stok terbanyak di atas
    const sortedPoison = [...poison].sort((a, b) => b.currentWeight - a.currentWeight);

    sortedPoison.forEach(p => {
        const isAvailable = (p.currentWeight > 0 && !p.isArchived);
        const isTheOneBeingEdited = (forceIncludeId && p.id === forceIncludeId);

        if (isAvailable || isTheOneBeingEdited) {
            const opt = document.createElement('option');
            opt.value = p.id;
            
            let stockLabel = `(Sisa: ${p.currentWeight} liter/kg)`;
            if (p.currentWeight <= 0) stockLabel = `(HABIS - ${p.currentWeight})`;
            if (p.isArchived) stockLabel += ` [Arsip]`;

            opt.textContent = `${p.name} ${stockLabel}`;
            select.appendChild(opt);
        }
    });
    
    const manualOpt = document.createElement('option');
    manualOpt.value = "MANUAL";
    manualOpt.textContent = "Lainnya / Manual";
    select.appendChild(manualOpt);
}

function updatePoisonInfo() {
    const id = document.getElementById('poison-id-select').value;
    const info = document.getElementById('poison-stock-info');
    const manualInput = document.getElementById('poison-manual-name');
    
    if (id === "MANUAL") {
        info.style.display = 'none';
        manualInput.style.display = 'block';
        manualInput.required = true;
    } else if (id) {
        const p = poison.find(x => x.id === id);
        if (p) {
            info.textContent = `Stok tersedia: ${p.currentWeight} Liter`;
            info.style.display = 'block';
        }
        manualInput.style.display = 'none';
        manualInput.required = false;
    } else {
        info.style.display = 'none';
        manualInput.style.display = 'none';
        manualInput.required = false;
    }
}

function calculatePoisonTotal() {
    // Asumsi: Dosis dalam ML, Total dikonversi ke LITER
    const dose = parseFloat(document.getElementById('poison-dose').value) || 0;
    const qty = parseFloat(document.getElementById('poison-quantity').value) || 0;
    
    const totalMl = dose * qty;
    const totalLiter = totalMl / 1000;
    
    document.getElementById('poison-total-display').value = totalLiter.toFixed(3) + ' Liter';
    document.getElementById('poison-total-value').value = totalLiter; // Nilai murni float
}


// --- LOGIKA STOK Racun (BARU) ---
function openPoisonModal(id) {
    document.getElementById('poison-inventory-form').reset();
    document.getElementById('poison-inv-id').value = '';
    document.getElementById('poison-inv-price').value = '0';
    document.getElementById('poison-modal-title').textContent = 'Tambah Stok Racun';
    
    if (id) {
        const p = poison.find(x => x.id === id);
        if (p) {
            document.getElementById('poison-inv-id').value = p.id;
            document.getElementById('poison-modal-title').textContent = `Edit Stok: ${p.name}`;
            document.getElementById('poison-inv-name').value = p.name;
            document.getElementById('poison-inv-date').value = p.dateBuy || '';
            document.getElementById('poison-inv-weight').value = p.currentWeight;
            document.getElementById('poison-inv-price').value = p.price || 0;
            document.getElementById('poison-inv-price-display').value = p.price ? parseInt(p.price).toLocaleString('id-ID') : '';
        }
    }
    openModal('poison-inventory-modal');
}

function handlePoisonSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('poison-inv-id').value || Date.now().toString();
    const name = document.getElementById('poison-inv-name').value.trim();
    const dateBuy = document.getElementById('poison-inv-date').value;
    const price = parseInt(document.getElementById('poison-inv-price').value) || 0;
    const weight = parseFloat(document.getElementById('poison-inv-weight').value) || 0;

    if (!name || weight < 0) { showCustomDialog('Error', 'Nama dan Berat Racun valid wajib diisi.'); return; }
    
    const newFert = { id, name, dateBuy, price, currentWeight: weight, initialWeight: weight };
    
    const existingIndex = poison.findIndex(p=> p.id === id);
    if (existingIndex > -1) {
        newFert.initialWeight = poison[existingIndex].initialWeight; 
        poison[existingIndex] = newFert;
    } else {
        poison.unshift(newFert);
    }
    
    savePoison();
    closeModal('poison-inventory-modal');
    renderPoisonList();
    showCustomDialog('Berhasil', 'Data stok Racun tersimpan.');
}

function deletePoison(id) {
    const p = poison.find(x => x.id === id);
    if (!p) return;
    showConfirmDialog('Hapus Stok', `Hapus **${p.name}** dari gudang?`, () => {
        poison = poison.filter(x => x.id !== id);
        savePoison();
        renderPoisonList();
    }, null, 'danger');
}

// ** NEW: DETAIL Racun **
function showPoisonDetail(id) {
    const p = poison.find(x => x.id === id);
    if (!p) return;
    
    const content = document.getElementById('preview-content');
    const detailContainer = document.getElementById('garden-detail-content');
    
    detailContainer.style.display = 'none';
    content.style.display = 'block';
    document.getElementById('preview-title').textContent = "Detail Stok Racun";
    
    const price = p.price ? `Rp ${parseInt(p.price).toLocaleString('id-ID')}` : '-';
    const date = p.dateBuy ? p.dateBuy : '-';

    content.innerHTML = `
        <div class="detail-group">
            <div class="detail-row"><span class="detail-label">Nama Racun</span><span class="detail-value">${p.name}</span></div>
            <div class="detail-row"><span class="detail-label">Stok Saat Ini</span><span class="detail-value" style="font-weight:bold;color:${p.currentWeight<5?'var(--accent-red)':'var(--accent-green)'}">${p.currentWeight} liter</span></div>
            <div class="detail-row"><span class="detail-label">Stok Awal</span><span class="detail-value">${p.initialWeight || p.currentWeight} Liter</span></div>
            <div class="detail-row"><span class="detail-label">Tanggal Beli</span><span class="detail-value">${date}</span></div>
            <div class="detail-row"><span class="detail-label">Harga Beli</span><span class="detail-value">${price}</span></div>
        </div>
        <div class="form-actions">
            <button class="primary-action" onclick="openPoisonModal('${p.id}'); closeModal('preview-modal');">✏️ Edit Stok</button>
            <button class="danger-btn" onclick="deletePoison('${p.id}'); closeModal('preview-modal');">🗑️ Hapus Stok</button>
            <button type="button" class="cancel-btn" onclick="closeModal('preview-modal')">Tutup</button>
        </div>
    `;
    document.getElementById('preview-modal').classList.remove('is-note'); openModal('preview-modal');
}

function renderPoisonList(showArchived = false) {
    const searchWrapper = document.getElementById('search-input')?.parentElement || document.querySelector('.search-bar-wrapper');

        if (searchWrapper) searchWrapper.style.display = 'none';
    const container = document.getElementById('poison-cards-container');
    
    const headerHtml = `
        <div style="display:flex; gap:10px; margin-bottom:15px; padding:0 5px;">
            <button onclick="renderPoisonList(false)" 
                class="ios-chip ${!showArchived ? 'active' : ''}" 
                style="flex:1; text-align:center; color: ${!showArchived ? '#fff' : 'var(--text-color)'};">
                📦 Stok Aktif
            </button>
            <button onclick="renderPoisonList(true)" 
                class="ios-chip ${showArchived ? 'active' : ''}" 
                style="flex:1; text-align:center; color: ${showArchived ? '#fff' : 'var(--text-color)'};">
                🗄️ Arsip
            </button>
        </div>
    `;
    
    const filteredList = poison.filter(p => showArchived ? p.isArchived : !p.isArchived);
    container.innerHTML = headerHtml; 
    
    if (filteredList.length === 0) {
        container.innerHTML += `<p style="text-align: center; margin-top: 30px; color: var(--secondary-text-color);">Data kosong.</p>`;
        return;
    }

    filteredList.forEach(p => {
        const card = document.createElement('div');
        card.className = 'record-card';
        if (p.currentWeight <= 0) card.style.opacity = "0.7"; 
        card.onclick = () => showPoisonDetail(p.id); 
        
        card.innerHTML = `
            <div class="rc-ico tint-purple">🧪</div>
            <div style="flex:1; min-width:0;">
                <h3 style="margin: 0; font-size: 18px; ${p.currentWeight <= 0 ? 'text-decoration:line-through;' : ''}">${p.name}</h3>
                <p style="margin: 5px 0 0; font-size: 13px; color: var(--secondary-text-color);">Stok: <span style="font-weight:600; color:${p.currentWeight <= 0 ? 'red' : 'var(--accent-green)'}">${p.currentWeight} liter</span></p>
            </div>
            <div style="text-align: right;">
                 <button onclick="event.stopPropagation(); toggleArchivePoison('${p.id}')" style="background:var(--secondary-bg); color:var(--text-color); border:1px solid var(--border-color); padding:5px 10px; border-radius:8px; font-size:11px; cursor:pointer;">
                    ${showArchived ? '⬆️ Pulihkan' : '📂 Arsip'}
                 </button>
            </div>
        `;
        container.appendChild(card);
    });
}


// --- LOGIKA STOK PUPUK (BARU) ---
function openFertilizerModal(id) {
    document.getElementById('fertilizer-inventory-form').reset();
    document.getElementById('fertilizer-inv-id').value = '';
    document.getElementById('fertilizer-inv-price').value = '0';
    document.getElementById('fertilizer-modal-title').textContent = 'Tambah Stok Pupuk';
    
    if (id) {
        const f = fertilizers.find(x => x.id === id);
        if (f) {
            document.getElementById('fertilizer-inv-id').value = f.id;
            document.getElementById('fertilizer-modal-title').textContent = `Edit Stok: ${f.name}`;
            document.getElementById('fertilizer-inv-name').value = f.name;
            document.getElementById('fertilizer-inv-date').value = f.dateBuy || '';
            document.getElementById('fertilizer-inv-weight').value = f.currentWeight;
            document.getElementById('fertilizer-inv-price').value = f.price || 0;
            document.getElementById('fertilizer-inv-price-display').value = f.price ? parseInt(f.price).toLocaleString('id-ID') : '';
        }
    }
    openModal('fertilizer-inventory-modal');
}

function handleFertilizerSubmit(e) {
    e.preventDefault();
    const id = document.getElementById('fertilizer-inv-id').value || Date.now().toString();
    const name = document.getElementById('fertilizer-inv-name').value.trim();
    const dateBuy = document.getElementById('fertilizer-inv-date').value;
    const price = parseInt(document.getElementById('fertilizer-inv-price').value) || 0;
    const weight = parseFloat(document.getElementById('fertilizer-inv-weight').value) || 0;

    if (!name || weight < 0) { showCustomDialog('Error', 'Nama dan Berat Pupuk valid wajib diisi.'); return; }
    
    const newFert = { id, name, dateBuy, price, currentWeight: weight, initialWeight: weight };
    
    const existingIndex = fertilizers.findIndex(f => f.id === id);
    if (existingIndex > -1) {
        newFert.initialWeight = fertilizers[existingIndex].initialWeight; 
        fertilizers[existingIndex] = newFert;
    } else {
        fertilizers.unshift(newFert);
    }
    
    saveFertilizers();
    closeModal('fertilizer-inventory-modal');
    renderFertilizerList();
    showCustomDialog('Berhasil', 'Data stok pupuk tersimpan.');
}

function deleteFertilizer(id) {
    const f = fertilizers.find(x => x.id === id);
    if (!f) return;
    showConfirmDialog('Hapus Stok', `Hapus **${f.name}** dari gudang?`, () => {
        fertilizers = fertilizers.filter(x => x.id !== id);
        saveFertilizers();
        renderFertilizerList();
    }, null, 'danger');
}

// ** NEW: DETAIL PUPUK **
function showFertilizerDetail(id) {
    const f = fertilizers.find(x => x.id === id);
    if (!f) return;
    
    const content = document.getElementById('preview-content');
    const detailContainer = document.getElementById('garden-detail-content');
    
    detailContainer.style.display = 'none';
    content.style.display = 'block';
    document.getElementById('preview-title').textContent = "Detail Stok Pupuk";
    
    const price = f.price ? `Rp ${parseInt(f.price).toLocaleString('id-ID')}` : '-';
    const date = f.dateBuy ? f.dateBuy : '-';
    
    const archiveBtnText = f.isArchived ? '⬆️ Kembalikan ke Stok Aktif' : '📂 Arsipkan (Sembunyikan)';
    const archiveBtnClass = 'secondary-action';

    content.innerHTML = `
        <div class="detail-group">
            <div class="detail-row"><span class="detail-label">Nama Pupuk</span><span class="detail-value">${f.name}</span></div>
            <div class="detail-row"><span class="detail-label">Status</span><span class="detail-value">${f.isArchived ? '🗄️ Diarsipkan' : '✅ Aktif'}</span></div>
            <div class="detail-row"><span class="detail-label">Stok Saat Ini</span><span class="detail-value" style="font-weight:bold;color:${f.currentWeight<=0?'gray':(f.currentWeight<5?'var(--accent-red)':'var(--accent-green)')}">${f.currentWeight} kg</span></div>
            <div class="detail-row"><span class="detail-label">Stok Awal</span><span class="detail-value">${f.initialWeight || f.currentWeight} kg</span></div>
            <div class="detail-row"><span class="detail-label">Tanggal Beli</span><span class="detail-value">${date}</span></div>
            <div class="detail-row"><span class="detail-label">Harga Beli</span><span class="detail-value">${price}</span></div>
        </div>
        <div class="form-actions">
            <button class="primary-action" onclick="openFertilizerModal('${f.id}'); closeModal('preview-modal');">✏️ Edit Stok</button>
            <button class="${archiveBtnClass}" onclick="toggleArchiveFertilizer('${f.id}'); closeModal('preview-modal');">${archiveBtnText}</button>
            <button class="danger-btn" onclick="deleteFertilizer('${f.id}'); closeModal('preview-modal');">🗑️ Hapus Permanen</button>
            <button type="button" class="cancel-btn" onclick="closeModal('preview-modal')">Tutup</button>
        </div>
    `;
    document.getElementById('preview-modal').classList.remove('is-note'); openModal('preview-modal');
}

function renderFertilizerList(showArchived = false) {
    const searchWrapper = document.getElementById('search-input')?.parentElement || document.querySelector('.search-bar-wrapper');

        if (searchWrapper) searchWrapper.style.display = 'none';
    const container = document.getElementById('fertilizer-cards-container');
    
    // Header dengan Tombol Filter yang Warnanya Adaptif
    const headerHtml = `
        <div style="display:flex; gap:10px; margin-bottom:15px; padding:0 5px;">
            <button id="view-active-btn" onclick="renderFertilizerList(false)" 
                class="ios-chip ${!showArchived ? 'active' : ''}" 
                style="flex:1; text-align:center; color: ${!showArchived ? '#fff' : 'var(--text-color)'};">
                📦 Stok Aktif
            </button>
            
            <button id="view-archived-btn" onclick="renderFertilizerList(true)" 
                class="ios-chip ${showArchived ? 'active' : ''}" 
                style="flex:1; text-align:center; color: ${showArchived ? '#fff' : 'var(--text-color)'};">
                🗄️ Arsip
            </button>
        </div>
    `;
    
    // Filter data sesuai tombol
    const filteredList = fertilizers.filter(f => showArchived ? f.isArchived : !f.isArchived);

    container.innerHTML = headerHtml; 
    
    if (filteredList.length === 0) {
        const emptyMsg = showArchived ? 'Tidak ada pupuk yang diarsipkan.' : 'Stok pupuk kosong.';
        container.innerHTML += `<p style="text-align: center; margin-top: 30px; color: var(--secondary-text-color);">${emptyMsg}</p>`;
        return;
    }

    filteredList.forEach(f => {
        const card = document.createElement('div');
        card.className = 'record-card';
        if (f.currentWeight <= 0) card.style.opacity = "0.7"; 

        card.onclick = () => showFertilizerDetail(f.id); 
        
        const priceDisplay = f.price ? `Rp ${parseInt(f.price).toLocaleString('id-ID')}` : '-';
        let stockColor = 'var(--accent-green)';
        let stockText = `${f.currentWeight} kg`;

        if (f.currentWeight <= 0) {
            stockColor = 'var(--secondary-text-color)';
            stockText = "HABIS (0 kg)";
        } else if (f.currentWeight < 5) {
            stockColor = 'var(--accent-red)';
        }
        
        card.innerHTML = `
            <div class="rc-ico tint-orange">🛍️</div>
            <div style="flex:1; min-width:0;">
                <h3 style="margin: 0; font-size: 18px; ${f.currentWeight <= 0 ? 'text-decoration:line-through; color:gray;' : ''}">${f.name}</h3>
                <p style="margin: 5px 0 0; font-size: 14px; color: var(--secondary-text-color);">Beli: ${f.dateBuy || '-'}</p>
                <p style="margin: 2px 0 0; font-size: 14px; font-weight: 600; color: ${stockColor};">Stok: ${stockText}</p>
            </div>
            <div style="text-align: right; display:flex; flex-direction:column; align-items:flex-end; justify-content:space-between;">
                 <div style="font-size: 14px; font-weight: bold; margin-bottom: 8px;">${priceDisplay}</div>
                 
                 <button onclick="event.stopPropagation(); toggleArchiveFertilizer('${f.id}')" style="background:var(--secondary-bg); color:var(--text-color); border:1px solid var(--border-color); padding:4px 8px; border-radius:8px; font-size:10px; cursor:pointer;">
                    ${showArchived ? '⬆️ Pulihkan' : '📂 Arsip'}
                 </button>
            </div>
        `;
        container.appendChild(card);
    });
}

/* ========================== END FITUR: KEBUN & INVENTORI ========================== */


/* ============================================================
 * FITUR: CATATAN / RECORDS
 * SOURCE: 17-records.js
 * ============================================================ */

// --- CRUD RECORD LOGIC (FIXED) ---
async function handleFormSubmit(e) {
    e.preventDefault();
    
    try {
        const id = document.getElementById('record-id').value || Date.now().toString();
        const type = document.getElementById('record-type').value;
        const plantName = document.getElementById('plant-name').value || (type === 'Notes' ? 'Catatan Bebas' : '');
        const date = document.getElementById('record-date').value;
        const gardenIdReference = document.getElementById('garden-id-reference').value; 
        
        if (!plantName || !date) { 
            throw new Error('Nama Tanaman dan Tanggal wajib diisi.'); 
        }
        
        let newRecord = { id, type, plantName, date, gardenIdReference }; 
        
        // Cari record lama (jika sedang edit) untuk keperluan logika stok
        const existingRecord = records.find(r => r.id === id);
        
        // Preserve Pin State if editing
        if (existingRecord && existingRecord.isPinned) {
            newRecord.isPinned = true;
        }

        let stockReduced = false; // Flag untuk menandai apakah perlu saveFertilizers()
        
        if (type === 'Perawatan') {
            const photoFile = document.getElementById('perawatan-photo-file').files[0];
            const photoUrlInput = document.getElementById('perawatan-photo-url').value;
            let photoUrl = photoUrlInput;
            if (photoFile) {
                 photoUrl = await new Promise((resolve, reject) => { 
                    const reader = new FileReader(); reader.onloadend = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(photoFile); 
                });
            }
            newRecord = { ...newRecord, notes: document.getElementById('perawatan-notes').value, photoUrl };
            
                    } else if (type === 'Perawatan') {
            const photoFile = document.getElementById('perawatan-photo-file').files[0];
            const photoUrlInput = document.getElementById('perawatan-photo-url').value;
            let photoUrl = photoUrlInput;
            if (photoFile) {
                 photoUrl = await new Promise((resolve, reject) => { 
                    const reader = new FileReader(); reader.onloadend = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(photoFile); 
                });
            }
            newRecord = { ...newRecord, notes: document.getElementById('perawatan-notes').value, photoUrl };

        } else if (type === 'Notes') {
            const notesContent = sanitizeNote(document.getElementById('rich-notes-editor').innerHTML);
            const noteTitle = document.getElementById('note-custom-title').value.trim();
            
            // Validasi: Cek murni teksnya, abaikan spasi & tag HTML kosong
            const plainText = document.getElementById('rich-notes-editor').innerText.trim();
            const hasImage = notesContent.includes('<img');

            if (!noteTitle) {
                throw new Error('Judul Catatan wajib diisi.');
            }
            if (!plainText && !hasImage) {
                throw new Error('Isi Catatan tidak boleh kosong.');
            }
            
            newRecord = { ...newRecord, notes: notesContent, noteTitle: noteTitle };



        } else if (type === 'Pemupukan') {

            // === PERBAIKAN LOGIKA STOK PEMUPUKAN (FIXED) ===
            const mode = document.getElementById('pupuk-input-mode').value;
            // totalUsedVal didapat dari input hidden yang sudah dihitung oleh calculatePupukTotal() atau syncQuickTotal()
            // Nilai ini dalam satuan KG (bukan gram)
            const totalUsedVal = parseFloat(document.getElementById('pupuk-total-value').value); 
            const costValue = parseInt(document.getElementById('pupuk-cost').value) || 0; 
            const fertilizerId = document.getElementById('pupuk-id-select').value;
            
            if (isNaN(totalUsedVal) || totalUsedVal <= 0) throw new Error("Total penggunaan pupuk tidak valid.");

            let pupukName = "";
            let newFertilizerInventoryId = null;
            
            // 1. Tentukan Nama Pupuk & ID Inventory Baru
            if (fertilizerId === "MANUAL") {
                pupukName = document.getElementById('pupuk-manual-name').value;
                if (!pupukName) throw new Error("Nama pupuk manual wajib diisi.");
                newFertilizerInventoryId = null;
            } else if (fertilizerId) {
                const fIndex = fertilizers.findIndex(f => f.id === fertilizerId);
                if (fIndex > -1) {
                    pupukName = fertilizers[fIndex].name;
                    newFertilizerInventoryId = fertilizerId;
                }
            }

            // 2. LOGIKA STOK: Refund Dulu, Baru Potong (Supaya Edit Aman)
            
            // A. Jika EDIT: Kembalikan (Refund) stok lama ke gudang dulu
            if (existingRecord && existingRecord.fertilizerInventoryId && existingRecord.usedAmountKg) {
                const oldFertIndex = fertilizers.findIndex(f => f.id === existingRecord.fertilizerInventoryId);
                if (oldFertIndex > -1) {
                    // Kembalikan stok lama
                    fertilizers[oldFertIndex].currentWeight = parseFloat((fertilizers[oldFertIndex].currentWeight + existingRecord.usedAmountKg).toFixed(3));
                    stockReduced = true; // Tandai ada perubahan stok
                }
            }

            // B. Potong Stok Baru (Berlaku untuk EDIT maupun BARU)
            if (newFertilizerInventoryId) {
                const newFertIndex = fertilizers.findIndex(f => f.id === newFertilizerInventoryId);
                if (newFertIndex > -1) {
                    // Cek apakah stok cukup (Opsional, tapi bagus untuk validasi)
                    // if (fertilizers[newFertIndex].currentWeight < totalUsedVal) { ... }

                    // Kurangi stok sesuai inputan form saat ini
                    fertilizers[newFertIndex].currentWeight = parseFloat((fertilizers[newFertIndex].currentWeight - totalUsedVal).toFixed(3));
                    stockReduced = true; 
                }
            }
            // ================================================

            const reminderDate = document.getElementById('pupuk-reminder-date').value;
            const reminderTime = document.getElementById('pupuk-reminder-time').value;
            let reminderDueDateISO = '';
            if (reminderDate) {
                const dateTimeString = `${reminderDate}T${reminderTime || '10:00'}:00`;
                const dateObj = new Date(dateTimeString);
                if (!isNaN(dateObj)) reminderDueDateISO = dateObj.toISOString();
            }

            // Ambil data dosis & qty hanya jika di mode detail, jika quick set ke 0
            const finalDose = mode === 'detail' ? parseFloat(document.getElementById('pupuk-dose').value) : 0;
            const finalQty = mode === 'detail' ? parseInt(document.getElementById('pupuk-quantity').value) : 0;

            newRecord = { 
                ...newRecord, 
                pupukType: pupukName, 
                fertilizerInventoryId: newFertilizerInventoryId, // ID Inventory Baru
                usedAmountKg: totalUsedVal, // Ini kunci untuk perhitungan stok berikutnya
                totalUsed: totalUsedVal * 1000, // Simpan dalam gram buat cadangan
                dose: finalDose || 0, 
                quantity: finalQty || 0, 
                cost: costValue, 
                notes: document.getElementById('pupuk-notes').value, 
                reminderDueDateISO,
                reminderEvery: Number(document.getElementById('pupuk-reminder-every')?.value || 0),
                inputMode: mode 
            };

            
        } else if (type === 'Panen') {
             const quantity = parseFloat(document.getElementById('harvest-quantity').value);
             newRecord = { ...newRecord, quantity, notes: document.getElementById('harvest-notes').value };

} else if (['Penyemprotan', 'Pruning', 'Kastrasi'].includes(type)) { 
     const activityType = document.getElementById('sawit-activity-type').value;
     let sawitDetails = {};
     let notesVal = document.getElementById('sawit-notes').value;
     
     // --- TAMBAHAN BARU: AMBIL TREE IDS ---
     let selectedTreeIds = [];
     if (activityType === 'Kastrasi') {
         const rawIds = document.getElementById('selected-tree-ids').value;
         try {
             selectedTreeIds = rawIds ? JSON.parse(rawIds) : [];
         } catch(e) { selectedTreeIds = []; }
     }

             // === LOGIKA BARU PENYEMPROTAN ===
             if (activityType === 'Penyemprotan') {
                  const poisonId = document.getElementById('poison-id-select').value;
                  const totalUsedLiter = parseFloat(document.getElementById('poison-total-value').value) || 0;
                  const costValue = parseInt(document.getElementById('poison-cost').value) || 0;
                  
                  let poisonName = "";
                  let poisonInventoryId = null;

                  if (poisonId === "MANUAL") {
                      poisonName = document.getElementById('poison-manual-name').value;
                      if (!poisonName) throw new Error("Nama Racun manual wajib diisi.");
                  } else if (poisonId) {
                      const pIndex = poison.findIndex(p => p.id === poisonId);
                      if (pIndex > -1) {
                          poisonName = poison[pIndex].name;
                          poisonInventoryId = poisonId;
                      }
                  }

                  // === LOGIKA EDIT STOK RACUN (MIRIP PUPUK) ===
                  // 1. Refund Stok Lama Jika Edit
                  if (existingRecord && existingRecord.sawitDetails && existingRecord.sawitDetails.poisonInventoryId && existingRecord.sawitDetails.totalUsedLiter) {
                      const oldPoisonIndex = poison.findIndex(p => p.id === existingRecord.sawitDetails.poisonInventoryId);
                      if (oldPoisonIndex > -1) {
                          poison[oldPoisonIndex].currentWeight = parseFloat((poison[oldPoisonIndex].currentWeight + existingRecord.sawitDetails.totalUsedLiter).toFixed(3));
                          sawitStockReduced = true;
                      }
                  }

                  // 2. Potong Stok Baru
                  if (poisonInventoryId) {
                       const newPoisonIndex = poison.findIndex(p => p.id === poisonInventoryId);
                       if (newPoisonIndex > -1) {
                           poison[newPoisonIndex].currentWeight = parseFloat((poison[newPoisonIndex].currentWeight - totalUsedLiter).toFixed(3));
                           sawitStockReduced = true;
                       }
                  }

                  sawitDetails = { 
                      target: document.getElementById('spraying-target').value, 
                      poisonType: poisonName,
                      poisonName: poisonName, 
                      poisonInventoryId: poisonInventoryId, 
                      dose: parseFloat(document.getElementById('poison-dose').value) || 0,
                      quantity: parseFloat(document.getElementById('poison-quantity').value) || 0,
                      totalUsedLiter: totalUsedLiter,
                      cost: costValue
                  };
                  
                  if (sawitStockReduced) savePoison(); // Simpan perubahan stok racun
             }
             // =================================

             newRecord = { 
         ...newRecord, 
         sawitActivity: activityType, 
         sawitDetails: sawitDetails,
         // SIMPAN DATA POHON KE RECORD
         selectedTreeIds: selectedTreeIds, 
         notes: notesVal,
         cost: sawitDetails.cost || 0 
     };
}

        // UPDATE ARRAY RECORDS
        const existingIndex = records.findIndex(r => r.id === id);
        if (existingIndex > -1) { 
            records[existingIndex] = newRecord; 
            showCustomDialog('Berhasil', 'Catatan berhasil diperbarui!'); 
        } else { 
            records.unshift(newRecord); 
            showCustomDialog('Berhasil', 'Catatan baru disimpan!'); 
        }
        
        // Update reminder
        reminders = reminders.filter(r => r.relatedRecordId !== newRecord.id); 
        if (type === 'Pemupukan' && newRecord.reminderDueDateISO) {
            const newReminder = { id: Date.now().toString(), type: 'Pemupukan', title: `Pemupukan: ${plantName}`, dateDue: newRecord.reminderDueDateISO, every: newRecord.reminderEvery || 0, relatedRecordId: newRecord.id, plantName: plantName, gardenIdReference: gardenIdReference };
            reminders.unshift(newReminder);
        }
        
        // Simpan Data
        if (stockReduced) saveFertilizers(); // Simpan jika ada perubahan stok pupuk
        saveRecords(); 
        saveReminders(); 
        
        closeModal('record-modal'); 
        renderContent(currentRecordType);

    } catch (err) {
        console.error(err);
        showCustomDialog('Error', err.message || 'Gagal menyimpan catatan.');
    }
}

function editRecord(id) {
    const record = records.find(r => r.id === id);
    if (!record) return;
    
    document.getElementById('record-form').reset();
    document.getElementById('record-id').value = record.id;
    document.getElementById('plant-name').value = record.plantName;
    document.getElementById('record-date').value = record.date;
    document.getElementById('garden-id-reference').value = record.gardenIdReference || ''; 
    document.getElementById('plant-name').disabled = false;
    document.getElementById('perawatan-photo-file').value = ''; document.getElementById('perawatan-photo-url').value = ''; document.getElementById('photo-preview-perawatan').innerHTML = '';
    
    if (record.type === 'Perawatan') {
        document.getElementById('perawatan-notes').value = record.notes || '';
        if (record.photoUrl) { document.getElementById('perawatan-photo-url').value = record.photoUrl; updatePerawatanPhotoPreview(record.photoUrl, null, 'perawatan'); }
    } else if (record.type === 'Notes') {
        document.getElementById('rich-notes-editor').innerHTML = sanitizeNote(record.notes);
        updateNoteCount();
        document.getElementById('note-custom-title').value = record.noteTitle || '';
        
        // Delay dikit supaya kursor bisa merender status tombol toolbar
        setTimeout(() => updateToolbarState(), 100);

    } else if (record.type === 'Pemupukan') {

        const mode = record.inputMode || (record.dose > 0 ? 'detail' : 'quick');
        const modeSelect = document.getElementById('pupuk-input-mode');
        
        if (modeSelect) {
            modeSelect.value = mode;
            modeSelect.dispatchEvent(new Event('change'));
        }

        populateFertilizerDropdown(record.fertilizerInventoryId);
        
        const select = document.getElementById('pupuk-id-select');
        const manualInput = document.getElementById('pupuk-manual-name');
        
        if (record.fertilizerInventoryId) {
            select.value = record.fertilizerInventoryId;
            manualInput.style.display = 'none';
        } else {
            select.value = "MANUAL";
            manualInput.value = record.pupukType; 
            manualInput.style.display = 'block';
        }
        updateFertilizerInfo();

        const totalKg = record.usedAmountKg || (record.totalUsed ? record.totalUsed / 1000 : 0);
        document.getElementById('pupuk-total-value').value = totalKg; 

        if (mode === 'detail') {
            document.getElementById('pupuk-dose').value = record.dose || '';
            document.getElementById('pupuk-quantity').value = record.quantity || '';
            if(typeof calculatePupukTotal === 'function') calculatePupukTotal();
        } else {
            const manualTotalInput = document.getElementById('pupuk-total-input-manual');
            if (manualTotalInput) {
                manualTotalInput.value = totalKg;
                if(typeof syncQuickTotal === 'function') syncQuickTotal();
            }
        }
        
        document.getElementById('pupuk-notes').value = record.notes || '';
        
        // 4. Set Reminder
        document.getElementById('pupuk-reminder-every').value = String(record.reminderEvery || 0);
        if (record.reminderDueDateISO) {
            const dueDate = new Date(record.reminderDueDateISO);
            const yyyy = dueDate.getFullYear();
            const mm = String(dueDate.getMonth() + 1).padStart(2, '0');
            const dd = String(dueDate.getDate()).padStart(2, '0');
            const hh = String(dueDate.getHours()).padStart(2, '0');
            const min = String(dueDate.getMinutes()).padStart(2, '0');

            document.getElementById('pupuk-reminder-date').value = `${yyyy}-${mm}-${dd}`;
            document.getElementById('pupuk-reminder-time').value = `${hh}:${min}`;
        }
        
        // 5. Set Biaya
        const cost = record.cost || 0;
        document.getElementById('pupuk-cost').value = cost; 
        document.getElementById('pupuk-cost-display').value = cost > 0 ? cost.toLocaleString('id-ID') : '';

    } else if (record.type === 'Panen') {
        document.getElementById('harvest-quantity').value = record.quantity || 0;
        document.getElementById('harvest-notes').value = record.notes || '';
    } else if (['Penyemprotan', 'Pruning', 'Kastrasi'].includes(record.type)) { 
         const activityType = record.sawitActivity || record.type;
         document.getElementById('sawit-activity-type').value = activityType;
         document.getElementById('sawit-notes').value = record.notes || '';
         
         // Trigger toggle agar field yang relevan muncul
         const activitySelect = document.getElementById('sawit-activity-type');
         if (activitySelect) activitySelect.dispatchEvent(new Event('change'));

         if (activityType === 'Kastrasi') {
    const ids = record.selectedTreeIds || [];
    document.getElementById('selected-tree-ids').value = JSON.stringify(ids);
    const countLabel = document.getElementById('tree-selection-count');
    if(countLabel) countLabel.innerText = `${ids.length} Pohon Dipilih`;
}


         // PRE-FILL DATA KHUSUS PENYEMPROTAN
         if (activityType === 'Penyemprotan' && record.sawitDetails) {
              document.getElementById('spraying-target').value = record.sawitDetails.target || '';
              
              // UPDATE: Kirim ID racun agar stok 0/Arsip tetep muncul saat edit
              const poisonId = record.sawitDetails.poisonInventoryId;
              populatePoisonDropdown(poisonId);
              
              const pSelect = document.getElementById('poison-id-select');
              const pManual = document.getElementById('poison-manual-name');
              
              if (poisonId) {
                  pSelect.value = poisonId;
                  pManual.style.display = 'none';
              } else {
                  pSelect.value = "MANUAL";
                  pManual.value = record.sawitDetails.poisonName || '';
                  pManual.style.display = 'block';
              }
              
              // Update info stok (sisa stok, unit, dll)
              if (typeof updatePoisonInfo === 'function') updatePoisonInfo();

              document.getElementById('poison-dose').value = record.sawitDetails.dose || 0;
              document.getElementById('poison-quantity').value = record.sawitDetails.quantity || 0;
              
              // Trigger kalkulasi agar total liter/kg muncul
              if (typeof calculatePoisonTotal === 'function') calculatePoisonTotal();

              // Isi Data Biaya
              const cost = record.sawitDetails.cost || 0;
              document.getElementById('poison-cost').value = cost;
              document.getElementById('poison-cost-display').value = cost > 0 ? cost.toLocaleString('id-ID') : '';
         }
    }

    // Pastikan modal yang terbuka adalah modal utama catatan sawit
    openModal('record-modal');
    document.getElementById('record-modal-title').textContent = `Edit Catatan ${record.type}`;
    document.getElementById('record-type').value = record.type;
    
    // Refresh UI field sekali lagi untuk memastikan state terakhir benar
    if (typeof toggleFormFields === 'function') toggleFormFields(record.type);
}

function deleteRecord(id) {
     const record = records.find(r => r.id === id);
     if (!record) return;
     const confirmDelete = () => { 
         // LOGIKA REFUND STOK
         if (record.type === 'Pemupukan' && record.fertilizerInventoryId && record.usedAmountKg) {
             const fIndex = fertilizers.findIndex(f => f.id === record.fertilizerInventoryId);
             if (fIndex > -1) {
                 fertilizers[fIndex].currentWeight = parseFloat((fertilizers[fIndex].currentWeight + record.usedAmountKg).toFixed(2));
                 saveFertilizers();
             }
         }
         
if (record.sawitActivity === 'Penyemprotan' && record.sawitDetails && record.sawitDetails.poisonInventoryId && record.sawitDetails.totalUsedLiter) {
             const pIndex = poison.findIndex(p => p.id === record.sawitDetails.poisonInventoryId);
             if (pIndex > -1) {
                 poison[pIndex].currentWeight = parseFloat((poison[pIndex].currentWeight + record.sawitDetails.totalUsedLiter).toFixed(3));
                 savePoison();
                 showToast(`Stok ${poison[pIndex].name} dikembalikan.`);
             }
         }
         
         records = records.filter(r => r.id !== id); 
         reminders = reminders.filter(r => r.relatedRecordId !== id); 
         saveRecords(); saveReminders(); 
         renderContent(currentRecordType); 
         showCustomDialog('Berhasil Dihapus', `Catatan dihapus.`); 
     };
     showConfirmDialog('Hapus Catatan', `Yakin ingin menghapus?`, confirmDelete, null, 'danger');
}

// ** FITUR PIN: LOGIKA **
function togglePin(id) {
    const recordIndex = records.findIndex(r => r.id === id);
    if (recordIndex > -1) {
        records[recordIndex].isPinned = !records[recordIndex].isPinned;
        saveRecords();
        renderRecordList();
        closeModal('preview-modal');
    }
}

function previewRecord(id) {
    const record = records.find(r => r.id === id);
    if (!record) return;
    
    document.getElementById('garden-detail-content').style.display = 'none';
    document.getElementById('preview-content').style.display = 'block'; 
    const isNote = record.type === 'Notes';
    document.getElementById('preview-modal').classList.toggle('is-note', isNote);
    document.getElementById('preview-title').textContent = isNote ? 'Catatan' : `Detail Catatan ${getRecordIcon(record.type)} ${record.type}`;
    const previewContent = document.getElementById('preview-content');
    
    let htmlContent = `<div class="detail-group">`;
    htmlContent += `<div class="detail-row"><span class="detail-label">Tanaman/Kebun</span><span class="detail-value">${record.plantName}</span></div>`;
    htmlContent += `<div class="detail-row"><span class="detail-label">Tanggal</span><span class="detail-value">${record.date}</span></div>`;

    // === PERBAIKAN BUG PERAWATAN & RENDER UNTUK NOTES ===
    if (record.type === 'Perawatan') {
        htmlContent += `
        <div class="detail-row" style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px;">
            <span class="detail-label" style="font-size: 12px; opacity: 0.6;">Catatan Perawatan</span>
            <div class="detail-value" style="font-size: 14px; color: var(--text-color); line-height: 1.5; white-space: pre-wrap; word-break: break-word; background: rgba(255,255,255,0.05); padding: 10px; border-radius: 8px; min-height: 40px;">${record.notes || '-'}</div>
        </div>`;
    } else if (record.type === 'Notes') {
        htmlContent += `
        <div class="detail-row" style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; border-bottom: none;">
            <h3 style="margin: 0 0 10px 0; font-size: 26px; font-weight: 800; color: var(--text-color); line-height: 1.2;">${mapEscape(record.noteTitle || 'Catatan Tanpa Judul')}</h3>
            <div class="note-chips"></div>
            <div class="detail-value" style="font-size: 16px; color: var(--text-color); line-height: 1.6; word-break: break-word; background: var(--secondary-bg); padding: 20px; border-radius: 16px; min-height: 100px; border: 1px solid rgba(125,125,125,0.1);">
                ${sanitizeNote(record.notes) || '-'}
            </div>
        </div>`;
    }

    // ====================================================
    else if (record.type === 'Pemupukan') {
        const totalPupukKG = (record.totalUsed / 1000).toLocaleString('id-ID', {minimumFractionDigits: 1, maximumFractionDigits: 1});
        htmlContent += `<div class="detail-row"><span class="detail-label">Pupuk</span><span class="detail-value">${record.pupukType}</span></div>`;
        htmlContent += `<div class="detail-row"><span class="detail-label">Dosis/Pohon</span><span class="detail-value">${record.dose}g x ${record.quantity} pohon</span></div>`;
        htmlContent += `<div class="detail-row"><span class="detail-label">Total</span><span class="detail-value" style="font-weight: 600; color: var(--accent-green);">${totalPupukKG} kg</span></div>`;
        htmlContent += `<div class="detail-row"><span class="detail-label">Biaya</span><span class="detail-value">Rp ${parseInt(record.cost || 0).toLocaleString('id-ID')}</span></div>`;
        const reminderText = record.reminderDueDateISO ? formatDateTime(record.reminderDueDateISO) : 'Tidak Aktif';
        htmlContent += `<div class="detail-row"><span class="detail-label">Jadwal Pengingat</span><span class="detail-value" style="font-size: 13px;">${reminderText}</span></div>`;
        htmlContent += `
        <div class="detail-row" style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px;">
            <span class="detail-label" style="font-size: 12px; opacity: 0.6;">Catatan</span>
            <div class="detail-value" style="font-size: 14px; color: var(--text-color); line-height: 1.5; white-space: pre-wrap; word-break: break-word; background: rgba(255,255,255,0.05); padding: 10px; border-radius: 8px; min-height: 40px;">${record.notes || '-'}</div>
        </div>`;
    } else if (record.type === 'Panen') {
        htmlContent += `<div class="detail-row"><span class="detail-label">Hasil</span><span class="detail-value" style="font-weight: 600; color: var(--accent-green);">${record.quantity} kg</span></div>`;
        htmlContent += `<div class="detail-row"><span class="detail-label">Catatan</span><span class="detail-value">${record.notes || '-'}</span></div>`;
    } else if (['Penyemprotan', 'Pruning', 'Kastrasi'].includes(record.type)) {
        htmlContent += `<div class="detail-row"><span class="detail-label">Jenis Kegiatan</span><span class="detail-value">${record.sawitActivity || record.type}</span></div>`;
        if (record.sawitActivity === 'Kastrasi' && record.selectedTreeIds && record.selectedTreeIds.length > 0) {
            htmlContent += `
                <div style="margin-top:10px; padding:10px; background:var(--card-bg-alt); border-radius:10px; border:1px solid var(--border-color); text-align:center;">
                    <div style="font-size:13px; margin-bottom:5px;"><strong>${record.selectedTreeIds.length} Pohon</strong> dikastrasi</div>
                    <button class="secondary-action" onclick="viewRecordMap('${record.id}')" style="width:100%; font-size:12px;">🗺️Lihat Peta Kastrasi</button>
                </div>
            `;
        }
        htmlContent += `
        <div class="detail-row" style="display: flex; flex-direction: column; gap: 4px; margin-bottom: 12px;">
            <span class="detail-label" style="font-size: 12px; opacity: 0.6;">Catatan</span>
            <div class="detail-value" style="font-size: 14px; color: var(--text-color); line-height: 1.5; white-space: pre-wrap; word-break: break-word; background: rgba(255,255,255,0.05); padding: 10px; border-radius: 8px; min-height: 40px;">${record.notes || '-'}</div>
        </div>`;
        if(record.sawitActivity === 'Penyemprotan' && record.sawitDetails) {
            htmlContent += `<div class="detail-row"><span class="detail-label">Target</span><span class="detail-value">${record.sawitDetails.target || '-'}</span></div>`;
            htmlContent += `<div class="detail-row"><span class="detail-label">Racun</span><span class="detail-value">${record.sawitDetails.poisonName || '-'}</span></div>`;
            htmlContent += `<div class="detail-row"><span class="detail-label">Dosis/Tangki</span><span class="detail-value">${record.sawitDetails.dose}ml x ${record.sawitDetails.quantity}</span></div>`;
            const totL = record.sawitDetails.totalUsedLiter ? record.sawitDetails.totalUsedLiter.toFixed(3) + ' L' : '-';
            htmlContent += `<div class="detail-row"><span class="detail-label">Total Pakai</span><span class="detail-value" style="font-weight:bold; color:var(--accent-red);">${totL}</span></div>`;
            const costRp = record.sawitDetails.cost ? 'Rp ' + parseInt(record.sawitDetails.cost).toLocaleString('id-ID') : '-';
            htmlContent += `<div class="detail-row"><span class="detail-label">Biaya</span><span class="detail-value">${costRp}</span></div>`;
        }
    }
    htmlContent += `</div>`; 

    // Render inner HTML dulu baru proses gambar
    previewContent.innerHTML = htmlContent;
    
    // Perbaikan Foto Perawatan agar tombol share tidak tertimpa
    if (record.type === 'Perawatan' && record.photoUrl) {
         previewContent.innerHTML += `
         <h3 style="margin-top: 20px;">Foto Perawatan</h3>
         <img src="${record.photoUrl}" style="max-width: 100%; height: auto; border-radius: 10px; margin-bottom: 15px;">
         <button onclick="handleShareImage('${record.photoUrl}', 'Foto_Perawatan')" class="primary-action" style="width:100%; background:#34C759; margin-bottom:20px;">
            📤 Share / Simpan ke Drive
         </button>`;
    }
    
    const pinText = record.isPinned ? 'Lepas Pin' : '📌 Pin';
    const pinBtnClass = 'secondary-action';

    const actionButtonsHTML = `
        <div class="form-actions" style="margin-top: 20px;">
            <button class="${pinBtnClass}" onclick="togglePin('${record.id}')">${pinText}</button>
            <div style="display:flex; gap:10px;">
                <button style="flex:1;" class="primary-action" onclick="editRecord('${record.id}'); closeModal('preview-modal');">✏️ Edit</button>
                <button style="flex:1;" class="danger-btn" onclick="deleteRecord('${record.id}'); closeModal('preview-modal');">🗑️ Hapus</button>
            </div>
            <button type="button" class="cancel-btn" onclick="closeModal('preview-modal')">Tutup</button>
        </div>
    `;
    const noteActionsHTML = `
        <button type="button" class="note-close" aria-label="Tutup" onclick="closeModal('preview-modal')"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <div class="note-actions">
            <button type="button" class="${record.isPinned ? 'is-on' : ''}" onclick="togglePin('${record.id}')"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6l-1 7 4 4H6l4-4zM12 14v7"/></svg><span>${record.isPinned ? 'Lepas' : 'Pin'}</span></button>
            <button type="button" class="note-edit" onclick="editRecord('${record.id}'); closeModal('preview-modal');"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16z"/></svg><span>Edit</span></button>
            <button type="button" onclick="shareNote('${record.id}')"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4M5 12v7h14v-7"/></svg><span>Bagikan</span></button>
            <button type="button" class="note-delete" onclick="deleteRecord('${record.id}'); closeModal('preview-modal');"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/></svg><span>Hapus</span></button>
        </div>`;
    previewContent.innerHTML += isNote ? noteActionsHTML : actionButtonsHTML;
    if (isNote) decorateNotePreview(previewContent, record);
    
    openModal('preview-modal');
}

// --- IMAGE PREVIEW UTILS ---
function updatePerawatanPhotoPreview(url, file, target) {
    const previewDivId = target === 'gallery' ? 'photo-preview-gallery' : 'photo-preview-perawatan';
    const previewDiv = document.getElementById(previewDivId);
    const urlInputId = target === 'gallery' ? 'gallery-photo-url' : 'perawatan-photo-url';
    const fileInputId = target === 'gallery' ? 'gallery-photo-file' : 'perawatan-photo-file';
    
    previewDiv.innerHTML = '';
    let finalUrl = url;
    
    if (file) { 
        finalUrl = URL.createObjectURL(file); 
        document.getElementById(urlInputId).value = ''; 
    } else if (url) {
         document.getElementById(fileInputId).value = '';
    }
    if (finalUrl) {
        const img = document.createElement('img'); 
        img.src = finalUrl; 
        img.style.maxWidth = '100%'; 
        img.style.height = 'auto'; 
        img.style.borderRadius = '8px';
        previewDiv.appendChild(img);
    }
}

function previewPerawatanPhoto(target) {
     const urlInputId = target === 'gallery' ? 'gallery-photo-url' : 'perawatan-photo-url';
     const url = document.getElementById(urlInputId).value;
     if (url.trim() !== '') {
        updatePerawatanPhotoPreview(url, null, target);
     } else {
         const previewDivId = target === 'gallery' ? 'photo-preview-gallery' : 'photo-preview-perawatan';
         document.getElementById(previewDivId).innerHTML = '';
     }
}

/* ========================== END FITUR: CATATAN / RECORDS ========================== */


/* ============================================================
 * FITUR: NAVIGASI & GALERI
 * SOURCE: 18-navigation-gallery.js
 * ============================================================ */

// --- NAVIGATION & RENDERERS ---
function toggleSettings() {
    document.getElementById('display-username').textContent = loggedInUsername.charAt(0).toUpperCase() + loggedInUsername.slice(1);
    if (typeof syncSettingsHero === 'function') syncSettingsHero();
    if (isSettingsOpen) {
        isSettingsOpen = false;
        renderContent('Dashboard');
    } else {
        isSettingsOpen = true;
        currentRecordType = 'Settings';
        localStorage.removeItem('gardenFilterId'); localStorage.removeItem('gardenFilterTitle');
        ['dashboard-content', 'garden-list', 'fertilizer-list', 'record-list', 'gallery-view', 'poison-list', 'map-view', 'finance-view'].forEach(id => document.getElementById(id).style.display = 'none');
        document.getElementById('settings-view').style.display = 'block';
        tabButtons.forEach(btn => btn.classList.remove('active'));
    }
    const searchWrapper = document.getElementById('search-input')?.parentElement || document.querySelector('.search-bar-wrapper');

        if (searchWrapper) searchWrapper.style.display = 'none';

}


function renderContent(type) {
    if (type === 'Settings') { toggleSettings(); return; }
    isSettingsOpen = false; settingsView.style.display = 'none';
    if (type !== 'Daftar Catatan') {
        localStorage.removeItem('gardenFilterId'); 
        localStorage.removeItem('gardenFilterTitle');
    }
    currentRecordType = type;
    ['dashboard-content', 'garden-list', 'fertilizer-list', 'record-list', 'gallery-view', 'poison-list', 'finance-view'].forEach(id => document.getElementById(id).style.display = 'none');
    
    tabButtons.forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`.tab-button[data-type="${type}"]`);
    if(activeBtn) activeBtn.classList.add('active');
    const searchWrapper = document.getElementById('search-input')?.parentElement || document.querySelector('.search-bar-wrapper');

    if (type === 'Dashboard') {
        if (searchWrapper) searchWrapper.style.display = 'flex';
        dashboardContent.style.display = 'block'; 
        dashboardContent.classList.add('page-animate');
        renderDashboard();
        
    } else if (type === 'Daftar Kebun') { 
        if (searchWrapper) searchWrapper.style.display = 'flex';
        gardenList.style.display = 'block'; 
        gardenList.classList.add('page-animate');
        renderGardenList();
        
    } else if (type === 'Daftar Pupuk') {
        if (searchWrapper) searchWrapper.style.display = 'flex';
        fertilizerList.style.display = 'block'; 
        fertilizerList.classList.add('page-animate');
        renderFertilizerList(); 
        
    } else if (type === 'Daftar Catatan') {
        if (searchWrapper) searchWrapper.style.display = 'flex';
         recordList.style.display = 'block';
         recordList.classList.add('page-animate');
         renderRecordList(); 
         
    } else if (type === 'Galeri Tanaman') {
        if (searchWrapper) searchWrapper.style.display = 'none';
         galleryView.style.display = 'block'; galleryView.classList.add('page-animate');
         renderGallery();
         
    } else if (type === 'Daftar Racun') {
        if (searchWrapper) searchWrapper.style.display = 'flex';
        poisonList.style.display = 'block'; 
        poisonList.classList.add('page-animate');
        renderPoisonList();
        
    } else if (type === 'Keuangan') {
        if (searchWrapper) searchWrapper.style.display = 'none';
        financeList.style.display = 'block';
        financeList.classList.add('page-animate');
        
        // Reset state ke daftar buku setiap menu Keuangan diklik
        currentFinanceBookId = null;
        document.getElementById('finance-transaction-view').style.display = 'none';
        document.getElementById('finance-book-list-view').style.display = 'block';
        renderFinanceBookList();

            
    } else if (type === 'Peta') {
            // Sembunyikan konten lain
            ['dashboard-content', 'garden-list', 'fertilizer-list', 'record-list', 'gallery-view', 'finance-view', 'settings-view'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            });
            
            // Tampilkan Container Utama Peta
            document.getElementById('map-view').style.display = 'block';
            
            // --- BAGIAN INI YANG MEMPERBAIKI BUG DAFTAR PETA HILANG ---
            // 1. Pastikan LIST Peta MUNCUL
            document.getElementById('map-list-container').style.display = 'block';
            
            // 2. Pastikan KANVAS Peta SEMBUNYI (Reset total)
            document.getElementById('map-canvas-area').style.display = 'none';
            document.body.classList.remove('editor-active');
            
            // 3. Pastikan kontrol bawaan peta MUNCUL kembali (jika sebelumnya disembunyikan mode kastrasi)
            const defaultControls = document.getElementById('default-map-controls');
            if(defaultControls) defaultControls.style.display = 'flex';
            
            // 4. Hapus kontrol sampah (kastrasi/selector) jika masih nyangkut
            const kastrasiControls = document.getElementById('kastrasi-map-controls');
            if(kastrasiControls) kastrasiControls.remove();
            
            const selectorControls = document.getElementById('selector-map-controls');
            if(selectorControls) selectorControls.remove();

            // Render ulang list
            renderMapList();
        } 
}

tabButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const type = e.currentTarget.getAttribute('data-type');
        renderContent(type);
    });
});

/* ============================================================
 * FITUR: NAVBAR iOS 27 (lensa kaca yang meluncur ke tab aktif)
 * Hanya visual: tidak mengubah logika renderContent / tab.
 * ============================================================ */
(function initNavIndicator() {
    const nav = document.getElementById('tab-nav');
    if (!nav) return;

    const indicator = document.createElement('div');
    indicator.className = 'tab-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    nav.insertBefore(indicator, nav.firstChild);

    let firstPlacement = true;
    let navBusy = false;          // true saat lensa sedang digeser / mendarat
    let lastActive = null;

    function placeIndicator(scrollSmooth) {
        const active = nav.querySelector('.tab-button.active');
        lastActive = active;
        if (!active || active.offsetWidth === 0) {
            indicator.classList.remove('visible');
            return;
        }
        indicator.style.width = active.offsetWidth + 'px';
        indicator.style.transform = 'translate3d(' + active.offsetLeft + 'px,0,0)';
        indicator.classList.add('visible');

        // Pastikan tab aktif terlihat di tengah saat navbar bisa di-scroll
        const target = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
        const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        nav.scrollTo({ left: Math.max(0, target), behavior: (scrollSmooth && !reduce) ? 'smooth' : 'auto' });

        if (firstPlacement) {
            firstPlacement = false;
            // Aktifkan animasi hanya setelah posisi awal terpasang
            requestAnimationFrame(() => requestAnimationFrame(() => indicator.classList.add('ready')));
        }
    }

    // Ikuti perubahan tab aktif (apa pun yang mengubah class .active)
    const observer = new MutationObserver(() => {
        if (navBusy) return;            // jangan rebut kendali dari proses geser
        const a = nav.querySelector('.tab-button.active');
        if (a === lastActive && indicator.classList.contains('visible') === !!a) return;   // class lain (mis. 'peek') diabaikan
        placeIndicator(true);
    });
    nav.querySelectorAll('.tab-button').forEach(btn => {
        observer.observe(btn, { attributes: true, attributeFilter: ['class'] });
    });

    // Hitung ulang saat ukuran berubah / navbar muncul kembali (mis. setelah Peta ditutup)
    if (window.ResizeObserver) {
        new ResizeObserver(() => { if (!navBusy) placeIndicator(false); }).observe(nav);
    }
    window.addEventListener('resize', () => { if (!navBusy) placeIndicator(false); });
    window.addEventListener('load', () => { if (!navBusy) placeIndicator(false); });
    placeIndicator(false);

    /* ---- Geser navbar: tahan lalu geser jari (seperti tab bar WhatsApp iOS) ----
       - Ketuk biasa       : pindah tab seperti biasa
       - Usap cepat        : scroll navbar seperti biasa
       - Tahan lalu geser  : lensa mengikuti jari dengan redaman halus, lepas untuk memilih
       Dibuat ringan: geometri di-cache sekali, satu loop rAF, hanya properti transform
       yang ditulis per frame, dan render halaman ditunda sampai lensa mendarat. */
    const HOLD_MS = 240;
    const MOVE_TOLERANCE = 10;
    const tabs = Array.from(nav.querySelectorAll('.tab-button'));
    let holdTimer = null;
    let settleTimer = null;
    let pending = null;
    let dragging = false;
    let hovered = null;
    let raf = 0;
    let lastT = 0;
    let fingerX = 0;
    let geo = null;
    let lens = null;
    let suppressClickUntil = 0;

    function buzz(ms) {
        if (navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) {} }
    }
    function clearPeek() {
        tabs.forEach(b => b.classList.remove('peek'));
    }
    function measure() {
        const r = nav.getBoundingClientRect();
        geo = {
            left: r.left,
            right: r.right,
            scale: nav.offsetWidth ? r.width / nav.offsetWidth : 1,
            items: tabs.map(t => ({ el: t, l: t.offsetLeft, w: t.offsetWidth }))
        };
    }
    function currentLensX() {
        try {
            const m = new DOMMatrix(getComputedStyle(indicator).transform);
            if (isFinite(m.m41)) return m.m41;
        } catch (e) {}
        const a = nav.querySelector('.tab-button.active');
        return a ? a.offsetLeft : 0;
    }
    function frame(t) {
        if (!dragging) return;
        const dt = Math.min(48, Math.max(1, t - lastT));
        lastT = t;

        // Gulir otomatis saat jari di tepi navbar
        const zone = 48;
        let dx = 0;
        if (fingerX < geo.left + zone) dx = -Math.min(14, (geo.left + zone - fingerX) / 4);
        else if (fingerX > geo.right - zone) dx = Math.min(14, (fingerX - (geo.right - zone)) / 4);
        if (dx) nav.scrollLeft += dx;

        const x = (fingerX - geo.left) / geo.scale + nav.scrollLeft;
        let best = geo.items[0];
        let bestD = Infinity;
        for (const it of geo.items) {
            const d = Math.abs(x - (it.l + it.w / 2));
            if (d < bestD) { bestD = d; best = it; }
        }

        const first = geo.items[0];
        const last = geo.items[geo.items.length - 1];
        const minX = first.l;
        const maxX = last.l + last.w - lens.w;
        const targetX = Math.min(maxX, Math.max(minX, x - lens.w / 2));
        const k = 1 - Math.exp(-dt / 58);       // redaman bergantung waktu, mulus di 60/120 Hz
        lens.x += (targetX - lens.x) * k;
        indicator.style.transform = 'translate3d(' + lens.x.toFixed(2) + 'px,0,0) scale(1.1)';

        if (best.el !== hovered) {
            hovered = best.el;
            tabs.forEach(b => b.classList.toggle('peek', b === hovered));
            buzz(5);
        }
        raf = requestAnimationFrame(frame);
    }
    function startDrag() {
        holdTimer = null;
        if (!pending || dragging) return;
        clearTimeout(settleTimer);
        measure();
        dragging = true;
        navBusy = true;
        lens = { x: currentLensX(), w: pending.tab.offsetWidth };
        nav.classList.add('dragging');
        nav.classList.remove('settling');
        indicator.classList.add('following', 'visible');
        indicator.style.width = lens.w + 'px';
        indicator.style.transform = 'translate3d(' + lens.x + 'px,0,0) scale(1.1)';
        nav.style.scrollSnapType = 'none';
        try { nav.setPointerCapture(pending.id); } catch (e) {}
        buzz(12);
        fingerX = pending.x;
        lastT = performance.now();
        raf = requestAnimationFrame(frame);
    }
    function endDrag(commit) {
        clearTimeout(holdTimer);
        holdTimer = null;
        if (!dragging) { pending = null; return; }
        dragging = false;
        cancelAnimationFrame(raf);
        nav.style.scrollSnapType = '';
        if (pending) { try { nav.releasePointerCapture(pending.id); } catch (e) {} }
        pending = null;
        suppressClickUntil = Date.now() + 350;

        const active = nav.querySelector('.tab-button.active');
        const target = (commit && hovered) ? hovered : null;
        const dest = target || active;
        hovered = null;

        // Lensa mendarat dengan animasi CSS (transisi aktif lagi saat 'following' dilepas)
        indicator.classList.remove('following');
        nav.classList.remove('dragging');
        if (dest) {
            indicator.style.width = dest.offsetWidth + 'px';
            indicator.style.transform = 'translate3d(' + dest.offsetLeft + 'px,0,0)';
            indicator.classList.add('visible');
        }

        if (target && target !== active) {
            // Beri waktu lensa mulai mendarat sebelum render halaman yang berat
            nav.classList.add('settling');
            clearTimeout(settleTimer);
            settleTimer = setTimeout(() => {
                navBusy = false;
                renderContent(target.getAttribute('data-type'));   // sama dengan klik biasa
                nav.classList.remove('settling');
                clearPeek();
                placeIndicator(false);
            }, 170);
        } else {
            navBusy = false;
            clearPeek();
            if (!active) indicator.classList.remove('visible');
        }
    }

    nav.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const tab = e.target.closest('.tab-button');
        if (!tab) return;
        pending = { id: e.pointerId, x: e.clientX, y: e.clientY, tab: tab };
        fingerX = e.clientX;
        clearTimeout(holdTimer);
        holdTimer = setTimeout(startDrag, HOLD_MS);
    });
    nav.addEventListener('pointermove', e => {
        if (!pending || e.pointerId !== pending.id) return;
        fingerX = e.clientX;
        if (dragging) return;
        if (Math.abs(e.clientX - pending.x) > MOVE_TOLERANCE || Math.abs(e.clientY - pending.y) > MOVE_TOLERANCE) {
            clearTimeout(holdTimer);
            holdTimer = null;
            pending = null;       // gerakan cepat = scroll biasa
        }
    });
    nav.addEventListener('pointerup', e => {
        if (pending && e.pointerId !== pending.id) return;
        if (dragging) endDrag(true);
        else { clearTimeout(holdTimer); holdTimer = null; pending = null; }
    });
    nav.addEventListener('pointercancel', () => endDrag(false));
    nav.addEventListener('lostpointercapture', () => { if (dragging) endDrag(false); });
    // Cegah halaman ikut ter-scroll saat lensa sedang digeser
    nav.addEventListener('touchmove', e => { if (dragging) e.preventDefault(); }, { passive: false });
    // Jangan jalankan klik setelah geser selesai (pemilihan sudah ditangani di atas)
    nav.addEventListener('click', e => {
        if (Date.now() < suppressClickUntil) { e.stopPropagation(); e.preventDefault(); }
    }, true);
    nav.addEventListener('contextmenu', e => e.preventDefault());
    window.addEventListener('blur', () => endDrag(false));
})();

function calculateTotalFertilizerKg() {
    const totalGram = records
        .filter(r => r.type === 'Pemupukan' && r.totalUsed)
        .reduce((sum, r) => sum + parseFloat(r.totalUsed || 0), 0); 
    return totalGram / 1000;
}

function renderDashboard() {
    closeAvatarMenu();
    localStorage.removeItem('listFilterType'); 
    localStorage.removeItem('listFilterDate');
    listFilterType = 'Semua'; 
    listFilterDate = 'Semua';
    
    dashboardContent.innerHTML = `
        <!-- WIDGET CUACA IOS 27 -->
        <div id="weather-widget" class="ios-weather-card item-animate" onclick="loadWeather()">
            <div class="weather-bg-blob"></div>
            <div class="weather-info-left">
                <div class="weather-location" id="weather-location">Memeriksa Lokasi...</div>
                <div class="weather-desc-text" id="weather-desc">Menyelaraskan data satelit...</div>
            </div>
            <div class="weather-temp-container">
                <div class="weather-icon-large" id="weather-icon">⏳</div>
                <div class="weather-temp-large" id="weather-temp">--°</div>
            </div>
        </div>
        
        <!-- WIDGET WAKTU & TANGGAL IOS 27 -->
        <div class="ios-datetime-widget">
            <div class="ios-time" id="live-time">00:00</div>
            <div class="ios-date-container">
                <div class="ios-day" id="live-day">HARI</div>
                <div class="ios-date" id="live-date">Tanggal Bulan Tahun</div>
            </div>
        </div>

        <!-- AKSI CEPAT -->
        <div id="quick-actions-container" class="item-animate">
            <div class="qa-grid">
                <button type="button" class="qa-item" onclick="showAddRecordOptions()"><span class="qa-ico bg-blue">📝</span><span class="qa-label">Catatan</span></button>
                <button type="button" class="qa-item" onclick="openGardenModal()"><span class="qa-ico bg-green">🌳</span><span class="qa-label">Kebun</span></button>
                <button type="button" class="qa-item" onclick="openGalleryModal()"><span class="qa-ico bg-orange">📸</span><span class="qa-label">Foto</span></button>
                <button type="button" class="qa-item" onclick="openAiAssistantModal()"><span class="qa-ico bg-purple">✨</span><span class="qa-label">Asisten AI</span></button>
            </div>
        </div>

        <div id="dashboard-search-results" class="list-container" style="display:none;"></div>
        
        <!-- GRID STATISTIK IOS 27 -->
        <div id="stat-cards-container" class="ios-stats-grid"></div>
        
        <!-- KONTINUWE REMINDERS & AKTIVITAS (Dihandle oleh fungsi rendernya masing-masing) -->
        <div id="reminders-list-container"></div>
        <div id="recent-activity-list"></div>
    `;
    
    const searchValue = searchInput.value.trim().toLowerCase();

    if (searchValue.length > 0) {
        const qaBox = document.getElementById('quick-actions-container'); if (qaBox) qaBox.style.display = 'none';
        document.getElementById('stat-cards-container').style.display = 'none';
        document.getElementById('reminders-list-container').style.display = 'none';
        document.getElementById('recent-activity-list').style.display = 'none';
        // Saat mencari, widget cuaca dan waktu disembunyikan agar hasil pencarian langsung terlihat.
        // (important: menang atas aturan display di CSS; saat kolom dikosongkan dashboard dirender ulang)
        ['#weather-widget', '.ios-datetime-widget'].forEach(sel => {
            const el = dashboardContent.querySelector(sel);
            if (el) el.style.setProperty('display', 'none', 'important');
        });
        
        const searchResults = document.getElementById('dashboard-search-results');
        searchResults.style.display = 'block';
        searchResults.innerHTML = `<h3 class="ios-section-title">Hasil Pencarian untuk "${mapEscape(searchValue)}"</h3>`;
        
        let combinedResults = [];
        
        const filteredRecords = records.filter(r => 
            (r.plantName || '').toLowerCase().includes(searchValue) || 
            (r.type || '').toLowerCase().includes(searchValue) ||
            (r.pupukType && r.pupukType.toLowerCase().includes(searchValue)) ||
            noteSearchText(r).includes(searchValue)
        ).map(r => {
            let detail = r.type;
            if (r.type === 'Pemupukan') detail += `: ${r.pupukType}`;
            if (r.type === 'Panen') detail += `: ${r.quantity}kg`;
            return {
                id: r.id,
                type: 'Catatan',
                title: `${r.plantName}`,
                subtitle: `${r.date} - ${detail}`, 
                action: () => previewRecord(r.id),
            };
        });
        combinedResults.push(...filteredRecords);
        
        const filteredGardens = gardens.filter(g => 
            g.title.toLowerCase().includes(searchValue) || 
            (g.varieties && g.varieties.toLowerCase().includes(searchValue))
        ).map(g => ({
            id: g.id,
            type: 'Kebun',
            title: `Kebun: ${g.title}`,
            subtitle: `Varietas: ${g.varieties || '-'} | Umur: ${calculateAge(g.dateTanam)}`,
            action: () => showGardenDetail(g.id),
        }));
        combinedResults.push(...filteredGardens);
        
        const filteredFert = fertilizers.filter(f => f.name.toLowerCase().includes(searchValue)).map(f => ({
            id: f.id, type: 'Stok Pupuk', title: `${f.name}`, subtitle: `Stok: ${f.currentWeight}kg`, action: () => { renderContent('Daftar Pupuk'); }
        }));
        combinedResults.push(...filteredFert);
        
        if (combinedResults.length === 0) {
             searchResults.innerHTML += '<p style="text-align:center; color: #8e8e93; padding: 20px;">Tidak ada hasil.</p>';
             return;
        }
        
        const searchGroup = document.createElement('div');
        searchGroup.className = 'ios-list-group';
        combinedResults.forEach(res => {
            const item = document.createElement('div');
            item.className = 'ios-list-item';
            item.onclick = res.action;
            item.style.cursor = 'pointer';
            item.innerHTML = `
                <div class="ios-list-icon bg-blue">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
                </div>
                <div class="ios-list-text" style="flex:1;">
                    <h4>${highlightText(res.title, searchValue)}</h4>
                    <p>${highlightText(res.subtitle, searchValue)}</p>
                </div>
            `;
            searchGroup.appendChild(item);
        });
        searchResults.appendChild(searchGroup);
    
    } else {
        const statsContainer = document.getElementById('stat-cards-container');
        statsContainer.style.display = 'grid';
        
        statsContainer.innerHTML = `
            <!-- Card: Kebun -->
            <div class="ios-stat-card" onclick="renderContent('Daftar Kebun')">
                <div class="ios-icon-box bg-green">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" /></svg>
                </div>
                <div class="ios-stat-value">${gardens.length}</div>
                <div class="ios-stat-label">Total Kebun</div>
            </div>

            <!-- Card: Catatan -->
            <div class="ios-stat-card" onclick="renderContent('Daftar Catatan')">
                <div class="ios-icon-box bg-blue">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
                </div>
                <div class="ios-stat-value">${records.length}</div>
                <div class="ios-stat-label">Total Catatan</div>
            </div>

            <!-- Card: Total Panen (Full Span) -->
            <div id="harvest-stat-card" class="ios-stat-card" onclick="toggleHarvestFilter()" style="grid-column: span 2; transition: all 0.3s ease;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div class="ios-icon-box bg-yellow" style="width:36px; height:36px; border-radius:10px;">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></svg>
                        </div>
                        <span class="ios-stat-label">Total Panen</span>
                    </div>
                    <div id="harvest-active-label" style="font-size: 11px; background: var(--primary-color); color:white; padding: 4px 10px; border-radius: 12px; font-weight:600;">Semua Waktu</div>
                </div>
                <div id="harvest-total-value" class="ios-stat-value" style="font-size: 32px; margin: 4px 0;">0 <span style="font-size:14px; opacity:0.6; font-weight:400;">kg</span></div>
                
                <div id="harvest-garden-filter-area" style="display:none; margin-top:8px;" onclick="event.stopPropagation()">
                    <select id="harvest-garden-select" onchange="applyHarvestFilter('current', event)" style="width:100%; padding:10px; border-radius:12px; background:rgba(125,125,125,0.1); color:inherit; border:none; font-size:13px; font-weight:600; font-family:inherit;">
                        <option value="all">🌐 Semua Kebun</option>
                        ${gardens.map(g => `<option value="${g.id}">🌳 ${g.title}</option>`).join('')}
                    </select>
                </div>

                <div id="harvest-filter-menu" style="display:none; gap:6px; flex-wrap:wrap; border-top: 1px solid rgba(125,125,125,0.15); padding-top:12px; margin-top:8px;">
                    <button class="ios-chip active" onclick="applyHarvestFilter('all', event, this)">Semua</button>
                    <button class="ios-chip" onclick="applyHarvestFilter('week', event, this)">Minggu</button>
                    <button class="ios-chip" onclick="applyHarvestFilter('month', event, this)">Bulan</button>
                    <button class="ios-chip" onclick="applyHarvestFilter('year', event, this)">Tahun</button>
                    <button class="ios-chip" onclick="openHarvestCustomFilter(event)">📅 Kustom</button>
                </div>

                <div id="harvest-custom-date-area" style="display:none; margin-top:10px; padding-top:12px; border-top: 1px dashed rgba(125,125,125,0.2);" onclick="event.stopPropagation()">
                    <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
                        <div style="flex:1;">
                            <label style="font-size:10px; display:block; margin-bottom:3px; opacity:0.6;">DARI</label>
                            <input type="date" id="harvest-start-date" style="width:100%; border:none; background:rgba(125,125,125,0.1); color:inherit; padding:8px; border-radius:8px; font-size:13px; font-family:inherit;">
                        </div>
                        <div style="flex:1;">
                            <label style="font-size:10px; display:block; margin-bottom:3px; opacity:0.6;">SAMPAI</label>
                            <input type="date" id="harvest-end-date" style="width:100%; border:none; background:rgba(125,125,125,0.1); color:inherit; padding:8px; border-radius:8px; font-size:13px; font-family:inherit;">
                        </div>
                    </div>
                    <button onclick="applyHarvestFilter('custom', event)" style="width:100%; background:var(--primary-color); color:white; border:none; padding:10px; border-radius:10px; font-size:12px; font-weight:bold; letter-spacing:0.5px;">TERAPKAN FILTER</button>
                </div>
            </div>

            <!-- Card: Penggunaan Pupuk (Full Span) -->
            <div id="fertilizer-stat-card" class="ios-stat-card" onclick="toggleFertilizerFilter()" style="grid-column: span 2; transition: all 0.3s ease;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div class="ios-icon-box bg-green" style="width:36px; height:36px; border-radius:10px;">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104C10.439 3.035 11.22 3 12 3s1.561.035 2.25.104m0 5.714a2.25 2.25 0 00.659 1.591L19 14.5m-9.25-11.396C6.552 3.328 4.5 5.86 4.5 9.75c0 3.25 1.5 6 3.5 7.75M14.25 3.104c2.698.224 4.75 2.756 4.75 6.646 0 3.25-1.5 6-3.5 7.75M12 18v3m-3 0h6" /></svg>
                        </div>
                        <span class="ios-stat-label">Penggunaan Pupuk</span>
                    </div>
                    <div id="fert-active-label" style="font-size: 11px; background: #34C759; color:white; padding: 4px 10px; border-radius: 12px; font-weight:600;">Semua Waktu</div>
                </div>
                <div id="fert-total-value" class="ios-stat-value" style="font-size: 32px; margin: 4px 0;">0 <span style="font-size:14px; opacity:0.6; font-weight:400;">kg</span></div>
                
                <div id="fert-garden-filter-area" style="display:none; margin-top:8px;" onclick="event.stopPropagation()">
                    <select id="fert-garden-select" onchange="applyFertilizerFilter('current', event)" style="width:100%; padding:10px; border-radius:12px; background:rgba(125,125,125,0.1); color:inherit; border:none; font-size:13px; font-weight:600; font-family:inherit;">
                        <option value="all">🌐 Semua Kebun</option>
                        ${gardens.map(g => `<option value="${g.id}">🌳 ${g.title}</option>`).join('')}
                    </select>
                </div>

                <div id="fert-filter-menu" style="display:none; gap:6px; flex-wrap:wrap; border-top: 1px solid rgba(125,125,125,0.15); padding-top:12px; margin-top:8px;">
                    <button class="ios-chip active" onclick="applyFertilizerFilter('all', event, this)">Semua</button>
                    <button class="ios-chip" onclick="applyFertilizerFilter('week', event, this)">Minggu</button>
                    <button class="ios-chip" onclick="applyFertilizerFilter('month', event, this)">Bulan</button>
                    <button class="ios-chip" onclick="applyFertilizerFilter('year', event, this)">Tahun</button>
                    <button class="ios-chip" onclick="openFertCustomFilter(event)">📅 Kustom</button>
                </div>

                <div id="fert-custom-date-area" style="display:none; margin-top:10px; padding-top:12px; border-top: 1px dashed rgba(125,125,125,0.2);" onclick="event.stopPropagation()">
                    <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
                        <div style="flex:1;">
                            <label style="font-size:10px; display:block; margin-bottom:3px; opacity:0.6;">DARI</label>
                            <input type="date" id="fert-start-date" style="width:100%; border:none; background:rgba(125,125,125,0.1); color:inherit; padding:8px; border-radius:8px; font-size:13px; font-family:inherit;">
                        </div>
                        <div style="flex:1;">
                            <label style="font-size:10px; display:block; margin-bottom:3px; opacity:0.6;">SAMPAI</label>
                            <input type="date" id="fert-end-date" style="width:100%; border:none; background:rgba(125,125,125,0.1); color:inherit; padding:8px; border-radius:8px; font-size:13px; font-family:inherit;">
                        </div>
                    </div>
                    <button onclick="applyFertilizerFilter('custom', event)" style="width:100%; background:#34C759; color:white; border:none; padding:10px; border-radius:10px; font-size:12px; font-weight:bold; letter-spacing:0.5px;">TERAPKAN FILTER</button>
                </div>
            </div>

            <!-- Card: Biaya Operasional (Full Span) -->
            <div id="cost-stat-card" class="ios-stat-card" onclick="toggleCostFilter()" style="grid-column: span 2; transition: all 0.3s ease;">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <div style="display:flex; align-items:center; gap:10px;">
                        <div class="ios-icon-box bg-orange" style="width:36px; height:36px; border-radius:10px;">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.171-.879 1.171-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <span class="ios-stat-label">Biaya Operasional</span>
                    </div>
                    <div id="cost-active-label" style="font-size: 11px; background: #FF9500; color:white; padding: 4px 10px; border-radius: 12px; font-weight:600;">Semua Waktu</div>
                </div>
                <div id="cost-total-value" class="ios-stat-value" style="font-size: 32px; margin: 4px 0;">Rp 0</div>
                
                <div id="cost-garden-filter-area" style="display:none; margin-top:8px;" onclick="event.stopPropagation()">
                    <select id="cost-garden-select" onchange="applyCostFilter('current', event)" style="width:100%; padding:10px; border-radius:12px; background:rgba(125,125,125,0.1); color:inherit; border:none; font-size:13px; font-weight:600; font-family:inherit;">
                        <option value="all">🌐 Semua Kebun</option>
                        ${gardens.map(g => `<option value="${g.id}">🌳 ${g.title}</option>`).join('')}
                    </select>
                </div>

                <div id="cost-filter-menu" style="display:none; gap:6px; flex-wrap:wrap; border-top: 1px solid rgba(125,125,125,0.15); padding-top:12px; margin-top:8px;">
                    <button class="ios-chip active" onclick="applyCostFilter('all', event, this)">Semua</button>
                    <button class="ios-chip" onclick="applyCostFilter('week', event, this)">Minggu</button>
                    <button class="ios-chip" onclick="applyCostFilter('month', event, this)">Bulan</button>
                    <button class="ios-chip" onclick="applyCostFilter('year', event, this)">Tahun</button>
                    <button class="ios-chip" onclick="openCostCustomFilter(event)">📅 Kustom</button>
                </div>

                <div id="cost-custom-date-area" style="display:none; margin-top:10px; padding-top:12px; border-top: 1px dashed rgba(125,125,125,0.2);" onclick="event.stopPropagation()">
                    <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
                        <div style="flex:1;">
                            <label style="font-size:10px; display:block; margin-bottom:3px; opacity:0.6;">DARI</label>
                            <input type="date" id="cost-start-date" style="width:100%; border:none; background:rgba(125,125,125,0.1); color:inherit; padding:8px; border-radius:8px; font-size:13px; font-family:inherit;">
                        </div>
                        <div style="flex:1;">
                            <label style="font-size:10px; display:block; margin-bottom:3px; opacity:0.6;">SAMPAI</label>
                            <input type="date" id="cost-end-date" style="width:100%; border:none; background:rgba(125,125,125,0.1); color:inherit; padding:8px; border-radius:8px; font-size:13px; font-family:inherit;">
                        </div>
                    </div>
                    <button onclick="applyCostFilter('custom', event)" style="width:100%; background:#FF9500; color:white; border:none; padding:10px; border-radius:10px; font-size:12px; font-weight:bold; letter-spacing:0.5px;">TERAPKAN FILTER</button>
                </div>
            </div>
        `;
        
        renderRemindersSection();
        renderRecentActivitySection();
        applyHarvestFilter('all');
        applyFertilizerFilter('all');
        applyCostFilter('all');
    }
}


let currentCostTimeFilter = 'all';

function toggleCostFilter() {
    const menu = document.getElementById('cost-filter-menu');
    const gardenArea = document.getElementById('cost-garden-filter-area');
    const customArea = document.getElementById('cost-custom-date-area');
    const isHidden = menu.style.display === 'none';
    
    if (isHidden) {
        menu.style.display = 'flex';
        gardenArea.style.display = 'block';
    } else {
        menu.style.display = 'none';
        gardenArea.style.display = 'none';
        customArea.style.display = 'none';
    }
}

function openCostCustomFilter(event) {
    event.stopPropagation();
    const area = document.getElementById('cost-custom-date-area');
    const isHidden = area.style.display === 'none';
    
    area.style.display = isHidden ? 'block' : 'none';
    
    if (area.style.display === 'block') {
        document.querySelectorAll('#cost-filter-menu .ios-chip').forEach(b => b.classList.remove('active'));
        event.currentTarget.classList.add('active');
    }
}


function applyCostFilter(filter, event, btn) {
    if (event) event.stopPropagation();

    const labelElement = document.getElementById('cost-active-label');
    const totalDisplay = document.getElementById('cost-total-value');
    const gardenSelect = document.getElementById('cost-garden-select');
    const customArea = document.getElementById('cost-custom-date-area');

    if (!labelElement || !totalDisplay) return;

    if (filter !== 'current' && filter !== 'custom') {
        currentCostTimeFilter = filter;
        if (customArea) customArea.style.display = 'none';
    }
    if (filter === 'custom') currentCostTimeFilter = 'custom';

    const gardenId = gardenSelect ? gardenSelect.value : 'all';
    
    // Filter semua records yang memiliki cost
    let filtered = records.filter(r => r.cost && parseInt(r.cost) > 0);

    if (gardenId !== 'all') {
        filtered = filtered.filter(r => r.gardenIdReference === gardenId);
    }

    const now = new Date();
    let timeLabel = "Semua Waktu";

    if (btn) {
        document.querySelectorAll('#cost-filter-menu .ios-chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }

    if (currentCostTimeFilter === 'week') {
        const d = new Date();
        const monday = new Date(d.setDate(d.getDate() - d.getDay() + (d.getDay() === 0 ? -6 : 1)));
        monday.setHours(0,0,0,0);
        filtered = filtered.filter(r => new Date(r.date) >= monday);
        timeLabel = "Minggu Ini";
    } else if (currentCostTimeFilter === 'month') {
        filtered = filtered.filter(r => new Date(r.date).getMonth() === now.getMonth() && new Date(r.date).getFullYear() === now.getFullYear());
        timeLabel = "Bulan Ini";
    } else if (currentCostTimeFilter === 'year') {
        filtered = filtered.filter(r => new Date(r.date).getFullYear() === now.getFullYear());
        timeLabel = "Tahun Ini";
    } else if (currentCostTimeFilter === 'custom') {
        const start = document.getElementById('cost-start-date').value;
        const end = document.getElementById('cost-end-date').value;
        if (start && end) {
            filtered = filtered.filter(r => r.date >= start && r.date <= end);
            const fDate = (dStr) => {
                const d = new Date(dStr);
                return `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getFullYear()).slice(-2)}`;
            };
            timeLabel = `${fDate(start)} - ${fDate(end)}`;
            if (filter === 'custom' && customArea) customArea.style.display = 'none';
        } else if (filter === 'custom') {
            return showToast("Pilih rentang tanggal!");
        }
    }

    const total = filtered.reduce((sum, r) => sum + (parseInt(r.cost) || 0), 0);
    totalDisplay.innerHTML = `Rp ${total.toLocaleString('id-ID')}`;

    const gardenName = (gardenSelect && gardenId !== 'all') ? ` (${gardenSelect.options[gardenSelect.selectedIndex].text.replace('🌳 ', '')})` : '';
    labelElement.textContent = timeLabel + gardenName;
}


let currentFertTimeFilter = 'all';

function toggleFertilizerFilter() {
    const menu = document.getElementById('fert-filter-menu');
    const gardenArea = document.getElementById('fert-garden-filter-area');
    const customArea = document.getElementById('fert-custom-date-area');
    const isHidden = menu.style.display === 'none';
    
    if (isHidden) {
        menu.style.display = 'flex';
        gardenArea.style.display = 'block';
    } else {
        menu.style.display = 'none';
        gardenArea.style.display = 'none';
        customArea.style.display = 'none';
    }
}

function openFertCustomFilter(event) {
    event.stopPropagation();
    const area = document.getElementById('fert-custom-date-area');
    area.style.display = area.style.display === 'none' ? 'block' : 'none';
    if (area.style.display === 'block') {
        document.querySelectorAll('#fert-filter-menu .ios-chip').forEach(b => b.classList.remove('active'));
        event.currentTarget.classList.add('active');
    }
}

function applyFertilizerFilter(filter, event, btn) {
    if (event) event.stopPropagation();

    const labelElement = document.getElementById('fert-active-label');
    const totalDisplay = document.getElementById('fert-total-value');
    const gardenSelect = document.getElementById('fert-garden-select');
    const customArea = document.getElementById('fert-custom-date-area');

    if (!labelElement || !totalDisplay) return;

    if (filter !== 'current' && filter !== 'custom') {
        currentFertTimeFilter = filter;
        if (customArea) customArea.style.display = 'none';
    }
    if (filter === 'custom') currentFertTimeFilter = 'custom';

    const gardenId = gardenSelect ? gardenSelect.value : 'all';
    let filtered = records.filter(r => r.type === 'Pemupukan');

    if (gardenId !== 'all') {
        filtered = filtered.filter(r => r.gardenIdReference === gardenId);
    }

    const now = new Date();
    let timeLabel = "Semua Waktu";

    if (btn) {
        document.querySelectorAll('#fert-filter-menu .ios-chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }

    if (currentFertTimeFilter === 'week') {
        const d = new Date();
        const monday = new Date(d.setDate(d.getDate() - d.getDay() + (d.getDay() === 0 ? -6 : 1)));
        monday.setHours(0, 0, 0, 0);
        filtered = filtered.filter(r => new Date(r.date) >= monday);
        timeLabel = "Minggu Ini";
    } else if (currentFertTimeFilter === 'month') {
        filtered = filtered.filter(r => {
            const d = new Date(r.date);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
        timeLabel = "Bulan Ini";
    } else if (currentFertTimeFilter === 'year') {
        filtered = filtered.filter(r => new Date(r.date).getFullYear() === now.getFullYear());
        timeLabel = "Tahun Ini";
    } else if (currentFertTimeFilter === 'custom') {
        const start = document.getElementById('fert-start-date').value;
        const end = document.getElementById('fert-end-date').value;
        if (start && end) {
            filtered = filtered.filter(r => r.date >= start && r.date <= end);
            const fDate = (dStr) => {
                const d = new Date(dStr);
                return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getFullYear()).slice(-2)}`;
            };
            timeLabel = `${fDate(start)} - ${fDate(end)}`;
            if (filter === 'custom' && customArea) customArea.style.display = 'none';
        } else if (filter === 'custom') {
            return showToast("Pilih rentang tanggal!");
        }
    }
        const total = filtered.reduce((sum, r) => sum + (parseFloat(r.usedAmountKg) || 0), 0);


        totalDisplay.innerHTML = `${total.toLocaleString('id-ID', {
            minimumFractionDigits: 1, 
            maximumFractionDigits: 1
        })} <span style="font-size:14px; opacity:0.6;">kg</span>`;


    const gardenName = (gardenSelect && gardenId !== 'all') ? ` (${gardenSelect.options[gardenSelect.selectedIndex].text.replace('🌳 ', '')})` : '';
    labelElement.textContent = timeLabel + gardenName;
}


function toggleHarvestFilter() {
    const menu = document.getElementById('harvest-filter-menu');
    const gardenArea = document.getElementById('harvest-garden-filter-area');
    const customArea = document.getElementById('harvest-custom-date-area');
    const isHidden = menu.style.display === 'none';
    
    if (isHidden) {
        menu.style.display = 'flex';
        gardenArea.style.display = 'block';
    } else {
        menu.style.display = 'none';
        gardenArea.style.display = 'none';
        customArea.style.display = 'none';
    }
}


function openHarvestCustomFilter(event) {
    event.stopPropagation();
    const customArea = document.getElementById('harvest-custom-date-area');
    const isHidden = customArea.style.display === 'none';
    
    customArea.style.display = isHidden ? 'block' : 'none';
    
    if (isHidden) {
        document.querySelectorAll('#harvest-filter-menu .ios-chip').forEach(b => b.classList.remove('active'));
        event.currentTarget.classList.add('active');
    }
}


let currentHarvestTimeFilter = 'all'; // Variable global untuk simpan status waktu

function applyHarvestFilter(filter, event, btn) {
    if (event) event.stopPropagation();

    const labelElement = document.getElementById('harvest-active-label');
    const totalDisplay = document.getElementById('harvest-total-value');
    const gardenSelect = document.getElementById('harvest-garden-select');
    const customArea = document.getElementById('harvest-custom-date-area');

    if (!labelElement || !totalDisplay) return;

    const gardenId = gardenSelect ? gardenSelect.value : 'all';

    if (filter !== 'current' && filter !== 'custom') {
        currentHarvestTimeFilter = filter;
        if (customArea) customArea.style.display = 'none';
    }
    if (filter === 'custom') {
        currentHarvestTimeFilter = 'custom';
    }

    let filtered = records.filter(r => r.type === 'Panen');

    if (gardenId !== 'all') {
        filtered = filtered.filter(r => r.gardenIdReference === gardenId);
    }

    const now = new Date();
    let timeLabel = "Semua Waktu";

    if (btn) {
        document.querySelectorAll('#harvest-filter-menu .ios-chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    }

    if (currentHarvestTimeFilter === 'week') {
        const d = new Date();
        const monday = new Date(d.setDate(d.getDate() - d.getDay() + (d.getDay() === 0 ? -6 : 1)));
        monday.setHours(0, 0, 0, 0);
        filtered = filtered.filter(r => new Date(r.date) >= monday);
        timeLabel = "Minggu Ini";
    } else if (currentHarvestTimeFilter === 'month') {
        filtered = filtered.filter(r => {
            const d = new Date(r.date);
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
        timeLabel = "Bulan Ini";
    } else if (currentHarvestTimeFilter === 'year') {
        filtered = filtered.filter(r => new Date(r.date).getFullYear() === now.getFullYear());
        timeLabel = "Tahun Ini";
    } else if (currentHarvestTimeFilter === 'custom') {
        const start = document.getElementById('harvest-start-date').value;
        const end = document.getElementById('harvest-end-date').value;
        if (start && end) {
            filtered = filtered.filter(r => r.date >= start && r.date <= end);
            const fDate = (dStr) => {
                const d = new Date(dStr);
                return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getFullYear()).slice(-2)}`;
            };
            timeLabel = `${fDate(start)} - ${fDate(end)}`;
            if (filter === 'custom' && customArea) customArea.style.display = 'none';
        } else {
            if (filter === 'custom') return showToast("Pilih rentang tanggal!");
        }
    }

    const total = filtered.reduce((sum, r) => sum + (parseFloat(r.quantity) || 0), 0);
    totalDisplay.innerHTML = `${total.toFixed(1)} <span style="font-size:14px; opacity:0.6;">kg</span>`;

    const gardenName = (gardenSelect && gardenId !== 'all') ? ` (${gardenSelect.options[gardenSelect.selectedIndex].text.replace('🌳 ', '')})` : '';
    labelElement.textContent = timeLabel + gardenName;
}


function renderRemindersSection() {
    const remindersList = document.getElementById('reminders-list-container');
    remindersList.innerHTML = '<h3>🔔 Pengingat Aktif</h3>' + notificationCard();
    const activeReminders = reminders.sort((a, b) => new Date(a.dateDue) - new Date(b.dateDue)).slice(0, 5); 
    if (activeReminders.length === 0) {
        remindersList.innerHTML += '<p style="text-align:center; color: var(--secondary-text-color); font-size:13px;">Tidak ada pengingat.</p>';
    } else {
        activeReminders.forEach(r => {
            const status = getReminderStatus(r.dateDue);
            remindersList.innerHTML += `
                <div class="record-card" onclick="viewRecordAndOpenReminderForm('${r.relatedRecordId}', '${r.id}')" style="border-left: 4px solid ${status.color};">
                    <div class="rc-ico" style="background:${status.color}26;">${getRecordIcon(r.type)}</div>
                    <div style="flex:1; min-width:0;">
                        <h3 style="margin: 0; font-size: 15px;">${r.title}</h3>
                        <p style="margin: 3px 0 0; font-size: 12px; color: ${status.color}; font-weight: 700;">${status.text} • ${formatDateTime(r.dateDue)}</p>
                    <button type="button" class="cal-btn" onclick="event.stopPropagation(); addToCalendar(reminders.find(x => x.id === '${r.id}'))">📅 Tambah ke Kalender</button>
                    </div>
                </div>`;
        });
    }
}

function renderRecentActivitySection() {
    const recentList = document.getElementById('recent-activity-list');
    recentList.innerHTML = '<h3 class="ios-section-title" id="activities-title">Aktivitas Terbaru</h3>';
    
    // Tentukan batas waktu 48 jam yang lalu (48 jam * 60 mnt * 60 dtk * 1000 ms)
    const fortyEightHoursAgo = Date.now() - (48 * 60 * 60 * 1000);

    // Filter hanya aktivitas yang terjadi dalam 48 jam terakhir
    const recentActivities = records
        .filter(r => {
            const recordDate = new Date(r.date).getTime();
            return recordDate >= fortyEightHoursAgo;
        })
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

    if (recentActivities.length === 0) {
        recentList.innerHTML += '<p style="text-align:center; color: var(--secondary-text-color); font-size:13px; padding: 10px;">Tidak ada aktivitas dalam 48 jam terakhir.</p>';
    } else {
        recentActivities.forEach(r => {
            let gardenTitle = '';
            if (r.gardenIdReference) {
                const garden = gardens.find(g => g.id === r.gardenIdReference);
                gardenTitle = garden ? ` (${garden.title})` : '';
            }
            
            recentList.innerHTML += `
                <div class="record-card" onclick="previewRecord('${r.id}')">
                    <div class="rc-ico ${recordTint(r.type)}">${getRecordIcon(r.type)}</div>
                    <div style="flex:1; min-width:0;">
                        <h3 style="margin: 0; font-size: 15px;">${r.plantName}${gardenTitle}</h3>
                        <p style="margin: 3px 0 0; font-size: 12px; color: var(--secondary-text-color);">${r.date}</p>
                    </div>
                </div>`;
        });
    }
}


function renderGardenList() {
    const container = document.getElementById('garden-cards-container');
    container.innerHTML = '';
    const searchValue = searchInput.value.trim().toLowerCase();
    const filteredGardens = gardens.filter(g => g.title.toLowerCase().includes(searchValue) || (g.varieties && g.varieties.toLowerCase().includes(searchValue)));

    if (filteredGardens.length === 0) { container.innerHTML = '<p style="text-align: center; margin-top: 30px; color: var(--secondary-text-color);">Belum ada kebun.</p>'; return; }

    filteredGardens.forEach(garden => {
        const card = document.createElement('div');
        card.className = 'record-card garden-card';
        card.onclick = () => showGardenDetail(garden.id);
        const gardenAge = calculateAge(garden.dateTanam);
        const dateTanamDisplay = garden.dateTanam ? `Tanam: ${garden.dateTanam}` : 'Tanggal Tanam: N/A';
        const highlightedTitle = highlightText(garden.title, searchValue);
        const highlightedVarieties = highlightText(garden.varieties || 'Beragam', searchValue);

        card.innerHTML = `
            <div class="rc-ico tint-green">🌳</div>
            <div style="flex:1; min-width:0;">
                <h3 style="margin: 0; font-size: 18px;">${highlightedTitle}</h3>
                <p style="margin: 5px 0 0; font-size: 14px; color: var(--secondary-text-color);">${gardenAge} | ${garden.plantCount} Tanaman</p>
                <p style="margin: 2px 0 0; font-size: 12px; color: var(--secondary-text-color);">${dateTanamDisplay} | ${highlightedVarieties}</p>
            </div>
            <div class="action-buttons">
                <button onclick="event.stopPropagation(); deleteGarden('${garden.id}')" style="background: var(--secondary-bg); color: var(--accent-red); border:none; width:40px; height:40px; border-radius:50%; font-size:16px; cursor: pointer;">🗑️</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function getGardenTitle(id) {
    const garden = gardens.find(g => g.id === id);
    return garden ? garden.title : 'Tanpa Kebun';
}


function renderRecordList() {
    const listContainer = document.getElementById('record-list');
    if (!listContainer) return;

    const searchValue = (document.getElementById('search-input')?.value || "").trim().toLowerCase();
    
    const fDate = localStorage.getItem('listFilterDate') || 'Semua';
    const fType = localStorage.getItem('listFilterType') || 'Semua';
    const cStart = localStorage.getItem('customDateStart') || '';
    const cEnd = localStorage.getItem('customDateEnd') || '';
    const gTitle = localStorage.getItem('gardenFilterTitle');
    const gId = localStorage.getItem('gardenFilterId');

    if (!listContainer.querySelector('.ios-seg')) {
        listContainer.innerHTML = `
            <div id="header-part"></div>
            <div id="garden-filter-part"></div>
            <div id="date-part"></div>
            <div id="custom-date-part"></div>
            <div class="ios-seg-wrapper">
                <div class="ios-seg"></div>
            </div>
            <div id="record-card-area" class="list-container" style="padding-top:10px;"></div>
        `;
    }

    document.getElementById('header-part').innerHTML = `
        <div style="padding: 15px 15px 5px; display:flex; justify-content:space-between; align-items:center;">
            <h2 style="margin:0; font-size:22px; color:var(--text-color);">Catatan</h2>
        </div>
    `;

    document.getElementById('garden-filter-part').innerHTML = `
        <div style="padding: 0 15px 10px;">
            <div style="display:flex; align-items:center; gap:8px; background:var(--secondary-bg); padding:10px 12px; border-radius:12px; border:1px solid var(--border-color);">
                <span style="font-size:16px;">🌳</span>
                <select onchange="if(this.value==='all'){clearGardenFilter()}else{const g=gardens.find(x=>x.id===this.value); localStorage.setItem('gardenFilterId', g.id); localStorage.setItem('gardenFilterTitle', g.title); renderRecordList();}" style="flex:1; background:none; border:none; font-size:14px; font-weight:bold; outline:none; color:var(--text-color); -webkit-appearance: none;">
                    <option value="all" ${!gId ? 'selected' : ''}>Semua Kebun</option>
                    ${gardens.map(g => `<option value="${g.id}" ${gId === g.id ? 'selected' : ''}>${g.title}</option>`).join('')}
                </select>
                ${gId ? `<span onclick="clearGardenFilter()" style="color:var(--accent-red); font-size:18px; font-weight:bold; padding-left:5px;">✕</span>` : ''}
            </div>
        </div>
    `;

    document.getElementById('date-part').innerHTML = `
        <div style="padding: 0 15px 10px;">
            <div style="display:flex; align-items:center; gap:8px; background:var(--secondary-bg); padding:10px 12px; border-radius:12px; border:1px solid var(--border-color);">
                <span style="font-size:16px;">📅</span>
                <select onchange="handleDateFilterChange(this.value)" style="flex:1; background:none; border:none; font-size:14px; font-weight:bold; outline:none; color:var(--text-color); -webkit-appearance: none;">
                    <option value="Semua" ${fDate === 'Semua' ? 'selected' : ''}>Semua Waktu</option>
                    <option value="Hari Ini" ${fDate === 'Hari Ini' ? 'selected' : ''}>Hari Ini</option>
                    <option value="7 Hari" ${fDate === '7 Hari' ? 'selected' : ''}>7 Hari Terakhir</option>
                    <option value="Bulan Ini" ${fDate === 'Bulan Ini' ? 'selected' : ''}>Bulan Ini</option>
                    <option value="Custom" ${fDate === 'Custom' ? 'selected' : ''}>Pilih Tanggal...</option>
                </select>
            </div>
        </div>
    `;

    const customArea = document.getElementById('custom-date-part');
    if (fDate === 'Custom') {
        customArea.style.display = 'flex';
        customArea.style.padding = '0 15px 15px';
        customArea.style.gap = '8px';
        customArea.style.alignItems = 'center';
        customArea.innerHTML = `
            <input type="date" value="${cStart}" onchange="setCustomDate('start', this.value)" style="flex:1; padding:10px; border-radius:10px; border:1px solid var(--border-color); background:var(--secondary-bg); color:var(--text-color); font-size:13px; outline:none;">
            <span style="font-size:12px; color:var(--secondary-text-color); font-weight:bold;">-</span>
            <input type="date" value="${cEnd}" onchange="setCustomDate('end', this.value)" style="flex:1; padding:10px; border-radius:10px; border:1px solid var(--border-color); background:var(--secondary-bg); color:var(--text-color); font-size:13px; outline:none;">
        `;
    } else {
        customArea.style.display = 'none';
    }

    const categories = ["Semua", "Notes", "Perawatan", "Pemupukan", "Panen", "Penyemprotan", "Pruning", "Kastrasi"];
    const segContainer = listContainer.querySelector('.ios-seg');
    segContainer.innerHTML = categories.map(c => `
        <div class="ios-seg-item ${fType === c ? "active" : ""}" onclick="setListFilter('${c}')">${c}</div>
    `).join("");

    let filtered = [...records].sort((a, b) => {
        if (a.isPinned === b.isPinned) return new Date(b.date) - new Date(a.date);
        return a.isPinned ? -1 : 1;
    });

    if (gId) filtered = filtered.filter(r => r.gardenIdReference === gId);
    if (searchValue) filtered = filtered.filter(r => r.plantName.toLowerCase().includes(searchValue) || noteSearchText(r).includes(searchValue));
    if (fType !== 'Semua') filtered = filtered.filter(r => r.type === fType || r.sawitActivity === fType);

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    filtered = filtered.filter(r => {
        const rD = new Date(r.date);
        const rTime = new Date(rD.getFullYear(), rD.getMonth(), rD.getDate()).getTime();
        if (fDate === 'Hari Ini') return rTime === today;
        if (fDate === '7 Hari') return rTime >= (today - 7*24*60*60*1000);
        if (fDate === 'Bulan Ini') return rD.getMonth() === now.getMonth() && rD.getFullYear() === now.getFullYear();
        if (fDate === 'Custom') {
            if (!cStart || !cEnd) return true;
            return rTime >= new Date(cStart).getTime() && rTime <= new Date(cEnd).getTime();
        }
        return true;
    });

    const cardArea = document.getElementById('record-card-area');
    if (filtered.length === 0) {
        cardArea.innerHTML = `<div style="text-align:center; padding:60px; color:var(--secondary-text-color); opacity:0.7;">Tidak ada data.</div>`;
    } else {
            cardArea.innerHTML = filtered.map(r => {
        // Tentukan apa yang ditampilkan sebagai judul di list
        const displayTitle = (r.type === 'Notes' && r.noteTitle) ? r.noteTitle : r.plantName;
        
        return `
            <div class="record-card ${r.isPinned ? 'pinned' : ''}" onclick="previewRecord('${r.id}')">
                <div class="rc-ico ${recordTint(r.type)}">${getRecordIcon(r.type)}</div>
                <div style="flex:1; min-width:0;">
                    <div style="display:flex; justify-content:space-between;">
                        <h3 style="margin:0; font-size:16px; color:var(--text-color);">${r.isPinned ? '<span class="pin-badge" role="img" aria-label="Disematkan"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 9V4h1a1 1 0 0 0 0-2H7a1 1 0 0 0 0 2h1v5a3 3 0 0 1-2 2.83V13h5v7l1 2 1-2v-7h5v-1.17A3 3 0 0 1 16 9z"/></svg></span>' : ''}${mapEscape(displayTitle)}</h3>
                        <span style="font-size:12px; color:var(--secondary-text-color);">${r.date}</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:5px;">
                        <p style="margin:0; font-size:13px; color:var(--secondary-text-color);">${r.type}</p>
                        <p style="margin:0; font-size:11px; opacity:0.6;">🌳 ${gardens.find(gx=>gx.id===r.gardenIdReference)?.title || 'Tanpa Kebun'}</p>
                    </div>
                </div>
            </div>
        `;
    }).join("");

    }
}

// --- FUNGSI PENDUKUNG (WAJIB ADA) ---
function handleDateFilterChange(val) {
    localStorage.setItem('listFilterDate', val);
    renderRecordList();
}

function setCustomDate(type, val) {
    localStorage.setItem(type === 'start' ? 'customDateStart' : 'customDateEnd', val);
    renderRecordList();
}

function setListFilter(type) { listFilterType = type; localStorage.setItem('listFilterType', type); renderRecordList(); }
function setListFilterDate(val) {
    listFilterDate = val;
    localStorage.setItem('listFilterDate', val); // Simpan pilihan user
    renderRecordList();
    showToast(`Filter: ${val}`);
}
function setListSort(sort) { listSortBy = sort; renderRecordList(); }
function clearGardenFilter() { localStorage.removeItem('gardenFilterId'); localStorage.removeItem('gardenFilterTitle'); renderRecordList(); }

function renderGardenSelection() {
document.getElementById('add-options-title').textContent = 'Pilih Kebun'; 
const container = document.getElementById('garden-selection-area');
container.innerHTML = '';

// Opsi 1: Catat Manual (Tanpa Kebun)
container.innerHTML += `<div class="dashboard-nav-card" onclick="renderRecordTypeOptions(null, null)">📝 Catat Manual (Tanpa Kebun).</div>`;

// ===============================================
// TEKS ALERT BARU DENGAN WARNA MERAH
// ===============================================
container.innerHTML += `
<p style="
    text-align: center; 
    color: red; 
    font-size: 0.85em; 
    margin: 10px 0; 
    padding: 0 15px;
    font-weight: bold; 
">
    Jika Tidak Ada Pilihan Kebun Anda Disini, Tambah Kebun Terlebih Dahulu Di Menu Kebun🌳
</p>
`;
// ===============================================

// Daftar Kebun yang Ada
gardens.forEach(garden => {
container.innerHTML += `<div class="dashboard-nav-card" onclick="renderRecordTypeOptions('${garden.title.replace(/'/g, "\\'")}', '${garden.id}')">🌳 ${garden.title}</div>`;
});

// Tombol Batal
container.innerHTML += `<div class="form-actions" style="justify-content: center; margin-top: 15px;"><button type="button" class="cancel-btn" onclick="closeModal('add-options-modal')">Batal</button></div>`;
}


function renderRecordTypeOptions(gardenTitle, gardenId) {
    const container = document.getElementById('garden-selection-area');
    const isSawit = gardenTitle && (gardenTitle.toLowerCase().includes('sawit') || gardenTitle.toLowerCase().includes('kelapa sawit'));
    
    container.innerHTML = '';
    document.getElementById('add-options-title').textContent = `Catat untuk ${gardenTitle||'Manual'}`;
    
    const item = (icon, label, type) => `<div class="dashboard-nav-card" onclick="openFormModal('${type}', '${gardenTitle||''}', '${gardenId||''}')">${icon} ${label}</div>`;
    
    // --- MENU UMUM ---
    container.innerHTML += item('📝','Notes (Catatan Bebas)','Notes'); // <--- MENU BARU
    container.innerHTML += item('💦','Perawatan','Perawatan');
    container.innerHTML += item('🧪','Pemupukan','Pemupukan');
    container.innerHTML += item('💨','Penyemprotan','Penyemprotan'); 
    container.innerHTML += item('🍎','Panen','Panen');
    
    // --- MENU KHUSUS SAWIT ---
    if(isSawit) {
        container.innerHTML += '<h3 style="margin-top: 15px; color: var(--secondary-text-color); font-size: 15px; font-weight: 600; text-transform: uppercase;">KEGIATAN KHUSUS SAWIT</h3>';
        container.innerHTML += item('✂️','Pruning (Potong Pelepah)','Pruning');
        container.innerHTML += item('❌','Kastrasi (Buang Bunga/Buah)','Kastrasi');
    }
    
    container.innerHTML += `<div class="form-actions" style="margin-top: 15px; display: flex; flex-direction: row; gap: 10px;"><button type="button" class="secondary-action" style="flex: 1;" onclick="renderGardenSelection()">Kembali</button><button type="button" class="cancel-btn" style="flex: 1;" onclick="closeModal('add-options-modal')">Tutup</button></div>`;
}

// --- GALLERY LOGIC ---
function openGalleryModal() { document.getElementById('gallery-form').reset(); document.getElementById('photo-preview-gallery').innerHTML = ''; document.getElementById('gallery-photo-file').value = ''; document.getElementById('gallery-photo-url').value = ''; openModal('gallery-add-modal'); }
async function handleGallerySubmit(e) {
    e.preventDefault();
    const plantName = document.getElementById('gallery-plant-name').value;
    const file = document.getElementById('gallery-photo-file').files[0];
    let url = document.getElementById('gallery-photo-url').value;
    if (!plantName || (!file && !url)) { showCustomDialog('Error', 'Nama Tanaman dan Foto (File atau URL) wajib diisi.'); return; }
    if(file) {
        const local = URL.createObjectURL(file);
        try { url = await shrinkImage(local, 2048, 0.88); }
        catch (err) { showCustomDialog('Error', 'File bukan gambar valid.'); return; }
        finally { URL.revokeObjectURL(local); }
    }
    galleryPhotos.unshift({id:Date.now().toString(), plantName, photoUrl:url, date: new Date().toISOString().slice(0, 10)});
    saveGalleryPhotos(); closeModal('gallery-add-modal'); renderContent('Galeri Tanaman'); showCustomDialog('Berhasil', 'Foto berhasil ditambahkan ke galeri.');
}
function deleteGalleryPhoto(id) {
    const confirmDelete = () => { galleryPhotos=galleryPhotos.filter(p=>p.id!==id); saveGalleryPhotos(); renderContent('Galeri Tanaman'); showCustomDialog('Berhasil Dihapus', 'Foto telah dihapus dari galeri.'); };
    showConfirmDialog('Hapus Foto', 'Yakin ingin menghapus foto ini dari galeri?', confirmDelete, null, 'danger');
}
function renderGallery() {
    const grid = document.getElementById('gallery-grid');
    grid.innerHTML = '';
    const searchValue = searchInput.value.trim().toLowerCase();
    const filteredPhotos = galleryPhotos.filter(p => p.plantName.toLowerCase().includes(searchValue));
    if (filteredPhotos.length === 0) { grid.innerHTML = `<div class="gallery-empty"><b>🌱</b><p>Belum ada foto yang bisa ditampilkan</p><button type="button" onclick="openGalleryModal()">Tambah foto</button></div>`; return; }
    let lastMonth = null;
    [...filteredPhotos].sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).forEach(p => {
        const month = String(p.date || '').slice(0, 7);
        if (month !== lastMonth) {
            lastMonth = month;
            const count = filteredPhotos.filter(x => String(x.date || '').slice(0, 7) === month).length;
            const date = new Date(month + '-01T00:00');
            const head = document.createElement('h3');
            head.className = 'gallery-month';
            head.textContent = isNaN(date) ? 'Tanpa tanggal' : date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
            const total = document.createElement('span');
            total.textContent = `${count} foto`;
            head.appendChild(total);
            grid.appendChild(head);
        }
        const item = document.createElement('div');
        item.className = 'gallery-item';
        const highlightedPlantName = highlightText(p.plantName, searchValue);
        item.innerHTML = `<img loading="lazy" decoding="async" alt="${mapEscape(p.plantName)}"><div class="gallery-actions"><button type="button">X</button></div>`;
        const img = item.querySelector('img');
        img.fullUrl = p.photoUrl;
        // kotak galeri cukup memakai gambar kecil; foto asli dibuka saat diketuk
        if (p.thumb) img.src = p.thumb;
        else queueThumb(p, img);
        img.addEventListener('click', () => window.previewPhoto(p.photoUrl, mapEscape(p.plantName)));
        item.querySelector('button').addEventListener('click', (e) => { e.stopPropagation(); deleteGalleryPhoto(p.id); });
        grid.appendChild(item);
    });
}
function previewPhoto(url, title) {
    document.getElementById('garden-detail-content').style.display = 'none';
    document.getElementById('preview-content').style.display = 'block';
    
    // Tombol Share ditambahkan di sini
    const shareButtonHtml = `
        <button onclick="handleShareImage('${url}', 'Foto Galeri')" class="primary-action" style="margin-bottom:10px; width:100%; background:#34C759;">
            📤 Share / Simpan ke Drive
        </button>
    `;

    document.getElementById('preview-title').innerHTML = title;
    document.getElementById('preview-content').innerHTML = `
        <img src="${url}" style="width:100%;border-radius:10px; margin-bottom: 15px;">
        ${shareButtonHtml}
        <div class="form-actions">
            <button type="button" class="cancel-btn" onclick="closeModal('preview-modal')">Tutup</button>
        </div>
    `;
    document.getElementById('preview-modal').classList.remove('is-note'); openModal('preview-modal');
}

// Helper khusus untuk tombol share di atas
async function handleShareImage(base64Url, prefixName) {
    const fileName = `${prefixName}_${Date.now()}.png`;
    const file = dataURLtoFile(base64Url, fileName);
    await shareContentToDrive(file, prefixName, "Dibagikan dari Catatan Tanaman");
}


function showGardenDetail(id) {
     const garden = gardens.find(g => g.id === id);
     if (!garden) return;
     const previewContent = document.getElementById('preview-content');
     const detailContainer = document.getElementById('garden-detail-content');
     previewContent.style.display = 'none'; 
     detailContainer.style.display = 'block'; 
     detailContainer.innerHTML = ''; 
     document.getElementById('preview-title').textContent = `Detail Kebun`;
     const age = calculateAge(garden.dateTanam);
     const dateTanam = garden.dateTanam || 'N/A';
     const varieties = garden.varieties || '-';
     const plantCount = `${garden.plantCount} Pohon`;
     const area = `${garden.area} m²`;
     detailContainer.innerHTML = `<h3>${garden.title}</h3><div class="detail-group"><div class="detail-row"><span class="detail-label">Umur Tanaman</span><span class="detail-value" style="color: var(--accent-green); font-weight: 600;">${age}</span></div><div class="detail-row"><span class="detail-label">Tanggal Tanam</span><span class="detail-value">${dateTanam}</span></div><div class="detail-row"><span class="detail-label">Varietas</span><span class="detail-value">${varieties}</span></div></div><div class="detail-group"><div class="detail-row"><span class="detail-label">Jumlah Tanaman</span><span class="detail-value">${plantCount}</span></div><div class="detail-row"><span class="detail-label">Luas Lahan</span><span class="detail-value">${area}</span></div></div><div class="form-actions"><button class="primary-action" onclick="viewGardenRecords('${garden.id}', '${garden.title}'); closeModal('preview-modal');">Lihat Catatan</button><button class="secondary-action" onclick="openGardenModal('${garden.id}'); closeModal('preview-modal');">Edit Data Kebun</button><button type="button" class="cancel-btn" onclick="closeModal('preview-modal')">Tutup</button></div>`;
     document.getElementById('preview-modal').classList.remove('is-note'); openModal('preview-modal');
}

function viewGardenRecords(gardenId, gardenTitle) { localStorage.setItem('gardenFilterId', gardenId); localStorage.setItem('gardenFilterTitle', gardenTitle); setListFilter('Semua'); setListFilterDate('Semua'); renderContent('Daftar Catatan'); }

function viewRecordAndOpenReminderForm(originalRecordId, reminderId) {
    const originalRecord = records.find(r => r.id === originalRecordId);
    const reminder = reminders.find(r => r.id === reminderId);
    if (!originalRecord || !reminder) { showCustomDialog('Error', 'Data catatan atau pengingat tidak ditemukan.'); if(reminder) { reminders = reminders.filter(r => r.id !== reminderId); saveReminders(); } renderContent('Dashboard'); return; }
    openFormModal('Pemupukan', originalRecord.plantName, originalRecord.gardenIdReference);
    pendingReminderId = reminderId;
    document.getElementById('record-id').value = ''; 
    document.getElementById('record-date').valueAsDate = new Date(); 
    // PREFILL PUPUK DARI CATATAN SEBELUMNYA
    document.getElementById('pupuk-dose').value = originalRecord.dose || '';
    document.getElementById('pupuk-quantity').value = originalRecord.quantity || '';
    document.getElementById('pupuk-notes').value = `Melanjutkan siklus pemupukan dari catatan tanggal ${originalRecord.date}.`;
    document.getElementById('pupuk-reminder-date').value = ''; 
    document.getElementById('pupuk-reminder-time').value = ''; 
    calculatePupukTotal();
    if (reminder.every) {
        const next = new Date();
        next.setDate(next.getDate() + reminder.every);
        document.getElementById('pupuk-reminder-date').value = next.toLocaleDateString('en-CA');
        document.getElementById('pupuk-reminder-time').value = new Date(reminder.dateDue).toTimeString().slice(0, 5);
        document.getElementById('pupuk-reminder-every').value = String(reminder.every);
    }
    closeModal('preview-modal');
    showCustomDialog('Catat Pemupukan', `Isi lalu simpan catatan ${originalRecord.plantName} untuk menyelesaikan pengingat ini.`);
    setTimeout(() => { document.getElementById('record-modal').querySelector('#record-modal-title').scrollIntoView({ behavior: 'smooth' }); }, 300);
}



async function initializeApp() {
    try {
        // 1. Inisialisasi Database IndexedDB
        await dbHelper.open();
        await dbHelper.migrateFromLocalStorage(); // Cek & pindahkan data lama jika ada
        
        // 2. Muat daftar user terdaftar global
        const users = await dbHelper.get('registeredUsers');
        if (users) {
            registeredUsers = users;
        } else {
            await saveRegisteredUsers(); // Simpan default jika kosong
        }

        // 3. Cek Status Login (Session)
        if (localStorage.getItem('isLoggedIn') === 'true' && localStorage.getItem('loggedInUsername')) {
            loggedInUsername = localStorage.getItem('loggedInUsername');
            loginScreen.style.display = 'none';
            loadingIndicator.style.display = 'flex'; 
            
            // Memberikan sedikit jeda agar loading indicator terlihat dan DB benar-benar siap
            setTimeout(async () => {
                // Ambil data user dari IndexedDB
                await loadUserData(loggedInUsername);
                
                // Set Nama di Header
                const capitalizedUser = loggedInUsername.charAt(0).toUpperCase() + loggedInUsername.slice(1);
                document.getElementById('header-username').textContent = `Halo, ${capitalizedUser}!`;
                
                // --- PENYEMPURNAAN VISUAL AVATAR ---
                // Pastikan avatar asinkron termuat dan header langsung ter-update
                await loadUserAvatar();
                if (typeof updateHeaderAvatar === 'function') {
                    await updateHeaderAvatar(); 
                }

                // Sembunyikan loading dan tampilkan App
                loadingIndicator.style.display = 'none';
                app.style.display = 'block';
                checkDarkMode();
                renderContent('Dashboard');
            }, 500); 

        } else { 
            // Jika tidak ada session, tampilkan layar login
            loginScreen.style.display = 'flex'; 
            loadingIndicator.style.display = 'none';
            checkDarkMode(); 
        }
    } catch (err) {
        console.error("Critical Error:", err);
        alert("Gagal menginisialisasi database: " + err);
    }
}

const searchInputEl = document.getElementById('search-input');

if (searchInputEl) {
    searchInputEl.addEventListener('input', function(e) {
        // 1. Ambil apa yang sedang aktif (Dashboard, Kebun, Catatan, dll)
        // 2. Panggil fungsi render ulang untuk halaman tersebut
        
        switch (currentRecordType) {
            case 'Dashboard':
                renderDashboard();
                break;
            case 'Daftar Kebun':
                renderGardenList();
                break;
            case 'Daftar Pupuk':
                renderFertilizerList();
                break;
            case 'Daftar Racun':
                renderPoisonList();
                break;
            case 'Daftar Catatan':
                renderRecordList();
                break;
            case 'Galeri Tanaman':
                renderGallery();
                break;
            default:
                // Jika di tab lain atau setting, mungkin tidak perlu search
                break;
        }
    });
    
    // Opsional: Tombol "X" (Clear) di input search bawaan browser
    // agar list kembali normal saat dikosongkan
    searchInputEl.addEventListener('search', function(e) {
        if (!this.value) {
            searchInputEl.dispatchEvent(new Event('input'));
        }
    });
}
/* ========================== END FITUR: NAVIGASI & GALERI ========================== */


/* ============================================================
 * FITUR: PETA — CORE
 * SOURCE: 19-map-core.js
 * ============================================================ */

// Render map list
function mapEscape(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function renderMapList() {
    const box = document.getElementById('map-list-container');
    box.innerHTML = '';
    if (maps.length === 0) {
        box.innerHTML = '<p style="text-align:center; color:var(--secondary-text-color); padding:12px;">Belum ada peta. Buat peta baru.</p>';
        return;
    }
    maps.forEach(m => {
        const treeCount = (m.trees || []).length;
        const textCount = (m.texts || []).length;
        const div = document.createElement('div');
        div.className = 'record-card map-card';
        div.innerHTML = `<div class="map-card-info"><h3 style="margin:0;">🗺️ ${mapEscape(m.title)}</h3>
                            <p style="margin:4px 0 0; color:var(--secondary-text-color); font-size:13px;">Kebun: ${mapEscape(m.gardenTitle)}</p>
                            <p style="margin:2px 0 0; color:var(--secondary-text-color); font-size:12px;">🌳 ${treeCount} pohon · ✎ ${textCount} teks</p></div>
                         <div class="map-card-actions">
                            <button class="primary-action" onclick="openMap('${mapEscape(m.id)}')">Buka</button>
                            <button class="secondary-action" onclick="editMap('${mapEscape(m.id)}')">Edit</button>
                            <button class="secondary-action" onclick="duplicateMap('${mapEscape(m.id)}')">Salin</button>
                            <button class="danger-btn" onclick="deleteMap('${mapEscape(m.id)}')">Hapus</button>
                         </div>`;
        box.appendChild(div);
    });
}

// Open map form (modal-like inline)

async function openMapForm(mapId) {
    // Full-sheet modal form for creating/editing a map
    const editing = !!mapId;
    let mapObj = null;
    if (editing) mapObj = maps.find(x=>x.id===mapId) || null;
    // build garden options
    if (gardens.length === 0) {
        // show custom dialog to inform user
        showCustomDialog('Tidak Ada Kebun', 'Belum ada kebun. Tambah kebun dulu di menu Kebun.', null, 'OK');
        return;
    }
    const options = gardens.map(g=>`<option value="${mapEscape(g.id)}"${editing && mapObj && mapObj.gardenId === g.id ? ' selected' : ''}>${mapEscape(g.title)}</option>`).join('');
    const fields = `
        <div class="form-group"><label>Judul Peta</label><input id="sheet-map-title" placeholder="Contoh: Peta Kebun Belakang" value="${editing ? mapEscape(mapObj.title||'') : ''}"></div>
        <div class="form-group"><label>Pilih Kebun</label><select id="sheet-map-garden">${options}</select></div>
        <div class="form-group"><label>Catatan (opsional)</label><textarea id="sheet-map-desc" rows="3">${editing ? mapEscape(mapObj.desc||'') : ''}</textarea></div>
    `;
    const res = await showInputSheet(editing ? 'Ubah Peta' : 'Tambah Peta', fields);
    if (!res) return; // cancelled
    const title = res['sheet-map-title'] && res['sheet-map-title'].trim();
    const gardenId = res['sheet-map-garden'];
    const desc = res['sheet-map-desc'] || '';
    if (!title) { showToast('Nama peta tidak boleh kosong'); return; }
    const garden = gardens.find(g=>g.id===gardenId);
    if (!garden) { showToast('Kebun tidak valid'); return; }
    if (editing) {
        mapObj.title = title;
        mapObj.gardenId = garden.id;
        mapObj.gardenTitle = garden.title;
        mapObj.desc = desc;
    } else {
        const newMap = { id: Date.now().toString(), title, gardenId: garden.id, gardenTitle: garden.title, desc, trees: [] };
        maps.unshift(newMap);
    }
    saveMaps();
    renderMapList();
}


// Open a map for viewing/editing
activeMap = null;
mapScale = 1;
mapTranslate = {x:0,y:0};
isPanning = false;
panStart = {x:0,y:0};
// Buka Peta
// VERSI STABIL: Menghindari peta kosong saat baru login
async function openMap(mapId) {
    // 1. Cek paksa: Jika data maps di RAM kosong, ambil ulang dari database (IndexedDB)
    if (maps.length === 0 && loggedInUsername) {
        showToast("Sinkronisasi peta...");
        await loadUserData(loggedInUsername);
    }

    const m = maps.find(x => x.id === mapId);
    
    // 2. Validasi: Jika data benar-benar tidak ditemukan
    if (!m) {
        showCustomDialog("Gagal Membuka", "Data peta tidak ditemukan. Coba refresh halaman.");
        return;
    }

    activeMap = m;

    // Persiapan UI Kanvas
    document.getElementById('map-menu-container').style.display = 'none';
    document.getElementById('map-canvas-area').style.display = 'block';
    document.body.classList.add('editor-active');
    
    mapScale = 1; 
    mapTranslate = {x: 0, y: 0};
    
    const mapViewport = document.getElementById('map-viewport');
    const mapInner = document.getElementById('map-inner');

    // Reset transformasi kanvas
    mapViewport.style.transform = `translate(${mapTranslate.x}px, ${mapTranslate.y}px) scale(${mapScale})`;
    
    // 3. Render isi pohon dari data database
    mapInner.innerHTML = '';
    if (activeMap.trees) {
        activeMap.trees.forEach(t => renderTreeElement(t));
    }
    
    // Gulir otomatis ke area kanvas
    document.getElementById('map-canvas-area').scrollIntoView({ behavior: 'smooth' });
    
    // Bersihkan sisa notif loading jika ada
    document.querySelectorAll('.app-toast').forEach(t => t.remove());
if (activeMap && activeMap.texts) {
    activeMap.texts.forEach(txt => renderTextElement(txt));
}

}

// Tutup Peta
function closeMapView() {
    activeMap = null;
    document.getElementById('map-canvas-area').style.display = 'none';
    document.body.classList.remove('editor-active');

    // PERBAIKAN: Tampilkan kembali menu utama
    document.getElementById('map-menu-container').style.display = 'block';
    
    // Pastikan list dirender ulang jika perlu
    renderMapList();
    cancelMultiSelect();
}

// Edit map metadata
function editMap(mapId) {
    openMapForm(mapId);
}

// Delete map

async function deleteMap(mapId) {
    const ok = await showConfirmSheet('Hapus Peta', 'Hapus peta ini?');
    if (!ok) return;
    maps = maps.filter(m=>m.id!==mapId);
    saveMaps();
    renderMapList();
}


// Add tree prompt

async function addTreeNotePrompt(treeId) {
    const today = new Date().toISOString().split('T')[0];
    const fields = `
        <div class="form-group">
            <label>Tanggal</label>
            <input type="date" id="sheet-note-date" value="${today}">
        </div>
        <div class="form-group">
            <label>Isi Catatan</label>
            <textarea id="sheet-note-title" rows="5" placeholder="Ketik catatan di sini..."></textarea>
        </div>
    `;
    
    const res = await showInputSheet('Tambah Catatan Pohon', fields);
    if (!res) return; // Dibatalkan

    const date = res['sheet-note-date'];
    const title = res['sheet-note-title'] && res['sheet-note-title'].trim();

    if (!title) { showToast('Isi catatan tidak boleh kosong!'); return; }

    const t = activeMap.trees.find(x => x.id === treeId);
    if (t) {
        if (!t.treeNotes) t.treeNotes = [];
        t.treeNotes.push({
            id: 'tn_' + Date.now(),
            date: date,
            title: title
        });
        saveMaps();
        showToast("Catatan berhasil ditambahkan ✅");
        openTreeDetail(treeId); // Langsung refresh UI modal detail pohon
    }
}

async function addTreePrompt() {
    if (!activeMap) { showCustomDialog('Error', 'Buka peta dulu.'); return; }
    
    // Set default tanggal ke hari ini
    const today = new Date().toISOString().split('T')[0];

    const fields = `
        <div class="form-group">
            <label>Nama Pohon</label>
            <input id="sheet-tree-name" placeholder="Contoh: Durian Musang King">
        </div>
        <div class="form-group">
            <label>Tanggal Tanam</label>
            <input type="date" id="sheet-tree-date" value="${today}">
        </div>
        <div class="form-group">
            <label>Deskripsi (opsional)</label>
            <textarea id="sheet-tree-desc" rows="3"></textarea>
        </div>
    `;

    const res = await showInputSheet('Tambah Pohon', fields);
    if (!res) return;

    const name = res['sheet-tree-name'] && res['sheet-tree-name'].trim();
    const datePlanted = res['sheet-tree-date']; // Ambil tanggal
    const desc = res['sheet-tree-desc'] || '';

    if (!name) { showNotify('Nama pohon tidak boleh kosong'); return; }

    const mapInner = document.getElementById('map-inner');
    const rect = mapInner.getBoundingClientRect();
    
    // Random posisi agak ke tengah
    const x = Math.max(50, rect.width/2 + (Math.random()*100-50));
    const y = Math.max(50, rect.height/2 + (Math.random()*100-50));

    // Masukkan datePlanted ke object tree
    const tree = { 
        id: Date.now().toString(), 
        x, y, name, desc, 
        datePlanted: datePlanted, 
        photos: [] 
    };

    activeMap.trees.push(tree);
    saveMaps();
    renderTreeElement(tree);
    showNotify('Pohon berhasil ditanam 🌱');
}


// Render a tree DOM element
function renderTreeElement(tree) {
    const mapInner = document.getElementById('map-inner');
    const el = document.createElement('div');
    el.className = 'map-tree';
    el.dataset.id = tree.id;
    if(tree.groupId) el.dataset.group = tree.groupId;
    el.style.position = 'absolute';
    el.style.left = tree.x + 'px';
    el.style.top = tree.y + 'px';
    el.style.width = '48px';
    el.style.height = '48px';
    el.style.borderRadius = '50%';
    el.style.background = tree.isLocked ? 'rgba(142,142,147,0.95)' : 'rgba(52,199,89,0.95)';
    el.style.display = 'flex';
    el.style.alignItems = 'center';
    el.style.justifyContent = 'center';
    el.style.color = '#fff';
    el.style.cursor = tree.isLocked ? 'default' : 'grab';
    el.style.userSelect = 'none';
    el.style.boxShadow = '0 4px 10px rgba(0,0,0,0.2)';
    el.style.transition = 'transform 0.2s';
    el.innerHTML = tree.isLocked ? '🔒' : (tree.groupId ? '🌳' : '🌳');

    const label = document.createElement('div');
    label.className = 'tree-label';
    label.textContent = tree.name || '';
    label.style.position = 'absolute';
    label.style.top = '52px';
    label.style.left = '50%';
    label.style.transform = 'translateX(-50%)';
    label.style.fontSize = '12px';
    label.style.color = '#fff';
    el.appendChild(label);

    el.addEventListener('click', (ev) => { 
        ev.stopPropagation(); 
        if (typeof isMultiSelectMode !== 'undefined' && isMultiSelectMode) {
            handleTreeClick(tree.id, el);
        } else {
            openTreeDetail(tree.id); 
        }
    });

    el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        openTreeActionMenu(tree, el);
    });

    let dragging = false, start = {x:0,y:0};
    let groupElements = [];

    el.addEventListener('pointerdown', (e) => {
        if (tree.isLocked || (typeof isMultiSelectMode !== 'undefined' && isMultiSelectMode)) return; 
        e.stopPropagation();
        dragging = true;
        el.setPointerCapture(e.pointerId);
        start = {x:e.clientX, y:e.clientY};
        
        groupElements = [];
        if (tree.groupId) {
            const members = document.querySelectorAll(`.map-tree[data-group="${tree.groupId}"]`);
            members.forEach(m => {
                groupElements.push({
                    el: m,
                    origX: parseFloat(m.style.left),
                    origY: parseFloat(m.style.top)
                });
            });
        } else {
            groupElements.push({
                el: el,
                origX: parseFloat(el.style.left),
                origY: parseFloat(el.style.top)
            });
        }
    });

    el.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = (e.clientX - start.x) / (typeof mapScale !== 'undefined' ? mapScale : 1);
        const dy = (e.clientY - start.y) / (typeof mapScale !== 'undefined' ? mapScale : 1);
        
        groupElements.forEach(item => {
            item.el.style.left = (item.origX + dx) + 'px';
            item.el.style.top = (item.origY + dy) + 'px';
        });
    });

    el.addEventListener('pointerup', (e) => {
        if (!dragging) return;
        dragging = false;
        el.releasePointerCapture(e.pointerId);
        groupElements.forEach(item => {
            const t = activeMap.trees.find(x => x.id === item.el.dataset.id);
            if (t) {
                t.x = parseFloat(item.el.style.left);
                t.y = parseFloat(item.el.style.top);
            }
        });
        saveMaps();
    });

    mapInner.appendChild(el);
}


// Open tree detail modal
function openTreeDetail(treeId) {
    const t = activeMap.trees.find(x => x.id === treeId);
    if (!t) return;

    // Pastikan array untuk foto dan catatan teks sudah ada
    if (!t.photoNotes) t.photoNotes = [];
    if (!t.treeNotes) t.treeNotes = []; // Inisialisasi properti baru untuk catatan

    // Hitung Umur
    const ageString = getTreeAgeString(t.datePlanted);
    
    // Format Tanggal Tampilan
    let dateDisplay = '-';
    if(t.datePlanted) {
        const d = new Date(t.datePlanted);
        dateDisplay = d.toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'});
    }

    // Render HTML Galeri Foto (Bawaan aslinya)
    const photosHtml = (t.photos || [])
        .map((p, i) => `
            <div style="margin-bottom:15px; background:rgba(255,255,255,0.05); padding:10px; border-radius:12px; border:1px solid rgba(255,255,255,0.1);">
                <div style="display:flex; gap:10px; align-items:flex-start; margin-bottom:8px;">
                    <img src="${p}" style="width:70px; height:70px; object-fit:cover; border-radius:8px; cursor:zoom-in;" onclick="showImageLightbox('${p}')">
                    <div style="flex:1;">
                        <div style="font-weight:600; font-size:13px; margin-bottom:4px; opacity:0.7;">Catatan Foto ${i + 1}:</div>
                        <textarea 
                            oninput="updatePhotoNote('${t.id}', ${i}, this.value)" 
                            placeholder="Tulis keterangan foto..." 
                            style="width:100%; background:rgba(0,0,0,0.2); color:#fff; border:1px solid rgba(255,255,255,0.1); border-radius:6px; padding:6px; font-size:12px; resize:none; font-family:inherit;"
                        >${t.photoNotes[i] || ''}</textarea>
                    </div>
                </div>
                <div style="display:flex; gap:5px;">
                    <button class="primary-action" style="flex:1; padding:5px; font-size:11px; background:#34C759;" onclick="handleShareImage('${p}', 'Pohon_${t.name}')">📤 Share ke Drive</button>
                    <button class="danger-btn" style="flex:1; padding:5px; font-size:11px; opacity:0.8;" onclick="removeTreePhoto('${t.id}', ${i})">🗑️ Hapus</button>
                </div>
            </div>
        `)
        .join('') || '<p style="color:var(--secondary-text-color); font-size:13px; font-style:italic; text-align:center;">Belum ada foto.</p>';

    // --- RENDER HTML CATATAN TEKS (BARU) ---
    // Mengurutkan agar catatan terbaru ada di atas
    const sortedNotes = [...t.treeNotes].sort((a, b) => new Date(b.date) - new Date(a.date));
    const treeNotesHtml = (sortedNotes.length > 0)
        ? sortedNotes.map(n => `
            <div style="margin-bottom:8px; background:rgba(0,0,0,0.15); padding:10px; border-radius:10px; border:1px solid rgba(255,255,255,0.05); display:flex; justify-content:space-between; align-items:center;">
                <div style="flex:1; cursor:pointer;" onclick="viewTreeNoteDetail('${t.id}', '${n.id}')">
                    <div style="font-size:11px; color:var(--primary-color); margin-bottom:4px; font-weight:bold;">📅 ${n.date}</div>
                    <div style="font-size:14px; color:var(--text-color); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:180px;">${n.title}</div>
                </div>
                <div style="display:flex; gap:8px; margin-left:10px;">
                    <button onclick="editTreeNote('${t.id}', '${n.id}')" style="background:var(--secondary-bg); border:1px solid var(--border-color); color:var(--primary-color); border-radius:6px; padding:6px 8px; font-size:14px; cursor:pointer;">✏️</button>
                    <button onclick="deleteTreeNote('${t.id}', '${n.id}')" style="background:var(--secondary-bg); border:1px solid var(--border-color); color:#ff3b30; border-radius:6px; padding:6px 8px; font-size:14px; cursor:pointer;">🗑️</button>
                </div>
            </div>
        `).join('')
        : '<p style="color:var(--secondary-text-color); font-size:13px; font-style:italic; text-align:center;">Belum ada catatan.</p>';

    // Susun HTML Keseluruhan Modal
    const html = `
        <div style="margin-bottom:15px;">
            <h3 style="margin:0 0 5px 0; font-size:22px;">${t.name}</h3>
            <p style="color:var(--secondary-text-color); margin:0; font-size:14px;">${t.desc || 'Tidak ada deskripsi'}</p>
        </div>

        <div style="
            background: linear-gradient(135deg, rgba(52, 199, 89, 0.1) 0%, rgba(52, 199, 89, 0.05) 100%);
            border: 1px solid rgba(52, 199, 89, 0.3);
            border-radius: 12px;
            padding: 12px;
            margin-bottom: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
        ">
            <div>
                <div style="font-size:12px; color:var(--secondary-text-color); margin-bottom:2px;">📅 Tanggal Tanam</div>
                <div style="font-weight:600; font-size:14px;"> ${dateDisplay}</div>
            </div>
            <div style="text-align:right;">
                <div style="font-size:12px; color:var(--secondary-text-color); margin-bottom:2px;">Umur Pohon</div>
                <div style="font-weight:800; font-size:16px; color:var(--accent-green);">🌱 ${ageString}</div>
            </div>
        </div>

        <div style="margin-top:8px; margin-bottom:20px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                <h4 style="margin:0; font-size:15px;">📝 Catatan Pohon</h4>
                <button onclick="addTreeNotePrompt('${t.id}')" style="padding:6px 12px; font-size:12px; font-weight:bold; background:var(--primary-color); color:white; border:none; border-radius:12px; cursor:pointer;">➕ Tambah</button>
            </div>
            <div style="max-height:160px; overflow-y:auto; padding-right:5px; border-radius:8px;">
                ${treeNotesHtml}
            </div>
        </div>

        <div style="margin-top:15px; border-top:1px solid var(--border-color); padding-top:15px;">
            <h4 style="margin:0 0 10px 0; font-size:15px;">🖼️ Galeri Foto</h4>
            <div style="max-height:200px; overflow-y:auto; padding-right:5px;">
                ${photosHtml}
            </div>
        </div>

        <div style="margin-top:15px; border-top:1px solid var(--border-color); padding-top:15px;">
            <input type="file" id="tree-photo-file" accept="image/*" style="display:none;" onchange="saveTreePhotoPrompt('${t.id}')">
            <button class="save-btn" onclick="document.getElementById('tree-photo-file').click()" style="width:100%; margin-bottom:10px; background:var(--primary-color);">
                📸 Tambah Foto Baru
            </button>
            <div style="text-align:center; font-size:11px; color:var(--secondary-text-color); opacity:0.7; line-height:1.4;">
                Klik foto untuk Zoom • Keterangan tersimpan otomatis<br>
                <span style="color:#ff3b30;">Tahan Icon Pohon di Map untuk Mengedit/Menghapus Pohon</span>
            </div>
        </div>
    `;

    showCustomDialog('Detail Pohon', html, null, null);
}

function viewTreeNoteDetail(treeId, noteId) {
    const t = activeMap.trees.find(x => x.id === treeId);
    if (!t || !t.treeNotes) return;
    const note = t.treeNotes.find(n => n.id === noteId);
    if (!note) return;

    // Menggunakan showCustomAlert milik Anda untuk menampilkan detail popup
    showCustomAlert(note.title, '📅 Catatan: ' + note.date);
}

async function editTreeNote(treeId, noteId) {
    const t = activeMap.trees.find(x => x.id === treeId);
    if (!t || !t.treeNotes) return;
    const note = t.treeNotes.find(n => n.id === noteId);
    if (!note) return;

    const fields = `
        <div class="form-group">
            <label>Tanggal</label>
            <input type="date" id="sheet-note-date" value="${note.date}">
        </div>
        <div class="form-group">
            <label>Isi Catatan</label>
            <textarea id="sheet-note-title" rows="5">${note.title}</textarea>
        </div>
    `;
    
    const res = await showInputSheet('Edit Catatan Pohon', fields);
    if (!res) return; // Dibatalkan

    const date = res['sheet-note-date'];
    const title = res['sheet-note-title'] && res['sheet-note-title'].trim();

    if (!title) { showToast('Isi catatan tidak boleh kosong!'); return; }

    note.date = date;
    note.title = title;
    saveMaps();
    showToast("Catatan diperbarui ✏️");
    openTreeDetail(treeId); // Refresh UI
}

// 5. FUNGSI HAPUS CATATAN
function deleteTreeNote(treeId, noteId) {
    showConfirmSheet("Hapus Catatan", "Yakin ingin menghapus catatan ini secara permanen?").then(confirmed => {
        if (!confirmed) return;
        const t = activeMap.trees.find(x => x.id === treeId);
        if (t && t.treeNotes) {
            t.treeNotes = t.treeNotes.filter(n => n.id !== noteId);
            saveMaps();
            showToast("Catatan dihapus 🗑️");
            openTreeDetail(treeId); // Refresh UI
        }
    });
}

// FUNGSI PENTING: Supaya pas ngetik langsung simpan ke data
function updatePhotoNote(treeId, photoIndex, value) {
    const t = activeMap.trees.find(x => x.id === treeId);
    if (t) {
        if (!t.photoNotes) t.photoNotes = [];
        t.photoNotes[photoIndex] = value;
        saveMaps(); // Simpan ke localstorage/DB lu
    }
}


// Save photo from file input (reads as data URL)
function saveTreePhotoPrompt(treeId) {
    const fileInput = document.getElementById('tree-photo-file');
    const file = fileInput.files[0];

    // Validasi jika file belum dipilih
    if (!file) {
        // Coba tutup dialog detail pohon dulu (supaya alert kelihatan)
        const treeDialog = document.getElementById('custom-dialog');
        if (treeDialog) {
            treeDialog.classList.remove('active');
            treeDialog.style.display = 'none';
        }
        
        // Tampilkan alert
        setTimeout(() => {
            showCustomAlert('Pilih file gambar terlebih dahulu.', 'Foto Kosong');
        }, 100);
        return;
    }

    // Proses Simpan Foto
    const reader = new FileReader();
    reader.onload = (e) => {
        const dataUrl = e.target.result;
        const t = activeMap.trees.find(x => x.id === treeId);
        
        if (t) {
            t.photos = t.photos || [];
            t.photos.push(dataUrl);
            saveMaps();

            // 1. Tutup Dialog Detail Pohon
            closeModal('custom-dialog');

            // 2. Tampilkan Dialog Berhasil (Delay dikit biar smooth)
            setTimeout(() => {
                showCustomDialog(
                    'Berhasil Upload', 
                    'Foto pohon berhasil ditambahkan ke galeri.',
                    // Callback (Opsional): Buka lagi detail pohon setelah klik OK
                    () => { 
                        closeModal('custom-dialog');
                        setTimeout(() => openTreeDetail(treeId), 300); 
                    },
                    'Lihat Pohon'
                );
            }, 300);
        }
    };
    reader.readAsDataURL(file);
}


// Remove photo
function removeTreePhoto(treeId, index) {
    const t = activeMap.trees.find(x => x.id === treeId);
    if (!t) return;

    showConfirmDialog("Hapus Foto", "Yakin ingin menghapus foto ini?", () => {
        t.photos.splice(index, 1);
        saveMaps();
        setTimeout(() => { openTreeDetail(treeId); }, 50);
        setTimeout(() => {
    showCustomDialog("Berhasil", "Foto telah dihapus.", null, null);
       }, 300);
    });
}

// Zoom map (simple scale)
function zoomMap(factor) {
    mapScale = Math.max(0.3, Math.min(3, mapScale * factor));
    const mapViewport = document.getElementById('map-viewport');
    mapViewport.style.transform = `translate(${mapTranslate.x}px, ${mapTranslate.y}px) scale(${mapScale})`;
}

// Panning the viewport (pointer events on map-canvas-area)
// Panning the viewport (pointer events on map-canvas-area) - OPTIMIZED
const mapCanvasArea = document.getElementById('map-canvas-area');
let panRAF = null; // Variabel untuk requestAnimationFrame

if (mapCanvasArea) {
    mapCanvasArea.addEventListener('pointerdown', (e)=>{
        if(!activeMap) return;
        isPanning = true;
        panStart = {x: e.clientX, y: e.clientY, tx: mapTranslate.x, ty: mapTranslate.y};
    });
    
    window.addEventListener('pointermove', (e)=>{
        if(!isPanning) return;
        e.preventDefault(); // Mencegah scrolling bawaan browser di HP
        
        // Batalkan frame sebelumnya kalau belum selesai render
        if (panRAF) cancelAnimationFrame(panRAF);
        
        // Render di frame berikutnya biar mulus 60fps
        panRAF = requestAnimationFrame(() => {
            mapTranslate.x = panStart.tx + (e.clientX - panStart.x);
            mapTranslate.y = panStart.ty + (e.clientY - panStart.y);
            const mapViewport = document.getElementById('map-viewport');
            if(mapViewport) mapViewport.style.transform = `translate(${mapTranslate.x}px, ${mapTranslate.y}px) scale(${mapScale})`;
        });
    }, { passive: false }); // Passive false wajib biar preventDefault jalan
    
    window.addEventListener('pointerup', (e)=>{
        if(isPanning) {
            isPanning = false;
            if(panRAF) cancelAnimationFrame(panRAF);
        }
    });
}

/* ========================== END FITUR: PETA — CORE ========================== */


/* ============================================================
 * FITUR: PETA — PROFIL
 * SOURCE: 20-map-profile.js
 * ============================================================ */

// Hook renderContent to show map view
(function hookPetaInRender() {
    const originalRenderContent = window.renderContent;
    window.renderContent = function(type) {
        // call original for known types
        originalRenderContent(type);
        if (type === 'Peta') {
            // hide other views
            ['dashboard-content', 'garden-list', 'fertilizer-list', 'record-list', 'gallery-view', 'settings-view'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            });
            document.getElementById('map-view').style.display = 'block';
            document.getElementById('map-list-container').style.display = 'block';
            document.getElementById('map-canvas-area').style.display = 'none';
            renderMapList();
        } else {
            // when leaving Peta, ensure map area hidden
            const mv = document.getElementById('map-view');
            if (mv) mv.style.display = 'none';
        }
    };
})();


// --- Full-sheet modal helpers (async) ---
function showSheet(optionsHtml, initialValues) {
    return new Promise((resolve, reject) => {
        const modal = document.getElementById('sheet-modal');
        const inner = document.getElementById('sheet-inner');
        inner.innerHTML = optionsHtml + `
            <div style="display:flex; gap:8px; margin-top:12px;">
                <button class="cancel-btn" id="sheet-cancel">Batal</button>
                <button class="save-btn" id="sheet-save">Simpan</button>
            </div>`;
        modal.style.display = 'flex';
        setTimeout(()=> modal.classList.add('active'), 10);

        function close(result) {
            modal.classList.remove('active');
            setTimeout(()=>{ modal.style.display='none'; inner.innerHTML=''; resolve(result); }, 250);
        }

        document.getElementById('sheet-cancel').onclick = ()=> close(null);
        document.getElementById('sheet-save').onclick = ()=> {
            // collect inputs
            const inputs = inner.querySelectorAll('input, textarea, select');
            const data = {};
            inputs.forEach(i=>{
                if(i.type==='checkbox') data[i.id]=i.checked;
                else data[i.id]=i.value;
            });
            close(data);
        };
    });
}

function showConfirmSheet(title, message) {
    return new Promise((resolve)=>{
        const html = `<h3 style="margin-top:0;">${title}</h3><p style="color:var(--secondary-text-color)">${message}</p>`;
        showSheet(html).then(res => {
            // res null => cancel, otherwise confirmed (no data needed)
            resolve(Boolean(res));
        });
    });
}

function showInputSheet(title, fieldsHtml) {
    return showSheet(`<h3 style="margin-top:0;">${title}</h3>` + fieldsHtml);
}



/* ===== ORIGINAL SCRIPT BLOCK 2 ===== */
if ('serviceWorker' in navigator) { window.addEventListener('load', function() { navigator.serviceWorker.register('sw.js'); }); }



/* ===== ORIGINAL SCRIPT BLOCK 3 ===== */

window.openAvatarMenu = async function() {
    const menu = document.getElementById("avatarMenu");
    const backdrop = document.getElementById('avatarBackdrop');
    
    // Munculkan UI Menu
    if(menu) { menu.style.bottom = "0"; }
    if(backdrop) { backdrop.style.display = 'block'; }
    
    // REFRESH DATA: Paksa ambil foto terbaru dari IndexedDB untuk preview tengah
    if (typeof updateAvatarMenuPreview === 'function') {
        await updateAvatarMenuPreview();
    }
};

function closeAvatarMenu() {
    const menu = document.getElementById("avatarMenu");
    const backdrop = document.getElementById('avatarBackdrop');
    
    // 1. Sembunyikan Menu (Geser ke bawah)
    if (menu) { 
        menu.style.bottom = "-110vh"; 
    }
    
    // 2. Sembunyikan Backdrop Gelap
    if (backdrop) { 
        backdrop.style.display = 'none'; 
    }
}

function openAvatarPicker(){
    document.getElementById("avatarFile").click();
}
function previewAvatar(){
    const stored = localStorage.getItem(`avatar_${loggedInUsername}`);
    if(!stored){ alert("Belum ada foto profil"); return; }
    const w = window.open(); w.document.write(`<img src="${stored}" style="width:100%;height:auto;">`);
}
async function deleteAvatar() {
    const key = `avatar_${loggedInUsername}`;
    const stored = await dbHelper.get(key);

    if (!stored) {
        showCustomDialog('Tidak Ada Foto Profil', 'Silahkan tambah dulu foto profil Anda.', null, null);
        return;
    }

    showConfirmDialog("Hapus Foto Profil", "Yakin ingin menghapus foto profil?", async () => {
        // 1. Hapus dari Database
        await dbHelper.delete(key);
        
        // 2. Refresh visual header & menu preview secara instan
        if (typeof updateHeaderAvatar === 'function') {
            await updateHeaderAvatar(); 
        }
        if (typeof updateAvatarMenuPreview === 'function') {
            await updateAvatarMenuPreview();
        }
        
        closeAvatarMenu();
        setTimeout(() => {
            showCustomDialog('Berhasil', 'Foto profil berhasil dihapus.', null, null);
        }, 500);
    });
}


async function loadUserAvatar() {
    const avatarDiv = document.getElementById("profileAvatar");
    const username = loggedInUsername || "User";
    // Ambil dari IndexedDB
    const stored = await dbHelper.get(`avatar_${username}`);
    if (stored) {
        avatarDiv.innerHTML = `<img src="${stored}" style="width:100%;height:100%;object-fit:cover;">`;
        return;
    }
    const initial = username.charAt(0).toUpperCase();
    avatarDiv.textContent = initial;
    avatarDiv.innerHTML = initial; // Reset text
    avatarDiv.style.backgroundImage = 'none';
}

async function saveUserAvatar(file) {
    const reader = new FileReader();
    reader.onload = async function(e) {
        const base64 = e.target.result;
        // Simpan ke IndexedDB
        await dbHelper.set(`avatar_${loggedInUsername}`, base64);
        loadUserAvatar();
        closeAvatarMenu();
        showNotify("Foto profil diperbarui");
    };
    reader.readAsDataURL(file);
}



/* ===== ORIGINAL SCRIPT BLOCK 4 ===== */

function showNotify(msg){
 let n=document.createElement('div');
 n.style.position='fixed'; n.style.top='20px'; n.style.left='50%';
 n.style.transform='translateX(-50%)';
 n.style.background='rgba(0,0,0,0.8)';
 n.style.color='#fff'; n.style.padding='12px 18px';
 n.style.borderRadius='14px'; n.style.zIndex='99999';
 n.style.backdropFilter='blur(10px)';
 n.innerText=msg;
 document.body.appendChild(n);
 setTimeout(()=>{n.style.opacity='0';}, 1800);
 setTimeout(()=>{n.remove();}, 2300);
}
const _saveUserAvatar = saveUserAvatar;
saveUserAvatar = function(f){ _saveUserAvatar(f); showNotify("Foto profil diperbarui"); };


/* ===== ORIGINAL SCRIPT BLOCK 5 ===== */

const _openAvatarMenu = openAvatarMenu;
openAvatarMenu = function(){
 _openAvatarMenu();
 document.getElementById('avatarBackdrop').style.display='block';
};
const _closeAvatarMenu = closeAvatarMenu;
closeAvatarMenu = function(){
 _closeAvatarMenu();
 document.getElementById('avatarBackdrop').style.display='none';
};


/* ===== ORIGINAL SCRIPT BLOCK 6 ===== */

async function previewAvatar(){
    const stored = await dbHelper.get(`avatar_${loggedInUsername}`);
    if(!stored){ showCustomDialog('Tidak Ada Foto Profil', 'Silahkan Tambah Dulu Foto Profil Anda.'); return; }
    document.getElementById("avatarPreviewImg").src = stored;
    document.getElementById("avatarPreviewModal").style.display = "flex";
}


/* ===== ORIGINAL SCRIPT BLOCK 7 ===== */

// HANYA GUNAKAN YANG INI
// Gunakan yang ini agar sinkron dengan IndexedDB
async function updateAvatarMenuPreview() {
    if (!loggedInUsername || !dbHelper.db) return;

    const key = `avatar_${loggedInUsername}`;
    const img = document.getElementById("avatarMenuPreviewImg");
    if (!img) return;

    try {
        // AMBIL DARI INDEXEDDB (Bukan LocalStorage)
        const stored = await dbHelper.get(key);
        
        if (stored) {
            img.src = stored; // Tampilkan foto asli jika ada
        } else {
            // Jika kosong, baru buat inisial pake rumus di atas
            img.src = generateAvatarPlaceholder(loggedInUsername);
        }
    } catch (e) {
        console.error("Gagal load preview:", e);
    }
}

function generateAvatarPlaceholder(name) {
    const initials = (name && name.length > 0) ? name.charAt(0).toUpperCase() : "?";
    const canvas = document.createElement("canvas");
    const size = 240;
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext("2d");

    const pastel = ["#A5C9FF", "#FFB3C6", "#C6FFDD", "#FFD6A5", "#B5EAD7", "#FFDFBA", "#D7B5FF", "#B5FFF6"];
    const bg = pastel[Math.floor(Math.random() * pastel.length)];

    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(size/2, size/2, size/2, 0, Math.PI*2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 100px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, size/2, size/2 + 8);

    return canvas.toDataURL("image/png");
}

window.updateAvatarMenuPreview = async function() {
    if (!loggedInUsername || !dbHelper.db) return;

    const key = `avatar_${loggedInUsername}`;
    const img = document.getElementById("avatarMenuPreviewImg");
    if (!img) return;

    try {
        const stored = await dbHelper.get(key);
        
        if (stored) {
            img.src = stored;
        } else {
            img.src = generateAvatarPlaceholder(loggedInUsername);
        }
    } catch (e) {
        console.error("Gagal memuat pratinjau avatar dari database:", e);
        img.src = generateAvatarPlaceholder(loggedInUsername);
    }
};

// Override updateHeaderAvatar if exists
window.updateHeaderAvatar = async function() {
    if (!loggedInUsername || !dbHelper.db) return;
    const key = `avatar_${loggedInUsername}`;
    const el = document.getElementById("profileAvatar");
    if (!el) return;

    try {
        const stored = await dbHelper.get(key);
        
        if (stored) {
            // JIKA ADA FOTO
            el.style.backgroundImage = `url('${stored}')`;
            el.textContent = ""; // Hapus inisial teks
            el.style.backgroundColor = "transparent";
        } else {
            // JIKA FOTO DIHAPUS/KOSONG
            const placeholder = generateAvatarPlaceholder(loggedInUsername);
            el.style.backgroundImage = `url('${placeholder}')`;
            
            // --- INI PERBAIKAN TELITINYA ---
            el.textContent = ""; // WAJIB KOSONG! 
            // Karena huruf inisial sudah digambar di dalam gambar 'placeholder' (canvas)
            // Kalau nggak dikosongin, teks '1' lu bakal numpuk di atas gambar bulet.
        }
        
        el.style.backgroundSize = "cover";
        el.style.backgroundPosition = "center";
        el.style.backgroundRepeat = "no-repeat";

    } catch (e) {
        console.error("Gagal update header avatar:", e);
    }
};



/* ===== ORIGINAL SCRIPT BLOCK 8 ===== */


function deleteTree(treeId) {
    const t = activeMap.trees.find(x => x.id === treeId);
    if (!t) return;

    // Hapus dari data
    activeMap.trees = activeMap.trees.filter(x => x.id !== treeId);
    saveMaps();

    // Tutup dialog
    closeModal('custom-dialog');

    // Refresh map
    if (typeof renderMapTrees === 'function') renderMapTrees();
    else if (typeof renderActiveMap === 'function') renderActiveMap();

    showCustomDialog('Berhasil', 'Pohon telah dihapus.', null, null);
}

/* ========================== END FITUR: PETA — PROFIL ========================== */


/* ============================================================
 * FITUR: PETA — ACTIONS
 * SOURCE: 21-map-actions.js
 * ============================================================ */




/* ===== ORIGINAL SCRIPT BLOCK 9 ===== */


function closeAvatarPreview() {
    const modal = document.getElementById("avatarPreviewModal");
    if (modal) {
        modal.style.display = "none";
    }
}


/* ===== ORIGINAL SCRIPT BLOCK 10 ===== */

function openTreeActionMenu(tree, el){
    const old = document.getElementById('treeActionMenu');
    if(old) old.remove();
    const backdrop = document.createElement('div');
    backdrop.id="treeActionMenu";
    backdrop.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;background:rgba(0,0,0,0.45);backdrop-filter:blur(4px);display:flex;align-items:flex-end;justify-content:center;z-index:99999;";
    backdrop.addEventListener("click",()=>backdrop.remove());

    const box=document.createElement('div');
    box.style.cssText="width:92%;margin-bottom:20px;background:rgba(30,30,30,0.9);border-radius:18px;padding:12px;box-shadow:0 4px 20px rgba(0,0,0,0.5);animation:popupUp .25s ease;";

    const makeBtn=(t,c,a)=>{
        const b=document.createElement('div');
        b.innerText=t;
        b.style.cssText="padding:14px;margin:6px 0;text-align:center;background:"+c+";border-radius:12px;font-size:17px;font-weight:600;cursor:pointer;transition:0.15s;";
        b.onclick=()=>{a();backdrop.remove();};
        return b;
    };
    
    box.appendChild(makeBtn("✏️ Edit Data", "rgba(0,122,255,0.2)", () => {
    openEditTreeModal(tree, el);
}));

    
box.appendChild(makeBtn("🗑 Hapus Pohon","rgba(255,0,0,0.15)",()=>{
    activeMap.trees=activeMap.trees.filter(x=>x.id!==tree.id);
    saveMaps(); 
    el.remove();
    
    showToast('Pohon dihapus.');
    if(typeof closeTreeDetail === 'function') closeTreeDetail();
}));

box.appendChild(makeBtn(tree.isLocked ? "🔓 Buka Kunci" : "🔒 Kunci Posisi", "rgba(255,149,0,0.2)", () => {
    tree.isLocked = !tree.isLocked;
    saveMaps();

    el.remove(); 
    renderTreeElement(tree);
    showToast(tree.isLocked ? "Posisi dikunci" : "Kunci dibuka");
    backdrop.remove();
}));


    
    box.appendChild(makeBtn("❌ Tutup","rgba(255,255,255,0.1)",()=>{}));

    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
}



/* ===== ORIGINAL SCRIPT BLOCK 11 ===== */

function copyTree(treeId){
    const t=activeMap.trees.find(x=>x.id===treeId);
    if(!t) return;
    const copy={...t,id:Date.now().toString(),x:t.x+30,y:t.y+30,name:t.name+" (copy)"};
    activeMap.trees.push(copy);
    saveMaps();
    renderTreeElement(copy);
    showCustomDialog("Berhasil","Pohon berhasil disalin.",null,null);
}
function deleteTree(treeId){
    activeMap.trees=activeMap.trees.filter(x=>x.id!==treeId);
    saveMaps();
    closeModal('custom-dialog');
    if(typeof renderActiveMap==="function") renderActiveMap();
    else if(typeof renderMapTrees==="function") renderMapTrees();
    showCustomDialog("Berhasil","Pohon telah dihapus.",null,null);
}

/* ========================== END FITUR: PETA — ACTIONS ========================== */


/* ============================================================
 * FITUR: BOOTSTRAP / INISIALISASI APLIKASI
 * SOURCE: 23-bootstrap.js
 * ============================================================ */

/* ========================== FITUR: TEMA iOS 27 (HERO PENGATURAN, WARNA AKSEN, AKSI CEPAT) ========================== */

// Warna tint ikon kartu catatan berdasarkan jenis catatan
function recordTint(type) {
    const map = {
        'Perawatan': 'tint-green', 'Pemupukan': 'tint-orange', 'Panen': 'tint-yellow',
        'Penyemprotan': 'tint-purple', 'Notes': 'tint-blue', 'Pruning': 'tint-teal', 'Kastrasi': 'tint-red'
    };
    return map[type] || 'tint-blue';
}

// Kartu profil di halaman Pengaturan (foto, nama, ringkasan)
function syncSettingsHero() {
    const hero = document.getElementById('set-hero-avatar');
    if (!hero) return;
    const src = document.getElementById('profileAvatar');
    if (src) {
        hero.style.backgroundImage = src.style.backgroundImage;
        hero.style.backgroundSize = 'cover';
        hero.style.backgroundPosition = 'center';
        hero.textContent = src.textContent || '';
    }
    const sub = document.getElementById('set-hero-sub');
    if (sub) {
        const g = (typeof gardens !== 'undefined' && gardens) ? gardens.length : 0;
        const r = (typeof records !== 'undefined' && records) ? records.length : 0;
        sub.textContent = g + ' kebun · ' + r + ' catatan';
    }
}
(function hookHeroAvatar() {
    const original = window.updateHeaderAvatar;
    if (typeof original !== 'function') return;
    window.updateHeaderAvatar = async function () {
        const result = await original.apply(this, arguments);
        syncSettingsHero();
        return result;
    };
})();

// Warna aksen: pilihan pengguna disimpan di perangkat
const ACCENT_COLORS = [
    { id: 'blue',   name: 'Biru',   light: '#007AFF', dark: '#0A84FF' },
    { id: 'green',  name: 'Hijau',  light: '#34C759', dark: '#30D158' },
    { id: 'purple', name: 'Ungu',   light: '#AF52DE', dark: '#BF5AF2' },
    { id: 'orange', name: 'Oranye', light: '#FF9500', dark: '#FF9F0A' },
    { id: 'pink',   name: 'Merah Muda', light: '#FF2D55', dark: '#FF375F' },
    { id: 'teal',   name: 'Toska',  light: '#30B0C7', dark: '#40C8E0' },
    { id: 'burgundy', name: 'Burgundy', light: '#800020', dark: '#D4496A' }
];
function getAccentId() {
    try { return localStorage.getItem('accentColor') || 'blue'; } catch (e) { return 'blue'; }
}
function applyAccent() {
    const choice = ACCENT_COLORS.find(a => a.id === getAccentId()) || ACCENT_COLORS[0];
    const dark = document.body.classList.contains('dark-mode');
    const color = dark ? choice.dark : choice.light;
    if (choice.id === 'blue') {
        document.body.style.removeProperty('--primary-color');
        document.body.style.removeProperty('--focus-ring');
    } else {
        document.body.style.setProperty('--primary-color', color);
        document.body.style.setProperty('--focus-ring', color + '47');
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && !dark) meta.setAttribute('content', color);
}
function setAccent(id) {
    try { localStorage.setItem('accentColor', id); } catch (e) {}
    applyAccent();
    renderAccentPicker();
    if (typeof showToast === 'function') {
        const c = ACCENT_COLORS.find(a => a.id === id);
        if (c) showToast('Warna aksen: ' + c.name);
    }
}
function renderAccentPicker() {
    const row = document.getElementById('accent-row');
    if (!row) return;
    const current = getAccentId();
    const dark = document.body.classList.contains('dark-mode');
    row.innerHTML = ACCENT_COLORS.map(a => (
        '<button type="button" class="accent-dot' + (a.id === current ? ' selected' : '') + '" ' +
        'style="--dot:' + (dark ? a.dark : a.light) + '" aria-label="' + a.name + '" ' +
        'onclick="event.stopPropagation(); setAccent(\'' + a.id + '\')"></button>'
    )).join('');
}
// Terapkan ulang saat mode gelap/terang berganti
new MutationObserver(() => { applyAccent(); renderAccentPicker(); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
applyAccent();
renderAccentPicker();

/* ========================== END FITUR: TEMA iOS 27 ========================== */

// My Garden bootstrap — loaded last so every function is available.
initializeApp();

/* ========================== END FITUR: BOOTSTRAP / INISIALISASI APLIKASI ========================== */

/* ============================================================
 * FITUR: GETAR HAPTIK (iOS-like feedback)
 * Hanya berjalan jika perangkat/browser mendukung navigator.vibrate.
 * ============================================================ */
function appHaptic(ms = 8) {
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
}
document.addEventListener('click', (e) => {
    const el = e.target.closest('.tab-button, .save-btn, .primary-action, .ios-chip');
    if (el) appHaptic(el.classList.contains('save-btn') ? 14 : 8);
}, true);


/* ============================================================
 * FITUR UI/UX TAMBAHAN (v2.3.0)
 * 1. Salam sesuai waktu di header
 * 2. Notifikasi saat offline / kembali online
 * 3. Tombol kembali ke atas saat scroll
 * 4. Salin jawaban AI dengan tekan lama
 * 5. Chip saran pertanyaan di Asisten AI
 * 6. Umpan balik sentuh pada tombol (lewat CSS, lihat ios27-extras.css)
 * ============================================================ */

// 2. Status jaringan
window.addEventListener('offline', () => showToast('Anda sedang offline. Data tetap bisa dilihat.', 2600));
window.addEventListener('online', () => showToast('Kembali online ✅', 2000));

// 3. Tombol kembali ke atas
(function appScrollTopButton() {
    const btn = document.createElement('button');
    btn.id = 'scroll-top-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Kembali ke atas');
    btn.textContent = '↑';
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(btn);
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            btn.classList.toggle('is-visible', window.scrollY > 320);
            ticking = false;
        });
    }, { passive: true });
})();

// 4. Salin jawaban AI dengan tekan lama
(function appLongPressCopy() {
    const wrap = document.getElementById('chat-messages');
    if (!wrap) return;
    let timer = null;
    let startX = 0, startY = 0;
    const cancel = () => { clearTimeout(timer); timer = null; };
    wrap.addEventListener('pointerdown', (e) => {
        const bubble = e.target.closest('.chat-message.ai .chat-bubble');
        if (!bubble) return;
        startX = e.clientX; startY = e.clientY;
        timer = setTimeout(() => {
            timer = null;
            const clone = bubble.cloneNode(true);
            const ts = clone.querySelector('.chat-timestamp');
            if (ts) ts.remove();
            const text = clone.innerText.trim();
            copyTextToClipboard(text);
            appHaptic(20);
        }, 550);
    });
    wrap.addEventListener('pointermove', (e) => {
        if (timer && Math.hypot(e.clientX - startX, e.clientY - startY) > 10) cancel();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => wrap.addEventListener(ev, cancel));
})();

function copyTextToClipboard(text) {
    const done = () => showToast('Jawaban disalin ✅', 1600);
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
        fallbackCopy(text, done);
    }
}
function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { showToast('Gagal menyalin'); }
    ta.remove();
}

// 5. Chip saran pertanyaan di Asisten AI
const AI_SUGGESTION_CHIPS = [
    { label: '📊 Ringkasan kebun', text: 'ringkasan kebun' },
    { label: '🧮 Hitung pupuk', text: '/hitung 250 * 0.05 kg' },
    { label: '🌾 Total panen', text: 'total panen' },
    { label: '📦 Stok pupuk', text: 'laporan stok pupuk' },
    { label: '💰 Keuangan', text: 'ringkasan keuangan' },
    { label: '🌱 Umur kebun', text: 'umur kebun' },
    { label: '🔄 Konversi', text: '/konversi 2 ha ke m2' },
    { label: '💹 Laba rugi', text: '/laba 5000000 3000000' },
    { label: '❓ Bantuan AI', text: 'bantuan ai' }
];
function renderAiChips() {
    const modalContent = document.querySelector('#ai-assistant-modal .modal-content');
    const inputArea = modalContent && modalContent.querySelector('.chat-input-area');
    if (!inputArea || document.getElementById('ai-chip-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'ai-chip-bar';
    AI_SUGGESTION_CHIPS.forEach(chip => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ai-chip';
        b.textContent = chip.label;
        b.addEventListener('click', () => {
            const input = document.getElementById('chat-input');
            input.value = chip.text;
            sendChatMessage();
        });
        bar.appendChild(b);
    });
    inputArea.parentNode.insertBefore(bar, inputArea);
}
const __openAiAssistantModalBase = openAiAssistantModal;
openAiAssistantModal = function () {
    __openAiAssistantModalBase();
    renderAiChips();
};

/* ============================================================
 * FITUR PETA v2.5.0
 * - Cubit dua jari & roda mouse untuk zoom
 * - Reset tampilan, cari pohon, salin peta
 * ============================================================ */
function applyMapTransform() {
    const vp = document.getElementById('map-viewport');
    if (vp) vp.style.transform = `translate(${mapTranslate.x}px, ${mapTranslate.y}px) scale(${mapScale})`;
}

function resetMapView() {
    if (!activeMap) return;
    mapScale = 1;
    mapTranslate = { x: 0, y: 0 };
    applyMapTransform();
    appHaptic(8);
}

async function findTreeOnMap() {
    if (!activeMap) { showToast('Buka peta dulu'); return; }
    const trees = activeMap.trees || [];
    if (trees.length === 0) { showToast('Peta ini belum punya pohon'); return; }
    const res = await showInputSheet('Cari Pohon',
        '<div class="form-group"><label>Nama pohon</label><input id="sheet-find-tree" placeholder="Ketik sebagian nama"></div>');
    if (!res) return;
    const q = String(res['sheet-find-tree'] || '').trim().toLowerCase();
    if (!q) return;
    const found = trees.filter(t => String(t.name || '').toLowerCase().includes(q));
    if (found.length === 0) { showToast('Pohon tidak ditemukan'); return; }
    const target = found[0];
    const area = document.getElementById('map-canvas-area');
    const w = area.clientWidth, h = area.clientHeight;
    mapTranslate.x = w / 2 - (target.x + 24) * mapScale;
    mapTranslate.y = h / 2 - (target.y + 24) * mapScale;
    applyMapTransform();
    const el = document.querySelector('.map-tree[data-id="' + target.id + '"]');
    if (el) {
        el.classList.add('found-pulse');
        setTimeout(() => el.classList.remove('found-pulse'), 2400);
    }
    showToast(found.length > 1 ? `${found.length} pohon cocok, ditampilkan yang pertama` : 'Pohon ditemukan 🌳', 2200);
}

function duplicateMap(mapId) {
    const src = maps.find(x => x.id === mapId);
    if (!src) { showToast('Peta tidak ditemukan'); return; }
    const stamp = Date.now();
    let n = 0;
    const idMap = {};
    const newTrees = (src.trees || []).map(t => {
        const nid = stamp + '-t' + (n++);
        idMap[t.id] = nid;
        return { id: nid, x: t.x, y: t.y, name: t.name, desc: t.desc, datePlanted: t.datePlanted,
                 isLocked: !!t.isLocked, groupId: t.groupId || undefined, photos: [] };
    });
    const groupMap = {};
    newTrees.forEach(t => {
        if (t.groupId) {
            if (!groupMap[t.groupId]) groupMap[t.groupId] = stamp + '-g' + Object.keys(groupMap).length;
            t.groupId = groupMap[t.groupId];
        } else { delete t.groupId; }
    });
    const newTexts = (src.texts || []).map(tx => Object.assign({}, tx, { id: stamp + '-x' + (n++) }));
    maps.unshift({ id: String(stamp), title: src.title + ' (Salin)', gardenId: src.gardenId,
                   gardenTitle: src.gardenTitle, desc: src.desc || '', trees: newTrees, texts: newTexts });
    saveMaps();
    renderMapList();
    showToast('Peta disalin (tanpa foto & catatan pohon)', 2600);
}

(function mapGestures() {
    const area = document.getElementById('map-canvas-area');
    if (!area) return;
    const fingers = new Map();
    let pinch = null, locked = false, pinchedAt = 0;
    const middle = () => {
        const [p, q] = [...fingers.values()];
        return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, d: Math.hypot(p.x - q.x, p.y - q.y) || 1 };
    };
    // fase capture: cubit tetap jalan walau jari mendarat di atas pohon atau teks
    area.addEventListener('pointerdown', (e) => {
        // mode gambar punya gesturnya sendiri
        if (!activeMap || e.target.id === 'draw-pad') return;
        if (e.isPrimary) { fingers.clear(); pinch = null; locked = false; }
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (fingers.size !== 2) return;
        e.stopPropagation();
        isPanning = false;
        locked = true;
        const r = document.getElementById('map-viewport').getBoundingClientRect(), m = middle();
        pinch = { d: m.d, scale: mapScale, px: (m.x - r.left) / mapScale, py: (m.y - r.top) / mapScale,
            ox: r.left - mapTranslate.x, oy: r.top - mapTranslate.y };
    }, true);
    window.addEventListener('pointermove', (e) => {
        if (!fingers.has(e.pointerId)) return;
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (!locked) return;
        e.stopPropagation();
        e.preventDefault();
        if (!pinch || fingers.size < 2) return;
        const m = middle();
        mapScale = Math.max(0.2, Math.min(4, pinch.scale * m.d / pinch.d));
        // titik di antara dua jari tetap di bawah jari
        mapTranslate = { x: m.x - pinch.ox - pinch.px * mapScale, y: m.y - pinch.oy - pinch.py * mapScale };
        applyMapTransform();
    }, { capture: true, passive: false });
    const drop = (e) => {
        if (!fingers.delete(e.pointerId)) return;
        if (locked) { pinch = null; pinchedAt = Date.now(); }
    };
    window.addEventListener('pointerup', drop, true);
    window.addEventListener('pointercancel', drop, true);
    // jangan sampai selesai mencubit malah membuka detail pohon
    area.addEventListener('click', (e) => {
        if (Date.now() - pinchedAt < 350 && e.target.closest('#map-viewport')) { e.stopPropagation(); e.preventDefault(); }
    }, true);
    area.addEventListener('wheel', (e) => {
        if (!activeMap) return;
        e.preventDefault();
        zoomMap(e.deltaY < 0 ? 1.1 : 0.9);
    }, { passive: false });
})();


/* ============================================================
 * FITUR v2.6.0 — 10 FITUR BARU
 * AI: konversi satuan, populasi tanam, laba rugi, kebutuhan pupuk,
 *     umur kebun, bagikan jawaban, hapus obrolan
 * Peta: statistik peta, pas-kan semua pohon
 * UI: ketuk header untuk kembali ke atas
 * ============================================================ */
function aiParseNum(str) {
    let t = String(str == null ? '' : str).trim();
    if (!/^[\d.,]+$/.test(t)) return NaN;
    const hasDot = t.includes('.'), hasComma = t.includes(',');
    if (hasDot && hasComma) t = t.replace(/\./g, '').replace(',', '.');
    else if (hasComma) t = t.replace(',', '.');
    else if (hasDot && /^\d{1,3}(\.\d{3})+$/.test(t) && !/^0\./.test(t)) t = t.replace(/\./g, '');
    const n = Number(t);
    return isFinite(n) ? n : NaN;
}

function aiRupiah(n) {
    const sign = n < 0 ? '-' : '';
    return sign + 'Rp ' + Math.round(Math.abs(n)).toLocaleString('id-ID');
}

const AI_UNITS = {
    luas:   { m2: 1, 'm²': 1, are: 100, ha: 10000, hektar: 10000, km2: 1e6, 'km²': 1e6 },
    berat:  { g: 0.001, gram: 0.001, ons: 0.1, kg: 1, kuintal: 100, ton: 1000 },
    volume: { ml: 0.001, cc: 0.001, l: 1, liter: 1 },
    panjang:{ mm: 0.001, cm: 0.01, m: 1, meter: 1, km: 1000 }
};

function aiV50Convert(valueStr, fromU, toU) {
    const value = aiParseNum(valueStr);
    if (isNaN(value)) return 'Angka tidak terbaca. Contoh: **/konversi 2 ha ke m2**.';
    for (const cat of Object.keys(AI_UNITS)) {
        const table = AI_UNITS[cat];
        if (fromU in table && toU in table) {
            const result = value * table[fromU] / table[toU];
            return `🔄 ${aiV40FormatNumber(value)} ${fromU} = **${aiV40FormatNumber(result)}** ${toU}`;
        }
    }
    const known = Object.keys(AI_UNITS).map(c => `${c}: ${Object.keys(AI_UNITS[c]).join(', ')}`).join('\n');
    return `Satuan tidak cocok atau belum saya kenal. Konversi hanya bisa antar satuan sejenis.\n\n${known}`;
}

function aiV50Population(pStr, lStr, aStr, bStr) {
    const P = aiParseNum(pStr), L = aiParseNum(lStr), A = aiParseNum(aStr), B = aiParseNum(bStr);
    if ([P, L, A, B].some(n => isNaN(n) || n <= 0)) return 'Semua angka harus lebih dari nol. Contoh: **/populasi 100x50 jarak 3x3**.';
    const rows = Math.floor(P / A + 1e-9), cols = Math.floor(L / B + 1e-9);
    const total = rows * cols;
    const perHa = 10000 / (A * B);
    return `🌱 **Populasi tanam (pola persegi)**\nLahan ${aiV40FormatNumber(P)} × ${aiV40FormatNumber(L)} m (${aiV40FormatNumber(P * L)} m²), jarak ${aiV40FormatNumber(A)} × ${aiV40FormatNumber(B)} m\nPerkiraan jumlah tanaman: **${total.toLocaleString('id-ID')}** (${rows} × ${cols})\nKerapatan teoritis: ${aiV40FormatNumber(perHa)} tanaman/ha\n\nCatatan: tepi lahan, jalan, dan parit belum dihitung.`;
}

function aiV50Profit(revStr, costStr) {
    const rev = aiParseNum(revStr), cost = aiParseNum(costStr);
    if (isNaN(rev) || isNaN(cost)) return 'Angka tidak terbaca. Contoh: **/laba 5000000 3000000** (pendapatan lalu biaya).';
    const profit = rev - cost;
    const margin = rev > 0 ? (profit / rev) * 100 : null;
    const verdict = profit > 0 ? '✅ Untung' : (profit < 0 ? '⚠️ Rugi' : '➖ Impas');
    let out = `💹 **${verdict}**\nPendapatan: ${aiRupiah(rev)}\nBiaya: ${aiRupiah(cost)}\nSelisih: **${aiRupiah(profit)}**`;
    if (margin !== null) out += `\nMargin: ${aiV40FormatNumber(margin)}%`;
    return out;
}

function aiV50Dose(nStr, dStr, priceStr) {
    const n = aiParseNum(nStr), d = aiParseNum(dStr);
    if (isNaN(n) || isNaN(d) || n <= 0 || d <= 0) return 'Angka tidak terbaca. Contoh: **/dosis 120 pohon 0.25 kg harga 15000**.';
    const total = n * d;
    let out = `🧪 **Kebutuhan pupuk**\n${n.toLocaleString('id-ID')} pohon × ${aiV40FormatNumber(d)} kg = **${aiV40FormatNumber(total)} kg**`;
    if (priceStr) {
        const price = aiParseNum(priceStr);
        if (!isNaN(price)) out += `\nPerkiraan biaya (Rp ${price.toLocaleString('id-ID')}/kg): **${aiRupiah(total * price)}**`;
    }
    return out + '\n\nDosis sebenarnya mengikuti label produk dan anjuran penyuluh, bukan hasil hitungan ini.';
}

function aiV50GardenAges() {
    if (typeof gardens === 'undefined' || !gardens || gardens.length === 0) return 'Belum ada kebun yang tercatat.';
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const lines = gardens.map(g => {
        const name = mapEscape(g.title);
        const d = g.dateTanam ? new Date(g.dateTanam + 'T00:00:00') : null;
        if (!d || isNaN(d.getTime())) return `• **${name}**: tanggal tanam belum diisi`;
        const days = Math.round((today - d) / 86400000);
        if (days < 0) return `• **${name}**: mulai tanam ${-days} hari lagi`;
        let months = (today.getFullYear() - d.getFullYear()) * 12 + (today.getMonth() - d.getMonth());
        if (today.getDate() < d.getDate()) months--;
        if (months < 0) months = 0;
        const y = Math.floor(months / 12), m = months % 12;
        const parts = [];
        if (y) parts.push(`${y} tahun`);
        if (m) parts.push(`${m} bulan`);
        if (!parts.length) parts.push(`${days} hari`);
        return `• **${name}**: ${parts.join(' ')} (${days.toLocaleString('id-ID')} hari)`;
    });
    return `🌱 **Umur kebun sejak tanggal tanam**\n${lines.join('\n')}`;
}

function aiV50ShareLast() {
    const bubbles = document.querySelectorAll('#chat-messages .chat-message.ai .chat-bubble');
    if (!bubbles.length) return 'Belum ada jawaban untuk dibagikan.';
    const clone = bubbles[bubbles.length - 1].cloneNode(true);
    const ts = clone.querySelector('.chat-timestamp');
    if (ts) ts.remove();
    const text = clone.innerText.trim();
    if (navigator.share) {
        navigator.share({ text }).catch(() => copyTextToClipboard(text));
    } else {
        copyTextToClipboard(text);
    }
    return '📤 Membuka menu bagikan untuk jawaban sebelumnya. Jika tidak muncul, jawabannya disalin ke papan klip.';
}

function aiResolveV50Intent(message) {
    const raw = String(message || '').trim().toLowerCase();
    let m;
    if ((m = raw.match(/^\/?konversi\s+([\d.,]+)\s*([a-z²0-9]+)\s+(?:ke|to|jadi|=)\s+([a-z²0-9]+)$/))) return aiV50Convert(m[1], m[2], m[3]);
    if (/^\/?konversi\b/.test(raw)) return 'Format konversi: **/konversi 2 ha ke m2**, **/konversi 3 kuintal ke kg**, atau **/konversi 500 ml ke liter**.';
    if ((m = raw.match(/^\/?populasi\s+([\d.,]+)\s*[x×*]\s*([\d.,]+)\s+jarak\s+([\d.,]+)\s*[x×*]\s*([\d.,]+)$/))) return aiV50Population(m[1], m[2], m[3], m[4]);
    if (/^\/?populasi\b/.test(raw)) return 'Format populasi: **/populasi 100x50 jarak 3x3** (panjang × lebar lahan dalam meter, lalu jarak tanam).';
    if ((m = raw.match(/^\/?laba\s+(?:pendapatan\s+)?([\d.,]+)\s+(?:biaya\s+)?([\d.,]+)$/))) return aiV50Profit(m[1], m[2]);
    if (/^\/?laba\b/.test(raw)) return 'Format laba rugi: **/laba 5000000 3000000** (pendapatan lalu biaya).';
    if ((m = raw.match(/^\/?dosis\s+([\d.,]+)\s*(?:pohon|tanaman)?\s+([\d.,]+)\s*kg(?:\s+harga\s+([\d.,]+))?$/))) return aiV50Dose(m[1], m[2], m[3]);
    if (/^\/?dosis\b/.test(raw)) return 'Format kebutuhan pupuk: **/dosis 120 pohon 0.25 kg harga 15000** (harga per kg boleh dikosongkan).';
    if (/^\/?(umur kebun|usia kebun)\??$/.test(raw)) return aiV50GardenAges();
    if (/^\/?(hapus chat|bersihkan chat|clear chat)$/.test(raw)) {
        const box = document.getElementById('chat-messages');
        if (box) box.innerHTML = '';
        return 'Obrolan dibersihkan ✨ Data kebun tidak berubah.';
    }
    if (/^\/?bagikan$/.test(raw)) return aiV50ShareLast();
    return null;
}

/* ---- Peta: statistik & pas-kan semua pohon ---- */
function showMapStats() {
    if (!activeMap) { showToast('Buka peta dulu'); return; }
    const trees = activeMap.trees || [];
    const texts = activeMap.texts || [];
    if (trees.length === 0) {
        showCustomDialog('Statistik Peta', `Peta <b>${mapEscape(activeMap.title)}</b> belum punya pohon.`);
        return;
    }
    const locked = trees.filter(t => t.isLocked).length;
    const groups = new Set(trees.filter(t => t.groupId).map(t => t.groupId)).size;
    const dated = trees.filter(t => t.datePlanted && !isNaN(new Date(t.datePlanted).getTime()))
                       .sort((a, b) => new Date(a.datePlanted) - new Date(b.datePlanted));
    let html = `<b>${mapEscape(activeMap.title)}</b><br>🌳 Pohon: ${trees.length}<br>🔒 Terkunci: ${locked}<br>🔗 Grup: ${groups}<br>✎ Teks: ${texts.length}`;
    if (dated.length) {
        const oldest = dated[0], newest = dated[dated.length - 1];
        html += `<br><br>Tertua: ${mapEscape(oldest.name || 'Tanpa nama')} (${mapEscape(oldest.datePlanted)})<br>Terbaru: ${mapEscape(newest.name || 'Tanpa nama')} (${mapEscape(newest.datePlanted)})`;
    }
    showCustomDialog('Statistik Peta', html);
}

function fitMapToTrees() {
    if (!activeMap) { showToast('Buka peta dulu'); return; }
    const trees = activeMap.trees || [];
    if (trees.length === 0) { showToast('Peta ini belum punya pohon'); return; }
    const area = document.getElementById('map-canvas-area');
    const w = area.clientWidth, h = area.clientHeight;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    trees.forEach(t => {
        minX = Math.min(minX, t.x); minY = Math.min(minY, t.y);
        maxX = Math.max(maxX, t.x + 48); maxY = Math.max(maxY, t.y + 72);
    });
    const pad = 40;
    const bw = (maxX - minX) + pad * 2, bh = (maxY - minY) + pad * 2;
    mapScale = Math.max(0.3, Math.min(1.5, Math.min(w / bw, h / bh)));
    mapTranslate.x = w / 2 - ((minX + maxX) / 2) * mapScale;
    mapTranslate.y = h / 2 - ((minY + maxY) / 2) * mapScale;
    applyMapTransform();
    appHaptic(8);
}

/* ---- UI: ketuk header untuk kembali ke atas (seperti status bar iOS) ---- */
(function headerTapToTop() {
    const header = document.querySelector('.dashboard-header');
    if (!header) return;
    header.addEventListener('click', (e) => {
        if (e.target.closest('button, .profile-avatar, a, input')) return;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();

/* ============================================================
 * v2.7.0 — NAVIGASI NATIVE iOS
 * 1. showIosConfirm: dialog konfirmasi bergaya UIAlertController
 * 2. Tombol Kembali: tutup lapisan teratas dulu, baru tanya sebelum keluar
 * 3. Usap dari tepi kiri untuk kembali (seperti iOS)
 * 4. Usap sheet ke bawah untuk menutup
 * ============================================================ */

// ---- 1. Dialog konfirmasi iOS yang bisa dipakai ulang ----
function showIosConfirm(opts) {
    const o = Object.assign({
        title: 'Konfirmasi', message: '', confirmText: 'Ya', cancelText: 'Batal',
        destructive: false, tag: '', onConfirm: null, onCancel: null
    }, opts || {});

    const backdrop = document.createElement('div');
    backdrop.className = 'ios-alert-backdrop';
    backdrop.setAttribute('data-confirm', '1');
    if (o.tag) backdrop.setAttribute('data-' + o.tag, '1');

    const box = document.createElement('div');
    box.className = 'ios-alert-box';
    box.setAttribute('role', 'alertdialog');

    const titleEl = document.createElement('h3');
    titleEl.className = 'ios-alert-title';
    titleEl.textContent = o.title;

    const msgEl = document.createElement('p');
    msgEl.className = 'ios-alert-msg';
    msgEl.textContent = o.message;

    const actions = document.createElement('div');
    actions.className = 'ios-alert-actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'ios-alert-btn is-cancel';
    cancelBtn.setAttribute('data-role', 'cancel');
    cancelBtn.textContent = o.cancelText;

    const okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'ios-alert-btn is-confirm' + (o.destructive ? ' is-destructive' : '');
    okBtn.setAttribute('data-role', 'confirm');
    okBtn.textContent = o.confirmText;

    let done = false;
    const close = (cb) => {
        if (done) return;
        done = true;
        backdrop.classList.remove('is-open');
        setTimeout(() => backdrop.remove(), 250);
        if (typeof cb === 'function') cb();
    };
    cancelBtn.onclick = () => close(o.onCancel);
    okBtn.onclick = () => close(o.onConfirm);
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(o.onCancel); });

    actions.appendChild(cancelBtn);
    actions.appendChild(okBtn);
    box.appendChild(titleEl);
    box.appendChild(msgEl);
    box.appendChild(actions);
    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
    return backdrop;
}

// ---- 2. Tombol Kembali ----
const APP_GUARD_STATE = { mg: 'guard' };
let appExitStage = 0; // 0 normal, 1 menuju base, 2 meninggalkan aplikasi

function appEnsureGuard() {
    if (appExitStage) return;
    if (history.state && history.state.mg === 'guard') return;
    try { history.pushState(APP_GUARD_STATE, ''); } catch (e) {}
}

// Menutup satu lapisan teratas. Mengembalikan true jika ada yang ditutup.
function appCloseTopLayer() {
    const lightbox = document.querySelector('.modal-backdrop');
    if (lightbox) { lightbox.click(); return true; }

    const alerts = document.querySelectorAll('.ios-alert-backdrop.is-open');
    if (alerts.length) {
        const bd = alerts[alerts.length - 1];
        const btn = bd.querySelector('[data-role="cancel"]') || bd.querySelector('.ios-alert-btn');
        if (btn) { btn.click(); return true; }
    }

    const conf = document.getElementById('confirm-dialog-overlay');
    if (conf && conf.style.display === 'flex') { closeCustomConfirm(); return true; }

    const txt = document.getElementById('text-dialog-overlay');
    if (txt && txt.style.display === 'flex') { closeTextDialog(); return true; }

    const prev = document.getElementById('avatarPreviewModal');
    if (prev && prev.style.display === 'flex') { closeAvatarPreview(); return true; }

    const menu = document.getElementById('avatarMenu');
    if (menu && parseFloat(menu.style.bottom) === 0) { closeAvatarMenu(); return true; }

    const modals = Array.from(document.querySelectorAll('.modal.active')).filter(m => m.style.display !== 'none');
    if (modals.length) {
        let top = modals[0], topZ = -1;
        modals.forEach(m => {
            const z = parseInt(getComputedStyle(m).zIndex, 10) || 0;
            if (z >= topZ) { top = m; topZ = z; }
        });
        if (top.id === 'sheet-modal') {
            const cancel = document.getElementById('sheet-cancel');
            if (cancel) { cancel.click(); return true; }
        }
        if (top.id === 'register-modal') { handleCancelRegistration(); return true; }
        closeModal(top.id);
        return true;
    }

    if (document.body.classList.contains('editor-active') && activeMap) { closeMapView(); return true; }

    const ft = document.getElementById('finance-transaction-view');
    if (currentRecordType === 'Keuangan' && ft && ft.style.display && ft.style.display !== 'none') {
        closeFinanceBook();
        return true;
    }

    if (isSettingsOpen) { toggleSettings(); return true; }

    if (currentRecordType && currentRecordType !== 'Dashboard') { renderContent('Dashboard'); return true; }

    return false;
}

function appShowExitDialog() {
    if (document.querySelector('.ios-alert-backdrop[data-exit]')) return;
    showIosConfirm({
        title: 'Keluar dari My Garden?',
        message: 'Data kebun Anda tersimpan aman di perangkat ini.',
        confirmText: 'Keluar',
        cancelText: 'Tetap di sini',
        destructive: true,
        tag: 'exit',
        onConfirm: appExitApp,
        onCancel: appEnsureGuard
    });
}

function appExitApp() {
    appExitStage = 1;
    history.back();
    // Jika tidak ada riwayat lagi, popstate tidak terpicu: pulihkan aplikasi.
    setTimeout(() => {
        if (appExitStage === 1) { appExitStage = 0; appEnsureGuard(); showToast('Tutup aplikasi dari menu perangkat untuk keluar.', 2800); }
    }, 700);
}

window.addEventListener('popstate', () => {
    if (appExitStage === 1) {
        appExitStage = 2;
        history.back();
        setTimeout(() => {
            if (appExitStage === 2) {
                appExitStage = 0;
                appEnsureGuard();
                try { window.close(); } catch (e) {}
                showToast('Tutup aplikasi dari menu perangkat untuk keluar.', 2800);
            }
        }, 700);
        return;
    }
    if (appExitStage === 2) return;
    appEnsureGuard();
    if (appCloseTopLayer()) return;
    appShowExitDialog();
});

(function appArmBackGuard() {
    if (!(history.state && history.state.mg === 'guard')) {
        if (!history.state) { try { history.replaceState({ mg: 'base' }, ''); } catch (e) {} }
        try { history.pushState(APP_GUARD_STATE, ''); } catch (e) {}
    }
    // Sebagian browser mengabaikan entri riwayat tanpa interaksi pengguna: pastikan penjaga ada setelah disentuh.
    ['click', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, appEnsureGuard, true));
})();

// ---- 3. Usap dari tepi kiri untuk kembali ----
(function appEdgeSwipeBack() {
    let st = null;
    document.addEventListener('touchstart', (e) => {
        st = null;
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        if (t.clientX > 18) return;
        if (document.body.classList.contains('editor-active')) return;
        st = { x: t.clientX, y: t.clientY, time: Date.now() };
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
        if (!st) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - st.x, dy = Math.abs(t.clientY - st.y);
        const fast = Date.now() - st.time < 700;
        st = null;
        if (dx > 70 && dy < 60 && fast) {
            if (appCloseTopLayer()) appHaptic(10);
        }
    }, { passive: true });
})();

// ---- 4. Usap sheet ke bawah untuk menutup ----
(function appSheetSwipeDown() {
    let st = null;
    const SKIP = new Set(['custom-dialog']);
    document.addEventListener('touchstart', (e) => {
        st = null;
        if (e.touches.length !== 1) return;
        const content = e.target.closest && e.target.closest('.modal.active .modal-content');
        if (!content) return;
        const modal = content.closest('.modal');
        if (!modal || SKIP.has(modal.id) || modal.classList.contains('profile-modal')) return;
        if (e.target.closest('button, input, textarea, select, a, label')) return;
        const t = e.touches[0];
        if (t.clientY - content.getBoundingClientRect().top > 56) return;
        if (content.scrollTop > 0) return;
        st = { content, modal, y: t.clientY, time: Date.now(), dy: 0, active: false };
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
        if (!st) return;
        const dy = e.touches[0].clientY - st.y;
        if (dy <= 0 && !st.active) { st = null; return; }
        if (dy > 6) {
            if (!st.active) { st.active = true; st.content.style.transition = 'none'; }
            e.preventDefault();
            st.dy = dy;
            st.content.style.transform = `translateY(${dy}px)`;
        }
    }, { passive: false });
    const finish = () => {
        if (!st) return;
        const s = st; st = null;
        if (!s.active) return;
        const velocity = s.dy / Math.max(1, Date.now() - s.time);
        s.content.style.transition = 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)';
        const reset = () => { s.content.style.transform = ''; s.content.style.transition = ''; };
        if (s.dy > 110 || (s.dy > 40 && velocity > 0.5)) {
            appCloseTopLayer();
            setTimeout(reset, 400);
        } else {
            s.content.style.transform = '';
            setTimeout(() => { s.content.style.transition = ''; }, 320);
        }
    };
    document.addEventListener('touchend', finish, { passive: true });
    document.addEventListener('touchcancel', finish, { passive: true });
})();

/* ============================================================
 * v2.8.0 — PANEL LOGIN / DAFTAR iOS 27
 * Tombol lihat password, Enter untuk lanjut/masuk, getar saat gagal.
 * ============================================================ */
document.addEventListener('click', (e) => {
    const btn = e.target.closest && e.target.closest('.auth-eye');
    if (!btn) return;
    const input = document.getElementById(btn.getAttribute('data-target'));
    if (!input) return;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.classList.toggle('is-on', show);
    btn.setAttribute('aria-pressed', show ? 'true' : 'false');
    btn.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
    input.focus();
    try { const n = input.value.length; input.setSelectionRange(n, n); } catch (err) {}
});

(function authEnterKeys() {
    const user = document.getElementById('username');
    const pass = document.getElementById('password');
    if (user) user.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); if (pass) pass.focus(); }
    });
    if (pass) pass.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); handleLogin(); }
    });
    const regUser = document.getElementById('reg-username');
    const regPass = document.getElementById('reg-password');
    if (regUser) regUser.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); if (regPass) regPass.focus(); }
    });
})();

// Getar + goyang kartu saat login gagal (logika login asli tidak diubah)
const __handleLoginBase = handleLogin;
handleLogin = async function () {
    await __handleLoginBase.apply(this, arguments);
    const err = document.getElementById('login-error');
    if (err && err.style.display === 'block') {
        const shell = document.querySelector('.auth-shell');
        if (shell) {
            shell.classList.remove('is-shake');
            void shell.offsetWidth;
            shell.classList.add('is-shake');
        }
        appHaptic(30);
    }
};


/* v2.9 — Daftar: konfirmasi password, indikator kekuatan, error inline */
(function authRegisterUX() {
    const form = document.getElementById('register-form');
    if (!form) return;
    const $ = (id) => document.getElementById(id);
    const user = $('reg-username'), pass = $('reg-password'), again = $('reg-confirm');
    const meter = $('reg-meter'), hint = $('reg-hint'), error = $('reg-error');
    const idle = hint.textContent;

    function strength() {
        const v = pass.value.trim();
        let level = 0;
        if (v) level = v.length < 8 ? 1 : (/\d|[^A-Za-z0-9]/.test(v) || v.length >= 12 ? 3 : 2);
        meter.dataset.level = level;
        hint.textContent = ['', 'Lemah, tambah panjangnya.', 'Cukup, tambah angka atau simbol.', 'Password kuat.'][level] || idle;
    }
    function fail(msg, field) {
        error.textContent = msg;
        error.hidden = false;
        field.focus();
        appHaptic(30);
    }
    form.addEventListener('input', () => { error.hidden = true; strength(); });
    form.addEventListener('reset', () => {
        error.hidden = true;
        pass.type = again.type = 'password';
        const eye = form.querySelector('.auth-eye');
        eye.classList.remove('is-on');
        eye.setAttribute('aria-pressed', 'false');
        eye.setAttribute('aria-label', 'Tampilkan password');
        setTimeout(strength);
    });
    form.querySelector('.auth-eye').addEventListener('click', () => {
        setTimeout(() => { again.type = pass.type; });
    });
    pass.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); again.focus(); }
    });
    pass.setAttribute('enterkeyhint', 'next');

    const base = handleRegister;
    form.onsubmit = (e) => {
        e.preventDefault();
        const name = user.value.trim(), pw = pass.value.trim();
        if (!name) return fail('Isi username dulu.', user);
        if (registeredUsers.some(u => u.username === name)) return fail('Username sudah terdaftar. Coba yang lain.', user);
        if (!pw) return fail('Isi password dulu.', pass);
        if (pw !== again.value.trim()) return fail('Password tidak sama. Ketik ulang.', again);
        const button = form.querySelector('.auth-primary');
        if (button.disabled) return;
        button.disabled = true;
        base(e).finally(() => { button.disabled = false; });
    };
})();

/* v2.11 — Catatan Bebas */
let noteRange = null;
function sanitizeNote(html) {
    const doc = new DOMParser().parseFromString(html || '', 'text/html');
    doc.querySelectorAll('script,style,iframe,object,embed,link,meta,base,form,svg,math').forEach(el => el.remove());
    doc.body.querySelectorAll('*').forEach(el => [...el.attributes].forEach(a => {
        if (/^on/i.test(a.name) || /^\s*(javascript|vbscript):/i.test(a.value)) el.removeAttribute(a.name);
    }));
    return doc.body.innerHTML;
}
function noteSearchText(r) {
    const body = new DOMParser().parseFromString(r.notes || '', 'text/html').body.textContent;
    return `${r.noteTitle || ''} ${body}`.toLowerCase();
}
function updateNoteCount() {
    const editor = document.getElementById('rich-notes-editor'), out = document.getElementById('note-count');
    if (!editor || !out) return;
    const words = (editor.innerText.replace(/\u200B/g, '').trim().match(/\S+/g) || []).length;
    out.textContent = words ? `${words} kata` : '';
}
function toggleNoteChecklist() {
    const editor = document.getElementById('rich-notes-editor');
    editor.focus({ preventScroll: true });
    const current = () => { const n = getSelection().anchorNode; return n && (n.nodeType === 1 ? n : n.parentElement).closest('#rich-notes-editor ul'); };
    let list = current();
    if (list && !list.classList.contains('note-check')) { list.classList.add('note-check'); return; }
    const before = new Set(editor.querySelectorAll('ul'));
    document.execCommand('insertUnorderedList');
    updateToolbarState();
    list = [...editor.querySelectorAll('ul')].find(u => !before.has(u)) || current();
    if (list) list.classList.add('note-check');
}
document.addEventListener('selectionchange', () => {
    const sel = getSelection(), editor = document.getElementById('rich-notes-editor');
    if (editor && sel.rangeCount && editor.contains(sel.anchorNode)) noteRange = sel.getRangeAt(0).cloneRange();
});
// bug: tombol toolbar merebut fokus sehingga keyboard menutup
document.addEventListener('mousedown', e => { if (e.target.closest('#notes-toolbar button')) e.preventDefault(); });
// bug: menggulir di atas foto memicu dialog hapus
['touchmove', 'touchcancel'].forEach(t => document.addEventListener(t, () => clearTimeout(touchTimer), { passive: true }));
document.addEventListener('input', e => { if (e.target.id === 'rich-notes-editor') updateNoteCount(); });
// bug: tempelan dari web membawa gaya yang merusak tampilan
document.addEventListener('paste', e => {
    if (!e.target.closest || !e.target.closest('#rich-notes-editor')) return;
    const text = e.clipboardData.getData('text/plain');
    if (!text) return;
    e.preventDefault();
    document.execCommand('insertText', false, text);
});
document.addEventListener('click', e => {
    const li = e.target.closest && e.target.closest('#rich-notes-editor ul.note-check > li');
    if (li && e.clientX < li.getBoundingClientRect().left + 32) li.classList.toggle('done');
});

function decorateNotePreview(root, record) {
    root.dataset.noteId = record.id;
    const chips = root.querySelector('.note-chips'), body = chips && chips.nextElementSibling;
    if (!chips || !body) return;
    const add = (text) => { const c = document.createElement('span'); c.textContent = text; chips.appendChild(c); };
    const date = new Date(record.date + 'T00:00');
    add(isNaN(date) ? record.date : date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    if (record.plantName && record.plantName !== 'Catatan Bebas') add('🌿 ' + record.plantName);
    if (record.isPinned) add('📌 Disematkan');
    const total = body.querySelectorAll('ul.note-check > li').length;
    if (!total) return;
    const done = body.querySelectorAll('ul.note-check > li.done').length;
    const progress = document.createElement('div');
    progress.className = 'note-progress';
    progress.innerHTML = `<p>${done} dari ${total} selesai</p><div><i style="width:${done / total * 100}%"></i></div>`;
    chips.after(progress);
}

/* v2.15 — centang dari pratinjau, bagikan, draf otomatis, pengingat backup */
document.addEventListener('click', (e) => {
    const li = e.target.closest && e.target.closest('#preview-modal.is-note ul.note-check > li');
    if (!li) return;
    const root = document.getElementById('preview-content');
    const record = records.find(r => r.id === root.dataset.noteId);
    if (!record) return;
    li.classList.toggle('done');
    record.notes = li.closest('.detail-value').innerHTML.trim();
    saveRecords();
    root.querySelector('.note-chips').innerHTML = '';
    const bar = root.querySelector('.note-progress');
    if (bar) bar.remove();
    decorateNotePreview(root, record);
    appHaptic(15);
});

async function shareNote(id) {
    const record = records.find(r => r.id === id);
    if (!record) return;
    const box = document.createElement('div');
    box.innerHTML = sanitizeNote(record.notes);
    box.querySelectorAll('li').forEach(li => li.prepend(li.closest('ul.note-check') ? (li.classList.contains('done') ? '☑ ' : '☐ ') : '• '));
    box.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
    box.querySelectorAll('li,div,p,ul').forEach(el => el.append('\n'));
    const text = `${record.noteTitle}\n\n${box.textContent.replace(/\u200B/g, '').replace(/\n{3,}/g, '\n\n').trim()}`;
    try {
        if (navigator.share) await navigator.share({ title: record.noteTitle, text });
        else { await navigator.clipboard.writeText(text); showToast('Catatan disalin'); }
    } catch (err) {
        if (err.name !== 'AbortError') showToast('Catatan tidak bisa dibagikan');
    }
}

const draftKey = () => `noteDraft_${loggedInUsername}`;
const isNewNote = () => document.getElementById('record-type').value === 'Notes' && !document.getElementById('record-id').value;
document.addEventListener('input', (e) => {
    if (!['rich-notes-editor', 'note-custom-title'].includes(e.target.id) || !isNewNote()) return;
    const title = document.getElementById('note-custom-title').value;
    const editor = document.getElementById('rich-notes-editor');
    try {
        if (title || editor.innerText.trim() || editor.querySelector('img')) localStorage.setItem(draftKey(), JSON.stringify({ title, html: editor.innerHTML }));
        else localStorage.removeItem(draftKey());
    } catch (err) { console.warn('Draf tidak tersimpan:', err); }
});
const openFormBase = openFormModal;
openFormModal = function (type) {
    openFormBase.apply(this, arguments);
    if (type !== 'Notes') return;
    let draft = null;
    try { draft = JSON.parse(localStorage.getItem(draftKey())); } catch (err) {}
    if (!draft) return;
    document.getElementById('note-custom-title').value = draft.title;
    document.getElementById('rich-notes-editor').innerHTML = sanitizeNote(draft.html);
    updateNoteCount();
    showToast('Draf terakhir dipulihkan');
};
const submitBase = handleFormSubmit;
handleFormSubmit = async function (e) {
    const fresh = isNewNote(), before = records.length;
    await submitBase.apply(this, arguments);
    if (fresh && records.length > before) localStorage.removeItem(draftKey());
};

const loadUserBase = loadUserData;
loadUserData = async function () {
    await loadUserBase.apply(this, arguments);
    setTimeout(() => {
        if (!loggedInUsername || !records.length) return;
        const day = 86400000, asked = `backupAsked_${loggedInUsername}`;
        if (Date.now() - Number(localStorage.getItem(`lastBackup_${loggedInUsername}`)) < 14 * day) return;
        if (Date.now() - Number(localStorage.getItem(asked)) < 3 * day) return;
        localStorage.setItem(asked, Date.now());
        showConfirmDialog('Waktunya Backup', 'Data kebunmu hanya ada di perangkat ini. Buat backup sekarang?', exportData);
    }, 3000);
};

/* v2.16 — pesan sukses cukup berupa toast, tanpa perlu menekan Tutup */
const dialogBase = showCustomDialog;
showCustomDialog = function (title, message, callback, actionText) {
    const success = /^(Berhasil( Dihapus)?|Perubahan Berhasil|Impor Berhasil)$/.test(title);
    if (success && !callback && !actionText) return showToast('✓ ' + String(message).replace(/\*\*/g, ''), 2800);
    return dialogBase.apply(this, arguments);
};

/* v2.17 — pengingat pemupukan */
function notificationCard() {
    const state = 'Notification' in window ? Notification.permission : 'unsupported';
    const text = {
        granted: 'Notifikasi aktif selama aplikasi terbuka. Agar pasti berbunyi, tambahkan jadwal ke Kalender HP.',
        default: 'Izinkan notifikasi agar kamu diingatkan saat jadwal pupuk tiba.',
        denied: 'Notifikasi diblokir. Buka pengaturan HP atau browser, lalu izinkan notifikasi untuk My Garden.',
        unsupported: 'Perangkat ini belum mendukung notifikasi. Di iPhone, pasang dulu aplikasi ke Layar Utama.'
    }[state];
    const button = state === 'default' ? '<button type="button" onclick="askNotification()">Aktifkan Notifikasi</button>'
        : state === 'granted' ? '<button type="button" onclick="testNotification()">Tes Notifikasi</button>' : '';
    return `<div class="notif-card"><p>${text}</p>${button}</div>`;
}
async function askNotification() {
    const result = await Notification.requestPermission();
    renderRemindersSection();
    if (result === 'granted') testNotification();
}
function testNotification() {
    sendMobileNotification('My Garden', 'Notifikasi pengingat sudah aktif.', 'tes');
}

function calendarFile(reminder) {
    const stamp = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '');
    const title = reminder.title.replace(/([,;\\])/g, '\\$1').replace(/\n/g, ' ');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//My Garden//ID', 'BEGIN:VEVENT', `UID:${reminder.id}@mygarden`,
        `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(reminder.dateDue)}`, 'DURATION:PT30M', `SUMMARY:${title}`,
        ...(reminder.every ? [`RRULE:FREQ=DAILY;INTERVAL=${reminder.every}`] : []),
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
function addToCalendar(reminder) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([calendarFile(reminder)], { type: 'text/calendar' }));
    link.download = 'pengingat-pupuk.ics';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
    showToast('Buka file kalender untuk menyimpan jadwal');
}

/* v2.20 — personalisasi */
const getPref = (key) => localStorage.getItem('opt_' + key) || '';
function applyPrefs() {
    document.body.dataset.text = getPref('text');
    document.body.dataset.bg = getPref('bg');
    ['corner', 'tabs', 'glass', 'motion'].forEach(k => { document.body.dataset[k] = getPref(k); });
    document.querySelectorAll('.pref-seg button').forEach(b => {
        const on = getPref(b.parentElement.dataset.pref) === b.dataset.v;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-pressed', on);
    });
}
document.addEventListener('click', (e) => {
    const button = e.target.closest && e.target.closest('.pref-seg button');
    if (!button) return;
    localStorage.setItem('opt_' + button.parentElement.dataset.pref, button.dataset.v);
    applyPrefs();
    appHaptic(10);
});
const hapticBase = appHaptic;
appHaptic = function () { if (getPref('haptic') !== 'off') return hapticBase.apply(this, arguments); };
applyPrefs();

/* v2.22 — pengingat selesai hanya kalau catatannya tersimpan */
var pendingReminderId = null;
const pendingOpenBase = openFormModal;
openFormModal = function () { pendingReminderId = null; return pendingOpenBase.apply(this, arguments); };
const pendingSubmitBase = handleFormSubmit;
handleFormSubmit = async function () {
    const id = pendingReminderId, before = records.length;
    await pendingSubmitBase.apply(this, arguments);
    if (id && records.length > before) {
        pendingReminderId = null;
        reminders = reminders.filter(r => r.id !== id);
        await saveReminders();
        renderRemindersSection();
    }
};

/* v3.0.4 — baris Credits di Pengaturan yang membuka halaman sendiri */
(function () {
    const view = document.getElementById('settings-view');
    if (!view) return;
    const chevron = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    const AI = [
        ['Claude', 'Anthropic', 'claude.ai', '#D97757'],
        ['Gemini', 'Google', 'gemini.google.com', '#4C7DF0'],
        ['ChatGPT', 'OpenAI', 'chatgpt.com', '#10A37F']
    ];
    let page = null;
    const close = () => {
        if (!page) return false;
        const old = page;
        page = null;
        old.classList.add('leaving');
        setTimeout(() => old.remove(), 250);
        return true;
    };
    window.closeCredits = close;
    function open() {
        if (page) return;
        page = document.createElement('div');
        page.id = 'credits-page';
        page.innerHTML = `
            <header><button type="button" class="cr-back"><span>${chevron}</span>Pengaturan</button></header>
            <h2>Credits</h2>
            <h3>Developer</h3>
            <div class="cr-list"><div class="cr-row"><i style="background:#1F8A4C">R</i><div><b>Randa</b><small>Pembuat My Garden</small></div></div></div>
            <h3>Special Thanks</h3>
            <div class="cr-list">${AI.map(([name, maker, site, tint]) => `
                <a class="cr-row" href="https://${site}" target="_blank" rel="noopener"><i style="background:${tint}">${name[0]}</i>
                    <div><b>${name}</b><small>${maker} · ${site}</small></div><em>${chevron}</em></a>`).join('')}</div>
            <p>Terima kasih sudah membantu membangun My Garden.</p>`;
        page.querySelector('.cr-back').onclick = close;
        document.body.appendChild(page);
    }
    const group = document.createElement('div');
    group.className = 'settings-group credits';
    group.innerHTML = `<h3>Credits</h3><div class="settings-list">
        <button type="button" class="cr-row"><i style="background:#8E8E93">★</i><div><b>Credits</b></div><em>${chevron}</em></button></div>`;
    group.querySelector('button').onclick = open;
    // di bawah Zona Berbahaya, di atas tombol Keluar
    const logout = document.getElementById('logout-btn');
    const anchor = logout && (logout.closest('.logout-action') || logout);
    if (anchor) anchor.before(group);
    else view.appendChild(group);
    const layerBase = appCloseTopLayer;
    appCloseTopLayer = function () { return close() || layerBase.apply(this, arguments); };
})();

/* v3.1 — progress bar backup */
function backupProgress(title) {
    const box = document.createElement('div');
    box.id = 'backup-progress';
    box.innerHTML = `<div role="dialog" aria-modal="true" aria-label="${title}"><h3>${title}</h3>
        <div class="bp-track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>
        <p><span></span><b>0%</b></p></div>`;
    document.body.appendChild(box);
    let shown = 0;
    const paint = (value, label) => {
        shown = Math.max(shown, Math.min(100, value));
        box.querySelector('i').style.width = shown + '%';
        box.querySelector('b').textContent = Math.floor(shown) + '%';
        box.querySelector('.bp-track').setAttribute('aria-valuenow', Math.floor(shown));
        if (label) box.querySelector('span').textContent = label;
    };
    const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    return {
        paint,
        // jeda singkat supaya layar sempat menggambar ulang
        set: async (value, label) => { paint(value, label); await wait(40); },
        finish: async (label) => { paint(100, label); await wait(600); box.remove(); },
        close: () => box.remove()
    };
}
function readWithProgress(file, onProgress) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
        reader.onload = () => { onProgress(1); resolve(reader.result); };
        reader.onerror = () => reject(new Error('File tidak bisa dibaca.'));
        reader.readAsArrayBuffer(file);
    });
}

/* v3.1.1 — galeri ringan: thumbnail dibuat sekali lalu disimpan */
function shrinkImage(src, max, quality) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        if (!src.startsWith('data:') && !src.startsWith('blob:')) image.crossOrigin = 'anonymous';
        image.onload = () => {
            try {
                const k = Math.min(1, max / Math.max(image.width, image.height));
                const canvas = document.createElement('canvas');
                canvas.width = Math.max(1, Math.round(image.width * k));
                canvas.height = Math.max(1, Math.round(image.height * k));
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#fff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            } catch (err) { reject(err); }
        };
        image.onerror = () => reject(new Error('Gambar tidak bisa dibaca'));
        image.src = src;
    });
}
var thumbQueue = [], thumbBusy = false;
function queueThumb(photo, img) {
    thumbQueue.push({ photo, img, owner: loggedInUsername });
    if (!thumbBusy) makeThumbs();
}
async function makeThumbs() {
    thumbBusy = true;
    let made = 0;
    while (thumbQueue.length) {
        const { photo, img, owner } = thumbQueue.shift();
        if (owner !== loggedInUsername) continue;
        try {
            if (!photo.thumb) { photo.thumb = await shrinkImage(photo.photoUrl, 360, 0.72); made++; }
            img.src = photo.thumb;
        } catch (err) { img.src = photo.photoUrl; }
        await new Promise(resolve => setTimeout(resolve, 16)); // beri layar kesempatan menggambar
    }
    thumbBusy = false;
    if (made) await saveGalleryPhotos();
}
