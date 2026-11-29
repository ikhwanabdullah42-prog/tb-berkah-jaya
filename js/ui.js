export const UIManager = {
    formatRupiah(angka) {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(angka);
    },

    applyRoleUI(isAdmin) {
        const adminElements = [
            'adminNavControls', 'btnLogout', 'adminBanner',
            'adminStatsSection', 'adminAddButtonWrapper',
            'filterPerforma', 'thStatusLaku'
        ];
        const buyerElements = ['btnOpenLogin', 'btnOpenCart', 'buyerGreeting'];

        adminElements.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.toggle('hidden', !isAdmin);
        });

        buyerElements.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.toggle('hidden', isAdmin);
        });

        document.getElementById('navSubtitle').textContent = isAdmin
            ? 'Panel Kontrol Stok & Harga (Mode Admin)'
            : 'Katalog Harga & Ketersediaan Material';
    },

    updateStats(allItems) {
        document.getElementById('statTotal').textContent = allItems.length;
        document.getElementById('statTersedia').textContent = allItems.filter(i => i.stok > 0).length;
        document.getElementById('statHabis').textContent = allItems.filter(i => i.stok <= 0).length;
        document.getElementById('statKurangLaku').textContent = allItems.filter(i => i.statusLaku === 'Kurang Laku').length;
    },

    renderTable(items, isAdmin) {
        const tbody = document.getElementById('tableBody');
        const emptyState = document.getElementById('emptyState');
        tbody.innerHTML = '';

        if (items.length === 0) {
            emptyState.classList.remove('hidden');
            return;
        }
        emptyState.classList.add('hidden');

        items.forEach(item => {
            const isAvailable = item.stok > 0;
            const badgeStok = isAvailable
                ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Tersedia</span>`
                : `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700"><span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Habis</span>`;

            const stokCell = `<span class="font-bold ${!isAvailable ? 'text-rose-600' : 'text-slate-800'}">${item.stok} <span class="text-xs font-normal text-slate-500">${item.satuan.split(' ')[0]}</span></span>`;

            let badgeLaku = '';
            if (item.statusLaku === 'Laris') badgeLaku = `<span class="px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-100 text-blue-700">Laris</span>`;
            else if (item.statusLaku === 'Kurang Laku') badgeLaku = `<span class="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-100 text-amber-800">Kurang Laku</span>`;
            else badgeLaku = `<span class="px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-600">Normal</span>`;

            const lakuCell = isAdmin ? `<td class="py-3.5 px-4">${badgeLaku}</td>` : '';

            const actionCell = isAdmin
                ? `<div class="flex justify-center space-x-2">
                    <button type="button" data-id="${item.id}" class="btn-edit text-blue-600 hover:text-blue-800 p-1.5 rounded hover:bg-blue-50" title="Edit Stok & Harga"><i class="fa-solid fa-pen-to-square pointer-events-none"></i></button>
                    <button type="button" data-id="${item.id}" class="btn-delete text-rose-600 hover:text-rose-800 p-1.5 rounded hover:bg-rose-50" title="Hapus"><i class="fa-solid fa-trash pointer-events-none"></i></button>
                   </div>`
                : (isAvailable
                    ? `<button type="button" data-id="${item.id}" class="btn-buy bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition inline-flex items-center gap-1"><i class="fa-solid fa-cart-plus pointer-events-none"></i> Beli</button>`
                    : `<span class="text-xs text-slate-400 italic">Kosong</span>`);

            const tr = document.createElement('tr');
            tr.className = 'hover:bg-slate-50';
            tr.innerHTML = `
                <td class="py-3.5 px-4 font-semibold text-slate-800">${item.nama}</td>
                <td class="py-3.5 px-4 text-slate-500 text-xs">${item.kategori}</td>
                <td class="py-3.5 px-4 font-bold text-slate-700">${this.formatRupiah(item.harga)} <span class="text-xs font-normal text-slate-400">/ ${item.satuan}</span></td>
                <td class="py-3.5 px-4">${stokCell}</td>
                <td class="py-3.5 px-4">${badgeStok}</td>
                ${lakuCell}
                <td class="py-3.5 px-4 text-center">${actionCell}</td>
            `;
            tbody.appendChild(tr);
        });
    },

    renderCart(cart) {
        const container = document.getElementById('cartItemsContainer');
        const totalEl = document.getElementById('cartTotalPrice');
        const badgeEl = document.getElementById('cartBadge');

        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        badgeEl.textContent = totalQty;

        if (cart.length === 0) {
            container.innerHTML = `<p class="text-center text-slate-400 py-8 text-sm">Keranjang belanja masih kosong.</p>`;
            totalEl.textContent = 'Rp 0';
            return;
        }

        let totalHarga = 0;
        container.innerHTML = '';
        cart.forEach(item => {
            const subtotal = item.harga * item.qty;
            totalHarga += subtotal;
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center border-b border-slate-100 pb-3 gap-2';
            div.innerHTML = `
                <div class="flex-1">
                    <h4 class="font-semibold text-sm text-slate-800">${item.nama}</h4>
                    <p class="text-xs text-slate-500">${this.formatRupiah(item.harga)} / ${item.satuan}</p>
                </div>
                <div class="flex items-center space-x-1.5">
                    <button type="button" data-id="${item.id}" class="cart-minus w-6 h-6 rounded bg-slate-200 hover:bg-slate-300 font-bold text-xs transition">-</button>
                    <span class="text-sm font-bold w-6 text-center">${item.qty}</span>
                    <button type="button" data-id="${item.id}" class="cart-plus w-6 h-6 rounded bg-slate-200 hover:bg-slate-300 font-bold text-xs transition">+</button>
                    <button type="button" data-id="${item.id}" class="cart-remove ml-2 w-7 h-7 rounded bg-rose-50 hover:bg-rose-100 text-rose-600 flex items-center justify-center transition" title="Hapus pesanan ini">
                        <i class="fa-solid fa-trash-can text-xs pointer-events-none"></i>
                    </button>
                </div>
            `;
            container.appendChild(div);
        });
        totalEl.textContent = this.formatRupiah(totalHarga);
    }
};