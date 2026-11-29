import { AuthManager } from './auth.js';
import { DataManager, CartManager } from './data.js';
import { UIManager } from './ui.js';

// GANTI NOMOR WHATSAPP TOKO ANDA DI SINI (Awali dengan 62)
const NOMOR_WA_TOKO = '6289514925677';

const loginModal = document.getElementById('loginModal');
const cartModal = document.getElementById('cartModal');
const itemModal = document.getElementById('itemModal');
const importCsvModal = document.getElementById('importCsvModal');
const searchInput = document.getElementById('searchInput');
const filterStok = document.getElementById('filterStok');
const filterPerforma = document.getElementById('filterPerforma');

const csvFileNameEl = document.getElementById('csvFileName');
const csvItemCountBadgeEl = document.getElementById('csvItemCountBadge');
const csvPreviewListEl = document.getElementById('csvPreviewList');
const btnConfirmCsvImport = document.getElementById('btnConfirmCsvImport');
let pendingCsvItems = [];

function renderView(allItems = DataManager.getItems()) {
    const isAdmin = AuthManager.isLoggedIn();
    UIManager.applyRoleUI(isAdmin);

    if (isAdmin) UIManager.updateStats(allItems);

    const keyword = (searchInput?.value || '').toLowerCase();
    const stokStatus = filterStok?.value || 'all';
    const performaStatus = filterPerforma?.value || 'all';

    const filteredItems = allItems
        .filter(item => {
            const matchKeyword =
                String(item.nama || '').toLowerCase().includes(keyword) ||
                String(item.kategori || '').toLowerCase().includes(keyword);
            let matchStok = true;
            if (stokStatus === 'tersedia') matchStok = Number(item.stok) > 0;
            if (stokStatus === 'habis') matchStok = Number(item.stok) <= 0;
            let matchPerforma = true;
            if (isAdmin && performaStatus !== 'all') matchPerforma = item.statusLaku === performaStatus;
            return matchKeyword && matchStok && matchPerforma;
        })
        .sort((a, b) =>
            String(a.nama || '').localeCompare(String(b.nama || ''), 'id', { sensitivity: 'base' })
        );

    UIManager.renderTable(filteredItems, isAdmin);
    UIManager.renderCart(CartManager.getCart());
}

// --- LOGIKA LOGIN & LOGOUT ADMIN ---
document.getElementById('btnOpenLogin')?.addEventListener('click', () => {
    document.getElementById('loginError')?.classList.add('hidden');
    document.getElementById('loginForm')?.reset();
    loginModal?.classList.remove('hidden');
    loginModal?.classList.add('flex');
});

document.getElementById('btnCloseLogin')?.addEventListener('click', () => {
    loginModal?.classList.add('hidden');
    loginModal?.classList.remove('flex');
});

document.getElementById('loginForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('loginUsername')?.value.trim() || '';
    const pass = document.getElementById('loginPassword')?.value || '';

    if (AuthManager.login(user, pass)) {
        loginModal?.classList.add('hidden');
        loginModal?.classList.remove('flex');
        renderView();
    } else {
        document.getElementById('loginError')?.classList.remove('hidden');
    }
});

document.getElementById('btnLogout')?.addEventListener('click', () => {
    AuthManager.logout();
    if (filterPerforma) filterPerforma.value = 'all';
    renderView();
});

// --- LOGIKA KERANJANG & CHECKOUT WHATSAPP (PEMBELI) ---
document.getElementById('btnOpenCart')?.addEventListener('click', () => {
    UIManager.renderCart(CartManager.getCart());
    cartModal?.classList.remove('hidden');
    cartModal?.classList.add('flex');
});

document.getElementById('btnCloseCart')?.addEventListener('click', () => {
    cartModal?.classList.add('hidden');
    cartModal?.classList.remove('flex');
});

document.getElementById('cartItemsContainer')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.dataset.id;

    if (btn.classList.contains('cart-plus')) {
        CartManager.updateQty(id, 1);
    } else if (btn.classList.contains('cart-minus')) {
        CartManager.updateQty(id, -1);
    } else if (btn.classList.contains('cart-remove')) {
        CartManager.removeFromCart(id);
    }

    UIManager.renderCart(CartManager.getCart());
});

document.getElementById('btnCheckoutWA')?.addEventListener('click', () => {
    const cart = CartManager.getCart();
    if (cart.length === 0) return alert('Keranjang masih kosong!');

    const buyerNameInput = document.getElementById('buyerName');
    const buyerAddressInput = document.getElementById('buyerAddress');

    const nama = buyerNameInput?.value.trim() || '';
    const alamat = buyerAddressInput?.value.trim() || '';

    if (!nama) {
        alert('Nama pembeli wajib diisi terlebih dahulu.');
        buyerNameInput?.focus();
        return;
    }

    if (!alamat) {
        alert('Alamat pengiriman wajib diisi terlebih dahulu.');
        buyerAddressInput?.focus();
        return;
    }

    let pesan = `Halo *TB. BERKAH JAYA*, saya ingin memesan material berikut:\n\n`;
    let total = 0;
    cart.forEach((item, i) => {
        const sub = item.harga * item.qty;
        total += sub;
        pesan += `${i + 1}. ${item.nama} (${item.qty} ${item.satuan}) = ${UIManager.formatRupiah(sub)}\n`;
    });
    pesan += `\n*Estimasi Total: ${UIManager.formatRupiah(total)}*`;
    pesan += `\nNama: ${nama}\nAlamat: ${alamat}\n\nMohon info ketersediaan & ongkirnya. Terima kasih.`;

    const waUrl = `https://wa.me/${NOMOR_WA_TOKO}?text=${encodeURIComponent(pesan)}`;
    window.open(waUrl, '_blank');
});

