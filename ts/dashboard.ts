import { getOrders, getMenuItems, getSettings } from './data.js';
import { Order, MenuItem, Settings } from './types.js';

// ============================================
// DOM ELEMENTS
// ============================================

const metricCards = {
    ordersAwaiting: document.querySelector<HTMLElement>('[data-metric-awaiting]'),
    inPreparation: document.querySelector<HTMLElement>('[data-metric-preparing]'),
    revenueToday: document.querySelector<HTMLElement>('[data-metric-revenue]'),
    totalOrders: document.querySelector<HTMLElement>('[data-metric-total]'),
};

const soldOutItems = document.querySelector<HTMLElement>('[data-sold-out-items]');
const recentActivity = document.querySelector<HTMLElement>('[data-recent-activity]');
const menuAvailability = document.querySelector<HTMLElement>('[data-menu-availability]');

// ============================================
// LOAD DASHBOARD DATA
// ============================================

function loadDashboard(): void {
    console.log('Loading dashboard...');
    
    const orders = getOrders();
    const menuItems = getMenuItems();
    const settings = getSettings();
    
    // Update metrics
    updateMetrics(orders);
    
    // Update menu availability
    updateMenuAvailability(menuItems);
    
    // Update recent activity
    updateRecentActivity(orders);
    
    console.log('Dashboard loaded!');
}

// ============================================
// UPDATE METRICS
// ============================================

function updateMetrics(orders: Order[]): void {
    // Count orders by status
    const awaiting = orders.filter(o => o.status === 'received').length;
    const preparing = orders.filter(o => o.status === 'preparing').length;
    const completed = orders.filter(o => o.status === 'completed' || o.status === 'ready');
    
    // Calculate revenue (today's completed orders only)
    const today = new Date().toDateString();
    const todayOrders = orders.filter(o => {
        const orderDate = new Date(o.createdAt).toDateString();
        return orderDate === today && (o.status === 'completed' || o.status === 'ready');
    });
    const revenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
    
    // Update DOM
    if (metricCards.ordersAwaiting) {
        metricCards.ordersAwaiting.textContent = awaiting.toString();
    }
    if (metricCards.inPreparation) {
        metricCards.inPreparation.textContent = preparing.toString();
    }
    if (metricCards.revenueToday) {
        metricCards.revenueToday.textContent = `P ${revenue.toFixed(2)}`;
    }
    if (metricCards.totalOrders) {
        metricCards.totalOrders.textContent = orders.length.toString();
    }
    
    console.log('Metrics updated:', { awaiting, preparing, revenue, total: orders.length });
}

// ============================================
// UPDATE MENU AVAILABILITY
// ============================================

function updateMenuAvailability(menuItems: MenuItem[]): void {
    const total = menuItems.length;
    const available = menuItems.filter(item => item.isAvailable).length;
    const soldOut = total - available;
    
    if (menuAvailability) {
        const text = soldOut > 0 
            ? `⚠ ${soldOut} items sold out` 
            : `✅ All ${total} items available`;
        menuAvailability.textContent = text;
        menuAvailability.style.color = soldOut > 0 ? 'var(--warning)' : 'var(--success)';
    }
    
    // Update sold out list
    if (soldOutItems) {
        const soldOutList = menuItems
            .filter(item => !item.isAvailable)
            .map(item => `
                <div class="activity-item">
                    <div>
                        <strong>${item.name}</strong>
                        <span style="color: var(--text-muted); font-size: 0.85rem;"> · ${item.category}</span>
                    </div>
                    <span style="color: var(--danger); font-weight: 600;">Sold out</span>
                </div>
            `)
            .join('');
        
        soldOutItems.innerHTML = soldOutList || '<p style="color: var(--text-muted);">No items sold out</p>';
    }
    
    console.log('Menu availability updated:', { total, available, soldOut });
}

// ============================================
// UPDATE RECENT ACTIVITY
// ============================================

function updateRecentActivity(orders: Order[]): void {
    if (!recentActivity) return;
    
    // Get last 5 orders (most recent first)
    const recentOrders = [...orders]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);
    
    if (recentOrders.length === 0) {
        recentActivity.innerHTML = `
            <div class="activity-item">
                <div>
                    <strong>No recent activity</strong>
                    <span style="color: var(--text-muted); font-size: 0.85rem;">Orders will appear here</span>
                </div>
            </div>
        `;
        return;
    }
    
    const activityHTML = recentOrders.map(order => {
        const statusEmoji: Record<string, string> = {
            'received': '🆕',
            'preparing': '👨‍🍳',
            'ready': '✅',
            'completed': '✔️',
            'cancelled': '❌'
        };
        
        const statusText: Record<string, string> = {
            'received': 'received',
            'preparing': 'moved to preparation',
            'ready': 'ready for pickup',
            'completed': 'completed',
            'cancelled': 'cancelled'
        };
        
        const time = new Date(order.createdAt);
        const timeStr = time.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        const itemsSummary = order.items
            .map(item => `${item.quantity}x ${item.name}`)
            .join(', ');
        
        return `
            <div class="activity-item">
                <div>
                    <strong>${statusEmoji[order.status] || '📋'} Order #${order.orderNumber}</strong> ${statusText[order.status] || 'updated'}<br>
                    <span style="color: var(--text-muted); font-size: 0.85rem;">${itemsSummary}</span>
                </div>
                <span style="color: var(--text-muted); font-size: 0.85rem;">${timeStr}</span>
            </div>
        `;
    }).join('');
    
    recentActivity.innerHTML = activityHTML;
    console.log('Recent activity updated:', recentOrders.length, 'orders');
}

// ============================================
// INIT
// ============================================

// Load dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing dashboard...');
    loadDashboard();
});

// Also log for debugging
console.log('Dashboard TypeScript loaded!');