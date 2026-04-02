/**
 * KKM Data Collection Form — Perjawatan KK/KD Kedah
 * Enhanced with: validation, progress bars, multi-JM, QR, audit log,
 * dark/light mode, WhatsApp share, expand/collapse all, dashboard.
 */

const DATA_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRtpINsKOYKzswzOf_Ez6cMkt_cqwMsQsvqDAFiouUQ6Y4t6OunqFIggChXAOnizyDbrYFhfgqojq-5/pub?gid=1836158245&single=true&output=csv';

// ===== COLUMN DEFINITIONS =====
const COLUMNS = [
    { key: 'daerah',           label: 'Daerah',                                             section: 'info',    editable: false },
    { key: 'namaKKKD',         label: 'Nama KK/KD',                                         section: 'info',    editable: false },
    { key: 'pjKjSn',           label: 'PJ/KJ/SN U5-U10',                                    section: 'staff',   editable: false },
    { key: 'isiPjKjSn',        label: 'Isi PJ/KJ/SN U5-U10',                                section: 'staff',   editable: false },
    { key: 'kosongPjKjSn',     label: 'Kosong PJ/KJ/SN U5-U10',                             section: 'staff',   editable: false },
    { key: 'jmU1U4',           label: 'JM U1-U4',                                           section: 'staff',   editable: false },
    { key: 'isiJmU1U4',        label: 'Isi JM U1-U4',                                       section: 'staff',   editable: false },
    { key: 'kosJmU1U4',        label: 'Kos JM U1-U4',                                       section: 'staff',   editable: false },
    { key: 'bebanKedatanganMCH', label: 'Beban Kedatangan Setahun (MCH)', section: 'ops', editable: true, type: 'number', placeholder: 'Jumlah MCH', validate: 'positiveInt' },
    { key: 'bebanKedatanganOPD', label: 'Beban Kedatangan Setahun (OPD)', section: 'ops', editable: true, type: 'number', placeholder: 'Jumlah OPD', validate: 'positiveInt' },
    { key: 'bebanKedatanganUKS', label: 'Beban Kedatangan Setahun (UKS)', section: 'ops', editable: true, type: 'number', placeholder: 'Jumlah UKS', validate: 'positiveInt' },
    { key: 'bebanKedatanganKB',  label: 'Beban Kedatangan Setahun (Klinik Bergerak)', section: 'ops', editable: true, type: 'number', placeholder: 'Jumlah Klinik Bergerak', validate: 'positiveInt' },
    { key: 'radiusKawasan',    label: 'Keluasan Kawasan Operasi KK/KD',                        section: 'ops',     editable: true, type: 'text', placeholder: 'cth: 15km persegi' },
    { key: 'jawatanJururawat', label: 'Jawatan Jururawat Terlatih (Tanpa PJ & KJ)',          section: 'jawatan', editable: true, alwaysEditable: true, type: 'number', placeholder: 'Bilangan', validate: 'positiveInt' },
    { key: 'jawatanJM',        label: 'Jawatan JM di KK/KD',                                 section: 'jawatan', editable: true, alwaysEditable: true, type: 'number', placeholder: 'Bilangan', validate: 'positiveInt' },
    { key: 'namaJM',           label: 'Nama JM Yang Bertugas',                                section: 'jm',      editable: true, type: 'textarea', placeholder: 'Nama penuh JM' },
    { key: 'tahunBerpencen',   label: 'Tahun Berpencen (Wajib/Pilihan)',                      section: 'jm',      editable: true, type: 'text', placeholder: 'cth: 2028 / Wajib', validate: 'year' },
    { key: 'tarikhPSL',        label: 'Tarikh Mengikuti/Tamat PSL',                           section: 'jm',      editable: true, type: 'date' },
    { key: 'tahunPSL',         label: 'Tahun Perancangan PSL',                                section: 'jm',      editable: true, type: 'text', placeholder: 'cth: 2026', validate: 'year' },
    { key: 'catatan',          label: 'Catatan',                                              section: 'jm',      editable: true, type: 'textarea', placeholder: 'Catatan tambahan' },
];

const VIRTUAL_COLUMNS = [
    { key: 'latitude',  label: 'Latitud',  section: 'lokasi', editable: true, type: 'location' },
    { key: 'longitude', label: 'Longitud', section: 'lokasi', editable: true, type: 'location' },
];

const ALL_COLUMNS = [...COLUMNS, ...VIRTUAL_COLUMNS];

const SECTIONS = {
    info:    { title: 'Maklumat Fasiliti', icon: 'building' },
    staff:   { title: 'Perjawatan (Sedia Ada)', icon: 'users' },
    ops:     { title: 'Maklumat Operasi', icon: 'activity' },
    jawatan: { title: 'Jawatan Semasa', icon: 'briefcase' },
    jm:      { title: 'Maklumat JM', icon: 'user' },
    lokasi:  { title: 'Koordinat Lokasi', icon: 'mappin' },
};

const SECTION_ICONS = {
    building: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    users: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    activity: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    briefcase: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    user: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    mappin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
};

// ===== STATE =====
let allData = [];
let userEdits = {};
let auditLog = [];
let multiJmData = {}; // { rowIndex: [ {nama, tahun, tarikhPSL, tahunPSL, catatan}, ... ] }
let map = null, mapMarker = null, mapSelectedLat = null, mapSelectedLng = null, mapTargetRowIndex = null;
let multiJmTargetRow = null;

// ===== VALIDATION =====
const validators = {
    positiveInt: (v) => {
        if (!v) return null;
        const n = parseInt(v);
        return isNaN(n) || n < 0 ? 'Sila masukkan nombor positif' : null;
    },
    year: (v) => {
        if (!v) return null;
        // Allow formats like "2028", "2028 / Wajib", "Wajib", "Pilihan"
        if (/wajib|pilihan/i.test(v)) return null;
        const match = v.match(/\d{4}/);
        if (match) {
            const y = parseInt(match[0]);
            return (y < 2020 || y > 2050) ? 'Tahun tidak sah (2020-2050)' : null;
        }
        return null;
    },
};

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    loadSavedEdits();
    loadAuditLog();
    loadMultiJmData();
    loadTheme();
    loadData();
    setupEventListeners();
});

