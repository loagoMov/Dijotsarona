// ============================================
// SAMPLE DATA
// ============================================
export const sampleMenuItems = [
    {
        id: '1',
        name: 'Seswaa Platter',
        description: 'Traditional shredded beef served with pap and vegetables',
        price: 85,
        category: 'traditional',
        imageUrl: '',
        isAvailable: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '2',
        name: 'Grilled Chicken',
        description: 'Grilled chicken breast with peri-peri sauce',
        price: 65,
        category: 'grills',
        imageUrl: '',
        isAvailable: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '3',
        name: 'Morogo',
        description: 'Traditional wild spinach cooked with onion and tomato',
        price: 25,
        category: 'traditional',
        imageUrl: '',
        isAvailable: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '4',
        name: 'Pap & Chakalaka',
        description: 'Pap served with spicy chakalaka relish',
        price: 35,
        category: 'traditional',
        imageUrl: '',
        isAvailable: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '5',
        name: 'Beef Stew',
        description: 'Slow-cooked beef stew with vegetables',
        price: 75,
        category: 'traditional',
        imageUrl: '',
        isAvailable: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '6',
        name: 'Coke',
        description: 'Ice-cold Coca-Cola',
        price: 12,
        category: 'drinks',
        imageUrl: '',
        isAvailable: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];
export const sampleOrders = [
    {
        id: '1',
        orderNumber: 1058,
        customerName: 'Thabo Molefe',
        phone: '+267 71 111 111',
        pickupTime: '12:45 PM',
        items: [
            { menuItemId: '1', name: 'Seswaa Platter', quantity: 2, price: 85 },
            { menuItemId: '6', name: 'Coke', quantity: 1, price: 12 },
        ],
        total: 182,
        status: 'received',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '2',
        orderNumber: 1057,
        customerName: 'Keitumetse Ndlovu',
        phone: '+267 71 222 222',
        pickupTime: '12:30 PM',
        items: [
            { menuItemId: '2', name: 'Grilled Chicken', quantity: 1, price: 65 },
            { menuItemId: '4', name: 'Pap & Chakalaka', quantity: 2, price: 35 },
        ],
        total: 135,
        status: 'preparing',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: '3',
        orderNumber: 1056,
        customerName: 'Gosego Moeng',
        phone: '+267 71 333 333',
        pickupTime: '12:15 PM',
        items: [
            { menuItemId: '3', name: 'Morogo', quantity: 3, price: 25 },
            { menuItemId: '1', name: 'Seswaa Platter', quantity: 2, price: 85 },
        ],
        total: 245,
        status: 'ready',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];
export const defaultSettings = {
    restaurantStatus: 'open',
    phone: '+267 71 234 567',
    openingHours: '10:00 AM - 9:00 PM',
    pickupInstructions: 'Please ring the bell at the side entrance',
    acceptOnlineOrders: true,
    acceptWalkInOrders: true,
    newOrderAlerts: true,
    orderStatusUpdates: true,
    dailySalesSummary: false,
};
// ============================================
// LOCAL STORAGE HELPERS
// ============================================
const STORAGE_KEYS = {
    MENU_ITEMS: 'dijo_menu_items',
    ORDERS: 'dijo_orders',
    SETTINGS: 'dijo_settings',
    USER: 'dijo_user',
};
// Get data from localStorage or initialize with sample data
export function getMenuItems() {
    const stored = localStorage.getItem(STORAGE_KEYS.MENU_ITEMS);
    if (stored) {
        return JSON.parse(stored);
    }
    // Initialize with sample data
    localStorage.setItem(STORAGE_KEYS.MENU_ITEMS, JSON.stringify(sampleMenuItems));
    return sampleMenuItems;
}
export function saveMenuItems(items) {
    localStorage.setItem(STORAGE_KEYS.MENU_ITEMS, JSON.stringify(items));
}
export function getOrders() {
    const stored = localStorage.getItem(STORAGE_KEYS.ORDERS);
    if (stored) {
        return JSON.parse(stored);
    }
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(sampleOrders));
    return sampleOrders;
}
export function saveOrders(orders) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}
export function getSettings() {
    const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (stored) {
        return JSON.parse(stored);
    }
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));
    return defaultSettings;
}
export function saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}
// Generate a new ID
export function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
}
