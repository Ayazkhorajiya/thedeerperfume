// order-tracking.js
function getOrderById(orderId) {
    let orders = localStorage.getItem('orders');
    orders = orders ? JSON.parse(orders) : [];
    return orders.find(o => o.id === orderId);
}

function getProgressSteps(status) {
    // Ordered, Confirmed, Shipped, Out for Delivery, Delivered
    const steps = ['Ordered', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
    let current = 1;
    switch (status) {
        case 'Delivered': current = 5; break;
        case 'Out for Delivery': current = 4; break;
        case 'Shipped': current = 3; break;
        case 'Confirmed': current = 2; break;
        default: current = 2;
    }
    return steps.map((step, idx) => ({ label: step, completed: idx < current }));
}

function renderOrderTracking() {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('orderId');
    if (!orderId) return;
    const order = getOrderById(orderId);
    if (!order) return;
    document.getElementById('order-id').textContent = 'Order ID: ' + order.id;
    const steps = getProgressSteps(order.status);
    let html = '';
    steps.forEach((step, idx) => {
        html += `<div class="progress-step${step.completed ? ' completed' : ''}">
            <div class="step-circle">${idx + 1}</div>
            <div class="step-label">${step.label}</div>
        </div>`;
    });
    document.getElementById('progress-tracker').innerHTML = html;
}

document.addEventListener('DOMContentLoaded', renderOrderTracking); 