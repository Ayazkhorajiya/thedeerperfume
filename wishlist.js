// wishlist.js
function getWishlist() {
    const items = localStorage.getItem('wishlistItems');
    return items ? JSON.parse(items) : [];
}
function saveWishlist(items) {
    localStorage.setItem('wishlistItems', JSON.stringify(items));
}
function getCartItems() {
    const items = localStorage.getItem('cartItems');
    return items ? JSON.parse(items) : [];
}
function saveCartItems(items) {
    localStorage.setItem('cartItems', JSON.stringify(items));
}
function showToast(msg) {
    let toast = document.createElement('div');
    toast.textContent = msg;
    toast.style.position = 'fixed';
    toast.style.bottom = '30px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.background = '#2874f0';
    toast.style.color = '#fff';
    toast.style.padding = '12px 32px';
    toast.style.borderRadius = '6px';
    toast.style.fontSize = '1.1rem';
    toast.style.zIndex = 9999;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1800);
}
function updateHeaderCounts() {
    // Wishlist
    const wishCount = getWishlist().length;
    document.querySelectorAll('.wishlist_count').forEach(el => el.textContent = wishCount);
    // Cart
    const cartCount = getCartItems().reduce((sum, item) => sum + (item.qty || 1), 0);
    document.querySelectorAll('.item_count').forEach(el => el.textContent = cartCount);
}
function renderWishlist() {
    const list = document.getElementById('wishlist-list');
    const items = getWishlist();
    list.innerHTML = '';
    if (items.length === 0) {
        list.innerHTML = '<div class="empty-wishlist"><i class="fa fa-heart" style="font-size:2.5rem;color:#ccc;"></i><br>Your wishlist is empty.</div>';
    } else {
        items.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'wishlist-card';
            card.innerHTML = `
                <img src="${item.img}" class="wishlist-img" alt="">
                <div class="wishlist-info">
                    <div class="wishlist-title2">${item.title}</div>
                    <div class="wishlist-price">${item.price}</div>
                    <div class="wishlist-actions">
                        <button class="wishlist-btn wishlist-addcart" data-idx="${idx}"><i class="fa fa-shopping-cart"></i> Add to Cart</button>
                        <button class="wishlist-btn wishlist-remove" data-idx="${idx}"><i class="fa fa-trash"></i> Remove</button>
                    </div>
                </div>
            `;
            list.appendChild(card);
        });
    }
    setupWishlistEvents();
    updateHeaderCounts();
}
function setupWishlistEvents() {
    // Add to Cart
    document.querySelectorAll('.wishlist-addcart').forEach(btn => {
        btn.onclick = function() {
            const idx = parseInt(this.dataset.idx);
            let wish = getWishlist();
            const item = wish[idx];
            // Add to cart (if not already)
            let cart = getCartItems();
            const cidx = cart.findIndex(ci => ci.title === item.title && (ci.size === item.size || !item.size));
            if (cidx > -1) {
                cart[cidx].qty += 1;
            } else {
                cart.push({ ...item, qty: 1, size: item.size || '100ml' });
            }
            saveCartItems(cart);
            // Remove from wishlist
            wish.splice(idx, 1);
            saveWishlist(wish);
            renderWishlist();
            showToast('Added to cart!');
        };
    });
    // Remove from wishlist
    document.querySelectorAll('.wishlist-remove').forEach(btn => {
        btn.onclick = function() {
            const idx = parseInt(this.dataset.idx);
            let wish = getWishlist();
            wish.splice(idx, 1);
            saveWishlist(wish);
            renderWishlist();
            showToast('Removed from wishlist');
        };
    });
}
document.addEventListener('DOMContentLoaded', renderWishlist); 