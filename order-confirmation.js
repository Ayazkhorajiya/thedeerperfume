// order-confirmation.js
function getOrderById(orderId) {
    let orders = localStorage.getItem('orders');
    orders = orders ? JSON.parse(orders) : [];
    return orders.find(o => o.id === orderId);
}

function renderOrderConfirmation() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');
    if (!orderId) return;
    const order = getOrderById(orderId);
    if (!order) return;
    document.getElementById('order-id').textContent = 'Order ID: ' + order.id;
    // Items
    let summaryHtml = '';
    order.items.forEach(item => {
        summaryHtml += `<div class="order-item"><img src="${item.img}" alt=""><div><b>${item.title}</b><br>Size: ${item.size || '100ml'} | Qty: ${item.qty}</div></div>`;
    });
    document.getElementById('order-summary').innerHTML = summaryHtml;
    // Address
    document.getElementById('delivery-address').innerHTML = `<b>Delivery Address:</b><br>${order.name}<br>${order.address}<br>Phone: ${order.phone}<br>Email: ${order.email}`;
    // Track button
    document.getElementById('track-btn').onclick = function() {
        window.location.href = 'order-tracking.html?orderId=' + order.id;
    };
}

document.addEventListener('DOMContentLoaded', renderOrderConfirmation); 