// product.js
// Load product details from localStorage or query params
function getProductFromStorage() {
    const prod = localStorage.getItem('selectedProduct');
    return prod ? JSON.parse(prod) : null;
}

function populateProductDetails() {
    const prod = getProductFromStorage();
    if (!prod) return;
    // Main image and thumbnails (for now, just use the same image)
    document.getElementById('main-image').src = prod.img;
    const thumbnails = document.getElementById('thumbnails');
    thumbnails.innerHTML = `<img src="${prod.img}" class="selected" alt="thumb">`;
    // Title, brand, price, old price, offer
    document.getElementById('prod-title').textContent = prod.title;
    document.getElementById('prod-brand').textContent = prod.title.split(' ')[0] || 'Brand';
    document.getElementById('prod-price').textContent = prod.price;
    document.getElementById('prod-old-price').textContent = '₹' + (parseInt(prod.price.replace(/[^0-9]/g, '')) + 1000);
    document.getElementById('prod-offer').textContent = '20% off';
    // Description
    document.getElementById('prod-desc').textContent = prod.desc || 'No description available.';
    // Specs
    document.getElementById('spec-brand').textContent = prod.title.split(' ')[0] || 'Brand';
    document.getElementById('spec-size').textContent = document.getElementById('prod-size').value;
}

function setupTabs() {
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById('tab-desc').style.display = tab.dataset.tab === 'desc' ? '' : 'none';
            document.getElementById('tab-specs').style.display = tab.dataset.tab === 'specs' ? '' : 'none';
            document.getElementById('tab-reviews').style.display = tab.dataset.tab === 'reviews' ? '' : 'none';
        });
    });
}

function addToCart(product, qty, size) {
    let cart = localStorage.getItem('cartItems');
    cart = cart ? JSON.parse(cart) : [];
    // Check if product with same title and size already exists
    const idx = cart.findIndex(item => item.title === product.title && item.size === size);
    if (idx > -1) {
        cart[idx].qty += qty;
    } else {
        cart.push({ ...product, qty, size });
    }
    localStorage.setItem('cartItems', JSON.stringify(cart));
}

document.addEventListener('DOMContentLoaded', () => {
    populateProductDetails();
    setupTabs();
    document.querySelector('.add-cart').onclick = () => {
        const qty = parseInt(document.getElementById('prod-qty').value) || 1;
        const size = document.getElementById('prod-size').value;
        const prod = getProductFromStorage();
        addToCart(prod, qty, size);
        if (typeof updateMiniCart === 'function') updateMiniCart();
        alert('Added to cart!');
        // Optionally redirect:
        // window.location.href = 'cart.html';
    };
    document.querySelector('.wishlist').onclick = () => alert('Added to wishlist!');
    document.querySelector('.buy-now').onclick = () => {
        const qty = parseInt(document.getElementById('prod-qty').value) || 1;
        const size = document.getElementById('prod-size').value;
        const prod = getProductFromStorage();
        addToCart(prod, qty, size);
        window.location.href = 'checkout.html';
    };
    document.querySelector('.compare').onclick = () => alert('Added to compare!');
    // Update specs size on size change
    document.getElementById('prod-size').addEventListener('change', function() {
        document.getElementById('spec-size').textContent = this.value;
    });
}); 