// ===== DATA LOADING =====
async function loadData() {
    try {
        let r;
        try {
            r = await fetch(DATA_URL + '&t=' + new Date().getTime());
        } catch(err) {
            // Jika ada masalah CORS/redirect kerana borang dibuka secara "file:///" tempatan
            console.warn("Cuba menggunakan proxy penyelesaian CORS...");
            r = await fetch('https://api.allorigins.win/raw?url=' + encodeURIComponent(DATA_URL));
        }
        if (!r.ok) throw new Error('Fetch failed: ' + r.status);
        allData = parseCSV(await r.text());
        populateFilters();
        renderFacilities();
        updateStats();
        renderDashboard();
        hideLoading();
    } catch (e) {
        console.error(e);
        showToast('Ralat memuatkan data. Muat semula halaman.', 'error');
        hideLoading();
    }
}

function parseCSV(csv) {
    const lines = csv.split('\n').map(l => l.replace(/\r/g, '').trim()).filter(l => l);
    if (lines.length < 2) return [];
    
    const data = [];
    const CSV_KEYS = [
        'daerah', 'namaKKKD', 'longitude', 'latitude', 'pjKjSn', 'isiPjKjSn', 'kosongPjKjSn', 
        'jmU1U4', 'isiJmU1U4', 'kosJmU1U4', 
        'bebanKedatanganMCH', 'bebanKedatanganOPD', 'bebanKedatanganUKS', 'bebanKedatanganKB', 
        'radiusKawasan', 
        'jawatanJururawat', 'jawatanJM', 'namaJM', 'tahunBerpencen', 
        'tarikhPSL', 'tahunPSL', 'catatan'
    ];

    for (let i = 1; i < lines.length; i++) {
        const vals = parseCSVLine(lines[i]);
        if (vals.length < 2 || !vals[1]) continue;
        const row = {};
        
        VIRTUAL_COLUMNS.forEach(c => { row[c.key] = ''; });
        CSV_KEYS.forEach((key, idx) => { row[key] = (vals[idx] || '').trim(); });
        row._index = i - 1;
        data.push(row);
    }
    return data;
}

function parseCSVLine(line) {
    const r = []; let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') { if (inQ && line[i+1] === '"') { cur += '"'; i++; } else inQ = !inQ; }
        else if (ch === ',' && !inQ) { r.push(cur); cur = ''; }
        else cur += ch;
    }
    r.push(cur); return r;
}

// ===== FILTERS =====
function populateFilters() {
    const districts = [...new Set(allData.map(d => d.daerah))].sort();
    const sel = document.getElementById('districtFilter');
    districts.forEach(d => { const o = document.createElement('option'); o.value = d; o.textContent = d; sel.appendChild(o); });
}

