import { initializeApp } from "https://www.gstatic.com/firebasejs/11.1.0/firebase-app.js";
import {
    getFirestore,
    collection,
    onSnapshot,
    addDoc,
    doc,
    updateDoc,
    deleteDoc,
    writeBatch
} from "https://www.gstatic.com/firebasejs/11.1.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyA74ROMr-_5KhCm6CAeMApEQptiZZRRI1A",
    authDomain: "tb-berkah-jaya.firebaseapp.com",
    projectId: "tb-berkah-jaya",
    storageBucket: "tb-berkah-jaya.firebasestorage.app",
    messagingSenderId: "1026471184838",
    appId: "1:1026471184838:web:67ff5bb003490ad7144ac7",
    measurementId: "G-SHCY9QEGM6"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const itemsCollection = collection(db, 'inventory_items');

const CART_KEY = 'tb_berkah_jaya_cart_v1';

const defaultData = [
    { nama: 'Semen Tiga Roda 40kg', kategori: 'Semen & Perekat', satuan: 'Sak', harga: 56000, stok: 45, statusLaku: 'Laris' },
    { nama: 'Pipa PVC Rucika AW 3/4 Inch', kategori: 'Pipa & Sanitasi', satuan: 'Batang', harga: 32000, stok: 18, statusLaku: 'Normal' },
    { nama: 'Selang Air Benang 1/2 Inch', kategori: 'Pipa & Sanitasi', satuan: 'Meter', harga: 8500, stok: 50, statusLaku: 'Laris' },
    { nama: 'Cat Tembok Dulux 2.5L (Merah Bata)', kategori: 'Cat & Pelapis', satuan: 'Kaleng / Galon', harga: 245000, stok: 3, statusLaku: 'Kurang Laku' },
    { nama: 'Besi Beton Polos 10mm Full', kategori: 'Besi & Baja', satuan: 'Batang', harga: 68000, stok: 0, statusLaku: 'Laris' }
];

let cachedItems = [];

export const DataManager = {
    // Mendengarkan perubahan data Firestore secara real-time
    subscribeItems(callback) {
        return onSnapshot(itemsCollection, async (snapshot) => {
            if (snapshot.empty) {
                // Jika database masih kosong total, isi data awal sekali saja
                const batch = writeBatch(db);
                defaultData.forEach(item => {
                    const newRef = doc(itemsCollection);
                    batch.set(newRef, item);
                });
                await batch.commit();
                return;
            }

            cachedItems = snapshot.docs.map(d => ({
                id: d.id,
                ...d.data()
            }));
            callback(cachedItems);
        }, (error) => {
            console.error("Gagal memuat data Firestore:", error);
        });
    },

    getItems() {
        return cachedItems;
    },

    async addItem(item) {
        const { id, ...cleanData } = item;
        await addDoc(itemsCollection, cleanData);
    },

    async updateItem(updatedItem) {
        const { id, ...cleanData } = updatedItem;
        const itemDoc = doc(db, 'inventory_items', id);
        await updateDoc(itemDoc, cleanData);
    },

    async deleteItem(id) {
        const itemDoc = doc(db, 'inventory_items', id);
        await deleteDoc(itemDoc);
    },

    async replaceAllItems(newItemsArray) {
        const batch = writeBatch(db);
        cachedItems.forEach(oldItem => {
            batch.delete(doc(db, 'inventory_items', oldItem.id));
        });
        newItemsArray.forEach(item => {
            const { id, ...cleanData } = item;
            batch.set(doc(collection(db, 'inventory_items')), cleanData);
        });
        await batch.commit();
    }
};

export const CartManager = {
    getCart() {
        return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    },
    saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    },
    addToCart(item) {
        const cart = this.getCart();
        const existing = cart.find(c => String(c.id) === String(item.id));
        if (existing) {
            if (existing.qty < item.stok) existing.qty += 1;
        } else {
            cart.push({ id: String(item.id), nama: item.nama, harga: item.harga, satuan: item.satuan, qty: 1, maxStok: item.stok });
        }
        this.saveCart(cart);
    },
    updateQty(id, delta) {
        let cart = this.getCart();
        const index = cart.findIndex(c => String(c.id) === String(id));
        if (index !== -1) {
            cart[index].qty += delta;
            if (cart[index].qty <= 0) cart.splice(index, 1);
            else if (cart[index].qty > cart[index].maxStok) cart[index].qty = cart[index].maxStok;
        }
        this.saveCart(cart);
    },
    removeFromCart(id) {
        const cart = this.getCart().filter(c => String(c.id) !== String(id));
        this.saveCart(cart);
    },
    clearCart() {
        localStorage.removeItem(CART_KEY);
    }
};