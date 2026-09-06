import { Order } from './types.js';
import { getOrders, saveOrders, generateId } from './data.js';

// ============================================
// DOM ELEMENTS
// ============================================

const orderContainer = document.querySelector<HTMLDivElement>('[data-order-container]');
const statusFilters = document.querySelectorAll<HTMLButtonElement>('[data-status-filter]');
const refreshBtn = document.querySelector<HTMLButtonElement>('[data-refresh-orders]');
const pendingCount = document.querySelector<HTMLElement>('[data-pending-count]');

// ============================================
// STATE
// ============================================

let orders: Order[] = [];
let currentFilter: string = 'all';

// ============================================
// LOAD & RENDER
// ============================================

function loadOrders(): void {
    console.log('Loading orders...');
    orders = getOrders();
    renderOrders();
}

function renderOrders(): void {
    if (!orderContainer) {
        console.error('Order container not found!');
        return;
    }

    console.log('Rendering orders...');

    let filteredOrders = [...orders];

    // Apply status filter
    if (currentFilter !== 'all') {
        filteredOrders = filteredOrders.filter(order => order.status === currentFilter);
    }

    // Sort: newest first
    filteredOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Update pending count
    if (pendingCount) {
        const pending = orders.filter(o => o.status === 'received' || o.status === 'preparing').length;
        pendingCount.textContent = pending.toString();
    }

    // Show empty state
    if (filteredOrders.length === 0) {
        orderContainer.innerHTML = `
            <div style="text-align: center; padding: 3rem; color: var(--text-muted);">
                <p style="font-size: 3rem; margin-bottom: 1rem;">📋</p>
                <h3>No orders found</h3>
                <p>${currentFilter === 'all' ? 'Orders will appear here when customers place them' : 'No orders with this status'}</p>
            </div>
        `;
        return;
    }

    // Render order cards
    orderContainer.innerHTML = filteredOrders.map(order => createOrderCard(order)).join('');
    console.log('Rendered', filteredOrders.length, 'orders');
}

// ============================================
// CREATE ORDER CARD
// ============================================

function createOrderCard(order: Order): string {
    const statusColors: Record<string, string> = {
        'received': 'var(--info)',
        'preparing': 'var(--warning)',
        'ready': 'var(--success)',
        'completed': 'var(--text-muted)',
        'cancelled': 'var(--danger)'
    };

    const statusLabels: Record<string, string> = {
        'received': 'Received',
        'preparing': 'Preparing',
        'ready': 'Ready for Pickup',
        'completed': 'Completed',
        'cancelled': 'Cancelled'
    };

    const borderColor = statusColors[order.status] || 'var(--border)';
    const statusLabel = statusLabels[order.status] || order.status;

    const itemsSummary = order.items
        .map(item => `${item.quantity}x ${item.name}`)
        .join(', ');

    const time = new Date(order.createdAt);
    const timeStr = time.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });

    // Determine next status button
    let actionButton = '';
    let cancelButton = '';

    if (order.status === 'received') {
        actionButton = `
            <button class="btn btn-primary" style="padding: 0.4rem 1rem; font-size: 0.85rem;" data-update-status="${order.id}" data-new-status="preparing">
                <i class="fas fa-arrow-right"></i> Start Preparing
            </button>
        `;
        cancelButton = `
            <button style="background: none; border: none; color: var(--danger); cursor: pointer; padding: 0.4rem;" data-cancel-order="${order.id}">
                <i class="fas fa-times"></i>
            </button>
        `;
    } else if (order.status === 'preparing') {
        actionButton = `
            <button class="btn btn-primary" style="padding: 0.4rem 1rem; font-size: 0.85rem; background: var(--success);" data-update-status="${order.id}" data-new-status="ready">
                <i class="fas fa-arrow-right"></i> Ready for Pickup
            </button>
        `;
        cancelButton = `
            <button style="background: none; border: none; color: var(--danger); cursor: pointer; padding: 0.4rem;" data-cancel-order="${order.id}">
                <i class="fas fa-times"></i>
            </button>
        `;
    } else if (order.status === 'ready') {
        actionButton = `
            <button class="btn btn-primary" style="padding: 0.4rem 1rem; font-size: 0.85rem; background: var(--success);" data-update-status="${order.id}" data-new-status="completed">
                <i class="fas fa-check"></i> Complete Order
            </button>
        `;
    }

    return `
        <div class="card" style="border-left: 4px solid ${borderColor};">
            <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 1rem;">
                <div style="flex: 1; min-width: 200px;">
                    <div style="display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;">
                        <h3 style="font-size: 1.1rem;">Order #${order.orderNumber}</h3>
                        <span style="background: ${borderColor}; color: white; font-size: 0.7rem; font-weight: 600; padding: 0.2rem 0.6rem; border-radius: 999px;">
                            ${statusLabel}
                        </span>
                    </div>
                    <p style="color: var(--text-dark); margin: 0.25rem 0 0.1rem;">
                        <i class="fas fa-user"></i> ${order.customerName}
                    </p>
                    <p style="color: var(--text-muted); font-size: 0.85rem;">
                        <i class="fas fa-clock"></i> Pickup: ${order.pickupTime}
                    </p>
                    <p style="color: var(--text-muted); font-size: 0.85rem; margin-top: 0.3rem;">
                        ${itemsSummary}
                    </p>
                    <div style="font-weight: 700; color: var(--navy); margin-top: 0.25rem;">
                        P ${order.total.toFixed(2)}
                    </div>
                </div>
                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
                    ${actionButton}
                    <button style="background: none; border: none; color: var(--text-muted); cursor: pointer; padding: 0.4rem;" data-view-order="${order.id}">
                        <i class="fas fa-eye"></i>
                    </button>
                    ${cancelButton}
                </div>
            </div>
        </div>
    `;
}

