import { Settings } from './types.js';
import { getSettings, saveSettings } from './data.js';

// ============================================
// DOM ELEMENTS
// ============================================

const statusRadios = document.querySelectorAll<HTMLInputElement>('[name="status"]');
const phoneInput = document.querySelector<HTMLInputElement>('[data-settings-phone]');
const hoursInput = document.querySelector<HTMLInputElement>('[data-settings-hours]');
const pickupInstructionsInput = document.querySelector<HTMLInputElement>('[data-settings-pickup]');
const acceptOnlineCheckbox = document.querySelector<HTMLInputElement>('[data-settings-online-orders]');
const acceptWalkinCheckbox = document.querySelector<HTMLInputElement>('[data-settings-walkin-orders]');
const newOrderAlertsCheckbox = document.querySelector<HTMLInputElement>('[data-settings-new-order-alerts]');
const statusUpdatesCheckbox = document.querySelector<HTMLInputElement>('[data-settings-status-updates]');
const dailySalesCheckbox = document.querySelector<HTMLInputElement>('[data-settings-daily-sales]');
const saveBtn = document.querySelector<HTMLButtonElement>('[data-settings-save]');

// ============================================
// LOAD SETTINGS
// ============================================

function loadSettings(): void {
    console.log('Loading settings...');
    const settings = getSettings();
    
    // Restaurant status
    statusRadios.forEach(radio => {
        if (radio.value === settings.restaurantStatus) {
            radio.checked = true;
        }
    });
    
    // Text inputs
    if (phoneInput) phoneInput.value = settings.phone;
    if (hoursInput) hoursInput.value = settings.openingHours;
    if (pickupInstructionsInput) pickupInstructionsInput.value = settings.pickupInstructions;
    
    // Checkboxes
    if (acceptOnlineCheckbox) acceptOnlineCheckbox.checked = settings.acceptOnlineOrders;
    if (acceptWalkinCheckbox) acceptWalkinCheckbox.checked = settings.acceptWalkInOrders;
    if (newOrderAlertsCheckbox) newOrderAlertsCheckbox.checked = settings.newOrderAlerts;
    if (statusUpdatesCheckbox) statusUpdatesCheckbox.checked = settings.orderStatusUpdates;
    if (dailySalesCheckbox) dailySalesCheckbox.checked = settings.dailySalesSummary;
    
    console.log('Settings loaded:', settings);
}

// ============================================
// SAVE SETTINGS
// ============================================

function saveSettingsHandler(): void {
    console.log('Saving settings...');
    
    let restaurantStatus: 'open' | 'closed' = 'closed';
    statusRadios.forEach(radio => {
        if (radio.checked) {
            restaurantStatus = radio.value as 'open' | 'closed';
        }
    });
    
    const settings: Settings = {
        restaurantStatus,
        phone: phoneInput?.value || '+267 71 234 567',
        openingHours: hoursInput?.value || '10:00 AM - 9:00 PM',
        pickupInstructions: pickupInstructionsInput?.value || 'Please ring the bell at the side entrance',
        acceptOnlineOrders: acceptOnlineCheckbox?.checked || false,
        acceptWalkInOrders: acceptWalkinCheckbox?.checked || false,
        newOrderAlerts: newOrderAlertsCheckbox?.checked || false,
        orderStatusUpdates: statusUpdatesCheckbox?.checked || false,
        dailySalesSummary: dailySalesCheckbox?.checked || false,
    };
    
    saveSettings(settings);
    
    // Update status badge in header
    updateStatusBadge(restaurantStatus);
    
    console.log('Settings saved:', settings);
    alert('Settings saved successfully!');
}

// ============================================
// UPDATE STATUS BADGE
// ============================================

function updateStatusBadge(status: 'open' | 'closed'): void {
    const badges = document.querySelectorAll('.status-badge');
    badges.forEach(badge => {
        badge.className = `status-badge ${status}`;
        badge.innerHTML = `<span>●</span> ${status.charAt(0).toUpperCase() + status.slice(1)}`;
    });
}

// ============================================
// EVENT LISTENERS
// ============================================

if (saveBtn) {
    saveBtn.addEventListener('click', saveSettingsHandler);
}

// ============================================
// INIT
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing settings...');
    loadSettings();
});

console.log('Settings TypeScript loaded!');