function setupEventListeners() {
    document.getElementById('districtFilter').addEventListener('change', renderFacilities);
    document.getElementById('facilitySearch').addEventListener('input', debounce(renderFacilities, 250));
    document.getElementById('statusFilter').addEventListener('change', renderFacilities);
    document.getElementById('exportBtn').addEventListener('click', exportJSON);
    document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
    const syncBtn = document.getElementById('syncSheetsBtn');
    if(syncBtn) syncBtn.addEventListener('click', syncToGoogleSheets);
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);
    document.getElementById('printBtn').addEventListener('click', () => { expandCollapseAll(true); setTimeout(() => window.print(), 400); });
    document.getElementById('shareBtn').addEventListener('click', shareWhatsApp);
    document.getElementById('mapSearchInput').addEventListener('input', debounce(searchLocation, 500));
    document.getElementById('mapModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeMapModal(); });
    document.getElementById('qrModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeQRModal(); });
    document.getElementById('multiJmModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeMultiJmModal(); });
    document.getElementById('auditModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeAuditModal(); });
    document.addEventListener('click', e => { if (!e.target.closest('.map-search-bar')) document.getElementById('mapSearchResults').classList.remove('visible'); });
}

function getFilteredData() {
    const d = document.getElementById('districtFilter').value;
    const s = document.getElementById('facilitySearch').value.toLowerCase().trim();
    const st = document.getElementById('statusFilter').value;
    return allData.filter(row => {
        if (d && row.daerah !== d) return false;
        if (s && !row.namaKKKD.toLowerCase().includes(s) && !row.daerah.toLowerCase().includes(s)) return false;
        if (st === 'incomplete' && !hasEmptyCells(row)) return false;
        if (st === 'complete' && hasEmptyCells(row)) return false;
        return true;
    });
}

function renderFacilities() {
    const container = document.getElementById('facilityContainer');
    const noResults = document.getElementById('noResults');
    const filtered = getFilteredData();

    // Preserve states
    const isFirstRender = !document.querySelector('.district-group');
    const openDistricts = isFirstRender ? null : Array.from(document.querySelectorAll('.district-cards:not(.collapsed)')).map(el => el.dataset.districtId);
    const openCards = isFirstRender ? [] : Array.from(document.querySelectorAll('.card-body.expanded')).map(el => el.closest('.facility-card').dataset.index);

    container.innerHTML = '';

    if (filtered.length === 0) { noResults.style.display = 'block'; return; }
    noResults.style.display = 'none';

    const groups = {};
    filtered.forEach(row => { if (!groups[row.daerah]) groups[row.daerah] = []; groups[row.daerah].push(row); });

    Object.keys(groups).sort().forEach(district => {
        const rows = groups[district];
        const completed = rows.filter(r => !hasEmptyCells(r)).length;
        const pct = Math.round((completed / rows.length) * 100);

        const isOpen = openDistricts === null ? true : openDistricts.includes(district);
        const collapseClass = isOpen ? '' : 'collapsed';

        const groupEl = document.createElement('div');
        groupEl.className = 'district-group';
        groupEl.innerHTML = `
            <div class="district-header" onclick="toggleDistrictGroup(this)">
                <div class="district-toggle ${collapseClass}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></div>
                <span class="district-name">${district}</span>
                <span class="district-count">${rows.length} fasiliti</span>
                <div class="district-progress">
                    <div class="district-progress-bar"><div class="district-progress-fill" style="width:${pct}%;background:${pct===100?'var(--success)':'linear-gradient(90deg,var(--warning),var(--success))'}"></div></div>
                </div>
                <span class="district-pct">${pct}%</span>
            </div>
            <div class="district-cards ${collapseClass}" data-district-id="${district}">${rows.map((r, i) => createFacilityCard(r, i, openCards)).join('')}</div>
        `;
        container.appendChild(groupEl);
    });
    updateStats();
}

function createFacilityCard(row, animDelay, openCards = []) {
    const isEmpty = hasEmptyCells(row);
    const emptyCount = countEmptyCells(row);
    const statusClass = isEmpty ? 'incomplete' : 'complete';
    const cardClass = isEmpty ? 'has-empty' : 'complete';
    const statusText = isEmpty ? `${emptyCount} kosong` : '✓ Lengkap';
    const isExpanded = openCards.includes(row._index.toString());
    const expandClass = isExpanded ? 'expanded' : '';

    const sectionOrder = ['info', 'staff', 'ops', 'jawatan', 'jm', 'lokasi'];
    let sectionsHTML = '';

    sectionOrder.forEach(sk => {
        if (sk === 'lokasi') { sectionsHTML += createLocationSection(row); return; }
        const cols = COLUMNS.filter(c => c.section === sk);
        if (!cols.length) return;
        const meta = SECTIONS[sk];

        let extra = '';
        if (sk === 'jm') {
            const jmCount = (multiJmData[row._index] || []).length;
            extra = `<button class="multi-jm-btn" onclick="event.stopPropagation();openMultiJmModal(${row._index},'${row.namaKKKD.replace(/'/g,"\\'")}')">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                ${jmCount > 0 ? `${jmCount} JM didaftarkan` : 'Tambah berbilang JM'}
            </button>`;
        }

        sectionsHTML += `
            <div class="data-section">
                <div class="section-title"><span class="section-icon">${SECTION_ICONS[meta.icon]}</span>${meta.title}</div>
                <div class="data-grid">${cols.map(c => createFieldHTML(row, c)).join('')}</div>
                ${extra}
            </div>`;
    });

    return `
        <div class="facility-card ${cardClass}" style="animation-delay:${animDelay*0.03}s" data-index="${row._index}">
            <div class="card-header" onclick="toggleCard(this)">
                <div class="card-header-left">
                    <span class="card-facility-name">${row.namaKKKD}</span>
                    <span class="card-district-tag">${row.daerah}</span>
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    <button class="icon-btn" onclick="event.stopPropagation();resetFacility(${row._index},'${row.namaKKKD.replace(/'/g,"\\'")}')" style="width:24px;height:24px;border:none;background:transparent;color:var(--error);" title="Reset/Padam Isi Fasiliti Ini">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                    <div class="card-status ${statusClass}"><span class="status-dot ${isEmpty?'pulse':''}"></span><span>${statusText}</span></div>
                    <div class="card-expand-icon ${expandClass}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></div>
                </div>
            </div>
            <div class="card-body ${expandClass}"><div class="card-body-inner">${sectionsHTML}</div></div>
        </div>`;
}

function createFieldHTML(row, col) {
    const orig = row[col.key];
    const saved = userEdits[row._index]?.[col.key];
    const display = saved !== undefined ? saved : orig;
    const isEmpty = !orig && orig !== 0 && orig !== '0';

    let fieldHTML = '';

    if (!col.editable) {
        fieldHTML = `<div class="data-field"><label class="field-label">${col.label}</label><div class="field-value readonly">${display || '—'}</div></div>`;
    } else if (col.alwaysEditable) {
        const val = saved !== undefined ? saved : orig;
        const badge = isEmpty ? '<span class="field-required-badge">Perlu Diisi</span>' : '<span class="field-edit-badge">Boleh Edit</span>';
        const cls = val ? 'editable-existing' : '';
        const err = col.validate ? `<div class="field-error" id="err_${row._index}_${col.key}"></div>` : '';
        fieldHTML = `<div class="data-field"><label class="field-label">${col.label}</label>${badge}
            <input class="field-input ${cls}" type="${col.type||'text'}" placeholder="${col.placeholder||''}" value="${val||''}" data-row="${row._index}" data-col="${col.key}" ${col.validate?`data-validate="${col.validate}"`:''}  oninput="handleInput(this)">${err}</div>`;
    } else if (!isEmpty) {
        fieldHTML = `<div class="data-field"><label class="field-label">${col.label}</label><div class="field-value readonly">${display}</div></div>`;
    } else {
        const filledCls = saved ? 'filled' : '';
        const err = col.validate ? `<div class="field-error" id="err_${row._index}_${col.key}"></div>` : '';

        if (col.type === 'textarea') {
            fieldHTML = `<div class="data-field"><label class="field-label">${col.label}</label><span class="field-required-badge">Perlu Diisi</span>
                <textarea class="field-input ${filledCls}" placeholder="${col.placeholder||''}" data-row="${row._index}" data-col="${col.key}" oninput="handleInput(this)">${saved||''}</textarea></div>`;
        } else {
            fieldHTML = `<div class="data-field"><label class="field-label">${col.label}</label><span class="field-required-badge">Perlu Diisi</span>
                <input class="field-input ${filledCls}" type="${col.type||'text'}" placeholder="${col.placeholder||''}" value="${saved||''}" data-row="${row._index}" data-col="${col.key}" ${col.validate?`data-validate="${col.validate}"`:''}  oninput="handleInput(this)">${err}</div>`;
        }
    }

    if (col.key === 'jawatanJururawat') {
        const sediaAda = parseInt(row.pjKjSn) || 0;
        const pengisian = parseInt(display) || 0;
        const beza = pengisian - sediaAda;
        const bezaText = beza > 0 ? `+${beza} (Lebih)` : beza < 0 ? `${beza} (Kurang)` : `0 (Sama)`;
        const bezaColor = beza === 0 ? 'var(--text-secondary)' : (beza > 0 ? 'var(--info)' : 'var(--danger)');
        const showAlasan = beza !== 0;
        
        const alasanVal = userEdits[row._index]?.alasanBezaJururawat || '';
        const filledClsA = alasanVal ? 'filled' : '';
        
        fieldHTML += `
        <div class="beza-wrapper" style="font-size: 0.85rem; margin-top: 6px; padding: 10px; background: rgba(0,0,0,0.03); border-radius: var(--radius-sm); grid-column: 1/-1; border-left: 3px solid var(--primary);">
            <div style="display:flex; justify-content:space-between; margin-bottom: 4px;">
                <span>Perjawatan Sedia Ada (PJ/KJ/SN):</span> <strong>${sediaAda}</strong>
            </div>
            <div style="display:flex; justify-content:space-between;">
                <span>Beza Pengisian:</span> <strong id="beza_text_${row._index}" style="color: ${bezaColor}">${bezaText}</strong>
            </div>
            
            <div id="alasan_container_${row._index}" style="margin-top: 10px; display: ${showAlasan ? 'block' : 'none'};">
                <label class="field-label" style="color:var(--danger); display: flex; justify-content: space-between;">Penjelasan Kekurangan/Lebihan <span class="field-required-badge" style="display:inline-block;">Perlu Diisi</span></label>
                <textarea class="field-input ${filledClsA}" placeholder="Nyatakan sebab perbezaan perjawatan..." data-row="${row._index}" data-col="alasanBezaJururawat" oninput="handleInput(this)" style="min-height: 60px;">${alasanVal}</textarea>
            </div>
        </div>`;
    }

    return fieldHTML;
}

function createLocationSection(row) {
    const lat = userEdits[row._index]?.latitude || '';
    const lng = userEdits[row._index]?.longitude || '';
    const hasCoords = lat && lng;
    const btnText = hasCoords ? `📍 ${parseFloat(lat).toFixed(6)}, ${parseFloat(lng).toFixed(6)}` : '📍 Pilih Lokasi di Peta';
    const coordsInfo = hasCoords ? `<div class="location-coords-text">Lat: ${lat} | Lng: ${lng}</div>` : '';

    return `<div class="data-section">
        <div class="section-title"><span class="section-icon">${SECTION_ICONS.mappin}</span>${SECTIONS.lokasi.title}</div>
        <div class="data-grid"><div class="data-field" style="grid-column:1/-1;">
            <label class="field-label">Lokasi GPS</label><span class="field-required-badge">Perlu Diisi</span>
            <button class="location-picker-btn ${hasCoords?'has-coords':''}" onclick="openMapModal(${row._index},'${row.namaKKKD.replace(/'/g,"\\'")}')">
                ${btnText}</button>${coordsInfo}
        </div></div></div>`;
}

// ===== DASHBOARD =====
function renderDashboard() {
    const grid = document.getElementById('dashboardGrid');
    const groups = {};
    allData.forEach(r => { if (!groups[r.daerah]) groups[r.daerah] = []; groups[r.daerah].push(r); });

    let html = '';
    Object.keys(groups).sort().forEach(district => {
        const rows = groups[district];
        const completed = rows.filter(r => !hasEmptyCells(r)).length;
        const pct = Math.round((completed / rows.length) * 100);
        const color = pct === 100 ? 'var(--success)' : pct > 50 ? 'var(--warning)' : 'var(--error)';

        html += `<div class="dash-card">
            <div class="dash-card-title">${district}</div>
            <div class="dash-card-value" style="color:${color}">${completed}/${rows.length}</div>
            <div class="dash-card-bar"><div class="dash-card-fill" style="width:${pct}%;background:${color}"></div></div>
        </div>`;
    });
    grid.innerHTML = html;
}

function toggleDashboard() {
    const body = document.getElementById('dashboardBody');
    const icon = document.querySelector('.dash-toggle-icon');
    body.classList.toggle('open');
    icon.classList.toggle('open');
}

// ===== INTERACTIONS =====
function toggleCard(headerEl) {
    const body = headerEl.nextElementSibling;
    const icon = headerEl.querySelector('.card-expand-icon');
    body.classList.toggle('expanded');
    icon.classList.toggle('expanded');
}

function toggleDistrictGroup(headerEl) {
    const cards = headerEl.nextElementSibling;
    const toggle = headerEl.querySelector('.district-toggle');
    cards.classList.toggle('collapsed');
    toggle.classList.toggle('collapsed');
}

function expandCollapseAll(expand) {
    document.querySelectorAll('.card-body').forEach(b => {
        expand ? b.classList.add('expanded') : b.classList.remove('expanded');
    });
    document.querySelectorAll('.card-expand-icon').forEach(i => {
        expand ? i.classList.add('expanded') : i.classList.remove('expanded');
    });
    document.querySelectorAll('.district-cards').forEach(c => {
        expand ? c.classList.remove('collapsed') : c.classList.add('collapsed');
    });
    document.querySelectorAll('.district-toggle').forEach(t => {
        expand ? t.classList.remove('collapsed') : t.classList.add('collapsed');
    });
}

function resetFacility(rowIdx, name) {
    if(!confirm(`Anda pasti mahu MENJADIKAN KOSONG dan memadam kesemua data yang telah diisi untuk fasiliti ${name}?`)) return;
    delete userEdits[rowIdx];
    delete multiJmData[rowIdx];
    saveEdits();
    localStorage.setItem('kkKdMultiJm', JSON.stringify(multiJmData));
    addAuditEntry(name, 'Reset Data', 'Pelbagai Isi', 'Kosong');
    renderFacilities();
    showToast(`Semua data ${name} dipadamkan`, 'success');
}

function handleInput(el) {
    const rowIdx = parseInt(el.dataset.row);
    const colKey = el.dataset.col;
    const value = el.value.trim();
    const validateKey = el.dataset.validate;

    // Validation
    if (validateKey && validators[validateKey]) {
        const err = validators[validateKey](value);
        const errEl = document.getElementById(`err_${rowIdx}_${colKey}`);
        if (err) {
            el.classList.add('invalid');
            if (errEl) { errEl.textContent = err; errEl.classList.add('show'); }
        } else {
            el.classList.remove('invalid');
            if (errEl) { errEl.classList.remove('show'); }
        }
    }

    if (!userEdits[rowIdx]) userEdits[rowIdx] = {};

    const oldVal = userEdits[rowIdx][colKey];
    if (value) {
        userEdits[rowIdx][colKey] = value;
        el.classList.add('filled');
        el.classList.remove('editable-existing');
    } else {
        delete userEdits[rowIdx][colKey];
        el.classList.remove('filled');
        if (!Object.keys(userEdits[rowIdx]).length) delete userEdits[rowIdx];
    }

    // Dynamic Differences update for jawatanJururawat
    if (colKey === 'jawatanJururawat' || colKey === 'alasanBezaJururawat') {
        const rowData = allData.find(r => r._index === rowIdx);
        if (rowData) {
            const sediaAda = parseInt(rowData.pjKjSn) || 0;
            const pengisianStr = colKey === 'jawatanJururawat' ? value : (userEdits[rowIdx]?.jawatanJururawat !== undefined ? userEdits[rowIdx].jawatanJururawat : rowData.jawatanJururawat);
            const pengisian = parseInt(pengisianStr) || 0;
            const beza = pengisian - sediaAda;
            
            const bTextEl = document.getElementById(`beza_text_${rowIdx}`);
            if (bTextEl) {
                bTextEl.textContent = beza > 0 ? `+${beza} (Lebih)` : beza < 0 ? `${beza} (Kurang)` : `0 (Sama)`;
                bTextEl.style.color = beza === 0 ? 'var(--text-secondary)' : (beza > 0 ? 'var(--info)' : 'var(--danger)');
            }
            
            const aContainer = document.getElementById(`alasan_container_${rowIdx}`);
            if (aContainer) {
                aContainer.style.display = beza !== 0 ? 'block' : 'none';
            }
            
            if (beza === 0 && userEdits[rowIdx] && userEdits[rowIdx].alasanBezaJururawat) {
                delete userEdits[rowIdx].alasanBezaJururawat;
                const ta = document.querySelector(`textarea[data-col="alasanBezaJururawat"][data-row="${rowIdx}"]`);
                if (ta) { ta.value = ''; ta.classList.remove('filled'); }
            }
        }
    }

    // Audit
    const row = allData.find(r => r._index === rowIdx);
    if (row && value !== oldVal) {
        addAuditEntry(row.namaKKKD, colKey, oldVal || '(kosong)', value || '(kosong)');
    }

    saveEdits();
    updateAutoSave();
    updateCardStatus(el);
    updateStats();
}

function updateCardStatus(el) {
    const card = el.closest('.facility-card');
    if (!card) return;
    const rowIdx = parseInt(card.dataset.index);
    const row = allData.find(r => r._index === rowIdx);
    if (!row) return;
    const emptyCount = countEmptyCells(row);
    const statusEl = card.querySelector('.card-status');
    const dot = card.querySelector('.status-dot');
    if (emptyCount === 0) {
        card.className = 'facility-card complete';
        statusEl.className = 'card-status complete';
        statusEl.querySelector('span:last-child').textContent = '✓ Lengkap';
        dot.classList.remove('pulse');
    } else {
        card.className = 'facility-card has-empty';
        statusEl.className = 'card-status incomplete';
        statusEl.querySelector('span:last-child').textContent = `${emptyCount} kosong`;
        dot.classList.add('pulse');
    }
}

// ===== MAP MODAL =====
function openMapModal(rowIndex, facilityName) {
    mapTargetRowIndex = rowIndex;
    mapSelectedLat = null; mapSelectedLng = null;
    const modal = document.getElementById('mapModal');
    modal.classList.add('active');
    document.getElementById('mapCoordsText').textContent = 'Klik pada peta — ' + facilityName;
    document.getElementById('mapConfirmBtn').disabled = true;
    document.getElementById('mapSearchInput').value = '';

    const eLat = userEdits[rowIndex]?.latitude;
    const eLng = userEdits[rowIndex]?.longitude;

    setTimeout(() => {
        if (map) { map.remove(); map = null; }
        const cLat = eLat ? parseFloat(eLat) : 6.12, cLng = eLng ? parseFloat(eLng) : 100.73, zoom = eLat ? 16 : 9;
        map = L.map('mapContainer').setView([cLat, cLng], zoom);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OSM', maxZoom: 19 }).addTo(map);
        if (eLat && eLng) {
            mapSelectedLat = parseFloat(eLat); mapSelectedLng = parseFloat(eLng);
            mapMarker = L.marker([mapSelectedLat, mapSelectedLng]).addTo(map);
            updateMapCoords(); document.getElementById('mapConfirmBtn').disabled = false;
        }
        map.on('click', e => {
            mapSelectedLat = e.latlng.lat; mapSelectedLng = e.latlng.lng;
            if (mapMarker) mapMarker.setLatLng(e.latlng); else mapMarker = L.marker(e.latlng).addTo(map);
            updateMapCoords(); document.getElementById('mapConfirmBtn').disabled = false;
        });
        if (!eLat) searchForFacility(facilityName);
    }, 100);
}

function closeMapModal() {
    document.getElementById('mapModal').classList.remove('active');
    document.getElementById('mapSearchResults').classList.remove('visible');
    if (map) { map.remove(); map = null; } mapMarker = null;
}

function updateMapCoords() {
    if (mapSelectedLat !== null) document.getElementById('mapCoordsText').textContent = `Lat: ${mapSelectedLat.toFixed(6)}  |  Lng: ${mapSelectedLng.toFixed(6)}`;
}

function confirmMapSelection() {
    if (mapSelectedLat === null || mapTargetRowIndex === null) return;
    if (!userEdits[mapTargetRowIndex]) userEdits[mapTargetRowIndex] = {};
    userEdits[mapTargetRowIndex].latitude = mapSelectedLat.toFixed(6);
    userEdits[mapTargetRowIndex].longitude = mapSelectedLng.toFixed(6);
    const row = allData.find(r => r._index === mapTargetRowIndex);
    addAuditEntry(row?.namaKKKD || '', 'lokasi', '(kosong)', `${mapSelectedLat.toFixed(6)}, ${mapSelectedLng.toFixed(6)}`);
    saveEdits(); updateAutoSave(); closeMapModal(); renderFacilities(); showToast('📍 Koordinat disimpan', 'success');
}

function useMyLocation() {
    if (!navigator.geolocation) { showToast('Geolocation tidak disokong', 'error'); return; }
    showToast('🔍 Mengesan lokasi...', 'success');
    navigator.geolocation.getCurrentPosition(pos => {
        mapSelectedLat = pos.coords.latitude; mapSelectedLng = pos.coords.longitude;
        if (map) { map.setView([mapSelectedLat, mapSelectedLng], 16); if (mapMarker) mapMarker.setLatLng([mapSelectedLat, mapSelectedLng]); else mapMarker = L.marker([mapSelectedLat, mapSelectedLng]).addTo(map); }
        updateMapCoords(); document.getElementById('mapConfirmBtn').disabled = false;
    }, () => showToast('Gagal mengesan lokasi', 'error'), { enableHighAccuracy: true, timeout: 10000 });
}

async function searchLocation() {
    const q = document.getElementById('mapSearchInput').value.trim();
    const rd = document.getElementById('mapSearchResults');
    if (q.length < 3) { rd.classList.remove('visible'); return; }
    try {
        const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q+', Kedah, Malaysia')}&limit=5`);
        const res = await r.json();
        rd.innerHTML = res.length ? res.map(r => `<div class="map-search-result-item" onclick="selectSearchResult(${r.lat},${r.lon},'${r.display_name.replace(/'/g,"\\'")}')">${r.display_name}</div>`).join('') : '<div class="map-search-result-item">Tiada hasil</div>';
        rd.classList.add('visible');
    } catch(e) {}
}