// ============================================
// UPDATE ORDER STATUS
// ============================================

function updateOrderStatus(orderId: string, newStatus: string): void {
    const order = orders.find(o => o.id === orderId);
    if (!order) {
        console.error('Order not found:', orderId);
        return;
    }

    // Don't allow updates if already completed or cancelled
    if (order.status === 'completed' || order.status === 'cancelled') {
        alert('This order cannot be changed');
        return;
    }

    // Check if status transition is valid
    const validTransitions: Record<string, string[]> = {
        'received': ['preparing', 'cancelled'],
        'preparing': ['ready', 'cancelled'],
        'ready': ['completed']
    };

    if (!validTransitions[order.status]?.includes(newStatus)) {
        alert(`Cannot change from ${order.status} to ${newStatus}`);
        return;
    }

    // Update status
    order.status = newStatus as Order['status'];
    order.updatedAt = new Date().toISOString();
    
    saveOrders(orders);
    renderOrders();
    console.log(`Order #${order.orderNumber} status updated to: ${newStatus}`);
}

// ============================================
// CANCEL ORDER
// ============================================

function cancelOrder(orderId: string): void {
    const order = orders.find(o => o.id === orderId);
    if (!order) {
        console.error('Order not found:', orderId);
        return;
    }

    if (order.status === 'completed' || order.status === 'cancelled') {
        alert('This order cannot be cancelled');
        return;
    }

    if (confirm(`Are you sure you want to cancel Order #${order.orderNumber}?`)) {
        order.status = 'cancelled';
        order.updatedAt = new Date().toISOString();
        saveOrders(orders);
        renderOrders();
        console.log(`Order #${order.orderNumber} cancelled`);
    }
}

// ============================================
// EVENT LISTENERS
// ============================================

// Status Filters
statusFilters.forEach(button => {
    button.addEventListener('click', () => {
        // Update active state
        statusFilters.forEach(btn => {
            btn.classList.remove('btn-primary');
            btn.style.background = 'var(--cream)';
            btn.style.color = 'var(--text-dark)';
        });
        button.classList.add('btn-primary');
        button.style.background = '';
        button.style.color = '';

        // Update filter and re-render
        const filter = button.dataset.statusFilter;
        if (filter) {
            currentFilter = filter;
            renderOrders();
        }
    });
});

// Refresh Button
if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
        orders = getOrders();
        renderOrders();
        console.log('Orders refreshed');
    });
}

// Refresh Button
if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
        // Show loading state
        const originalText = refreshBtn.innerHTML;
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
        refreshBtn.disabled = true;
        
        // Simulate loading (just a tiny delay for UX)
        setTimeout(() => {
            orders = getOrders();
            renderOrders();
            
            // Restore button
            refreshBtn.innerHTML = originalText;
            refreshBtn.disabled = false;
            
            // Show success feedback
            console.log('Orders refreshed');
            
            // Optional: Add a quick visual flash
            if (orderContainer) {
                orderContainer.style.transition = 'opacity 0.2s';
                orderContainer.style.opacity = '0.6';
                setTimeout(() => {
                    orderContainer.style.opacity = '1';
                }, 200);
            }
        }, 300);
    });
}

// Event Delegation for Order Actions
if (orderContainer) {
    orderContainer.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const button = target.closest('button');
        if (!button) return;

        // Update Status
        if (button.dataset.updateStatus) {
            const orderId = button.dataset.updateStatus;
            const newStatus = button.dataset.newStatus;
            if (orderId && newStatus) {
                updateOrderStatus(orderId, newStatus);
            }
        }

        // Cancel Order
        if (button.dataset.cancelOrder) {
            const orderId = button.dataset.cancelOrder;
            if (orderId) {
                cancelOrder(orderId);
            }
        }

        // View Order Details (for future implementation)
        if (button.dataset.viewOrder) {
            const orderId = button.dataset.viewOrder;
            console.log('View order:', orderId);
            alert('Order details will be shown here in the future');
        }
    });
}

// ============================================
// INIT
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing orders...');
    loadOrders();
});

console.log('Orders TypeScript loaded!');