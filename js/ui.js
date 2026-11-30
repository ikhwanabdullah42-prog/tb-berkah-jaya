const rupiahFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
});

export const UIManager = {
    formatRupiah(angka) {
        return rupiahFormatter.format(Number(angka) || 0);
    },

    applyRoleUI(isAdmin) {
        const adminNav = document.getElementById('adminNavControls');
        const btnOpenLogin = document.getElementById('btnOpenLogin');
        const adminBanner = document.getElementById('adminBanner');
        const adminStats = document.getElementById('adminStatsSection');
        const btnOpenModal = document.getElementById('btnOpenModal');
        const buyerGreeting = document.getElementById('buyerGreeting');
        const filterPerforma = document.getElementById('filterPerforma');
        const thStok = document.getElementById('thStok');
        const thPerforma = document.getElementById('thPerforma');
        const headerTitle = document.getElementById('headerTitle');
        const headerSubtitle = document.getElementById('headerSubtitle');
        const btnOpenCart = document.getElementById('btnOpenCart');

        if (isAdmin) {
            adminNav?.classList.remove('hidden');
            adminNav?.classList.add('flex');
            btnOpenLogin?.classList.add('hidden');
            btnOpenCart?.classList.add('hidden');
            adminBanner?.classList.remove('hidden');
            adminStats?.classList.remove('hidden');
            adminStats?.classList.add('grid');
            btnOpenModal?.classList.remove('hidden');
            btnOpenModal?.classList.add('flex');
            buyerGreeting?.classList.add('hidden');
            filterPerforma?.classList.remove('hidden');
            thStok?.classList.remove('hidden');
            thPerforma?.classList.remove('hidden');
            if (headerTitle) headerTitle.textContent = 'TB. BERKAH JAYA';
            if (headerSubtitle) headerSubtitle.textContent = 'Panel Kontrol Stok & Harga (Mode Admin)';
        } else {
            adminNav?.classList.add('hidden');
            adminNav?.classList.remove('flex');
            btnOpenLogin?.classList.remove('hidden');
            btnOpenCart?.classList.remove('hidden');
            adminBanner?.classList.add('hidden');
            adminStats?.classList.add('hidden');
            adminStats?.classList.remove('grid');
            btnOpenModal?.classList.add('hidden');
            btnOpenModal?.classList.remove('flex');
            buyerGreeting?.classList.remove('hidden');
            filterPerforma?.classList.add('hidden');
            thStok?.classList.add('hidden');
            thPerforma?.classList.add('hidden');
            if (headerTitle) headerTitle.textContent = 'TB. BERKAH JAYA';
            if (headerSubtitle) headerSubtitle.textContent = 'Katalog Harga & Stok Material';
        }
    },

    updateStats(items) {
        const totalJenis = items.length;
        const tersedia = items.filter(i => Number(i.stok) > 0).length;
        const habis = items.filter(i => Number(i.stok) <= 0).length;
        const kurangLaku = items.filter(i => i.statusLaku === 'Kurang Laku').length;

        const elTotal = document.getElementById('statTotalJenis');
        const elTersedia = document.getElementById('statTersedia');
        const elHabis = document.getElementById('statHabis');
        const elKurang = document.getElementById('statKurangLaku');

        if (elTotal) elTotal.textContent = totalJenis;
        if (elTersedia) elTersedia.textContent = tersedia;
        if (elHabis) elHabis.textContent = habis;
        if (elKurang) elKurang.textContent = kurangLaku;
    },

    renderTable(items, isAdmin) {
        const tbody = document.getElementById('tableBody');
        const emptyState = document.getElementById('emptyState');
        if (!tbody) return;

        tbody.innerHTML = '';

        if (!items || items.length === 0) {
            emptyState?.classList.remove('hidden');
            return;
        }
        emptyState?.classList.add('hidden');

        items.forEach(item => {
            const stokNum = Number(item.stok) || 0;
            const isTersedia = stokNum > 0;

            const statusBadge = isTersedia
                ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
                     <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Tersedia
                   </span>`
                : `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 whitespace-nowrap">
                     <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Habis
                   </span>`;

            let performaBadge = '';
            if (item.statusLaku === 'Laris') {
                performaBadge = `<span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">Laris</span>`;
            } else if (item.statusLaku === 'Kurang Laku') {
                performaBadge = `<span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">Kurang Laku</span>`;
            } else {
                performaBadge = `<span class="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 whitespace-nowrap">Normal</span>`;
            }

            const stokCell = isAdmin
                ? `<td class="px-3 sm:px-6 py-3.5 font-semibold whitespace-nowrap ${isTersedia ? 'text-slate-800' : 'text-rose-600'}">${stokNum} <span class="text-xs font-normal text-slate-500">${item.satuan || ''}</span></td>`
                : '';

            const performaCell = isAdmin
                ? `<td class="px-3 sm:px-6 py-3.5 whitespace-nowrap">${performaBadge}</td>`
                : '';

            const aksiCell = isAdmin
                ? `<td class="px-3 sm:px-6 py-3.5 text-right whitespace-nowrap">
                     <div class="inline-flex items-center gap-1.5">
                       <button type="button" data-id="${item.id}" class="btn-edit p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition" title="Edit">
                         <i class="fa-solid fa-pen-to-square"></i>
                       </button>
                       <button type="button" data-id="${item.id}" class="btn-delete p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition" title="Hapus">
                         <i class="fa-solid fa-trash"></i>
                       </button>
                     </div>
                   </td>`
                : `<td class="px-3 sm:px-6 py-3.5 text-right whitespace-nowrap">
                     ${isTersedia
                       ? `<button type="button" data-id="${item.id}" class="btn-buy bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3 py-2 rounded-lg shadow-xs inline-flex items-center gap-1.5 transition">
                            <i class="fa-solid fa-cart-plus"></i> <span>Pesan</span>
                          </button>`
                       : `<button type="button" disabled class="bg-slate-100 text-slate-400 text-xs font-semibold px-3 py-2 rounded-lg cursor-not-allowed">
                            Kosong
                          </button>`
                     }
                   </td>`;

            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-50/80 transition';
            tr.innerHTML = `
                <td class="px-3 sm:px-6 py-3.5 font-bold text-slate-800 text-xs sm:text-sm">${item.nama || '-'}</td>
                <td class="px-2.5 sm:px-6 py-3.5 text-xs sm:text-sm text-slate-500">${item.kategori || '-'}</td>
                <td class="px-3 sm:px-6 py-3.5 whitespace-nowrap">
                    <div class="font-bold text-slate-800 text-xs sm:text-sm">${this.formatRupiah(item.harga)}</div>
                    <div class="text-[11px] text-slate-400">/ ${item.satuan || 'Unit'}</div>
                </td>
                ${stokCell}
                <td class="px-3 sm:px-6 py-3.5 whitespace-nowrap">${statusBadge}</td>
                ${performaCell}
                ${aksiCell}
            `;
            tbody.appendChild(tr);
        });
    },

    renderCart(cart) {
        const container = document.getElementById('cartItemsContainer');
        const badge = document.getElementById('cartBadge');
        const totalEl = document.getElementById('cartTotalText');

        const totalQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
        const totalHarga = cart.reduce((sum, item) => sum + ((Number(item.harga) || 0) * (Number(item.qty) || 0)), 0);

        if (badge) badge.textContent = totalQty;
        if (totalEl) totalEl.textContent = this.formatRupiah(totalHarga);

        if (!container) return;

        if (!cart || cart.length === 0) {
            container.innerHTML = `
                <div class="text-center py-10 text-slate-400">
                    <i class="fa-solid fa-cart-arrow-down text-3xl mb-2"></i>
                    <p class="text-sm font-medium">Keranjang masih kosong</p>
                </div>
            `;
            return;
        }

        container.innerHTML = cart.map(item => `
            <div class="flex items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div class="min-w-0 flex-1">
                    <p class="font-bold text-sm text-slate-800 truncate">${item.nama}</p>
                    <p class="text-xs text-slate-500">${this.formatRupiah(item.harga)} / ${item.satuan}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" data-id="${item.id}" class="cart-minus w-7 h-7 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">-</button>
                    <span class="w-7 text-center text-xs font-bold text-slate-800">${item.qty}</span>
                    <button type="button" data-id="${item.id}" class="cart-plus w-7 h-7 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">+</button>
                    <button type="button" data-id="${item.id}" class="cart-remove ml-1 p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition" title="Hapus">
                        <i class="fa-solid fa-trash text-xs"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
};

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