async function searchForFacility(name) {
    try { const r = await(await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(name+', Kedah, Malaysia')}&limit=1`)).json(); if (r.length && map) map.setView([parseFloat(r[0].lat), parseFloat(r[0].lon)], 14); } catch(e) {}
}

function selectSearchResult(lat, lon, name) {
    mapSelectedLat = lat; mapSelectedLng = lon;
    if (map) { map.setView([lat, lon], 16); if (mapMarker) mapMarker.setLatLng([lat, lon]); else mapMarker = L.marker([lat, lon]).addTo(map); }
    updateMapCoords(); document.getElementById('mapConfirmBtn').disabled = false;
    document.getElementById('mapSearchResults').classList.remove('visible');
    document.getElementById('mapSearchInput').value = name;
}

// ===== MULTI-JM MODAL =====
function openMultiJmModal(rowIndex, facilityName) {
    multiJmTargetRow = rowIndex;
    document.getElementById('multiJmFacility').textContent = facilityName;
    const body = document.getElementById('multiJmBody');
    const existing = multiJmData[rowIndex] || [];
    if (existing.length === 0) existing.push({ nama: '', tahun: '', tarikhPSL: '', tahunPSL: '', catatan: '' });
    body.innerHTML = existing.map((jm, i) => createJmRow(jm, i)).join('');
    document.getElementById('multiJmModal').classList.add('active');
}

function closeMultiJmModal() { document.getElementById('multiJmModal').classList.remove('active'); }

function createJmRow(jm, index) {
    return `<div class="jm-row" data-jm-index="${index}">
        <div><div class="jm-row-label">Nama JM #${index + 1}</div><input type="text" value="${jm.nama || ''}" data-field="nama" placeholder="Nama penuh"></div>
        <div><div class="jm-row-label">Tahun Berpencen</div><input type="text" value="${jm.tahun || ''}" data-field="tahun" placeholder="cth: 2028 / Wajib"></div>
        <div><div class="jm-row-label">Tarikh PSL</div><input type="date" value="${jm.tarikhPSL || ''}" data-field="tarikhPSL"></div>
        <div><div class="jm-row-label">Tahun PSL</div><input type="text" value="${jm.tahunPSL || ''}" data-field="tahunPSL" placeholder="cth: 2026"></div>
        <div style="grid-column: 1 / -1;"><div class="jm-row-label">Catatan</div><input type="text" value="${jm.catatan || ''}" data-field="catatan" placeholder="Catatan tambahan"></div>
        <button class="jm-remove" onclick="removeJmRow(this)" style="grid-column: 1 / -1;" title="Buang">Hapus JM Ini</button>
    </div>`;
}

function addJmRow() {
    const body = document.getElementById('multiJmBody');
    const idx = body.children.length;
    body.insertAdjacentHTML('beforeend', createJmRow({ nama: '', tahun: '', tarikhPSL: '', tahunPSL: '', catatan: '' }, idx));
}

function removeJmRow(btn) {
    const row = btn.closest('.jm-row');
    if (document.getElementById('multiJmBody').children.length > 1) row.remove();
}

function saveMultiJm() {
    const body = document.getElementById('multiJmBody');
    const entries = [];
    body.querySelectorAll('.jm-row').forEach(row => {
        const jm = {};
        row.querySelectorAll('input').forEach(inp => { jm[inp.dataset.field] = inp.value.trim(); });
        if (jm.nama) entries.push(jm);
    });
    multiJmData[multiJmTargetRow] = entries;

    // Update all 5 main fields with concatenated strings
    if (entries.length > 0 && !userEdits[multiJmTargetRow]) userEdits[multiJmTargetRow] = {};
    if (entries.length > 0) {
        const names = entries.map(e => e.nama).filter(Boolean).join(', ');
        const years = entries.map(e => e.tahun).filter(Boolean).join(', ');
        const tarikh = entries.map(e => e.tarikhPSL).filter(Boolean).join(', ');
        const pslYears = entries.map(e => e.tahunPSL).filter(Boolean).join(', ');
        const catatanStr = entries.map(e => e.catatan).filter(Boolean).join(', ');
        
        if (names) userEdits[multiJmTargetRow].namaJM = names;
        if (years) userEdits[multiJmTargetRow].tahunBerpencen = years;
        if (tarikh) userEdits[multiJmTargetRow].tarikhPSL = tarikh;
        if (pslYears) userEdits[multiJmTargetRow].tahunPSL = pslYears;
        if (catatanStr) userEdits[multiJmTargetRow].catatan = catatanStr;
    }

    localStorage.setItem('kkKdMultiJm', JSON.stringify(multiJmData));
    saveEdits(); updateAutoSave();
    closeMultiJmModal();
    renderFacilities();
    const row = allData.find(r => r._index === multiJmTargetRow);
    addAuditEntry(row?.namaKKKD || '', 'multiJM', '', `${entries.length} JM didaftarkan`);
    showToast(`👥 ${entries.length} JM berjaya disimpan`, 'success');
}

function loadMultiJmData() {
    try { const s = localStorage.getItem('kkKdMultiJm'); if (s) multiJmData = JSON.parse(s); } catch(e) {}
}

// ===== AUDIT LOG =====
function addAuditEntry(facility, field, oldVal, newVal) {
    const entry = { time: new Date().toISOString(), facility, field, oldVal, newVal };
    auditLog.unshift(entry);
    if (auditLog.length > 200) auditLog.pop();
    try { localStorage.setItem('kkKdAudit', JSON.stringify(auditLog)); } catch(e) {}
}

function loadAuditLog() {
    try { const s = localStorage.getItem('kkKdAudit'); if (s) auditLog = JSON.parse(s); } catch(e) {}
}

function showAuditLog() {
    const body = document.getElementById('auditBody');
    if (auditLog.length === 0) { body.innerHTML = '<p class="audit-empty">Tiada log perubahan.</p>'; }
    else {
        body.innerHTML = auditLog.slice(0, 50).map(e => {
            const t = new Date(e.time); const ts = `${t.toLocaleDateString('ms')} ${t.toLocaleTimeString('ms')}`;
            return `<div class="audit-entry"><span class="audit-time">${ts}</span> <span class="audit-action"><strong>${e.facility}</strong> — ${e.field}: <em>${e.oldVal}</em> → <em>${e.newVal}</em></span></div>`;
        }).join('');
    }
    document.getElementById('auditModal').classList.add('active');
}

function closeAuditModal() { document.getElementById('auditModal').classList.remove('active'); }

// ===== THEME =====
function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('kkKdTheme', next);
}

function loadTheme() {
    const saved = localStorage.getItem('kkKdTheme');
    if (saved) document.documentElement.setAttribute('data-theme', saved);
}

// ===== WHATSAPP SHARE =====
function shareWhatsApp() {
    const url = window.location.href;
    const msg = `📋 Borang Pengumpulan Data Perjawatan KK/KD Kedah\n\nSila isi borang di pautan berikut:\n${url}\n\nArahan:\n• Buka pautan\n• Pilih daerah anda\n• Isi ruangan yang bertanda "PERLU DIISI"\n• Data akan disimpan secara automatik`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
}

// ===== QR CODE =====
function showQRCode() {
    const img = document.getElementById('qrImage');
    const url = encodeURIComponent(window.location.href);
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${url}&color=1a1d2e&bgcolor=ffffff`;
    
    img.onload = () => {
        document.getElementById('qrModal').classList.add('active');
    };
    img.onerror = () => {
        showToast('Gagal menjana QR Code', 'error');
    };
}

function closeQRModal() { document.getElementById('qrModal').classList.remove('active'); }

function downloadQR() {
    const img = document.getElementById('qrImage');
    fetch(img.src)
        .then(res => res.blob())
        .then(blob => {
            const a = document.createElement('a');
            a.download = 'borang_kkkd_qr.png';
            a.href = URL.createObjectURL(blob);
            a.click();
            URL.revokeObjectURL(a.href);
        })
        .catch(() => showToast('Gagal memuat turun QR', 'error'));
}

// ===== AUTO-SAVE INDICATOR =====
function updateAutoSave() {
    const indicator = document.getElementById('autoSaveIndicator');
    const text = indicator.querySelector('.save-text');
    const now = new Date();
    text.textContent = `Disimpan ${now.toLocaleTimeString('ms', { hour: '2-digit', minute: '2-digit' })}`;
    indicator.classList.add('saved');
    setTimeout(() => indicator.classList.remove('saved'), 3000);
}

// ===== HELPERS =====
function hasEmptyCells(row) {
    const colsEmpty = ALL_COLUMNS.some(col => { if (!col.editable) return false; const val = userEdits[row._index]?.[col.key] || row[col.key]; return !val && val !== 0 && val !== '0'; });
    if (colsEmpty) return true;
    
    const beza = (parseInt(userEdits[row._index]?.jawatanJururawat !== undefined ? userEdits[row._index].jawatanJururawat : row.jawatanJururawat) || 0) - (parseInt(row.pjKjSn) || 0);
    if (beza !== 0 && !userEdits[row._index]?.alasanBezaJururawat) return true;
    
    return false;
}

function countEmptyCells(row) {
    let count = ALL_COLUMNS.filter(col => { if (!col.editable) return false; const val = userEdits[row._index]?.[col.key] || row[col.key]; return !val && val !== 0 && val !== '0'; }).length;
    
    const beza = (parseInt(userEdits[row._index]?.jawatanJururawat !== undefined ? userEdits[row._index].jawatanJururawat : row.jawatanJururawat) || 0) - (parseInt(row.pjKjSn) || 0);
    if (beza !== 0 && !userEdits[row._index]?.alasanBezaJururawat) count++;
    
    return count;
}

function updateStats() {
    const total = allData.length;
    const incomplete = allData.filter(r => hasEmptyCells(r)).length;
    const complete = total - incomplete;
    const pct = total ? Math.round((complete / total) * 100) : 0;

    document.getElementById('totalFacilities').textContent = total;
    document.getElementById('incompleteCount').textContent = incomplete;
    document.getElementById('completeCount').textContent = complete;
    document.getElementById('completionPct').textContent = pct + '%';
    document.getElementById('overallProgressBar').style.width = pct + '%';
}

function hideLoading() { setTimeout(() => document.getElementById('loadingOverlay').classList.add('hidden'), 400); }
function debounce(fn, d) { let t; return function(...a) { clearTimeout(t); t = setTimeout(() => fn.apply(this, a), d); }; }

// ===== PERSISTENCE =====
function saveEdits() { try { localStorage.setItem('kkKdFormEdits', JSON.stringify(userEdits)); } catch(e) {} }
function loadSavedEdits() { try { const s = localStorage.getItem('kkKdFormEdits'); if (s) userEdits = JSON.parse(s); } catch(e) {} }

// ===== EXPORT =====
function exportJSON() {
    const data = allData.map(row => {
        const m = {}; ALL_COLUMNS.forEach(c => { const s = userEdits[row._index]?.[c.key]; m[c.label] = s !== undefined ? s : row[c.key]; });
        if (userEdits[row._index]?.alasanBezaJururawat) m['Penjelasan Kurang/Lebih Jururawat'] = userEdits[row._index].alasanBezaJururawat;
        if (multiJmData[row._index]?.length) m['Senarai JM'] = multiJmData[row._index];
        return m;
    });
    downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `perjawatan_kkkd_${getDateStr()}.json`);
    showToast('✅ JSON dieksport', 'success');
}

