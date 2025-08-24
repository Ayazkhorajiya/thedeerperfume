// cart.js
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

function renderCart() {
    const cartList = document.getElementById('cart-items-list');
    const cartItems = getCartItems();
    cartList.innerHTML = '';
    let subtotal = 0;
    if (cartItems.length === 0) {
        cartList.innerHTML = '<div class="empty-cart"><i class="fa fa-shopping-cart" style="font-size:2.5rem;color:#ccc;"></i><br>Your cart is empty.</div>';
    } else {
        cartItems.forEach((item, idx) => {
            const price = parseInt(item.price.replace(/[^0-9]/g, ''));
            const itemSubtotal = price * item.qty;
            subtotal += itemSubtotal;
            const card = document.createElement('div');
            card.className = 'cart-card';
            card.innerHTML = `
                <img src="${item.img}" class="cart-img" alt="">
                <div class="cart-info">
                    <div class="cart-title">${item.title}</div>
                    <div class="cart-size">Size: ${item.size || '100ml'}</div>
                    <div class="cart-price">₹${price}</div>
                    <div class="cart-qty">Qty: <input type="number" min="1" value="${item.qty}" data-idx="${idx}" class="cart-qty-input"> <span style="margin-left:18px;font-size:1.05rem;color:#888;">Subtotal: ₹${itemSubtotal}</span></div>
                </div>
                <button class="cart-remove" data-idx="${idx}"><i class="fa fa-trash"></i> Remove</button>
            `;
            cartList.appendChild(card);
        });
    }
    document.getElementById('summary-subtotal').textContent = '₹' + subtotal;
    const shipping = cartItems.length > 0 ? 50 : 0;
    document.getElementById('summary-shipping').textContent = '₹' + shipping;
    document.getElementById('summary-total').textContent = '₹' + (subtotal + shipping);
    setupCartEvents();
}

function setupCartEvents() {
    // Quantity change
    document.querySelectorAll('.cart-qty-input').forEach(input => {
        input.addEventListener('change', function() {
            let val = parseInt(this.value);
            if (isNaN(val) || val < 1) val = 1;
            const idx = parseInt(this.dataset.idx);
            const cartItems = getCartItems();
            cartItems[idx].qty = val;
            saveCartItems(cartItems);
            renderCart();
        });
    });
    // Remove item
    document.querySelectorAll('.cart-remove').forEach(btn => {
        btn.addEventListener('click', function() {
            const idx = parseInt(this.dataset.idx);
            let cartItems = getCartItems();
            cartItems.splice(idx, 1);
            saveCartItems(cartItems);
            renderCart();
            showToast('Item removed from cart');
        });
    });
    // Checkout
    // document.getElementById('checkout-btn').onclick = function() {
    //     if (getCartItems().length === 0) {
    //         showToast('Your cart is empty!');
    //         return;
    //     }
    //     window.location.href = 'checkout.html';
    // };
    // WhatsApp Buy Now
    document.getElementById('whatsapp-buy-btn').onclick = function() {
        const cartItems = getCartItems();
        if (cartItems.length === 0) {
            showToast('Your cart is empty!');
            return;
        }
        let message = 'Hello, I want to confirm my order:%0A';
        let total = 0;
        cartItems.forEach((item, idx) => {
            const price = parseInt(item.price.replace(/[^0-9]/g, ''));
            const itemSubtotal = price * item.qty;
            total += itemSubtotal;
            message += `${idx+1}. ${item.title} (${item.size || '100ml'}) x${item.qty} - ₹${itemSubtotal}%0A`;
        });
        const shipping = cartItems.length > 0 ? 50 : 0;
        message += `Shipping: ₹${shipping}%0A`;
        message += `Total: ₹${total + shipping}`;
        const whatsappNumber = '918128933186';
        const url = `https://wa.me/${whatsappNumber}?text=${message}`;
        window.open(url, '_blank');
    };
}

document.addEventListener('DOMContentLoaded', renderCart); 