// --- LOGIKA KELOLA BARANG (KHUSUS ADMIN) ---
document.getElementById('btnOpenModal')?.addEventListener('click', () => {
    if (!AuthManager.isLoggedIn()) return;
    document.getElementById('itemForm')?.reset();
    const idEl = document.getElementById('itemId');
    if (idEl) idEl.value = '';
    const titleEl = document.getElementById('modalTitle');
    if (titleEl) titleEl.textContent = 'Tambah Barang Baru';
    itemModal?.classList.remove('hidden');
    itemModal?.classList.add('flex');
});

function closeItemModal() {
    itemModal?.classList.add('hidden');
    itemModal?.classList.remove('flex');
}
document.getElementById('btnCloseModal')?.addEventListener('click', closeItemModal);
document.getElementById('btnCancelModal')?.addEventListener('click', closeItemModal);

document.getElementById('itemForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!AuthManager.isLoggedIn()) return;

    const id = document.getElementById('itemId')?.value || '';
    const itemData = {
        id: id,
        nama: document.getElementById('namaBarang')?.value.trim() || '',
        kategori: document.getElementById('kategoriBarang')?.value || 'Lainnya',
        satuan: document.getElementById('satuanBarang')?.value || 'Pcs / Buah',
        harga: parseFloat(document.getElementById('hargaBarang')?.value) || 0,
        stok: parseFloat(document.getElementById('stokBarang')?.value) || 0,
        statusLaku: document.getElementById('statusLaku')?.value || 'Normal'
    };

    try {
        if (id) await DataManager.updateItem(itemData);
        else await DataManager.addItem(itemData);
        closeItemModal();
    } catch (err) {
        alert('Gagal menyimpan ke database. Periksa koneksi internet dan aturan Firestore.');
        console.error(err);
    }
});

// Interaksi Tombol di dalam Tabel
document.getElementById('tableBody')?.addEventListener('click', async (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.dataset.id;

    if (btn.classList.contains('btn-buy')) {
        const item = DataManager.getItems().find(i => String(i.id) === String(id));
        if (item && item.stok > 0) {
            CartManager.addToCart(item);
            UIManager.renderCart(CartManager.getCart());
        }
        return;
    }

    if (!AuthManager.isLoggedIn()) return;

    if (btn.classList.contains('btn-delete')) {
        if (confirm('Hapus barang ini dari stok?')) {
            await DataManager.deleteItem(id);
        }
    } else if (btn.classList.contains('btn-edit')) {
        const item = DataManager.getItems().find(i => String(i.id) === String(id));
        if (item) {
            document.getElementById('itemId').value = item.id;
            document.getElementById('namaBarang').value = item.nama;
            document.getElementById('kategoriBarang').value = item.kategori;
            document.getElementById('satuanBarang').value = item.satuan;
            document.getElementById('hargaBarang').value = item.harga;
            document.getElementById('stokBarang').value = item.stok;
            document.getElementById('statusLaku').value = item.statusLaku;
            document.getElementById('modalTitle').textContent = 'Edit Data Barang';
            itemModal?.classList.remove('hidden');
            itemModal?.classList.add('flex');
        }
    }
});

// Filter & Backup/Restore JSON
searchInput?.addEventListener('input', () => renderView());
filterStok?.addEventListener('change', () => renderView());
filterPerforma?.addEventListener('change', () => renderView());

document.getElementById('btnExport')?.addEventListener('click', () => {
    const dataStr = JSON.stringify(DataManager.getItems(), null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stok-tb-berkah-jaya-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

document.getElementById('importFile')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
        try {
            const importedData = JSON.parse(event.target.result);
            if (Array.isArray(importedData)) {
                await DataManager.replaceAllItems(importedData);
                alert('Data stok berhasil dipulihkan ke database!');
            }
        } catch (err) {
            alert('Gagal membaca atau memulihkan file backup.');
        } finally {
            e.target.value = '';
        }
    };
    reader.readAsText(file);
});

