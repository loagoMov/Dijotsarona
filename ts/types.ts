// ============================================
// TYPES FOR DIJO TSA RONA ADMIN DASHBOARD
// ============================================

// Menu Item
export interface MenuItem {
    id: string;
    name: string;
    description: string;
    price: number;
    category: 'starters' | 'grills' | 'traditional' | 'drinks';
    imageUrl: string;
    isAvailable: boolean;
    createdAt: string;
    updatedAt: string;
  }
  
  // Order
  export interface Order {
    id: string;
    orderNumber: number;
    customerName: string;
    phone: string;
    pickupTime: string;
    items: OrderItem[];
    total: number;
    status: 'received' | 'preparing' | 'ready' | 'completed' | 'cancelled';
    createdAt: string;
    updatedAt: string;
  }
  
  // Order Item
  export interface OrderItem {
    menuItemId: string;
    name: string;
    quantity: number;
    price: number;
  }
  
  // Restaurant Settings
  export interface Settings {
    restaurantStatus: 'open' | 'closed';
    phone: string;
    openingHours: string;
    pickupInstructions: string;
    acceptOnlineOrders: boolean;
    acceptWalkInOrders: boolean;
    newOrderAlerts: boolean;
    orderStatusUpdates: boolean;
    dailySalesSummary: boolean;
  }
  
  // Dashboard Stats
  export interface DashboardStats {
    ordersAwaiting: number;
    ordersInPreparation: number;
    revenueToday: number;
    totalOrdersToday: number;
    menuAvailability: {
      total: number;
      available: number;
      soldOut: number;
    };
    recentActivity: ActivityItem[];
  }
  
  // Activity Item
  export interface ActivityItem {
    id: string;
    type: 'new_order' | 'status_change' | 'order_completed';
    message: string;
    timestamp: string;
    orderId?: string;
  }
  
  // User
  export interface User {
    id: string;
    name: string;
    email: string;
    role: 'owner' | 'admin' | 'staff';
    isActive: boolean;
  }