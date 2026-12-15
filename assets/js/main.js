const defaultProducts = [
    { id: 1, name: 'ساعة ذكية متطورة', price: 1200, category: 'electronics', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500' },
    { id: 2, name: 'سماعات بلوتوث لاسلكية', price: 850, category: 'electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' },
    { id: 3, name: 'قميص قطني عصري', price: 450, category: 'clothing', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500' },
    { id: 4, name: 'حذاء رياضي مريح', price: 950, category: 'clothing', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500' }
];

function getProducts() {
    const stored = localStorage.getItem('store_products');
    return stored ? JSON.parse(stored) : defaultProducts;
}

function getCart() {
    const stored = localStorage.getItem('store_cart');
    return stored ? JSON.parse(stored) : [];
}

function saveCart(cart) {
    localStorage.setItem('store_cart', JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const badge = document.getElementById('cart-count');
    if (badge) badge.innerText = count;
}

function toggleDarkMode() {
    document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
}

if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
}

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    renderProducts();
    renderCart();
    renderDetail();
    renderAdminProducts();

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => renderProducts(e.target.value));
    }
});

function renderProducts(searchQuery = '') {
    const grid = document.getElementById('products-grid') || document.getElementById('featured-products');
    if (!grid) return;
    const products = getProducts();
    const filtered = products.filter(p => p.name.includes(searchQuery));
    grid.innerHTML = filtered.map(p => `
        <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden border dark:border-slate-700 flex flex-col">
            <img src="${p.image}" alt="${p.name}" class="h-48 w-full object-cover">
            <div class="p-4 flex-1 flex flex-col justify-between">
                <div>
                    <h3 class="font-bold mb-2"><a href="product-detail.html?id=${p.id}" class="hover:text-emerald-600">${p.name}</a></h3>
                    <p class="text-emerald-600 font-bold mb-4">${p.price} ج.م</p>
                </div>
                <button onclick="addToCart(${p.id})" class="w-full bg-emerald-600 text-white py-2 rounded-lg font-semibold hover:bg-emerald-700 transition">أضف للسلة</button>
            </div>
        </div>
    `).join('');
}

function filterCategory(cat) {
    const products = getProducts();
    const grid = document.getElementById('products-grid');
    if (!grid) return;
    const filtered = cat === 'all' ? products : products.filter(p => p.category === cat);
    grid.innerHTML = filtered.map(p => `
        <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden border dark:border-slate-700 flex flex-col">
            <img src="${p.image}" alt="${p.name}" class="h-48 w-full object-cover">
            <div class="p-4 flex-1 flex flex-col justify-between">
                <div>
                    <h3 class="font-bold mb-2"><a href="product-detail.html?id=${p.id}" class="hover:text-emerald-600">${p.name}</a></h3>
                    <p class="text-emerald-600 font-bold mb-4">${p.price} ج.م</p>
                </div>
                <button onclick="addToCart(${p.id})" class="w-full bg-emerald-600 text-white py-2 rounded-lg font-semibold hover:bg-emerald-700 transition">أضف للسلة</button>
            </div>
        </div>
    `).join('');
}

function addToCart(id) {
    const products = getProducts();
    const product = products.find(p => p.id === id);
    if (!product) return;
    let cart = getCart();
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    saveCart(cart);
    alert('تمت إضافة المنتج إلى السلة بنجاح!');
}

function renderCart() {
    const list = document.getElementById('cart-items-list');
    const totalEl = document.getElementById('cart-total');
    if (!list) return;
    const cart = getCart();
    if (cart.length === 0) {
        list.innerHTML = '<p class="text-gray-500">السلة فارغة حالياً.</p>';
        if (totalEl) totalEl.innerText = '0 ج.م';
        return;
    }
    let total = 0;
    list.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        return `
            <div class="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm flex items-center justify-between border dark:border-slate-700">
                <div>
                    <h4 class="font-bold">${item.name}</h4>
                    <p class="text-emerald-600 text-sm">${item.price} ج.م × ${item.qty}</p>
                </div>
                <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700 font-bold">حذف</button>
            </div>
        `;
    }).join('');
    if (totalEl) totalEl.innerText = total + ' ج.م';
}

function removeFromCart(id) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== id);
    saveCart(cart);
    renderCart();
}

function renderDetail() {
    const container = document.getElementById('product-detail');
    if (!container) return;
    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'));
    const products = getProducts();
    const product = products.find(p => p.id === id);
    if (!product) {
        container.innerHTML = '<p>المنتج غير موجود.</p>';
        return;
    }
    container.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="w-full h-80 object-cover rounded-xl">
        <div class="flex flex-col justify-between">
            <div>
                <h1 class="text-3xl font-bold mb-4">${product.name}</h1>
                <p class="text-2xl font-bold text-emerald-600 mb-6">${product.price} ج.م</p>
                <p class="text-gray-600 dark:text-slate-300 mb-6">منتج عالي الجودة متوفر الآن بضمان متجري برو.</p>
            </div>
            <button onclick="addToCart(${product.id})" class="bg-emerald-600 text-white py-3 rounded-xl font-bold hover:bg-emerald-700 transition">أضف إلى السلة</button>
        </div>
    `;
}

let isLoginMode = true;
function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    document.getElementById('auth-title').innerText = isLoginMode ? 'تسجيل الدخول' : 'إنشاء حساب جديد';
    document.getElementById('auth-btn').innerText = isLoginMode ? 'دخول' : 'تسجيل';
    document.getElementById('auth-switch-text').innerText = isLoginMode ? 'ليس لديك حساب؟' : 'لديك حساب بالفعل؟';
}

function handleAuth(e) {
    e.preventDefault();
    const email = document.getElementById('auth-email').value;
    alert(isLoginMode ? 'تم تسجيل الدخول بنجاح!' : 'تم إنشاء الحساب بنجاح!');
    window.location.href = 'index.html';
}

function handleCheckout(e) {
    e.preventDefault();
    alert('تم إتمام الطلب بنجاح! شكراً لتسوقك معنا.');
    localStorage.removeItem('store_cart');
    window.location.href = 'index.html';
}

function addProduct(e) {
    e.preventDefault();
    const name = document.getElementById('p-name').value;
    const price = parseFloat(document.getElementById('p-price').value);
    const category = document.getElementById('p-category').value;
    const products = getProducts();
    const newProduct = {
        id: Date.now(),
        name,
        price,
        category,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'
    };
    products.push(newProduct);
    localStorage.setItem('store_products', JSON.stringify(products));
    alert('تمت إضافة المنتج بنجاح!');
    e.target.reset();
    renderAdminProducts();
}

function renderAdminProducts() {
    const list = document.getElementById('admin-products-list');
    if (!list) return;
    const products = getProducts();
    list.innerHTML = products.map(p => `
        <div class="flex justify-between items-center p-3 border dark:border-slate-700 rounded-lg">
            <span>${p.name} - ${p.price} ج.م</span>
            <button onclick="deleteProduct(${p.id})" class="text-red-500 font-bold text-sm">حذف</button>
        </div>
    `).join('');
}

function deleteProduct(id) {
    let products = getProducts();
    products = products.filter(p => p.id !== id);
    localStorage.setItem('store_products', JSON.stringify(products));
    renderAdminProducts();
}