// --- LOGIKA UNDUH TEMPLATE EXCEL (CSV) ---
document.getElementById('btnDownloadTemplate')?.addEventListener('click', (e) => {
    e.preventDefault();
    const templateRows = [
        ['nama', 'kategori', 'satuan', 'harga', 'stok', 'statusLaku'],
        ['Contoh: Semen Gresik 40kg', 'Semen & Perekat', 'Sak', '55000', '40', 'Laris'],
        ['Contoh: Pipa PVC 3/4 Inch', 'Pipa & Sanitasi', 'Batang', '30000', '25', 'Normal']
    ];

    const csvContent = '\uFEFF' + templateRows.map(row => row.join(';')).join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template-stok-tb-berkah-jaya.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// --- LOGIKA IMPORT DATA DARI EXCEL (FORMAT CSV) ---
function closeImportCsvModal() {
    importCsvModal?.classList.add('hidden');
    importCsvModal?.classList.remove('flex');
    pendingCsvItems = [];
    const fileInput = document.getElementById('importCsvFile');
    if (fileInput) fileInput.value = '';
}

function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if ((char === ',' || char === ';') && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

document.getElementById('btnCloseCsvModal')?.addEventListener('click', closeImportCsvModal);
document.getElementById('btnCancelCsvImport')?.addEventListener('click', closeImportCsvModal);

document.getElementById('importCsvFile')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!AuthManager.isLoggedIn()) {
        e.target.value = '';
        return alert('Silakan login Admin terlebih dahulu.');
    }

    try {
        const rawText = await file.text();
        const text = rawText.replace(/^\uFEFF/, '');
        const rows = text.split(/\r?\n/).filter(r => r.trim() !== '');
        if (rows.length < 2) {
            alert('File CSV kosong atau tidak memiliki data barang.');
            e.target.value = '';
            return;
        }

        const headers = parseCSVLine(rows[0]).map(h => h.toLowerCase());
        const itemsFromExcel = [];

        for (let i = 1; i < rows.length; i++) {
            const cols = parseCSVLine(rows[i]);
            const getVal = (keys, fallback = '') => {
                for (const k of keys) {
                    const idx = headers.indexOf(k.toLowerCase());
                    if (idx !== -1 && cols[idx] !== undefined && cols[idx] !== '') {
                        return cols[idx];
                    }
                }
                return fallback;
            };

            const nama = getVal(['nama', 'nama barang', 'barang']);
            if (!nama) continue;

            const hargaAngka = parseFloat(String(getVal(['harga', 'harga barang'], '0')).replace(/[^0-9.-]/g, '')) || 0;
            const stokAngka = parseFloat(String(getVal(['stok', 'jumlah'], '0')).replace(/[^0-9.-]/g, '')) || 0;

            itemsFromExcel.push({
                nama: nama,
                kategori: getVal(['kategori', 'jenis'], 'Lainnya'),
                satuan: getVal(['satuan'], 'Pcs / Buah'),
                harga: hargaAngka,
                stok: stokAngka,
                statusLaku: getVal(['statuslaku', 'status', 'perputaran'], 'Normal')
            });
        }

        if (itemsFromExcel.length === 0) {
            alert('Tidak ada baris barang valid yang terbaca. Pastikan ada kolom "nama".');
            e.target.value = '';
            return;
        }

        pendingCsvItems = itemsFromExcel;
        if (csvFileNameEl) csvFileNameEl.textContent = file.name;
        if (csvItemCountBadgeEl) csvItemCountBadgeEl.textContent = `${itemsFromExcel.length} Barang`;

        if (csvPreviewListEl) {
            csvPreviewListEl.innerHTML = itemsFromExcel.map(item => `
                <div class="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm bg-white">
                    <div class="min-w-0">
                        <p class="font-semibold text-slate-800 truncate">${item.nama}</p>
                        <p class="text-xs text-slate-500">${item.kategori} • ${UIManager.formatRupiah(item.harga)} / ${item.satuan}</p>
                    </div>
                    <span class="font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg shrink-0">
                        +${item.stok} ${item.satuan}
                    </span>
                </div>
            `).join('');
        }

        importCsvModal?.classList.remove('hidden');
        importCsvModal?.classList.add('flex');
    } catch (err) {
        console.error('Error Baca CSV:', err);
        alert('Gagal membaca file CSV: ' + (err?.message || 'Periksa format file CSV.'));
        e.target.value = '';
    }
});

btnConfirmCsvImport?.addEventListener('click', async () => {
    if (pendingCsvItems.length === 0) return;

    const originalHtml = btnConfirmCsvImport.innerHTML;
    btnConfirmCsvImport.disabled = true;
    btnConfirmCsvImport.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Menyimpan...</span>`;

    try {
        for (const item of pendingCsvItems) {
            await DataManager.addItem(item);
        }
        const totalMasuk = pendingCsvItems.length;
        closeImportCsvModal();
        alert(`${totalMasuk} barang baru berhasil ditambahkan ke stok!`);
    } catch (err) {
        console.error('Error Simpan CSV:', err);
        alert('Gagal menambahkan stok ke database: ' + (err?.message || 'Periksa koneksi internet.'));
    } finally {
        btnConfirmCsvImport.disabled = false;
        btnConfirmCsvImport.innerHTML = originalHtml;
    }
});

// Mulai mendengarkan database Firestore secara real-time
DataManager.subscribeItems((items) => {
    renderView(items);
});