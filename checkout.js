// checkout.js
function getCartItems() {
    const items = localStorage.getItem('cartItems');
    return items ? JSON.parse(items) : [];
}

function renderOrderSummary(targetId = 'order-items') {
    const cartItems = getCartItems();
    const orderItemsDiv = document.getElementById(targetId);
    if (!orderItemsDiv) return;
    orderItemsDiv.innerHTML = '';
    cartItems.forEach(item => {
        orderItemsDiv.innerHTML += `
            <div class="order-item">
                <img src="${item.img}" alt="">
                <div>
                    <div><b>${item.title}</b></div>
                    <div>Size: ${item.size || '100ml'} | Qty: ${item.qty}</div>
                </div>
                <div style="margin-left:auto;">₹${parseInt(item.price.replace(/[^0-9]/g, '')) * item.qty}</div>
            </div>
        `;
    });
}

function renderSideSummary() {
    // Render order summary in side panel
    renderOrderSummary('side-order-items');
    const cartItems = getCartItems();
    let subtotal = 0;
    cartItems.forEach(item => {
        subtotal += parseInt(item.price.replace(/[^0-9]/g, '')) * item.qty;
    });
    document.getElementById('summary-subtotal').textContent = '₹' + subtotal;
    const shipping = cartItems.length > 0 ? 50 : 0;
    document.getElementById('summary-shipping').textContent = '₹' + shipping;
    document.getElementById('summary-total').textContent = '₹' + (subtotal + shipping);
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

function goToStep(stepId) {
    document.querySelectorAll('.step-card').forEach(card => card.classList.remove('active'));
    document.getElementById(stepId).classList.add('active');
    // Mark completed steps
    if (stepId === 'step-summary') {
        document.querySelector('#step-address .step-header').classList.add('completed');
    } else if (stepId === 'step-payment') {
        document.querySelector('#step-summary .step-header').classList.add('completed');
    }
}

function showUPIModal(amount, onPaid) {
    const modal = document.getElementById('upi-modal');
    const qr = document.getElementById('upi-qr');
    qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=upi://pay?pa=shop@upi&pn=PerfumeShop&am=${amount}`;
    modal.style.display = 'flex';
    document.getElementById('upi-paid-btn').onclick = function() {
        modal.style.display = 'none';
        onPaid();
    };
    document.getElementById('upi-cancel-btn').onclick = function() {
        modal.style.display = 'none';
    };
}

document.addEventListener('DOMContentLoaded', () => {
    renderOrderSummary();
    renderSideSummary();
    // Step navigation
    document.getElementById('to-summary').onclick = function() {
        // Validate address form
        const name = document.getElementById('name').value.trim();
        const address = document.getElementById('address').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const email = document.getElementById('email').value.trim();
        if (!name || !address || !phone || !email) {
            showToast('Please fill all address fields.');
            return;
        }
        // Save address info to sessionStorage for later use
        sessionStorage.setItem('checkoutAddress', JSON.stringify({ name, address, phone, email }));
        goToStep('step-summary');
    };
    document.getElementById('to-payment').onclick = function() {
        goToStep('step-payment');
    };
    // Step header click (optional: allow going back)
    document.querySelectorAll('.step-header').forEach((header, idx) => {
        header.onclick = function() {
            if (idx === 0) goToStep('step-address');
            if (idx === 1 && document.querySelector('#step-address .step-header').classList.contains('completed')) goToStep('step-summary');
            if (idx === 2 && document.querySelector('#step-summary .step-header').classList.contains('completed')) goToStep('step-payment');
        };
    });
    // Payment form submit
    document.getElementById('payment-form').onsubmit = function(e) {
        e.preventDefault();
        const payment = document.querySelector('input[name="payment"]:checked');
        if (!payment) {
            showToast('Please select a payment method.');
            return;
        }
        // Get address info
        const addr = sessionStorage.getItem('checkoutAddress');
        if (!addr) {
            showToast('Please fill address first.');
            goToStep('step-address');
            return;
        }
        const { name, address, phone, email } = JSON.parse(addr);
        const cartItems = getCartItems();
        if (cartItems.length === 0) {
            showToast('Your cart is empty!');
            return;
        }
        // Calculate total amount
        let subtotal = 0;
        cartItems.forEach(item => {
            subtotal += parseInt(item.price.replace(/[^0-9]/g, '')) * item.qty;
        });
        const shipping = cartItems.length > 0 ? 50 : 0;
        const total = subtotal + shipping;
        // Place order logic
        function placeOrder() {
            let orders = localStorage.getItem('orders');
            orders = orders ? JSON.parse(orders) : [];
            const order = {
                id: 'ORD' + Date.now(),
                name, address, phone, email,
                payment: payment.value,
                items: cartItems,
                date: new Date().toLocaleString(),
                status: 'Confirmed'
            };
            orders.push(order);
            localStorage.setItem('orders', JSON.stringify(orders));
            localStorage.removeItem('cartItems');
            sessionStorage.removeItem('checkoutAddress');
            window.location.href = 'order-confirmation.html?orderId=' + order.id;
        }
        if (payment.value === 'UPI') {
            showUPIModal(total, placeOrder);
        } else {
            placeOrder();
        }
    };
    // Payment option highlight
    document.querySelectorAll('.payment-option input[type="radio"]').forEach(function(radio) {
        radio.addEventListener('change', function() {
            document.querySelectorAll('.payment-option').forEach(opt => opt.classList.remove('selected'));
            radio.closest('.payment-option').classList.add('selected');
        });
    });
    // Render order summary in both panels
    renderOrderSummary('order-items');
    renderSideSummary();
}); 