function exportCSV() {
    const headers = ALL_COLUMNS.map(c => `"${c.label}"`);
    headers.push('"Penjelasan Kurang/Lebih Jururawat"');
    
    const rows = allData.map(row => {
        const vals = ALL_COLUMNS.map(c => { const s = userEdits[row._index]?.[c.key]; return `"${((s !== undefined ? s : row[c.key]) || '').replace(/"/g, '""')}"`; });
        vals.push(`"${(userEdits[row._index]?.alasanBezaJururawat || '').replace(/"/g, '""')}"`);
        return vals.join(',');
    });
    downloadBlob(new Blob(['\uFEFF' + [headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8' }), `perjawatan_kkkd_${getDateStr()}.csv`);
    showToast('✅ CSV dieksport', 'success');
}

function downloadBlob(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(u); }
function getDateStr() { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`; }

// ===== GOOGLE SHEETS SYNC =====
// Tukarkan URL ini kepada URL Web App Google Apps Script anda
const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwquGlpt1ckRW08HhsbV1w_fd1orjn-NJ8aBh6nIWntCiVejReq8ly3OKBcMkAAPgFj/exec';

async function syncToGoogleSheets() {
    if (!GOOGLE_APPS_SCRIPT_URL) {
        showToast('Sila masukkan URL Google Apps Script di app.js (GOOGLE_APPS_SCRIPT_URL)', 'error');
        return;
    }
    
    showToast('Sedang memuat naik data ke Google Sheets...', 'success');
    
    const CSV_KEYS_SYNC = [
        'daerah', 'namaKKKD', 'longitude', 'latitude', 'pjKjSn', 'isiPjKjSn', 'kosongPjKjSn', 
        'jmU1U4', 'isiJmU1U4', 'kosJmU1U4', 
        'bebanKedatanganMCH', 'bebanKedatanganOPD', 'bebanKedatanganUKS', 'bebanKedatanganKB', 
        'radiusKawasan', 
        'jawatanJururawat', 'jawatanJM', 'namaJM', 'tahunBerpencen', 
        'tarikhPSL', 'tahunPSL', 'catatan'
    ];

    // Hanya hantar data fasiliti yang ada perubahan sahaja (Elak kacau data orang lain!)
    const editedRows = [];
    allData.forEach(row => {
        if (userEdits[row._index] || multiJmData[row._index]) {
            const rowArray = CSV_KEYS_SYNC.map(key => {
                const s = userEdits[row._index]?.[key];
                return s !== undefined ? s : (row[key] || '');
            });
            const alasan = userEdits[row._index]?.alasanBezaJururawat || '';
            editedRows.push({
                absoluteRow: row._index + 2, // Tambah 2 untuk setara dengan nombor baris di Google Sheet
                rowData: [...rowArray, alasan]
            });
        }
    });

    if (editedRows.length === 0) {
        showToast('Tiada perubahan untuk disimpan', 'info');
        return;
    }

    const payload = {
        action: 'UPDATE_SPECIFIC',
        updates: editedRows
    };

    try {
        const r = await fetch(GOOGLE_APPS_SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify(payload),
            headers: {
                'Content-Type': 'text/plain;charset=utf-8'
            }
        });
        showToast('✅ Berjaya disimpan ke Google Sheets!', 'success');
    } catch (e) {
        console.error('Error syncing:', e);
        showToast('Gagal menyambung ke Google Sheets', 'error');
    }
}

// ===== TOAST =====
function showToast(msg, type = 'success') { const t = document.getElementById('toast'); t.textContent = msg; t.className = `toast ${type} show`; setTimeout(() => t.classList.remove('show'), 3500); }
